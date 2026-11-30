<?php

namespace Database\Seeders;

use App\Enums\AdministrationRoute;
use App\Enums\AppointmentStatus;
use App\Enums\BackgroundType;
use App\Enums\CashSessionStatus;
use App\Enums\ConsultationStatus;
use App\Enums\Currency;
use App\Enums\DiagnosisType;
use App\Enums\NoteType;
use App\Enums\PaymentMethod;
use App\Enums\PetStatus;
use App\Enums\Role;
use App\Enums\Sex;
use App\Enums\Species;
use App\Models\Appointment;
use App\Models\BackgroundEntry;
use App\Models\CashCount;
use App\Models\CashSession;
use App\Models\Consultation;
use App\Models\ConsultationNote;
use App\Models\MedicalRecord;
use App\Models\Medication;
use App\Models\Owner;
use App\Models\Pet;
use App\Models\Service;
use App\Models\Treatment;
use App\Models\User;
use App\Models\Vaccine;
use App\Models\VaccineApplication;
use App\Services\AuditLogger;
use App\Services\CashCounter;
use App\Services\ChargeService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/**
 * Realistic demo data across the whole clinic: owners and pets, a week of closed
 * consultations with services, notes and treatments, vaccines due and overdue,
 * today's agenda and queue, and closed cash sessions with denomination counts.
 * Runs once: it does nothing when its marker owner already exists.
 */
class DemoDataSeeder extends Seeder
{
    private const MARKER_CI = '7100001';

    /** @var list<array{0: string, 1: string, 2: string, 3: list<array{0: string, 1: Species, 2: string, 3: Sex, 4: int, 5: string}>}> */
    private const OWNERS = [
        ['María', 'Quispe Mamani', '71000101', [['Rocky', Species::Canino, 'Pastor Alemán', Sex::Macho, 5, 'Negro y fuego']]],
        ['Jorge', 'Flores Choque', '71000102', [['Mishi', Species::Felino, 'Siamés', Sex::Hembra, 3, 'Crema'], ['Bruno', Species::Canino, 'Labrador', Sex::Macho, 7, 'Dorado']]],
        ['Ana', 'Gutiérrez Rojas', '71000103', [['Canela', Species::Canino, 'Cocker Spaniel', Sex::Hembra, 4, 'Café']]],
        ['Luis', 'Condori Huanca', '71000104', [['Max', Species::Canino, 'Mestizo', Sex::Macho, 2, 'Blanco con manchas'], ['Pelusa', Species::Felino, 'Persa', Sex::Hembra, 6, 'Gris']]],
        ['Patricia', 'Vargas Soliz', '71000105', [['Kira', Species::Canino, 'Husky Siberiano', Sex::Hembra, 3, 'Gris y blanco']]],
        ['Roberto', 'Mendoza Arce', '71000106', [['Tom', Species::Felino, 'Mestizo', Sex::Macho, 8, 'Atigrado'], ['Coco', Species::Ave, 'Loro amazónico', Sex::Macho, 12, 'Verde']]],
        ['Daniela', 'Torrez Paz', '71000107', [['Nala', Species::Canino, 'Golden Retriever', Sex::Hembra, 1, 'Dorado claro']]],
        ['Fernando', 'Rocha Limachi', '71000108', [['Thor', Species::Canino, 'Rottweiler', Sex::Macho, 10, 'Negro y fuego'], ['Luna', Species::Felino, 'Angora', Sex::Hembra, 2, 'Blanco']]],
    ];

