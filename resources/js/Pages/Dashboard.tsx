import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { SecurityLayout } from '../Components/SecurityLayout';
import {
  DashboardAppointments,
  DashboardAttentions,
  DashboardCash,
  DashboardPendingVaccines,
  PageProps,
} from '../types';
import { formatDate, formatMoney } from '../utils/formatters';
import { useRole } from '../auth/RoleContext';
import { can } from '../auth/permissions';

interface DashboardProps extends PageProps {
  today?: string;
  scope?: 'own' | 'clinic';
  appointments?: DashboardAppointments;
  attentions?: DashboardAttentions;
  pendingVaccines?: DashboardPendingVaccines;
  cash?: DashboardCash | null;
}

function formatLongDate(dateStr?: string): string {
  if (!dateStr) {
    return new Date().toLocaleDateString('es-BO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    return d.toLocaleDateString('es-BO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  return dateStr;
}

/** Uppercases only the first letter ("miércoles, 2 de diciembre…" → "Miércoles, 2 de diciembre…"). */
function capitalizeFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function Dashboard({
  today,
  scope = 'clinic',
  appointments = { total: 0, by_status: [] },
  attentions = { total: 0, closed: 0 },
  pendingVaccines = { overdue: 0, due_today: 0, items: [] },
  cash = null,
}: DashboardProps) {
  const { role } = useRole();
  const isAdmin = role === 'administrador';
  const isVet = role === 'veterinario';
  const isReceptionist = role === 'recepcionista';
  const canViewClinical = can(role, 'clinical.view');

  const totalAppointments = appointments?.total ?? 0;
  const appointmentStatuses = appointments?.by_status ?? [];
  const totalAttentions = attentions?.total ?? 0;
  const closedAttentions = attentions?.closed ?? 0;
  const overdueVaccines = pendingVaccines?.overdue ?? 0;
  const dueTodayVaccines = pendingVaccines?.due_today ?? 0;
  const pendingItems = pendingVaccines?.items ?? [];

  const attentionPercent =
    totalAttentions > 0 ? Math.round((closedAttentions / totalAttentions) * 100) : 0;

  return (
    <SecurityLayout currentView="dashboard">
      <Head title="Panel Clínico - VetCare" />

      <div className="flex flex-col gap-space-lg pb-space-2xl">
        {/* Header / Context Banner */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">
                Operaciones Clínicas Diarias
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
              <span className="text-xs text-on-surface-variant font-medium">VetCare</span>
            </div>
            <h1 className="mt-1 font-display-lg text-display-lg text-on-surface">
              Panel de Control
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-[18px] text-primary">calendar_today</span>
              <span>{capitalizeFirst(formatLongDate(today))}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/agenda"
              className="inline-flex items-center gap-1.5 rounded-xl bg-surface-container px-3.5 py-2 text-sm font-semibold text-on-surface hover:bg-surface-container-high transition-colors shadow-xs"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">calendar_month</span>
              <span>Agenda</span>
            </Link>
            <Link
              href="/cola"
              className="inline-flex items-center gap-1.5 rounded-xl bg-surface-container px-3.5 py-2 text-sm font-semibold text-on-surface hover:bg-surface-container-high transition-colors shadow-xs"
            >
              <span className="material-symbols-outlined text-[18px] text-secondary">groups</span>
              <span>Sala de Espera</span>
            </Link>
            {canViewClinical && (
              <Link
                href="/expediente"
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-sm font-semibold text-on-primary hover:bg-primary-container transition-colors shadow-xs"
              >
                <span className="material-symbols-outlined text-[18px]">folder_shared</span>
                <span>Historias Clínicas</span>
              </Link>
            )}
          </div>
        </div>

        {/* KPI Indicator Cards Grid (S6 & A4) */}
        <div
          className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
            cash !== null ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          }`}
        >
          {/* Card 1: Today's Appointments */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-outline">
                    {scope === 'own' ? 'Mis Citas de Hoy' : 'Citas Programadas Hoy'}
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-display-lg text-display-lg font-bold text-on-surface">
                      {totalAppointments}
                    </span>
                    <span className="text-xs text-on-surface-variant font-medium">citas</span>
                  </div>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-tertiary-fixed text-on-tertiary-fixed">
                  <span className="material-symbols-outlined text-[26px]">event_available</span>
                </div>
              </div>

              {/* Status pills breakdown */}
              {appointmentStatuses.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {appointmentStatuses.map((st) => (
                    <span
                      key={st.status}
                      className="inline-flex items-center gap-1 rounded-full bg-surface-container px-2 py-0.5 text-xs text-on-surface-variant"
                    >
                      <span className="font-semibold text-on-surface">{st.count}</span>
                      <span>{st.label}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs text-on-surface-variant">Sin citas registradas para hoy</p>
              )}
            </div>

            <div className="mt-4 border-t border-surface-container-high/40 pt-3">
              <Link
                href="/agenda"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <span>Ver agenda del día</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </Link>
            </div>
          </div>

          {/* Card 2: Today's Attentions */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-outline">
                    {scope === 'own' ? 'Mis Atenciones de Hoy' : 'Atenciones Clínicas Hoy'}
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-display-lg text-display-lg font-bold text-on-surface">
                      {totalAttentions}
                    </span>
                    <span className="text-xs text-on-surface-variant font-medium">atenciones</span>
                  </div>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-fixed text-primary">
                  <span className="material-symbols-outlined text-[26px]">clinical_notes</span>
                </div>
              </div>

              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-on-surface-variant mb-1">
                  <span>{closedAttentions} cerradas</span>
                  <span className="font-semibold text-primary">{attentionPercent}% completado</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${attentionPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-surface-container-high/40 pt-3 flex items-center justify-between">
              <Link
                href="/cola"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <span>Ver sala de espera</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </Link>
              {canViewClinical && (
                <Link
                  href="/expediente"
                  className="text-xs text-on-surface-variant hover:text-on-surface underline"
                >
                  Expedientes
                </Link>
              )}
            </div>
          </div>

          {/* Card 3: Pending Vaccines (Alerts) */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-outline">
                    Vacunas Pendientes
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span
                      className={`font-display-lg text-display-lg font-bold ${
                        overdueVaccines > 0 ? 'text-error' : 'text-on-surface'
                      }`}
                    >
                      {overdueVaccines + dueTodayVaccines}
                    </span>
                    <span className="text-xs text-on-surface-variant font-medium">alertas</span>
                  </div>
                </div>
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                    overdueVaccines > 0
                      ? 'bg-error-container text-on-error-container'
                      : 'bg-secondary-container text-on-secondary-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-[26px]">vaccines</span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {overdueVaccines > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-error-container px-2.5 py-0.5 text-xs font-bold text-on-error-container">
                    <span className="h-1.5 w-1.5 rounded-full bg-error" />
                    {overdueVaccines} {overdueVaccines === 1 ? 'vencida' : 'vencidas'}
                  </span>
                )}
                {dueTodayVaccines > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
                    {dueTodayVaccines} para hoy
                  </span>
                )}
                {overdueVaccines === 0 && dueTodayVaccines === 0 && (
                  <span className="inline-flex items-center gap-1 text-xs text-secondary font-semibold">
                    <span className="material-symbols-outlined text-[16px]">check_circle</span>
                    Sin biológicos vencidos para hoy
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 border-t border-surface-container-high/40 pt-3">
              <Link
                href="/vacunas/pendientes"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <span>Ver alertas de vacunas</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </Link>
            </div>
          </div>

          {/* Card 4: Cash Card (Admin only when cash !== null) */}
          {cash !== null && (
            <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-outline">
                      Caja del Día
                    </span>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-display-md text-display-md font-bold text-on-surface">
                        {formatMoney(cash.charged_total)}
                      </span>
                    </div>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-container text-on-secondary-container">
                    <span className="material-symbols-outlined text-[26px]">point_of_sale</span>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      cash.open_sessions > 0
                        ? 'bg-secondary-container text-on-secondary-container'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        cash.open_sessions > 0 ? 'bg-secondary animate-pulse' : 'bg-outline'
                      }`}
                    />
                    {cash.open_sessions}{' '}
                    {cash.open_sessions === 1 ? 'sesión abierta' : 'sesiones abiertas'}
                  </span>
                </div>
              </div>

              <div className="mt-4 border-t border-surface-container-high/40 pt-3 flex items-center justify-between">
                <Link
                  href="/caja"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <span>Módulo de caja</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </Link>
                <Link
                  href="/caja/historial"
                  className="text-xs text-on-surface-variant hover:text-on-surface underline"
                >
                  Historial
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Actionable List: Pending Vaccines Follow-up (S6) */}
        <div className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-secondary">vaccines</span>
                <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                  Seguimiento de Vacunas Pendientes
                </h2>
              </div>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Pacientes con esquemas pendientes de aplicación hoy o vencidos para contacto con tutores
              </p>
            </div>

            <Link
              href="/vacunas/pendientes"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              <span>Ver todas las alertas</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>

          {pendingItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl bg-surface-container-low/60 py-10 text-center">
              <span className="material-symbols-outlined text-[36px] text-secondary">task_alt</span>
              <p className="mt-2 text-sm font-semibold text-on-surface">
                No hay vacunas pendientes para hoy ni vencidas
              </p>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Todos los esquemas de vacunación se encuentran al día.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-surface-container-high/60 bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant">
                  <tr>
                    <th className="px-4 py-3">Paciente</th>
                    <th className="px-4 py-3">Tutor</th>
                    <th className="px-4 py-3">Contacto</th>
                    <th className="px-4 py-3">Biológico</th>
                    <th className="px-4 py-3">Fecha programada</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/30">
                  {pendingItems.map((item, idx) => {
                    const isOverdue =
                      item.status_label.toLowerCase().includes('vencid') ||
                      item.status_label.toLowerCase().includes('atrasad');

                    return (
                      <tr key={idx} className="hover:bg-surface-container-low/40 transition-colors">
                        <td className="px-4 py-3">
                          {canViewClinical ? (
                            <Link
                              href={`/mascotas/${item.pet.id}/historia`}
                              className="font-bold text-primary hover:underline"
                            >
                              {item.pet.name}
                            </Link>
                          ) : (
                            <span className="font-bold text-on-surface">{item.pet.name}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-on-surface">{item.owner.full_name}</td>
                        <td className="px-4 py-3">
                          {item.owner.phone ? (
                            <span className="inline-flex items-center gap-1 font-mono text-xs text-on-surface">
                              <span className="material-symbols-outlined text-[14px] text-on-surface-variant" aria-hidden="true">call</span>
                              <span>{item.owner.phone}</span>
                            </span>
                          ) : (
                            <span className="text-xs text-outline">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium text-on-surface">{item.vaccine_name}</td>
                        <td className="px-4 py-3 text-xs text-on-surface-variant">
                          {formatDate(item.next_dose_date)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              isOverdue
                                ? 'bg-error-container text-on-error-container'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isOverdue ? 'bg-error' : 'bg-amber-600'
                              }`}
                            />
                            {item.status_label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            href={canViewClinical ? `/mascotas/${item.pet.id}/historia` : '/vacunas/pendientes'}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                          >
                            <span>{canViewClinical ? 'Ver historia' : 'Ver pendientes'}</span>
                            <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Access Navigation Grid */}
        <div>
          <h2 className="mb-3 font-headline-sm text-headline-sm font-bold text-on-surface">
            Accesos Rápidos
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Link
              href="/agenda"
              className="flex flex-col items-center justify-center rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 text-center shadow-xs transition-all hover:border-primary hover:shadow-sm"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-fixed text-primary mb-2">
                <span className="material-symbols-outlined text-[24px]">calendar_month</span>
              </div>
              <span className="text-xs font-bold text-on-surface">Agenda</span>
              <span className="text-[11px] text-on-surface-variant">Citas del día</span>
            </Link>

            <Link
              href="/cola"
              className="flex flex-col items-center justify-center rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 text-center shadow-xs transition-all hover:border-primary hover:shadow-sm"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-container text-on-secondary-container mb-2">
                <span className="material-symbols-outlined text-[24px]">groups</span>
              </div>
              <span className="text-xs font-bold text-on-surface">Sala de Espera</span>
              <span className="text-[11px] text-on-surface-variant">Cola y triaje</span>
            </Link>

            {canViewClinical && (
              <Link
                href="/expediente"
                className="flex flex-col items-center justify-center rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 text-center shadow-xs transition-all hover:border-primary hover:shadow-sm"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-tertiary-fixed text-on-tertiary-fixed mb-2">
                  <span className="material-symbols-outlined text-[24px]">medical_services</span>
                </div>
                <span className="text-xs font-bold text-on-surface">Historias Clínicas</span>
                <span className="text-[11px] text-on-surface-variant">Atenciones y notas</span>
              </Link>
            )}

            <Link
              href="/directorio"
              className="flex flex-col items-center justify-center rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 text-center shadow-xs transition-all hover:border-primary hover:shadow-sm"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-container text-on-surface-variant mb-2">
                <span className="material-symbols-outlined text-[24px]">contact_page</span>
              </div>
              <span className="text-xs font-bold text-on-surface">Directorio</span>
              <span className="text-[11px] text-on-surface-variant">Pacientes y tutores</span>
            </Link>

            <Link
              href="/vacunas/pendientes"
              className="flex flex-col items-center justify-center rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 text-center shadow-xs transition-all hover:border-primary hover:shadow-sm"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-container text-on-secondary-container mb-2">
                <span className="material-symbols-outlined text-[24px]">vaccines</span>
              </div>
              <span className="text-xs font-bold text-on-surface">Inmunizaciones</span>
              <span className="text-[11px] text-on-surface-variant">Biológicos</span>
            </Link>

            {(isAdmin || isReceptionist) && (
              <Link
                href="/caja"
                className="flex flex-col items-center justify-center rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 text-center shadow-xs transition-all hover:border-primary hover:shadow-sm"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-container text-on-secondary-container mb-2">
                  <span className="material-symbols-outlined text-[24px]">point_of_sale</span>
                </div>
                <span className="text-xs font-bold text-on-surface">Caja</span>
                <span className="text-[11px] text-on-surface-variant">Cobros y sesiones</span>
              </Link>
            )}

            {isAdmin && (
              <Link
                href="/reportes"
                className="flex flex-col items-center justify-center rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 text-center shadow-xs transition-all hover:border-primary hover:shadow-sm"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-container text-on-primary mb-2">
                  <span className="material-symbols-outlined text-[24px]">monitoring</span>
                </div>
                <span className="text-xs font-bold text-on-surface">Reportes</span>
                <span className="text-[11px] text-on-surface-variant">Indicadores</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </SecurityLayout>
  );
}
