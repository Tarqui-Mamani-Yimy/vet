import React, { useEffect, useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { SecurityLayout } from '../Components/SecurityLayout';
import { WalkInModal } from '../Components/WalkInModal';
import { Appointment, PageProps } from '../types';

interface AgendaProps extends PageProps {
  appointments: Appointment[];
  vets: { id: number; name: string }[];
  filters: { date: string; vet_id: string | number | null };
  slots: string[];
  preselected?: {
    pet: { id: number; name: string; species_label: string; owner: { id: number; full_name: string } };
    reason: string | null;
  } | null;
}

interface SearchPet {
  id: number;
  name: string;
  species_label: string;
  status: string;
  owner: { id: number; full_name: string };
}

const inputClass = 'mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary';

export default function Agenda({ appointments, vets, filters, slots, preselected = null }: AgendaProps) {
  const { auth } = usePage<PageProps>().props;
  const canManage = auth.user?.role === 'administrador' || auth.user?.role === 'recepcionista';
  const [showCreate, setShowCreate] = useState(canManage && preselected !== null);
  const [showWalkIn, setShowWalkIn] = useState(false);
  const [reschedule, setReschedule] = useState<Appointment | null>(null);
  const [cancel, setCancel] = useState<Appointment | null>(null);
  const createForm = useForm({ pet_id: preselected?.pet.id ?? 0, vet_id: Number(filters.vet_id || vets[0]?.id || 0), date: filters.date, time: '', reason: preselected?.reason ?? '' });
  const preselectedLabel = preselected ? `${preselected.pet.name} · ${preselected.pet.owner.full_name}` : '';
  const walkInForm = useForm({ pet_id: 0, vet_id: Number(filters.vet_id || vets[0]?.id || 0), reason: '' });
  const rescheduleForm = useForm({ vet_id: 0, date: '', time: '' });
  const cancelForm = useForm({ reason: '' });
  const [availableSlots, setAvailableSlots] = useState<string[]>(slots);

  useEffect(() => {
    if (!createForm.errors.time && !rescheduleForm.errors.time) return;
    const source = createForm.errors.time ? createForm : rescheduleForm;
    const params = new URLSearchParams({ vet_id: String(source.data.vet_id), date: source.data.date });
    fetch(`/citas/horarios-disponibles?${params}`, { headers: { Accept: 'application/json' } }).then((response) => response.json()).then((data) => setAvailableSlots(data.slots ?? []));
  }, [createForm.errors.time, createForm.data.date, createForm.data.vet_id, rescheduleForm.errors.time, rescheduleForm.data.date, rescheduleForm.data.vet_id]);

  const submitCreate = (event: React.FormEvent) => { event.preventDefault(); createForm.post('/citas', { onSuccess: () => { setShowCreate(false); createForm.reset(); } }); };
  const openReschedule = (appointment: Appointment) => { setReschedule(appointment); rescheduleForm.setData({ vet_id: appointment.vet.id, date: appointment.scheduled_date, time: appointment.scheduled_time }); };

  const renderActions = (appointment: Appointment, blocked: boolean) => <>{canManage && appointment.status === 'programada' && !blocked && <><button onClick={() => router.post(`/citas/${appointment.id}/llegada`, {}, { preserveScroll: true, onError: (errors) => window.alert(Object.values(errors)[0] ?? 'No se pudo registrar la llegada.') })} className="rounded-lg bg-secondary-container px-2.5 py-1.5 text-xs font-semibold text-on-secondary-container">Registrar llegada</button><button onClick={() => openReschedule(appointment)} className="rounded-lg bg-surface-container px-2.5 py-1.5 text-xs font-semibold text-primary">Reprogramar</button><button onClick={() => { setCancel(appointment); cancelForm.reset(); }} className="rounded-lg bg-error-container px-2.5 py-1.5 text-xs font-semibold text-on-error-container">Cancelar</button></>}{blocked && <span className="text-xs text-error">Paciente no disponible</span>}</>;

  return (
    <SecurityLayout currentView="agenda">
      <Head title="Agenda de citas" />
      <div className="flex flex-col gap-space-lg">
        <div className="flex flex-col justify-between gap-space-md sm:flex-row sm:items-end"><div><p className="font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">Citas y atención</p><h1 className="mt-1 font-display-lg text-display-lg text-on-surface">Agenda de citas</h1><p className="mt-2 text-sm text-on-surface-variant">Consulta, agenda y organiza las citas del día.</p></div><div className="flex flex-wrap gap-2">{canManage && <><button onClick={() => setShowCreate(true)} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-on-primary">Nueva cita</button><button onClick={() => setShowWalkIn(true)} className="rounded-lg bg-secondary-container px-4 py-2.5 text-sm font-bold text-on-secondary-container">Atención sin cita</button></>}</div></div>
        <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs"><label className="text-sm font-semibold text-on-surface-variant">Fecha<input type="date" value={filters.date} onChange={(event) => router.get('/agenda', { date: event.target.value, vet_id: filters.vet_id }, { preserveState: true })} className={inputClass} /></label><label className="min-w-56 text-sm font-semibold text-on-surface-variant">Veterinario<select value={String(filters.vet_id ?? '')} onChange={(event) => router.get('/agenda', { date: filters.date, vet_id: event.target.value }, { preserveState: true })} className={inputClass}><option value="">Todos</option>{vets.map((vet) => <option key={vet.id} value={vet.id}>{vet.name}</option>)}</select></label><span className="rounded-lg bg-surface-container px-3 py-2.5 text-sm text-on-surface-variant">{appointments.length} citas</span></div>
        <div className="space-y-3 xl:hidden">{appointments.map((appointment) => { const blocked = appointment.pet.status !== 'activo'; return <article key={appointment.id} className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-4 shadow-xs"><div className="flex items-start justify-between gap-3"><div><p className="text-lg font-bold text-primary">{appointment.scheduled_time}</p><p className="font-bold text-on-surface">{appointment.pet.name} <span className="text-xs font-normal text-on-surface-variant">· {appointment.pet.species_label}{blocked && ` · ${appointment.pet.status}`}</span></p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${appointment.status === 'cancelada' ? 'bg-error-container text-on-error-container' : appointment.status === 'en_espera' ? 'bg-tertiary-fixed text-on-tertiary-fixed' : 'bg-secondary-container text-on-secondary-container'}`}>{appointment.status_label}</span></div><div className="mt-2 space-y-0.5 text-xs text-on-surface-variant"><p><span className="font-semibold text-on-surface">{appointment.owner.full_name}</span> · {appointment.owner.phone}</p><p>Veterinario: {appointment.vet.name}</p>{appointment.reason && <p>Motivo: {appointment.reason}</p>}</div><div className="mt-3 flex flex-wrap gap-2">{renderActions(appointment, blocked)}</div></article>; })}{appointments.length === 0 && <p className="rounded-2xl bg-surface-container-lowest p-8 text-center text-sm text-on-surface-variant">No hay citas para los criterios seleccionados.</p>}</div><div className="hidden overflow-hidden rounded-2xl xl:block border border-surface-container-high/60 bg-surface-container-lowest shadow-xs"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant"><tr><th className="p-4">Hora</th><th className="p-4">Paciente</th><th className="p-4">Propietario</th><th className="p-4">Veterinario</th><th className="p-4">Motivo</th><th className="p-4">Estado</th><th className="p-4 text-right">Acciones</th></tr></thead><tbody className="divide-y divide-surface-container-high/30">{appointments.map((appointment) => { const blocked = appointment.pet.status !== 'activo'; return <tr key={appointment.id} className="align-top hover:bg-surface-container-low/50"><td className="whitespace-nowrap p-4 font-bold text-primary">{appointment.scheduled_time}</td><td className="p-4"><div className="font-bold">{appointment.pet.name}</div><div className="text-xs text-on-surface-variant">{appointment.pet.species_label}{blocked && ` · ${appointment.pet.status}`}</div></td><td className="p-4">{appointment.owner.full_name}<div className="text-xs text-on-surface-variant">{appointment.owner.phone}</div></td><td className="p-4">{appointment.vet.name}</td><td className="p-4 text-on-surface-variant">{appointment.reason}</td><td className="p-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${appointment.status === 'cancelada' ? 'bg-error-container text-on-error-container' : appointment.status === 'en_espera' ? 'bg-tertiary-fixed text-on-tertiary-fixed' : 'bg-secondary-container text-on-secondary-container'}`}>{appointment.status_label}</span></td><td className="p-4"><div className="flex flex-wrap justify-end gap-2">{renderActions(appointment, blocked)}</div></td></tr>; })}{appointments.length === 0 && <tr><td colSpan={7} className="p-10 text-center text-sm text-on-surface-variant">No hay citas para los criterios seleccionados.</td></tr>}</tbody></table></div></div>
      </div>
      {showCreate && <AppointmentModal title="Nueva cita" form={createForm} vets={vets} slots={availableSlots} onClose={() => setShowCreate(false)} onSubmit={submitCreate} initialQuery={preselectedLabel} />}
      {showWalkIn && <WalkInModal form={walkInForm} vets={vets} onClose={() => setShowWalkIn(false)} />}
      {reschedule && <AppointmentModal title="Reprogramar cita" form={rescheduleForm} vets={vets} slots={availableSlots} onClose={() => setReschedule(null)} onSubmit={(event) => { event.preventDefault(); rescheduleForm.put(`/citas/${reschedule.id}`, { onSuccess: () => setReschedule(null) }); }} showPet={false} />}
      {cancel && <Modal title="Cancelar cita" onClose={() => setCancel(null)}><form onSubmit={(event) => { event.preventDefault(); cancelForm.post(`/citas/${cancel.id}/cancelar`, { onSuccess: () => setCancel(null) }); }}><label className="block text-sm font-semibold text-on-surface-variant">Motivo<textarea required value={cancelForm.data.reason} onChange={(event) => cancelForm.setData('reason', event.target.value)} className={inputClass} rows={3} /></label><Actions onClose={() => setCancel(null)} label="Confirmar cancelación" /></form></Modal>}
    </SecurityLayout>
  );
}

function AppointmentModal({ title, form, vets, slots, onClose, onSubmit, showPet = true, initialQuery = '' }: { title: string; form: ReturnType<typeof useForm<any>>; vets: { id: number; name: string }[]; slots: string[]; onClose: () => void; onSubmit: (event: React.FormEvent) => void; showPet?: boolean; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [pets, setPets] = useState<SearchPet[]>([]);
  const search = async (value: string) => { setQuery(value); if (value.trim().length < 2) return setPets([]); const response = await fetch(`/buscar?q=${encodeURIComponent(value)}`, { headers: { Accept: 'application/json' } }); const data = await response.json(); setPets(data.pets ?? []); };
  return <Modal title={title} onClose={onClose}><form onSubmit={onSubmit} className="space-y-4">{showPet && <label className="block text-sm font-semibold text-on-surface-variant">Buscar paciente<input value={query} onChange={(event) => search(event.target.value)} className={inputClass} placeholder="Nombre o CI del propietario" />{pets.map((pet) => <button type="button" disabled={pet.status !== 'activo'} key={pet.id} onClick={() => { form.setData('pet_id', pet.id); setQuery(`${pet.name} · ${pet.owner.full_name}`); setPets([]); }} className="mt-1 block w-full rounded-lg bg-surface-container-low p-2 text-left text-xs disabled:cursor-not-allowed disabled:opacity-50">{pet.name} · {pet.species_label} · {pet.owner.full_name}{pet.status !== 'activo' && ` · ${pet.status}`}</button>)}</label>}<label className="block text-sm font-semibold text-on-surface-variant">Veterinario<select value={form.data.vet_id} onChange={(event) => form.setData('vet_id', Number(event.target.value))} className={inputClass}>{vets.map((vet) => <option key={vet.id} value={vet.id}>{vet.name}</option>)}</select></label><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold text-on-surface-variant">Fecha<input type="date" value={form.data.date} onChange={(event) => form.setData('date', event.target.value)} className={inputClass} /></label><label className="text-sm font-semibold text-on-surface-variant">Hora<select value={form.data.time} onChange={(event) => form.setData('time', event.target.value)} className={inputClass}><option value="">Selecciona</option>{slots.map((slot) => <option key={slot}>{slot}</option>)}</select>{form.errors.time && <span className="mt-1 block text-xs text-error">{form.errors.time} Horarios disponibles: {slots.join(', ') || 'ninguno'}.</span>}</label></div><label className="block text-sm font-semibold text-on-surface-variant">Motivo<textarea value={form.data.reason} onChange={(event) => form.setData('reason', event.target.value)} className={inputClass} rows={3} /></label><Actions onClose={onClose} label="Guardar cita" /></form></Modal>;
}


function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) { return <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"><div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-surface-container-lowest p-6 shadow-2xl"><div className="flex justify-between"><h2 className="font-headline-md text-headline-md text-on-surface">{title}</h2><button onClick={onClose} className="text-2xl text-on-surface-variant">×</button></div><div className="mt-5">{children}</div></div></div>; }
function Actions({ onClose, label }: { onClose: () => void; label: string }) { return <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-semibold text-on-surface-variant">Cancelar</button><button className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-on-primary">{label}</button></div>; }