    /** @var list<array{0: string, 1: string, 2: string, 3: string}> reason, anamnesis, diagnosis, services */
    private const CASES = [
        ['Control anual', 'Sin síntomas. Come y juega con normalidad.', 'Paciente sano', 'Consulta de control'],
        ['Vómitos desde ayer', 'Tres episodios de vómito, comió basura en la calle.', 'Gastroenteritis aguda', 'Consulta general'],
        ['Cojera en pata trasera', 'Cojea desde hace dos días tras saltar del sillón.', 'Esguince de tarso', 'Consulta general|Radiografía'],
        ['Picazón y caída de pelo', 'Se rasca mucho en el lomo, caída de pelo en parches.', 'Dermatitis alérgica por pulgas', 'Consulta general|Baño medicado'],
        ['Herida en la oreja', 'Pelea con otro perro, herida sangrante.', 'Laceración de pabellón auricular', 'Curación'],
        ['Vacunación y desparasitación', 'Al día con alimentación, sin síntomas.', 'Paciente sano, se aplica vacuna', 'Vacunación|Desparasitación'],
        ['Decaimiento y fiebre', 'No quiere comer desde hace dos días.', 'Síndrome febril en estudio', 'Consulta general|Laboratorio'],
    ];

    public function run(ChargeService $charges, AuditLogger $audit, CashCounter $counter): void
    {
        if (Owner::query()->where('ci', self::MARKER_CI)->exists()) {
            $this->command?->info('Los datos demo ya existen; no se agregó nada.');

            return;
        }

        $vets = User::query()->where('role', Role::Veterinario)->where('is_active', true)->orderBy('id')->get();
        $cashier = User::query()->where('role', Role::Recepcionista)->where('is_active', true)->orderBy('id')->first();
        $services = Service::query()->where('is_active', true)->get()->keyBy('name');
        if ($vets->isEmpty() || $cashier === null || $services->isEmpty() || Vaccine::query()->doesntExist()) {
            $this->command?->error('Faltan usuarios demo o catálogos: corre primero DemoUsersSeeder y los seeders de catálogos.');

            return;
        }

        $pets = $this->ownersAndPets();
        $this->backgrounds($pets, $vets->first());
        $this->vaccines($pets, $vets->first());

        $canUseCash = CashSession::query()->where('user_id', $cashier->id)->where('status', 'abierta')->doesntExist();
        if (! $canUseCash) {
            $this->command?->warn("{$cashier->name} tiene una caja abierta: se omiten los cobros y cierres de días anteriores.");
        }

        $realToday = today();
        $caseIndex = 0;
        foreach (range(6, 1) as $daysAgo) {
            $day = $realToday->copy()->subDays($daysAgo);
            Carbon::setTestNow($day->copy()->setTime(8, 30));
            $session = $canUseCash ? $this->openCash($cashier, $counter, withDollars: $daysAgo === 3) : null;
            $closedToday = [];
            foreach (range(0, 1 + $daysAgo % 2) as $slot) {
                Carbon::setTestNow($day->copy()->setTime(9 + $slot * 2, 15));
                $closedToday[] = $this->consultation($pets[$caseIndex % count($pets)], $vets[$caseIndex % $vets->count()], self::CASES[$caseIndex % count(self::CASES)], $services, closed: true);
                $caseIndex++;
            }
            if ($session !== null) {
                foreach ($closedToday as $index => $consultation) {
                    Carbon::setTestNow($day->copy()->setTime(10 + $index * 2, 0));
                    $this->charge($charges, $audit, $cashier, $consultation, $index === 1 ? PaymentMethod::Qr : PaymentMethod::Efectivo, partial: $daysAgo === 2 && $index === 0);
                }
                Carbon::setTestNow($day->copy()->setTime(18, 30));
                $this->closeCash($session, $counter, shortBy: $daysAgo === 4 ? 1000 : 0);
            }
        }

        Carbon::setTestNow($realToday->copy()->setTime(8, 0));
        $this->todaysAgenda($pets, $vets, $services);
        Carbon::setTestNow();

        $this->command?->info('Datos demo creados: propietarios, mascotas, consultas, vacunas, agenda de hoy y cajas cerradas.');
    }

