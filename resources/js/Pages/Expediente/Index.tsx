import React, { useEffect, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { SecurityLayout } from '../../Components/SecurityLayout';
import { PageProps, RecentPet } from '../../types';
import { parseDate } from '../../utils/formatters';

interface SearchPetResult {
  id: number;
  name: string;
  species_label: string;
  status: string;
  owner: {
    id: number;
    full_name: string;
  };
}

interface ExpedienteIndexProps extends PageProps {
  recentPets: RecentPet[];
}

export default function Index({ recentPets }: ExpedienteIndexProps) {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchPetResult[]>([]);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      setSearching(false);
      setSearched(false);
      return;
    }

    setSearching(true);
    const handler = setTimeout(async () => {
      try {
        const response = await fetch(`/buscar?q=${encodeURIComponent(trimmed)}`, {
          headers: { Accept: 'application/json' },
        });
        if (response.ok) {
          const data = await response.json();
          setSearchResults(data.pets ?? []);
        } else {
          setSearchResults([]);
        }
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
        setSearched(true);
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [query]);

  return (
    <SecurityLayout currentView="expediente">
      <Head title="Historia Clínica" />

      <div className="flex flex-col gap-space-lg">
        {/* Header */}
        <div>
          <p className="font-label-md text-label-md font-bold uppercase tracking-wider text-secondary">
            Historia Clínica
          </p>
          <h1 className="mt-1 font-display-lg text-display-lg text-on-surface">
            Expedientes Clínicos
          </h1>
          <p className="mt-2 text-sm text-on-surface-variant">
            Búsqueda de pacientes e historial de atenciones clínicas recientes.
          </p>
        </div>

        {/* Patient Search Section */}
        <section className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs">
          <label className="block text-sm font-semibold text-on-surface">
            Buscar paciente
            <div className="relative mt-2">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant">
                search
              </span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ingresa al menos 2 letras del nombre de la mascota..."
                className="w-full rounded-xl bg-surface-container-low py-3 pl-11 pr-10 text-sm text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
                  title="Limpiar búsqueda"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              )}
            </div>
          </label>

          {/* Search State / Results */}
          {searching && (
            <div className="mt-4 flex items-center gap-2 text-xs text-on-surface-variant">
              <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
              <span>Buscando pacientes...</span>
            </div>
          )}

          {!searching && searched && searchResults.length === 0 && (
            <div className="mt-4 rounded-xl bg-surface-container-low p-4 text-center text-sm text-on-surface-variant">
              No se encontraron pacientes que coincidan con &ldquo;{query}&rdquo;.
            </div>
          )}

          {searchResults.length > 0 && (
            <div className="mt-4">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                Resultados de búsqueda ({searchResults.length})
              </h2>
              <div className="divide-y divide-surface-container-high/40 overflow-hidden rounded-xl border border-surface-container-high/60 bg-surface-container-low/40">
                {searchResults.map((pet) => (
                  <Link
                    key={pet.id}
                    href={`/mascotas/${pet.id}/historia`}
                    className="flex flex-col justify-between gap-2 p-4 transition-colors hover:bg-surface-container-low sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <span className="material-symbols-outlined text-[22px]">pets</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <strong className="text-base text-on-surface">{pet.name}</strong>
                          <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-xs text-on-surface-variant">
                            {pet.species_label}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                              pet.status === 'activo'
                                ? 'bg-secondary-container text-on-secondary-container'
                                : 'bg-error-container text-on-error-container'
                            }`}
                          >
                            {pet.status}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-on-surface-variant">
                          Propietario: <span className="font-medium text-on-surface">{pet.owner.full_name}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-primary">
                      <span>Ver historia clínica</span>
                      <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Recent Consultations Section */}
        <section className="rounded-2xl border border-surface-container-high/60 bg-surface-container-lowest p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-headline-md text-headline-md text-on-surface">
                Pacientes con atenciones recientes
              </h2>
              <p className="mt-1 text-xs text-on-surface-variant">
                Últimas mascotas atendidas en la clínica.
              </p>
            </div>
            <span className="rounded-lg bg-surface-container-low px-2.5 py-1 text-xs font-semibold text-on-surface-variant">
              {recentPets.length} pacientes
            </span>
          </div>

          {recentPets.length === 0 ? (
            <div className="rounded-xl bg-surface-container-low/50 p-8 text-center text-sm text-on-surface-variant">
              No hay pacientes con atenciones recientes registradas.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recentPets.map((pet) => (
                <Link
                  key={pet.id}
                  href={`/mascotas/${pet.id}/historia`}
                  className="group flex flex-col justify-between rounded-xl border border-surface-container-high/60 bg-surface-container-low/30 p-4 transition-all hover:border-primary/40 hover:bg-surface-container-low hover:shadow-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors">
                      <span className="material-symbols-outlined text-[22px]">pets</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-bold text-on-surface group-hover:text-primary transition-colors">
                        {pet.name}
                      </h3>
                      <p className="text-xs text-on-surface-variant">{pet.species_label}</p>
                      <p className="mt-1.5 truncate text-xs text-on-surface-variant">
                        Tutor: <span className="font-medium text-on-surface">{pet.owner.full_name}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-surface-container-high/40 pt-3 text-xs text-on-surface-variant">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">event</span>
                      {pet.last_consultation_at
                        ? parseDate(pet.last_consultation_at).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : 'Sin fecha'}
                    </span>
                    <span className="font-semibold text-primary group-hover:underline">
                      Abrir ficha →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </SecurityLayout>
  );
}
