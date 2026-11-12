import React, { useEffect, useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { SecurityLayout } from '../Components/SecurityLayout';
import { Option, Owner, PageProps } from '../types';

interface Paginator<T> {
  data: T[];
  links: { url: string | null; label: string; active: boolean }[];
  total: number;
}

interface DirectoryProps extends PageProps {
  owners: Paginator<Owner>;
  filters: { q: string };
  species: Option[];
  sexes: Option[];
}

interface SearchResult {
  owners: { id: number; ci: string; full_name: string; phone: string; pets_count: number }[];
  pets: { id: number; name: string; species_label: string; status: string; owner: { id: number; full_name: string } }[];
}

const inputClass = 'mt-1.5 w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary';
const emptyOwner = { ci: '', first_name: '', last_name: '', phone: '', address: '', email: '' };

export default function Directorio({ owners, filters }: DirectoryProps) {
  const { flash } = usePage<PageProps>().props;
  const { auth } = usePage<PageProps>().props;
  const canManage = auth.user?.role === 'administrador' || auth.user?.role === 'recepcionista';
  const [query, setQuery] = useState(filters.q ?? '');
  const [search, setSearch] = useState<SearchResult | null>(null);
  const [searching, setSearching] = useState(false);
  const [showOwnerModal, setShowOwnerModal] = useState(false);
  const ownerForm = useForm(emptyOwner);

  useEffect(() => {
    const value = query.trim();
    if (value.length < 2) {
      setSearch(null);
      return;
    }

    const timeout = window.setTimeout(async () => {
      setSearching(true);
      try {
        const response = await fetch(`/buscar?q=${encodeURIComponent(value)}`, { headers: { Accept: 'application/json' } });
        if (!response.ok) {
          throw new Error('Search failed');
        }
        setSearch(await response.json());
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [query]);

  const submitOwner = (event: React.FormEvent) => {
    event.preventDefault();
    ownerForm.post('/propietarios', { onSuccess: () => { setShowOwnerModal(false); ownerForm.reset(); } });
  };

  return (
    <SecurityLayout currentView="directorio">
      <Head title="Directorio de propietarios y mascotas" />
      <div className="flex flex-col gap-space-lg">
        <div className="flex flex-col justify-between gap-space-md sm:flex-row sm:items-end">
          <div><p className="font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">Propietarios y pacientes</p><h1 className="mt-1 font-display-lg text-display-lg text-on-surface">Directorio</h1><p className="mt-2 text-sm text-on-surface-variant">Busca propietarios por CI, nombre, teléfono o pacientes por nombre.</p></div>
          {canManage && <button onClick={() => setShowOwnerModal(true)} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-on-primary">Registrar propietario</button>}
        </div>

        <div className="relative rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs">
          <label className="block text-sm font-semibold text-on-surface-variant">Búsqueda en vivo<input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="CI, nombre, teléfono o mascota..." className={`${inputClass} pl-4`} /></label>
          {query.trim().length === 1 && <p className="mt-2 text-xs text-on-surface-variant">Escribe al menos 2 caracteres.</p>}
          {searching && <p className="mt-2 text-xs text-on-surface-variant">Buscando...</p>}
          {search && (
            <div className="mt-4 grid gap-4 border-t border-surface-container-high/60 pt-4 lg:grid-cols-2">
              <SearchGroup title="Propietarios">
                {search.owners.map((owner) => <Link key={owner.id} href={`/propietarios/${owner.id}`} className="block rounded-lg p-3 hover:bg-surface-container-low"><strong>{owner.full_name}</strong><span className="block text-xs text-on-surface-variant">CI {owner.ci} · {owner.phone} · {owner.pets_count} mascotas</span></Link>)}
              </SearchGroup>
              <SearchGroup title="Mascotas">
                {search.pets.map((pet) => <Link key={pet.id} href={`/propietarios/${pet.owner.id}`} className="block rounded-lg p-3 hover:bg-surface-container-low"><strong>{pet.name}</strong><span className="block text-xs text-on-surface-variant">{pet.species_label} · Propietario: {pet.owner.full_name}</span></Link>)}
              </SearchGroup>
              {search.owners.length === 0 && search.pets.length === 0 && <div className="lg:col-span-2 py-4 text-center text-sm text-on-surface-variant">No se encontraron registros{canManage && <button onClick={() => setShowOwnerModal(true)} className="ml-2 font-bold text-primary hover:underline">Registrar propietario</button>}</div>}
            </div>
          )}
        </div>

        {flash.existing_owner_id && flash.error && <div className="rounded-xl border border-error/30 bg-error-container p-4 text-sm text-on-error-container"><strong>{flash.error}</strong><Link href={`/propietarios/${flash.existing_owner_id}`} className="ml-2 font-bold underline">Ver propietario existente</Link></div>}

        <div className="overflow-hidden rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest shadow-xs">
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-surface-container-low text-xs font-semibold uppercase text-on-surface-variant"><tr><th className="p-4">Propietario</th><th className="p-4">CI</th><th className="p-4">Contacto</th><th className="p-4">Mascotas</th><th className="p-4"></th></tr></thead><tbody className="divide-y divide-surface-container-high/30">{owners.data.map((owner) => <tr key={owner.id} className="hover:bg-surface-container-low/50"><td className="p-4 font-bold text-on-surface">{owner.full_name}</td><td className="p-4 text-on-surface-variant">{owner.ci}</td><td className="p-4"><div>{owner.phone}</div><div className="text-xs text-on-surface-variant">{owner.email}</div></td><td className="p-4">{owner.pets_count}</td><td className="p-4 text-right"><Link href={`/propietarios/${owner.id}`} className="font-semibold text-primary hover:underline">Ver detalle</Link></td></tr>)}{owners.data.length === 0 && <tr><td colSpan={5} className="p-10 text-center text-sm text-on-surface-variant">No se encontraron registros</td></tr>}</tbody></table></div>
          {owners.links.length > 0 && <div className="flex flex-wrap justify-end gap-1 border-t border-surface-container-high/60 p-4">{owners.links.map((link, index) => link.url ? <Link key={index} href={link.url} className={`rounded-lg px-3 py-1.5 text-sm ${link.active ? 'bg-primary text-on-primary' : 'bg-surface-container'}`} dangerouslySetInnerHTML={{ __html: link.label }} /> : <span key={index} className="px-3 py-1.5 text-sm opacity-50" dangerouslySetInnerHTML={{ __html: link.label }} />)}</div>}
        </div>
      </div>

      {showOwnerModal && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"><form onSubmit={submitOwner} className="w-full max-w-2xl rounded-2xl bg-surface-container-lowest p-6 shadow-2xl"><h2 className="font-headline-md text-headline-md text-on-surface">Registrar propietario</h2><div className="mt-5 grid gap-4 sm:grid-cols-2">{(['ci', 'first_name', 'last_name', 'phone', 'address', 'email'] as const).map((field) => <label key={field} className="text-sm font-semibold text-on-surface-variant">{field === 'ci' ? 'CI' : field === 'first_name' ? 'Nombres' : field === 'last_name' ? 'Apellidos' : field === 'phone' ? 'Teléfono' : field === 'address' ? 'Dirección' : 'Correo'}<input type={field === 'email' ? 'email' : 'text'} value={ownerForm.data[field]} onChange={(event) => ownerForm.setData(field, event.target.value)} className={inputClass} />{ownerForm.errors[field] && <span className="mt-1 block text-xs text-error">{ownerForm.errors[field]}</span>}</label>)}</div><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setShowOwnerModal(false)} className="rounded-lg px-4 py-2 text-sm font-semibold text-on-surface-variant">Cancelar</button><button disabled={ownerForm.processing} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-on-primary">Guardar propietario</button></div></form></div>}
    </SecurityLayout>
  );
}

function SearchGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return <div><h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-outline">{title}</h2><div className="divide-y divide-surface-container-high/40">{children}</div></div>;
}
