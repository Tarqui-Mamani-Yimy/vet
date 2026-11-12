/**
 * Role-based permission matrix for the demo.
 * Source: requisitos.md (Acta de Reunión Inicial, sections 3-9).
 * Every permission traces back to its user requirements (RU-*) and business rules (RN-*).
 */

export type Role = 'administrador' | 'veterinario' | 'recepcionista';

export const ROLES: Record<Role, { label: string; code: string; description: string; icon: string }> = {
  administrador: {
    label: 'Administrador',
    code: 'C-01',
    description: 'Administra cuentas, roles, catálogos, reportes y auditoría.',
    icon: 'admin_panel_settings',
  },
  veterinario: {
    label: 'Médico Veterinario',
    code: 'C-02',
    description: 'Gestiona la historia clínica, consultas, tratamientos y vacunas.',
    icon: 'stethoscope',
  },
  recepcionista: {
    label: 'Recepcionista',
    code: 'C-03',
    description: 'Registra propietarios y mascotas, agenda citas, organiza la cola y cobra.',
    icon: 'support_agent',
  },
};

export type PermissionModule =
  | 'Seguridad y Auditoría'
  | 'Catálogos'
  | 'Reportes'
  | 'Propietarios y Pacientes'
  | 'Citas y Atención'
  | 'Historia Clínica'
  | 'Tratamientos'
  | 'Vacunación'
  | 'Cobros';

export type Permission =
  | 'users.manage'
  | 'audit.view'
  | 'clinic.settings'
  | 'catalog.view'
  | 'catalog.vaccines.manage'
  | 'catalog.medicines.manage'
  | 'catalog.services.manage'
  | 'dashboard.view'
  | 'reports.view'
  | 'reports.export'
  | 'patients.search'
  | 'owners.manage'
  | 'pets.manage'
  | 'pets.transfer'
  | 'appointments.manage'
  | 'queue.checkin'
  | 'queue.view'
  | 'clinical.view'
  | 'clinical.consult.create'
  | 'clinical.evolution.create'
  | 'clinical.background.edit'
  | 'clinical.attachments'
  | 'patient.decease'
  | 'treatment.prescribe'
  | 'prescription.print'
  | 'vaccines.apply'
  | 'vaccines.alerts.view'
  | 'vaccines.certificate'
  | 'vaccines.due.view'
  | 'billing.manage'
  | 'cash.history';

export interface PermissionDefinition {
  key: Permission;
  label: string;
  module: PermissionModule;
  requirements: string[];
  rules: string[];
  roles: Role[];
}

