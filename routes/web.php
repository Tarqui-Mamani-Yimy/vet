<?php

use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\Auth\AuthenticationController;
use App\Http\Controllers\Auth\PasswordRecoveryController;
use App\Http\Controllers\CashController;
use App\Http\Controllers\ClinicalHistoryController;
use App\Http\Controllers\ClinicSettingsController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\MedicationController;
use App\Http\Controllers\OwnerController;
use App\Http\Controllers\PendingVaccinationController;
use App\Http\Controllers\PetController;
use App\Http\Controllers\PetPhotoController;
use App\Http\Controllers\PrescriptionController;
use App\Http\Controllers\Profile\PasswordController;
use App\Http\Controllers\QueueController;
use App\Http\Controllers\ReportsController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\ServiceCatalogController;
use App\Http\Controllers\TreatmentController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\VaccinationController;
use App\Http\Controllers\VaccineCatalogController;
use App\Jobs\SendPasswordResetLink;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthenticationController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticationController::class, 'store'])->middleware('throttle:login')->name('login.store');
    Route::get('/password/forgot', [PasswordRecoveryController::class, 'create'])->name('password.forgot');
    Route::post('/password/forgot', [PasswordRecoveryController::class, 'sendLink'])->middleware('throttle:password-forgot')->name('password.forgot.send');
    Route::get('/password/reset/{recovery}/{token}', [PasswordRecoveryController::class, 'edit'])->where('recovery', '[0-9]{1,18}')->where('token', '[A-Za-z0-9]{'.SendPasswordResetLink::TOKEN_LENGTH.'}')->name('password.reset');
    Route::post('/password/reset', [PasswordRecoveryController::class, 'reset'])->middleware('throttle:password-reset')->name('password.reset.update');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthenticationController::class, 'destroy'])->name('logout');
    Route::middleware('password.change')->group(function () {
        Route::get('/', fn () => redirect()->route('dashboard'))->name('home');
        Route::get('/dashboard', DashboardController::class)->name('dashboard');
        Route::get('/buscar', SearchController::class)->name('search');
        Route::get('/directorio', [OwnerController::class, 'index'])->name('directorio');
        Route::get('/propietarios/{owner}', [OwnerController::class, 'show'])->name('owners.show');
        Route::get('/agenda', [AppointmentController::class, 'index'])->name('agenda');
        Route::get('/citas/horarios-disponibles', [AppointmentController::class, 'availableSlots'])->name('appointments.available-slots');
        Route::get('/cola', [QueueController::class, 'index'])->name('queue');
        Route::get('/mascotas/{pet}/fotos/{photo}', [PetPhotoController::class, 'show'])->name('pets.photos.show');
        Route::middleware('role:administrador,recepcionista')->group(function () {
            Route::post('/propietarios', [OwnerController::class, 'store'])->name('owners.store');
            Route::put('/propietarios/{owner}', [OwnerController::class, 'update'])->name('owners.update');
            Route::post('/propietarios/{owner}/mascotas', [PetController::class, 'store'])->name('pets.store');
            Route::put('/mascotas/{pet}', [PetController::class, 'update'])->name('pets.update');
            Route::post('/mascotas/{pet}/transferir', [PetController::class, 'transfer'])->name('pets.transfer');
            Route::post('/mascotas/{pet}/fotos', [PetPhotoController::class, 'store'])->name('pets.photos.store');
            Route::patch('/mascotas/{pet}/fotos/{photo}/principal', [PetPhotoController::class, 'setPrimary'])->name('pets.photos.primary');
            Route::delete('/mascotas/{pet}/fotos/{photo}', [PetPhotoController::class, 'destroy'])->name('pets.photos.destroy');
            Route::post('/citas', [AppointmentController::class, 'store'])->name('appointments.store');
            Route::put('/citas/{appointment}', [AppointmentController::class, 'reschedule'])->name('appointments.reschedule');
            Route::post('/citas/{appointment}/cancelar', [AppointmentController::class, 'cancel'])->name('appointments.cancel');
            Route::post('/citas/{appointment}/llegada', [AppointmentController::class, 'arrival'])->name('appointments.arrival');
            Route::post('/atencion-sin-cita', [AppointmentController::class, 'walkIn'])->name('appointments.walk-in');
            Route::post('/mascotas/{pet}/vacunas/recordatorio', [VaccinationController::class, 'emailReminder'])->name('vaccinations.reminder.email');
        });
        Route::post('/mascotas/{pet}/estado', [PetController::class, 'updateStatus'])->name('pets.status');
        Route::get('/profile/password', [PasswordController::class, 'edit'])->name('profile.password.edit');
        Route::put('/profile/password', [PasswordController::class, 'update'])->name('profile.password.update');

        Route::middleware('role:veterinario')->group(function () {
            Route::get('/expediente', [ClinicalHistoryController::class, 'index'])->name('expediente');
            Route::get('/mascotas/{pet}/historia', [ClinicalHistoryController::class, 'show'])->name('clinical.show');
            Route::post('/mascotas/{pet}/consultas', [ClinicalHistoryController::class, 'store'])->name('consultations.store');
            Route::put('/consultas/{consultation}', [ClinicalHistoryController::class, 'update'])->name('consultations.update');
            Route::post('/consultas/{consultation}/cerrar', [ClinicalHistoryController::class, 'close'])->name('consultations.close');
            Route::post('/consultas/{consultation}/notas', [ClinicalHistoryController::class, 'storeNote'])->name('consultations.notes.store');
            Route::put('/consultas/{consultation}/servicios', [ClinicalHistoryController::class, 'syncServices'])->name('consultations.services.sync');
            Route::post('/mascotas/{pet}/antecedentes', [ClinicalHistoryController::class, 'storeBackground'])->name('background.store');
            Route::post('/consultas/{consultation}/adjuntos', [ClinicalHistoryController::class, 'storeAttachment'])->name('attachments.store');
            Route::get('/adjuntos/{attachment}', [ClinicalHistoryController::class, 'showAttachment'])->name('attachments.show');
            Route::post('/adjuntos/{attachment}/anular', [ClinicalHistoryController::class, 'voidAttachment'])->name('attachments.void');
            Route::get('/mascotas/{pet}/peso', [ClinicalHistoryController::class, 'weightHistory'])->name('clinical.weight');
            Route::get('/consultas/{consultation}/dosis', [TreatmentController::class, 'dose'])->name('treatments.dose');
            Route::post('/consultas/{consultation}/tratamientos', [TreatmentController::class, 'store'])->name('treatments.store');
            Route::get('/mascotas/{pet}/vacunas/proxima-dosis', [VaccinationController::class, 'nextDose'])->name('vaccinations.next-dose');
            Route::post('/mascotas/{pet}/vacunas', [VaccinationController::class, 'store'])->name('vaccinations.store');
        });

        Route::middleware('role:administrador')->group(function () {
            Route::post('/catalogos/servicios', [ServiceCatalogController::class, 'store'])->name('services.store');
            Route::put('/catalogos/servicios/{service}', [ServiceCatalogController::class, 'update'])->name('services.update');
            Route::post('/catalogos/servicios/{service}/estado', [ServiceCatalogController::class, 'status'])->name('services.status');
            Route::post('/catalogos/clinica', [ClinicSettingsController::class, 'update'])->name('clinic.update');
            Route::get('/catalogos', [MedicationController::class, 'index'])->name('catalogos');
            Route::post('/catalogos/medicamentos', [MedicationController::class, 'store'])->name('medications.store');
            Route::put('/catalogos/medicamentos/{medication}', [MedicationController::class, 'update'])->name('medications.update');
            Route::post('/catalogos/medicamentos/{medication}/estado', [MedicationController::class, 'updateStatus'])->name('medications.status');
            Route::post('/catalogos/vacunas', [VaccineCatalogController::class, 'store'])->name('vaccines.store');
            Route::put('/catalogos/vacunas/{vaccine}', [VaccineCatalogController::class, 'update'])->name('vaccines.update');
            Route::post('/catalogos/vacunas/{vaccine}/estado', [VaccineCatalogController::class, 'updateStatus'])->name('vaccines.status');
            Route::get('/usuarios', [UserController::class, 'index'])->name('usuarios');
            Route::post('/usuarios', [UserController::class, 'store'])->name('usuarios.store');
            Route::put('/usuarios/{user}', [UserController::class, 'update'])->name('usuarios.update');
            Route::patch('/usuarios/{user}/status', [UserController::class, 'updateStatus'])->name('usuarios.status');
            Route::put('/usuarios/{user}/password', [UserController::class, 'resetPassword'])->name('usuarios.password');
            Route::get('/bitacora', [AuditLogController::class, 'index'])->name('bitacora');
        });

        Route::middleware('role:recepcionista')->group(function () {
            Route::get('/caja', [CashController::class, 'index'])->name('cash.index');
            Route::post('/caja/abrir', [CashController::class, 'open'])->name('cash.open');
            Route::post('/caja/cerrar', [CashController::class, 'close'])->name('cash.close');
            Route::post('/cobros', [CashController::class, 'charge'])->name('charges.store');
            Route::post('/cobros/{charge}/pagos', [CashController::class, 'payment'])->name('charges.payments.store');
        });
        Route::get('/caja/historial', [CashController::class, 'history'])->middleware('role:administrador')->name('cash.history');
        Route::get('/caja/historial/exportar', [ReportsController::class, 'cashExport'])->middleware('role:administrador')->name('cash.history.export');
        Route::get('/caja/{cashSession}', [CashController::class, 'show'])->middleware('role:administrador,recepcionista')->name('cash.show');
        Route::get('/cobros/{charge}/comprobante', [CashController::class, 'receipt'])->middleware('role:administrador,recepcionista')->name('charges.receipt');
        Route::post('/cobros/{charge}/comprobante/enviar', [CashController::class, 'emailReceipt'])->middleware('role:administrador,recepcionista')->name('charges.receipt.email');
        Route::get('/tipo-cambio', [CashController::class, 'exchange'])->name('exchange.index');
        Route::post('/tipo-cambio/actualizar', [CashController::class, 'refresh'])->name('exchange.refresh');

        Route::middleware('role:administrador')->group(function () {
            Route::get('/reportes', [ReportsController::class, 'index'])->name('reportes');
            Route::get('/reportes/exportar', [ReportsController::class, 'export'])->name('reportes.export');
        });

        Route::middleware('role:administrador,veterinario,recepcionista')->group(function () {
            Route::get('/tratamientos/{treatment}/receta', [PrescriptionController::class, 'show'])->name('prescriptions.show');
            Route::post('/tratamientos/{treatment}/receta/enviar', [PrescriptionController::class, 'email'])->name('prescriptions.email');
            Route::get('/mascotas/{pet}/recetas', [PrescriptionController::class, 'index'])->name('prescriptions.index');
            Route::get('/vacunas/pendientes', [PendingVaccinationController::class, 'index'])->name('vaccinations.pending');
            Route::get('/mascotas/{pet}/carnet-vacunas', [VaccinationController::class, 'card'])->name('vaccinations.card');
            Route::post('/mascotas/{pet}/carnet-vacunas/enviar', [VaccinationController::class, 'emailCard'])->name('vaccinations.card.email');
            Route::get('/vacunas/{application}/certificado', [VaccinationController::class, 'certificate'])->name('vaccinations.certificate');
        });
    });
});
