<?php

namespace App\Enums;

/**
 * Every action the system records in the audit log. Values are persisted, so they must never be renamed.
 */
enum AuditAction: string
{
    case LoginSucceeded = 'login_succeeded';
    case LoginFailed = 'login_failed';
    case LoginDeactivated = 'login_deactivated';
    case PasswordChanged = 'password_changed';
    case PasswordReset = 'password_reset';

    case Created = 'created';
    case Updated = 'updated';
    case StatusChanged = 'status_changed';
    case TemporaryPasswordAssigned = 'temporary_password_assigned';

    case Create = 'create';
    case Update = 'update';
    case Status = 'status';
    case Activate = 'activate';
    case Deactivate = 'deactivate';
    case Transfer = 'transfer';
    case PetPhotoUploaded = 'pet_photo_uploaded';
    case PetPhotoPrimaryChanged = 'pet_photo_primary_changed';
    case PetPhotoDeleted = 'pet_photo_deleted';
    case ClinicUpdated = 'clinic_updated';

    case Reschedule = 'reschedule';
    case Cancel = 'cancel';
    case Arrival = 'arrival';

    case ConsultationCreated = 'consultation_created';
    case ConsultationUpdated = 'consultation_updated';
    case ConsultationClosed = 'consultation_closed';
    case NoteCreated = 'note_created';
    case ServicesUpdated = 'services_updated';
    case BackgroundCreated = 'background_created';
    case AttachmentUploaded = 'attachment_uploaded';
    case AttachmentVoided = 'attachment_voided';
    case TreatmentCreated = 'treatment_created';
    case AllergyOverride = 'allergy_override';
    case VaccinationApplied = 'vaccination_applied';
    case VaccineIntervalMissing = 'vaccine_interval_missing';
    case PrescriptionEmailed = 'prescription_emailed';
    case VaccineCardEmailed = 'vaccine_card_emailed';
    case VaccineReminderEmailed = 'vaccine_reminder_emailed';
    case ReceiptEmailed = 'receipt_emailed';

    case CashOpened = 'cash_opened';
    case CashClosed = 'cash_closed';
    case ChargeCreated = 'charge_created';
    case PaymentAdded = 'payment_added';
    case DiscountApplied = 'discount_applied';

    case BackupCreated = 'backup_created';
    case BackupFailed = 'backup_failed';
    case BackupRestored = 'backup_restored';

    public function label(): string
    {
        return match ($this) {
            self::LoginSucceeded => 'Ingreso exitoso',
            self::LoginFailed => 'Ingreso fallido',
            self::LoginDeactivated => 'Ingreso con cuenta desactivada',
            self::PasswordChanged => 'Contraseña cambiada',
            self::PasswordReset => 'Contraseña restablecida',
            self::Created => 'Usuario creado',
            self::Updated => 'Usuario actualizado',
            self::StatusChanged => 'Estado de usuario cambiado',
            self::TemporaryPasswordAssigned => 'Contraseña temporal asignada',
            self::Create => 'Registro',
            self::Update => 'Actualización',
            self::Status => 'Cambio de estado',
            self::Activate => 'Activación',
            self::Deactivate => 'Desactivación',
            self::Transfer => 'Transferencia de mascota',
            self::PetPhotoUploaded => 'Foto de mascota agregada',
            self::PetPhotoPrimaryChanged => 'Foto principal cambiada',
            self::PetPhotoDeleted => 'Foto de mascota eliminada',
            self::ClinicUpdated => 'Datos de la clínica actualizados',
            self::Reschedule => 'Reprogramación de cita',
            self::Cancel => 'Cancelación de cita',
            self::Arrival => 'Registro de llegada',
            self::ConsultationCreated => 'Consulta registrada',
            self::ConsultationUpdated => 'Consulta actualizada',
            self::ConsultationClosed => 'Consulta cerrada',
            self::NoteCreated => 'Nota registrada',
            self::ServicesUpdated => 'Servicios de consulta actualizados',
            self::BackgroundCreated => 'Antecedente registrado',
            self::AttachmentUploaded => 'Adjunto subido',
            self::AttachmentVoided => 'Adjunto anulado',
            self::TreatmentCreated => 'Tratamiento prescrito',
            self::AllergyOverride => 'Prescripción pese a alergia',
            self::VaccinationApplied => 'Vacuna aplicada',
            self::VaccineIntervalMissing => 'Vacuna sin intervalo definido',
            self::PrescriptionEmailed => 'Receta enviada al propietario',
            self::VaccineCardEmailed => 'Carnet de vacunas enviado al propietario',
            self::VaccineReminderEmailed => 'Recordatorio de vacunas enviado al propietario',
            self::ReceiptEmailed => 'Comprobante enviado al propietario',
            self::CashOpened => 'Apertura de caja',
            self::CashClosed => 'Cierre de caja',
            self::ChargeCreated => 'Cobro registrado',
            self::PaymentAdded => 'Pago registrado',
            self::DiscountApplied => 'Descuento aplicado',
            self::BackupCreated => 'Respaldo creado',
            self::BackupFailed => 'Respaldo fallido',
            self::BackupRestored => 'Respaldo restaurado',
        };
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(fn (self $action): array => ['value' => $action->value, 'label' => $action->label()], self::cases());
    }
}