export const PERMISSIONS: PermissionDefinition[] = [
  { key: 'users.manage', label: 'Crear, editar, activar/desactivar usuarios y asignar roles', module: 'Seguridad y Auditoría', requirements: ['RU-ADM-01', 'RU-ADM-02', 'RU-SIS-01'], rules: [], roles: ['administrador'] },
  { key: 'audit.view', label: 'Consultar la bitácora de operaciones críticas', module: 'Seguridad y Auditoría', requirements: ['RU-ADM-06', 'RU-SIS-03'], rules: [], roles: ['administrador'] },
  { key: 'clinic.settings', label: 'Configurar datos de la clínica (nombre, NIT, dirección, logo)', module: 'Seguridad y Auditoría', requirements: ['RU-ADM-10'], rules: [], roles: ['administrador'] },

  { key: 'catalog.view', label: 'Consultar catálogos de vacunas, medicamentos y servicios', module: 'Catálogos', requirements: ['RU-ADM-03', 'RU-ADM-04', 'RU-ADM-05'], rules: [], roles: ['administrador', 'veterinario', 'recepcionista'] },
  { key: 'catalog.vaccines.manage', label: 'Gestionar catálogo de vacunas y antiparasitarios', module: 'Catálogos', requirements: ['RU-ADM-03'], rules: ['RN-06'], roles: ['administrador'] },
  { key: 'catalog.medicines.manage', label: 'Gestionar catálogo de medicamentos (dosis mg/kg)', module: 'Catálogos', requirements: ['RU-ADM-04'], rules: [], roles: ['administrador'] },
  { key: 'catalog.services.manage', label: 'Gestionar catálogo de servicios y tarifas', module: 'Catálogos', requirements: ['RU-ADM-05'], rules: [], roles: ['administrador'] },

  { key: 'dashboard.view', label: 'Ver panel de inicio con indicadores del día', module: 'Reportes', requirements: ['RU-ADM-09'], rules: [], roles: ['administrador', 'veterinario', 'recepcionista'] },
  { key: 'reports.view', label: 'Reportes de atenciones y vacunas aplicadas', module: 'Reportes', requirements: ['RU-ADM-07', 'RU-ADM-08'], rules: [], roles: ['administrador'] },
  { key: 'reports.export', label: 'Exportar reportes a PDF y Excel', module: 'Reportes', requirements: ['RU-ADM-11'], rules: [], roles: ['administrador'] },

  { key: 'patients.search', label: 'Buscar propietarios y mascotas por CI, nombre o teléfono', module: 'Propietarios y Pacientes', requirements: ['RU-REC-03'], rules: [], roles: ['administrador', 'veterinario', 'recepcionista'] },
  { key: 'owners.manage', label: 'Registrar y actualizar propietarios', module: 'Propietarios y Pacientes', requirements: ['RU-REC-01', 'RU-REC-04'], rules: ['RN-02'], roles: ['administrador', 'recepcionista'] },
  { key: 'pets.manage', label: 'Registrar y actualizar mascotas', module: 'Propietarios y Pacientes', requirements: ['RU-REC-02', 'RU-REC-04'], rules: ['RN-01'], roles: ['administrador', 'recepcionista'] },
  { key: 'pets.transfer', label: 'Transferir una mascota a otro propietario', module: 'Propietarios y Pacientes', requirements: ['RU-REC-10'], rules: ['RN-01'], roles: ['administrador', 'recepcionista'] },

  { key: 'appointments.manage', label: 'Agendar, reprogramar y cancelar citas', module: 'Citas y Atención', requirements: ['RU-REC-05', 'RU-REC-06'], rules: ['RN-05', 'RN-08'], roles: ['administrador', 'recepcionista'] },
  { key: 'queue.checkin', label: 'Registrar llegada y ubicar en la cola de atención', module: 'Citas y Atención', requirements: ['RU-REC-07'], rules: ['RN-08'], roles: ['administrador', 'recepcionista'] },
  { key: 'queue.view', label: 'Ver agenda y cola de pacientes del día', module: 'Citas y Atención', requirements: ['RU-VET-10', 'RU-REC-07'], rules: [], roles: ['administrador', 'veterinario', 'recepcionista'] },

  { key: 'clinical.view', label: 'Consultar historia clínica completa', module: 'Historia Clínica', requirements: ['RU-VET-01'], rules: [], roles: ['veterinario'] },
  { key: 'clinical.consult.create', label: 'Registrar consulta y diagnóstico (peso obligatorio)', module: 'Historia Clínica', requirements: ['RU-VET-02'], rules: ['RN-03', 'RN-04', 'RN-08', 'RN-09'], roles: ['veterinario'] },
  { key: 'clinical.evolution.create', label: 'Registrar notas de evolución y aclaratorias', module: 'Historia Clínica', requirements: ['RU-VET-03'], rules: ['RN-04'], roles: ['veterinario'] },
  { key: 'clinical.background.edit', label: 'Registrar alergias y antecedentes', module: 'Historia Clínica', requirements: ['RU-VET-08'], rules: [], roles: ['veterinario'] },
  { key: 'clinical.attachments', label: 'Adjuntar laboratorio, radiografías y ecografías', module: 'Historia Clínica', requirements: ['RU-VET-12'], rules: [], roles: ['veterinario'] },
  { key: 'patient.decease', label: 'Registrar baja o fallecimiento del paciente', module: 'Historia Clínica', requirements: ['RU-VET-11'], rules: ['RN-08'], roles: ['veterinario'] },

  { key: 'treatment.prescribe', label: 'Prescribir tratamientos con cálculo de dosis por peso', module: 'Tratamientos', requirements: ['RU-VET-04', 'RU-VET-05'], rules: ['RN-03', 'RN-07', 'RN-09'], roles: ['veterinario'] },
  { key: 'prescription.print', label: 'Imprimir receta médica', module: 'Tratamientos', requirements: ['RU-VET-09'], rules: [], roles: ['veterinario'] },

  { key: 'vaccines.apply', label: 'Registrar vacunas y desparasitaciones', module: 'Vacunación', requirements: ['RU-VET-06'], rules: ['RN-03', 'RN-06', 'RN-08'], roles: ['veterinario'] },
  { key: 'vaccines.alerts.view', label: 'Ver alertas de refuerzos vencidos en la ficha', module: 'Vacunación', requirements: ['RU-VET-07'], rules: [], roles: ['veterinario'] },
  { key: 'vaccines.certificate', label: 'Emitir carnet o certificado de vacunación', module: 'Vacunación', requirements: ['RU-VET-13'], rules: [], roles: ['veterinario'] },
  { key: 'vaccines.due.view', label: 'Listar vacunas próximas a vencer para contactar propietarios', module: 'Vacunación', requirements: ['RU-REC-08'], rules: [], roles: ['recepcionista'] },

  { key: 'billing.manage', label: 'Registrar cobro de servicios prestados y operaciones de caja', module: 'Cobros', requirements: ['RU-REC-09', 'RU-REC-11', 'RU-REC-12'], rules: ['RN-11', 'RN-12'], roles: ['recepcionista'] },
  { key: 'cash.history', label: 'Consultar historial de cierres de caja y arqueos', module: 'Cobros', requirements: ['RU-REC-12'], rules: ['RN-12'], roles: ['administrador'] },
];

