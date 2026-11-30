<?php

namespace App\Services;

use App\Enums\AppointmentStatus;
use App\Enums\CashSessionStatus;
use App\Enums\ConsultationStatus;
use App\Enums\PaymentStatus;
use App\Enums\PetStatus;
use App\Enums\Role;
use App\Models\Appointment;
use App\Models\CashSession;
use App\Models\Consultation;
use App\Models\Pet;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Cache;

/**
 * Role-aware counters for the header bell. Only alerts with something pending are returned.
 * Cached briefly per user because the header renders on every page.
 */
class HeaderAlerts
{
    public const CACHE_SECONDS = 30;

    public function __construct(private readonly VaccineAlertService $vaccineAlerts) {}

    /**
     * @return list<array{key: string, label: string, count: int, href: string}>
     */
    public function for(User $user): array
    {
        return Cache::remember("header-alerts:{$user->id}", self::CACHE_SECONDS, fn (): array => array_values(array_filter(
            $this->candidates($user),
            fn (array $alert): bool => $alert['count'] > 0,
        )));
    }

    /**
     * @return list<array{key: string, label: string, count: int, href: string}>
     */
    private function candidates(User $user): array
    {
        return match ($user->role) {
            Role::Recepcionista => [
                ['key' => 'waiting', 'label' => 'Pacientes en sala de espera', 'count' => $this->waiting(), 'href' => '/cola'],
                ['key' => 'pending_charges', 'label' => 'Consultas pendientes de cobro', 'count' => $this->pendingCharges(), 'href' => '/caja'],
                ['key' => 'overdue_vaccines', 'label' => 'Refuerzos de vacuna vencidos', 'count' => $this->overdueVaccines(), 'href' => '/vacunas/pendientes'],
            ],
            Role::Veterinario => [
                ['key' => 'waiting', 'label' => 'Tus pacientes en sala de espera', 'count' => $this->waiting($user->id), 'href' => '/cola'],
            ],
            Role::Administrador => [
                ['key' => 'cash_differences', 'label' => 'Cierres de caja con diferencia (30 días)', 'count' => $this->cashDifferences(), 'href' => '/caja/historial'],
            ],
        };
    }

    private function waiting(?int $vetId = null): int
    {
        return Appointment::query()->where('status', AppointmentStatus::EnEspera)->whereDate('scheduled_date', today())
            ->when($vetId !== null, fn (Builder $query) => $query->where('vet_id', $vetId))->count();
    }

    private function pendingCharges(): int
    {
        return Consultation::query()->where('status', ConsultationStatus::Cerrada)->where('payment_status', '!=', PaymentStatus::Pagada)->count();
    }

    /**
     * Same rule as the dashboard and the pending-vaccines list (VaccineAlertService).
     */
    private function overdueVaccines(): int
    {
        $today = today()->toDateString();

        return Pet::query()->where('status', PetStatus::Activo)->whereHas('vaccineApplications', fn (Builder $query) => $query->whereDate('next_dose_date', '<', $today))
            ->with('vaccineApplications.vaccine')->get()
            ->sum(fn (Pet $pet): int => collect($this->vaccineAlerts->forPet($pet))->where('next_dose_date', '<', $today)->count());
    }

    private function cashDifferences(): int
    {
        return CashSession::query()->where('status', CashSessionStatus::Cerrada)->where('closed_at', '>=', now()->subDays(30))
            ->where(fn (Builder $query) => $query->where('difference', '!=', 0)->orWhere('difference_usd', '!=', 0))->count();
    }
}