    /**
     * @return list<Pet>
     */
    private function ownersAndPets(): array
    {
        $pets = [];
        foreach (self::OWNERS as $index => [$firstName, $lastName, $phone, $ownerPets]) {
            $owner = Owner::query()->create([
                'ci' => (string) ((int) self::MARKER_CI + $index),
                'first_name' => $firstName,
                'last_name' => $lastName,
                'phone' => $phone,
                'address' => 'Av. '.['Arce', 'Busch', 'Ballivián', 'Villazón', 'Montes', 'Saavedra', 'Camacho', 'Perú'][$index].' #'.(100 + $index * 37).', La Paz',
                'email' => mb_strtolower(explode(' ', $lastName)[0]).'.'.mb_strtolower($firstName).'@example.test',
            ]);
            foreach ($ownerPets as [$name, $species, $breed, $sex, $years, $color]) {
                $pet = Pet::query()->create([
                    'owner_id' => $owner->id, 'name' => $name, 'species' => $species, 'breed' => $breed, 'sex' => $sex,
                    'birth_date' => today()->subYears($years)->subDays($index * 11)->toDateString(), 'color' => $color,
                    'distinguishing_marks' => null, 'is_sterilized' => $years > 3, 'status' => PetStatus::Activo,
                ]);
                MedicalRecord::query()->create(['pet_id' => $pet->id, 'notes' => null]);
                $pets[] = $pet;
            }
        }

        $deceased = end($pets);
        $deceased->update(['status' => PetStatus::Fallecido, 'status_date' => today()->subDays(20)->toDateString(), 'status_reason' => 'Insuficiencia renal crónica']);

        return array_values(array_filter($pets, fn (Pet $pet): bool => $pet->status === PetStatus::Activo && in_array($pet->species, [Species::Canino, Species::Felino], true)));
    }

    /**
     * @param  list<Pet>  $pets
     */
    private function backgrounds(array $pets, User $vet): void
    {
        BackgroundEntry::query()->create(['pet_id' => $pets[0]->id, 'vet_id' => $vet->id, 'type' => BackgroundType::Alergia, 'description' => 'Alergia a la amoxicilina: urticaria generalizada.']);
        BackgroundEntry::query()->create(['pet_id' => $pets[2]->id, 'vet_id' => $vet->id, 'type' => BackgroundType::EnfermedadCronica, 'description' => 'Hipotiroidismo en tratamiento con levotiroxina.']);
        BackgroundEntry::query()->create(['pet_id' => $pets[4]->id, 'vet_id' => $vet->id, 'type' => BackgroundType::Antecedente, 'description' => 'Castración en 2024 sin complicaciones.']);
    }

    /**
     * Applications with boosters overdue, due this week and later, so the alerts have content.
     *
     * @param  list<Pet>  $pets
     */
    private function vaccines(array $pets, User $vet): void
    {
        foreach ($pets as $index => $pet) {
            $vaccine = Vaccine::query()->whereJsonContains('species', $pet->species->value)->where('product_type', 'vacuna')->orderBy('id')->skip($index % 2)->first()
                ?? Vaccine::query()->whereJsonContains('species', $pet->species->value)->first();
            if ($vaccine === null) {
                continue;
            }
            $nextDoseOffset = [-12, -3, 0, 2, 5, 25, 60][$index % 7];
            VaccineApplication::query()->create([
                'pet_id' => $pet->id, 'vaccine_id' => $vaccine->id, 'consultation_id' => null,
                'lot_number' => 'LOT-'.(4100 + $index * 7), 'applied_at' => today()->addDays($nextDoseOffset - $vaccine->interval_days)->toDateString(),
                'dose_number' => 1, 'next_dose_date' => today()->addDays($nextDoseOffset)->toDateString(),
                'scheme_complete' => false, 'vet_id' => $vet->id, 'notes' => null,
            ]);
        }
    }