export const BUSINESS_RULES: Record<string, string> = {
  'RN-01': 'Toda mascota debe estar vinculada a un único propietario registrado en el sistema.',
  'RN-02': 'El número de CI de cada propietario debe ser único e irrepetible.',
  'RN-03': 'Solo el usuario con rol de Médico Veterinario puede registrar diagnósticos, prescribir tratamientos y registrar aplicación de vacunas.',
  'RN-04': 'Una consulta cerrada no puede modificarse; cualquier corrección se registra como nota aclaratoria.',
  'RN-05': 'No se pueden asignar dos citas al mismo médico veterinario en la misma fecha y hora.',
  'RN-06': 'La fecha de la próxima dosis se calcula según el intervalo definido para la vacuna, y solo se pueden aplicar vacunas compatibles con la especie del paciente.',
  'RN-07': 'No se puede prescribir un medicamento al que el paciente tenga alergia registrada sin la confirmación explícita del médico veterinario.',
  'RN-08': 'Un paciente en estado "Fallecido" no puede recibir nuevas citas, consultas ni vacunas.',
  'RN-09': 'El peso del paciente es obligatorio en cada consulta, ya que se utiliza para el cálculo de dosis.',
  'RN-10': 'El tipo de cambio Bs/USD se obtiene de la API de Binance P2P como referencia de mercado y es solo informativo: no modifica automáticamente las tarifas ni los cobros, que se registran en bolivianos.',
  'RN-11': 'Solo se pueden registrar cobros si el recepcionista tiene una caja abierta, y cada recepcionista puede tener una sola caja abierta a la vez.',
  'RN-12': 'Al cerrar la caja, el sistema compara el efectivo contado con el esperado (monto inicial más cobros en efectivo); toda diferencia debe justificarse y una caja cerrada no puede reabrirse ni modificarse.',
};

