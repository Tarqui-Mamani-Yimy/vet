import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';

interface SearchPet {
  id: number;
  name: string;
  species_label: string;
  status: string;
  owner: { id: number; full_name: string };
}

const inputClass = 'mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary';

/**
 * "Atención sin cita": searches an active pet and puts it at the end of the chosen vet's queue.
 * Shared by the agenda and the queue pages.
 */
export function WalkInModal({ form, vets, onClose }: { form: ReturnType<typeof useForm<any>>; vets: { id: number; name: string }[]; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [pets, setPets] = useState<SearchPet[]>([]);
  const search = async (value: string) => { setQuery(value); if (value.trim().length < 2) return setPets([]); const response = await fetch(`/buscar?q=${encodeURIComponent(value)}`, { headers: { Accept: 'application/json' } }); const data = await response.json(); setPets(data.pets ?? []); };
  return <Modal title="Atención sin cita" onClose={onClose}><form onSubmit={(event) => { event.preventDefault(); form.post('/atencion-sin-cita', { onSuccess: onClose }); }} className="space-y-4"><label className="block text-sm font-semibold text-on-surface-variant">Buscar paciente<input value={query} onChange={(event) => search(event.target.value)} className={inputClass} />{pets.map((pet) => <button type="button" disabled={pet.status !== 'activo'} key={pet.id} onClick={() => { form.setData('pet_id', pet.id); setQuery(`${pet.name} · ${pet.owner.full_name}`); setPets([]); }} className="mt-1 block w-full rounded-lg bg-surface-container-low p-2 text-left text-xs disabled:cursor-not-allowed disabled:opacity-50">{pet.name} · {pet.owner.full_name}{pet.status !== 'activo' && ` · ${pet.status}`}</button>)}</label><label className="block text-sm font-semibold text-on-surface-variant">Veterinario<select value={form.data.vet_id} onChange={(event) => form.setData('vet_id', Number(event.target.value))} className={inputClass}>{vets.map((vet) => <option key={vet.id} value={vet.id}>{vet.name}</option>)}</select></label><label className="block text-sm font-semibold text-on-surface-variant">Motivo<textarea value={form.data.reason} onChange={(event) => form.setData('reason', event.target.value)} className={inputClass} rows={3} /></label><Actions onClose={onClose} label="Agregar a la cola" /></form></Modal>;
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) { return <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"><div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-surface-container-lowest p-6 shadow-2xl"><div className="flex justify-between"><h2 className="font-headline-md text-headline-md text-on-surface">{title}</h2><button onClick={onClose} className="text-2xl text-on-surface-variant">×</button></div><div className="mt-5">{children}</div></div></div>; }
function Actions({ onClose, label }: { onClose: () => void; label: string }) { return <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-semibold text-on-surface-variant">Cancelar</button><button className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-on-primary">{label}</button></div>; }