    /**
     * @param  array{0: string, 1: string, 2: string, 3: string}  $case
     * @param  Collection<string, Service>  $services
     */
    private function consultation(Pet $pet, User $vet, array $case, Collection $services, bool $closed, ?Appointment $appointment = null): Consultation
    {
        [$reason, $anamnesis, $diagnosis, $serviceNames] = $case;
        $weight = $pet->species === Species::Felino ? 4.2 : 18.5;
        $consultation = Consultation::query()->create([
            'pet_id' => $pet->id, 'appointment_id' => $appointment?->id, 'vet_id' => $vet->id,
            'status' => $closed ? ConsultationStatus::Cerrada : ConsultationStatus::Abierta,
            'reason' => $reason, 'anamnesis' => $anamnesis, 'weight' => $weight, 'temperature' => 38.6,
            'heart_rate' => $pet->species === Species::Felino ? 160 : 95, 'respiratory_rate' => 24,
            'physical_exam' => 'Mucosas rosadas, hidratación adecuada, ganglios normales.',
            'diagnosis' => $diagnosis, 'diagnosis_type' => DiagnosisType::Presuntivo,
            'closed_at' => $closed ? now() : null,
        ]);
        $pet->update(['current_weight' => $weight]);

        foreach (explode('|', $serviceNames) as $serviceName) {
            $service = $services->get($serviceName);
            if ($service !== null) {
                $consultation->services()->create(['service_id' => $service->id, 'quantity' => 1]);
            }
        }

        if ($closed && $consultation->id % 2 === 0) {
            $medication = Medication::query()->where('active_ingredient', 'Meloxicam')->first();
            Treatment::query()->create([
                'consultation_id' => $consultation->id, 'medication_id' => $medication?->id, 'medication_name' => $medication?->commercial_name ?? 'Meloxicam',
                'dose_mg' => round($weight * 0.1, 2), 'dose_volume' => null, 'volume_unit' => null, 'route' => AdministrationRoute::Oral,
                'frequency' => 'Cada 24 horas', 'duration_days' => 5, 'instructions' => 'Administrar con comida.',
                'is_manual' => $medication === null, 'allergy_confirmed' => false, 'vet_id' => $vet->id,
            ]);
            ConsultationNote::query()->create(['consultation_id' => $consultation->id, 'vet_id' => $vet->id, 'type' => NoteType::Evolucion,
                'body' => 'Control telefónico: el propietario refiere mejoría y buen apetito.']);
        }

        return $consultation;
    }

    private function charge(ChargeService $charges, AuditLogger $audit, User $cashier, Consultation $consultation, PaymentMethod $method, bool $partial): void
    {
        $items = $consultation->services()->get()->map(fn ($item): array => ['service_id' => $item->service_id, 'quantity' => $item->quantity])->all();
        $total = $consultation->services()->with('service')->get()->sum(fn ($item): float => (float) $item->service->price * $item->quantity);
        $charges->create([
            'consultation_id' => $consultation->id,
            'items' => $items,
            'payment' => ['method' => $method->value, 'amount' => number_format($partial ? $total / 2 : $total, 2, '.', '')],
        ], $cashier, $audit);
    }

    private function openCash(User $cashier, CashCounter $counter, bool $withDollars): CashSession
    {
        $bob = $counter->count(Currency::Bob, ['100' => 2, '50' => 2, '20' => 5, '10' => 4, '5' => 6, '1' => 10]);
        $usd = $withDollars ? $counter->count(Currency::Usd, ['20' => 3, '10' => 2]) : null;
        $session = CashSession::query()->create([
            'user_id' => $cashier->id, 'status' => CashSessionStatus::Abierta, 'opened_at' => now(),
            'opening_amount' => Currency::formatCents($bob['cents']), 'opening_amount_usd' => $usd === null ? null : Currency::formatCents($usd['cents']),
            'cash_payments_total' => '0.00', 'expected_cash' => Currency::formatCents($bob['cents']),
        ]);
        $counter->store($session, CashCount::STAGE_OPENING, Currency::Bob, $bob['rows']);
        if ($usd !== null) {
            $counter->store($session, CashCount::STAGE_OPENING, Currency::Usd, $usd['rows']);
        }

        return $session;
    }