const PERMISSIONS_BY_KEY = new Map(PERMISSIONS.map((permission) => [permission.key, permission]));

export function can(role: Role | null, permission: Permission): boolean {
  if (!role) {
    return false;
  }

  return PERMISSIONS_BY_KEY.get(permission)?.roles.includes(role) ?? false;
}

export function getPermission(permission: Permission): PermissionDefinition | undefined {
  return PERMISSIONS_BY_KEY.get(permission);
}

export type AppView =
  | 'dashboard'
  | 'agenda'
  | 'cola'
  | 'directorio'
  | 'expediente'
  | 'vacunas/pendientes'
  | 'farmacia'
  | 'caja'
  | 'caja/historial'
  | 'tipo-cambio'
  | 'facturacion'
  | 'usuarios'
  | 'catalogos'
  | 'bitacora'
  | 'reportes'
  | 'permisos';

/**
 * Navigation entries. A view is visible when the role holds ANY of its permissions.
 * 'permisos' has no permission: every role can inspect the matrix (demo purpose).
 */
export const VIEW_ACCESS: { id: AppView; label: string; icon: string; section: 'Operación' | 'Administración' | 'Demo'; anyOf: Permission[] }[] = [
  { id: 'dashboard', label: 'Panel de Inicio', icon: 'grid_view', section: 'Operación', anyOf: ['dashboard.view'] },
  { id: 'agenda', label: 'Agenda y Cola', icon: 'calendar_month', section: 'Operación', anyOf: ['appointments.manage', 'queue.view'] },
  { id: 'cola', label: 'Cola de Atención', icon: 'format_list_numbered', section: 'Operación', anyOf: ['queue.view'] },
  { id: 'directorio', label: 'Propietarios y Mascotas', icon: 'pets', section: 'Operación', anyOf: ['patients.search'] },
  { id: 'expediente', label: 'Historia Clínica y Vacunas', icon: 'medical_services', section: 'Operación', anyOf: ['clinical.view'] },
  { id: 'vacunas/pendientes', label: 'Vacunas Pendientes', icon: 'event_upcoming', section: 'Operación', anyOf: [] },
  { id: 'farmacia', label: 'Medicamentos', icon: 'vaccines', section: 'Operación', anyOf: ['catalog.view'] },
  { id: 'caja', label: 'Caja', icon: 'point_of_sale', section: 'Operación', anyOf: ['billing.manage'] },
  { id: 'tipo-cambio', label: 'Tipo de Cambio', icon: 'currency_exchange', section: 'Operación', anyOf: [] },
  { id: 'usuarios', label: 'Usuarios y Roles', icon: 'manage_accounts', section: 'Administración', anyOf: ['users.manage'] },
  { id: 'catalogos', label: 'Catálogos', icon: 'inventory_2', section: 'Administración', anyOf: ['catalog.vaccines.manage', 'catalog.medicines.manage', 'catalog.services.manage'] },
  { id: 'caja/historial', label: 'Historial de Cierres', icon: 'history_edu', section: 'Administración', anyOf: ['cash.history'] },
  { id: 'reportes', label: 'Reportes', icon: 'monitoring', section: 'Administración', anyOf: ['reports.view'] },
  { id: 'bitacora', label: 'Bitácora de Auditoría', icon: 'history', section: 'Administración', anyOf: ['audit.view'] },
  { id: 'permisos', label: 'Matriz de Permisos', icon: 'verified_user', section: 'Demo', anyOf: [] },
];

export function canAccessView(role: Role | null, view: AppView): boolean {
  const entry = VIEW_ACCESS.find((item) => item.id === view);
  if (!entry || !role) {
    return false;
  }

  return entry.anyOf.length === 0 || entry.anyOf.some((permission) => can(role, permission));
}