    /**
     * Closes the session counting exactly the expected cash, optionally short by some cents.
     */
    private function closeCash(CashSession $session, CashCounter $counter, int $shortBy): void
    {
        $session->refresh();
        $expected = (int) round((float) $session->expected_cash * 100);
        $bob = $counter->count(Currency::Bob, $this->split($expected - $shortBy, Currency::Bob));
        $usd = $session->hasDollars() ? $counter->count(Currency::Usd, $this->split((int) round((float) $session->opening_amount_usd * 100), Currency::Usd)) : null;
        $session->update([
            'status' => CashSessionStatus::Cerrada, 'closed_at' => now(),
            'counted_cash' => Currency::formatCents($bob['cents']), 'difference' => Currency::formatCents($bob['cents'] - $expected),
            'counted_cash_usd' => $usd === null ? null : Currency::formatCents($usd['cents']), 'difference_usd' => $usd === null ? null : '0.00',
            'justification' => $shortBy > 0 ? 'Faltante de Bs '.Currency::formatCents($shortBy).': vuelto entregado de más a un cliente.' : null,
        ]);
        $counter->store($session, CashCount::STAGE_CLOSING, Currency::Bob, $bob['rows']);
        if ($usd !== null) {
            $counter->store($session, CashCount::STAGE_CLOSING, Currency::Usd, $usd['rows']);
        }
    }

    /**
     * @return array<string, int>
     */
    private function split(int $cents, Currency $currency): array
    {
        $counts = [];
        foreach ($currency->denominationCents() as $denomination) {
            $quantity = intdiv($cents, $denomination);
            if ($quantity > 0) {
                $counts[Currency::formatCents($denomination)] = $quantity;
                $cents -= $quantity * $denomination;
            }
        }

        return $counts;
    }

    /**
     * Today: scheduled appointments, patients waiting in the queue, one consultation in progress
     * and closed consultations still pending charge at the cash register.
     *
     * @param  list<Pet>  $pets
     * @param  Collection<int, User>  $vets
     * @param  Collection<string, Service>  $services
     */
    private function todaysAgenda(array $pets, Collection $vets, Collection $services): void
    {
        $slots = [['09:00', AppointmentStatus::Atendida], ['09:30', AppointmentStatus::Atendida], ['10:00', AppointmentStatus::EnEspera],
            ['10:30', AppointmentStatus::EnEspera], ['11:00', AppointmentStatus::Programada], ['15:00', AppointmentStatus::Programada],
            ['16:00', AppointmentStatus::Programada], ['16:30', AppointmentStatus::Cancelada]];
        foreach ($slots as $index => [$time, $status]) {
            $pet = $pets[($index + 3) % count($pets)];
            $vet = $vets[$index % $vets->count()];
            $appointment = Appointment::query()->create([
                'pet_id' => $pet->id, 'vet_id' => $vet->id, 'scheduled_date' => today()->toDateString(), 'scheduled_time' => $time,
                'reason' => self::CASES[$index % count(self::CASES)][0], 'status' => $status,
                'arrived_at' => in_array($status, [AppointmentStatus::EnEspera, AppointmentStatus::Atendida], true) ? today()->setTimeFromTimeString($time)->subMinutes(10) : null,
                'is_walk_in' => false, 'cancellation_reason' => $status === AppointmentStatus::Cancelada ? 'El propietario no puede asistir.' : null,
            ]);
            if ($status === AppointmentStatus::Atendida) {
                $this->consultation($pet, $vet, self::CASES[($index + 1) % count(self::CASES)], $services, closed: true, appointment: $appointment);
            }
        }

        foreach ([['10:00', 1], ['11:30', 2], ['12:00', 3]] as [$time, $offset]) {
            Appointment::query()->create([
                'pet_id' => $pets[($offset + 5) % count($pets)]->id, 'vet_id' => $vets[$offset % $vets->count()]->id,
                'scheduled_date' => today()->addDays($offset)->toDateString(), 'scheduled_time' => $time,
                'reason' => 'Control de seguimiento', 'status' => AppointmentStatus::Programada, 'arrived_at' => null, 'is_walk_in' => false, 'cancellation_reason' => null,
            ]);
        }

        $this->consultation($pets[1], $vets->first(), self::CASES[2], $services, closed: false);
    }
}
