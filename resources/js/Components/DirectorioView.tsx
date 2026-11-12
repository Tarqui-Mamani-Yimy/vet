import React, { useState, useMemo } from 'react';
import { ClinicalPet } from '../types';
import { useRole } from '../auth/RoleContext';
import { RequirePermission } from '../auth/RequirePermission';

interface DirectorioViewProps {
  pets: ClinicalPet[];
  onSelectPet: (petId: string) => void;
  onOpenNewPetModal: () => void;
  onOpenEvolution: (petId?: string) => void;
  onOpenNotice: (title: string, desc: string) => void;
}

export const DirectorioView: React.FC<DirectorioViewProps> = ({
  pets,
  onSelectPet,
  onOpenNewPetModal,
  onOpenEvolution,
  onOpenNotice,
}) => {
  const { can } = useRole();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'canine' | 'feline' | 'exotic' | 'active-treatment' | 'medical-alerts' | 'vaccines-due'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'name_asc' | 'next_apt' | 'alerts'>('recent');
  const [currentPage, setCurrentPage] = useState(1);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Filter & sort logic
  const filteredAndSortedPets = useMemo(() => {
    let result = [...pets];

    // Filter by tab
    if (activeFilter === 'canine') {
      result = result.filter((p) => p.species === 'Canino');
    } else if (activeFilter === 'feline') {
      result = result.filter((p) => p.species === 'Felino');
    } else if (activeFilter === 'exotic') {
      result = result.filter((p) => p.species === 'Exótico');
    } else if (activeFilter === 'active-treatment') {
      result = result.filter((p) => p.activeTreatment || p.status === 'En Observación');
    } else if (activeFilter === 'medical-alerts') {
      result = result.filter((p) => p.hasMedicalAlert || p.criticalAllergy);
    } else if (activeFilter === 'vaccines-due') {
      result = result.filter(
        (p) =>
          p.vaccinationStatusText === 'Próxima fecha' ||
          p.vaccinationSubtext.toLowerCase().includes('días') ||
          p.vaccinationSubtext.toLowerCase().includes('refuerzo') ||
          p.vaccinationCoverage < 100
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.chipId.includes(q) ||
          p.breed.toLowerCase().includes(q) ||
          p.tutor.name.toLowerCase().includes(q) ||
          p.tutor.email.toLowerCase().includes(q) ||
          p.tutor.phone.includes(q)
      );
    }

    // Sort
    if (sortBy === 'name_asc') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'alerts') {
      result.sort((a, b) => (b.hasMedicalAlert ? 1 : 0) - (a.hasMedicalAlert ? 1 : 0));
    }

    return result;
  }, [pets, activeFilter, searchQuery, sortBy]);

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Nombre', 'Especie', 'Raza', 'Sexo', 'Edad', 'Peso (kg)', 'Microchip', 'Tutor', 'Telefono', 'Email', 'Estado Vacunas'];
    const rows = filteredAndSortedPets.map((p) => [
      `"${p.name}"`,
      `"${p.species}"`,
      `"${p.breed}"`,
      `"${p.gender}"`,
      `"${p.age}"`,
      p.weight,
      `"${p.chipId}"`,
      `"${p.tutor.name}"`,
      `"${p.tutor.phone}"`,
      `"${p.tutor.email}"`,
      `"${p.vaccinationStatusText}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Censo_Pacientes_VetCare_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col w-full pb-space-2xl">
      {/* Dynamic Clinical Header & Metrics Band */}
      <section className="mb-space-lg">
        <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-space-md">
          <div>
            <div className="flex items-center gap-space-xs text-secondary mb-space-2xs">
              <span className="material-symbols-outlined text-[18px]">pets</span>
              <span className="font-label-md text-label-md uppercase tracking-wider text-secondary font-bold">
                Registro Centralizado de Pacientes
              </span>
            </div>
            <div className="flex items-baseline gap-space-sm flex-wrap">
              <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
                Directorio Clínico
              </h1>
              <span className="font-body-md text-body-md text-on-surface-variant">
                | Base activa de pacientes y tutores validados
              </span>
            </div>
          </div>

          {/* Quick Action CTAs */}
          <div className="flex items-center gap-space-sm w-full xl:w-auto flex-wrap sm:flex-nowrap">
            <button
              onClick={handleExportCSV}
              className="flex-1 xl:flex-none flex items-center justify-center gap-space-xs px-space-md py-space-sm rounded-lg bg-surface-container-lowest text-on-surface shadow-xs hover:bg-surface-container-high transition-all border border-surface-container-high/60 cursor-pointer font-label-md text-label-md"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">download</span>
              <span>Exportar Censo CSV</span>
            </button>
            <RequirePermission permission="owners.manage">
              <button
                onClick={() =>
                  onOpenNotice(
                    'Registrar Nuevo Propietario',
                    'Formulario de alta de nuevo tutor con número de CI único, dirección y teléfonos de contacto (RU-REC-01, RN-02).'
                  )
                }
                className="flex-1 xl:flex-none flex items-center justify-center gap-space-xs px-space-md py-space-sm rounded-lg bg-surface-container text-on-surface shadow-xs hover:bg-surface-container-high transition-all border border-surface-container-high/60 cursor-pointer font-label-md text-label-md font-semibold"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">person_add</span>
                <span>+ Nuevo Tutor</span>
              </button>
            </RequirePermission>
            <RequirePermission permission="pets.manage">
              <button
                onClick={onOpenNewPetModal}
                className="flex-1 xl:flex-none flex items-center justify-center gap-space-xs px-space-lg py-space-sm rounded-lg bg-primary-container text-on-primary shadow-sm hover:bg-primary transition-all font-label-md text-label-md font-semibold cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">add_circle</span>
                <span>+ Registrar Nueva Mascota</span>
              </button>
            </RequirePermission>
          </div>
        </div>

        {/* Live Census Stats & Health Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md mt-space-lg">
          {/* Total Census */}
          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-xs border border-surface-container-high/40 flex items-center justify-between relative overflow-hidden">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                Censo Total Activo
              </span>
              <div className="flex items-baseline gap-space-xs mt-space-2xs">
                <span className="font-numeric-metric text-numeric-metric text-on-surface font-bold">
                  1,248
                </span>
                <span className="font-label-sm text-label-sm text-primary font-semibold">
                  Mascotas
                </span>
              </div>
              <span className="font-body-sm text-body-sm text-on-surface-variant mt-space-2xs">
                842 tutores verificados
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[24px]">dataset</span>
            </div>
            <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-primary/5 pointer-events-none"></div>
          </div>

          {/* Vaccination Rate */}
          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-xs border border-surface-container-high/40 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                Tasa de Vacunación
              </span>
              <div className="flex items-baseline gap-space-xs mt-space-2xs">
                <span className="font-numeric-metric text-numeric-metric text-primary font-bold">
                  94.2%
                </span>
                <span className="font-label-sm text-label-sm text-secondary font-semibold">
                  Al día
                </span>
              </div>
              <span className="font-body-sm text-body-sm text-on-surface-variant mt-space-2xs">
                72 dosis programadas
              </span>
            </div>
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-surface-container"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                ></path>
                <path
                  className="text-primary-container"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray="94.2, 100"
                  strokeLinecap="round"
                  strokeWidth="3.5"
                ></path>
              </svg>
              <span className="material-symbols-outlined text-[16px] text-primary absolute">
                vaccines
              </span>
            </div>
          </div>

          {/* Monthly Discharges */}
          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-xs border border-surface-container-high/40 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                Altas Médicas (Mes)
              </span>
              <div className="flex items-baseline gap-space-xs mt-space-2xs">
                <span className="font-numeric-metric text-numeric-metric text-on-surface font-bold">
                  12
                </span>
                <span className="font-label-sm text-label-sm px-space-xs py-space-2xs rounded-full bg-secondary-container text-on-secondary-container font-semibold">
                  +4 vs sep
                </span>
              </div>
              <span className="font-body-sm text-body-sm text-on-surface-variant mt-space-2xs">
                Tratamientos concluidos
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined text-[24px]">verified</span>
            </div>
          </div>

          {/* Critical Alerts */}
          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-xs border border-surface-container-high/40 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-error uppercase tracking-wider font-semibold">
                Alertas Médicas Críticas
              </span>
              <div className="flex items-baseline gap-space-xs mt-space-2xs">
                <span className="font-numeric-metric text-numeric-metric text-error font-bold">
                  18
                </span>
                <span className="font-label-sm text-label-sm text-on-error-container bg-error-container px-space-xs py-space-2xs rounded-full font-semibold">
                  Atención
                </span>
              </div>
              <span className="font-body-sm text-body-sm text-on-surface-variant mt-space-2xs">
                Alergias o patologías crónicas
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-error-container/60 flex items-center justify-center text-error">
              <span className="material-symbols-outlined text-[24px]">warning</span>
            </div>
          </div>
        </div>
      </section>

      {/* Control & Filter Toolbar */}
      <section className="bg-surface-container-lowest p-space-md rounded-2xl shadow-xs border border-surface-container-high/60 mb-space-md flex flex-col gap-space-md">
        {/* Top Filter Bar: Search + Sort Dropdown */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-space-sm">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-11 pl-11 pr-space-md bg-surface-container-low rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary transition-all border border-transparent focus:border-primary"
              placeholder="Buscar por nombre, microchip (15 dígitos), tutor, especie o DNI..."
            />
          </div>
          <div className="flex items-center gap-space-sm">
            <div className="flex items-center gap-space-xs bg-surface-container-low px-space-sm py-space-xs rounded-lg border border-surface-container-high/40">
              <span className="material-symbols-outlined text-outline text-[18px]">sort</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">Ordenar:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent font-label-md text-label-md text-on-surface font-semibold focus:outline-none cursor-pointer"
              >
                <option value="recent">Última Visita (Más reciente)</option>
                <option value="name_asc">Nombre Mascota (A-Z)</option>
                <option value="next_apt">Próxima Cita (Inminente)</option>
                <option value="alerts">Prioridad por Alertas</option>
              </select>
            </div>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('all');
                setSortBy('recent');
              }}
              className="flex items-center gap-space-xs px-space-sm py-space-xs rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">filter_list</span>
              <span className="font-label-sm text-label-sm font-semibold">Limpiar</span>
              <span className="w-2 h-2 rounded-full bg-primary"></span>
            </button>
          </div>
        </div>

        {/* Filter Pills / Tabs Row */}
        <div className="flex items-center gap-space-xs overflow-x-auto pb-space-2xs scrollbar-none">
          <button
            onClick={() => setActiveFilter('all')}
            className={`filter-tab flex items-center gap-space-xs px-space-md py-space-xs rounded-full font-label-sm text-label-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-primary-container text-on-primary shadow-xs'
                : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span>Todos</span>
            <span
              className={`px-space-xs py-space-2xs rounded-full text-[10px] ${
                activeFilter === 'all' ? 'bg-white/20' : 'bg-surface-container-highest'
              }`}
            >
              1,248
            </span>
          </button>

          <button
            onClick={() => setActiveFilter('canine')}
            className={`filter-tab flex items-center gap-space-xs px-space-md py-space-xs rounded-full font-label-sm text-label-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeFilter === 'canine'
                ? 'bg-primary-container text-on-primary shadow-xs'
                : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">sound_detection_dog_barking</span>
            <span>Caninos</span>
            <span
              className={`px-space-xs py-space-2xs rounded-full text-[10px] ${
                activeFilter === 'canine' ? 'bg-white/20' : 'bg-surface-container-highest'
              }`}
            >
              780
            </span>
          </button>

          <button
            onClick={() => setActiveFilter('feline')}
            className={`filter-tab flex items-center gap-space-xs px-space-md py-space-xs rounded-full font-label-sm text-label-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeFilter === 'feline'
                ? 'bg-primary-container text-on-primary shadow-xs'
                : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">pets</span>
            <span>Felinos</span>
            <span
              className={`px-space-xs py-space-2xs rounded-full text-[10px] ${
                activeFilter === 'feline' ? 'bg-white/20' : 'bg-surface-container-highest'
              }`}
            >
              382
            </span>
          </button>

          <button
            onClick={() => setActiveFilter('exotic')}
            className={`filter-tab flex items-center gap-space-xs px-space-md py-space-xs rounded-full font-label-sm text-label-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeFilter === 'exotic'
                ? 'bg-primary-container text-on-primary shadow-xs'
                : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">cruelty_free</span>
            <span>Exóticos</span>
            <span
              className={`px-space-xs py-space-2xs rounded-full text-[10px] ${
                activeFilter === 'exotic' ? 'bg-white/20' : 'bg-surface-container-highest'
              }`}
            >
              86
            </span>
          </button>

          <button
            onClick={() => setActiveFilter('active-treatment')}
            className={`filter-tab flex items-center gap-space-xs px-space-md py-space-xs rounded-full font-label-sm text-label-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeFilter === 'active-treatment'
                ? 'bg-primary-container text-on-primary shadow-xs'
                : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-secondary"></span>
            <span>En Tratamiento Activo</span>
            <span
              className={`px-space-xs py-space-2xs rounded-full text-[10px] ${
                activeFilter === 'active-treatment'
                  ? 'bg-white/20'
                  : 'bg-secondary-container text-on-secondary-container'
              }`}
            >
              45
            </span>
          </button>

          <button
            onClick={() => setActiveFilter('medical-alerts')}
            className={`filter-tab flex items-center gap-space-xs px-space-md py-space-xs rounded-full font-label-sm text-label-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeFilter === 'medical-alerts'
                ? 'bg-primary-container text-on-primary shadow-xs'
                : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-error animate-ping"></span>
            <span>Con Alertas Médicas</span>
            <span
              className={`px-space-xs py-space-2xs rounded-full text-[10px] ${
                activeFilter === 'medical-alerts'
                  ? 'bg-white/20'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              18
            </span>
          </button>

          <RequirePermission permission="vaccines.due.view">
            <button
              onClick={() => setActiveFilter('vaccines-due')}
              className={`filter-tab flex items-center gap-space-xs px-space-md py-space-xs rounded-full font-label-sm text-label-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeFilter === 'vaccines-due'
                  ? 'bg-[#b45309] text-white shadow-xs'
                  : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">notification_important</span>
              <span>Vacunas por Vencer (RU-REC-08)</span>
              <span
                className={`px-space-xs py-space-2xs rounded-full text-[10px] ${
                  activeFilter === 'vaccines-due' ? 'bg-white/20' : 'bg-surface-container-highest'
                }`}
              >
                {
                  pets.filter(
                    (p) =>
                      p.vaccinationStatusText === 'Próxima fecha' ||
                      p.vaccinationSubtext.toLowerCase().includes('días') ||
                      p.vaccinationSubtext.toLowerCase().includes('refuerzo') ||
                      p.vaccinationCoverage < 100
                  ).length
                }
              </span>
            </button>
          </RequirePermission>
        </div>
      </section>

      {/* RU-REC-08: Quick Campaign Panel for Due Vaccines */}
      {can('vaccines.due.view') && (
        <div className="p-space-md rounded-xl bg-amber-500/10 border border-amber-500/30 mb-space-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-sm animate-fade-in">
          <div className="flex items-center gap-space-sm">
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-[24px]">contact_phone</span>
            </div>
            <div>
              <h4 className="font-bold text-sm text-on-surface">
                Campaña de Vacunación Preventiva (RU-REC-08)
              </h4>
              <p className="text-xs text-on-surface-variant">
                Pacientes con vacunas o refuerzos próximos a vencer para coordinar cita y contactar al tutor.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveFilter('vaccines-due')}
            className="px-space-md py-space-xs rounded-lg bg-[#b45309] hover:opacity-90 text-white font-label-sm text-label-sm font-semibold transition-opacity cursor-pointer whitespace-nowrap shadow-xs"
          >
            Filtrar Vacunas Próximas
          </button>
        </div>
      )}

      {/* Interactive High-Density SaaS Patient Table */}
      <section className="bg-surface-container-lowest rounded-2xl shadow-xs border border-surface-container-high/60 overflow-hidden flex flex-col">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm tracking-wide uppercase">
                <th className="py-space-md px-space-md font-semibold">Mascota &amp; Especie</th>
                <th className="py-space-md px-space-sm font-semibold">Microchip ID</th>
                <th className="py-space-md px-space-md font-semibold">Tutor / Contacto</th>
                <th className="py-space-md px-space-sm font-semibold">Estado Clínico &amp; Vacunas</th>
                <th className="py-space-md px-space-md font-semibold">Última Visita</th>
                <th className="py-space-md px-space-sm font-semibold">Próxima Cita</th>
                <th className="py-space-md px-space-md text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high/30 text-body-sm text-on-surface">
              {filteredAndSortedPets.map((pet) => {
                const isMenuOpen = activeMenuId === pet.id;
                return (
                  <tr
                    key={pet.id}
                    className="hover:bg-surface-container-low/60 transition-colors group"
                  >
                    {/* Mascota & Especie */}
                    <td className="py-space-md px-space-md">
                      <div className="flex items-center gap-space-sm">
                        <div
                          className="relative w-12 h-12 flex-shrink-0 cursor-pointer"
                          onClick={() => onSelectPet(pet.id)}
                        >
                          <img
                            className="w-12 h-12 rounded-xl object-cover shadow-xs"
                            src={pet.photoUrl}
                            alt={pet.name}
                          />
                          <span
                            className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center text-[10px]"
                            title={pet.species}
                          >
                            <span className="material-symbols-outlined text-[12px]">
                              {pet.species === 'Canino'
                                ? 'sound_detection_dog_barking'
                                : pet.species === 'Felino'
                                ? 'pets'
                                : 'cruelty_free'}
                            </span>
                          </span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-space-xs">
                            <span
                              onClick={() => onSelectPet(pet.id)}
                              className="font-headline-sm text-headline-sm text-on-surface font-bold truncate hover:text-primary cursor-pointer transition-colors"
                            >
                              {pet.name}
                            </span>
                            <span className="font-label-sm text-label-sm px-space-xs py-space-2xs rounded-full bg-surface-container text-on-surface-variant">
                              {pet.gender} • {pet.neutered ? 'Castrado' : 'Entero'}
                            </span>
                          </div>
                          <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                            {pet.breed} • {pet.age}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Microchip */}
                    <td className="py-space-md px-space-sm">
                      <div className="flex items-center gap-space-xs font-mono font-label-md text-label-md text-on-surface-variant bg-surface-container-low px-space-xs py-space-2xs rounded-lg w-max border border-surface-container-high/40">
                        <span className="material-symbols-outlined text-[16px] text-primary">
                          qr_code_2
                        </span>
                        <span>{pet.chipId}</span>
                      </div>
                    </td>

                    {/* Tutor */}
                    <td className="py-space-md px-space-md">
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-on-surface font-semibold truncate">
                          {pet.tutor.name}
                        </span>
                        <div className="flex items-center gap-space-xs mt-space-2xs flex-wrap">
                          <a
                            href={`https://wa.me/${pet.tutor.phone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-space-2xs text-secondary hover:text-primary transition-colors text-[12px]"
                            title="Enviar mensaje por WhatsApp"
                          >
                            <span className="material-symbols-outlined text-[14px]">chat</span>
                            <span>{pet.tutor.phone}</span>
                          </a>
                          <span className="text-outline text-xs">•</span>
                          <span className="text-on-surface-variant text-[12px] truncate max-w-[120px]">
                            {pet.tutor.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Estado Clínico */}
                    <td className="py-space-md px-space-sm">
                      <div className="flex flex-col items-start gap-space-2xs">
                        {pet.criticalAllergy ? (
                          <span className="inline-flex items-center gap-space-2xs px-space-xs py-space-2xs rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-error"></span>
                            {pet.vaccinationStatusText}
                          </span>
                        ) : pet.activeTreatment ? (
                          <span className="inline-flex items-center gap-space-2xs px-space-xs py-space-2xs rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                            {pet.vaccinationStatusText}
                          </span>
                        ) : pet.species === 'Exótico' ? (
                          <span className="inline-flex items-center gap-space-2xs px-space-xs py-space-2xs rounded-full bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-outline"></span>
                            {pet.vaccinationStatusText}
                          </span>
                        ) : pet.age.includes('meses') ? (
                          <span className="inline-flex items-center gap-space-2xs px-space-xs py-space-2xs rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                            {pet.vaccinationStatusText}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-space-2xs px-space-xs py-space-2xs rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                            {pet.vaccinationStatusText}
                          </span>
                        )}
                        <span
                          className={`font-label-sm text-label-sm text-[11px] ${
                            pet.criticalAllergy ? 'text-error font-semibold' : 'text-on-surface-variant'
                          }`}
                        >
                          {pet.vaccinationSubtext}
                        </span>
                      </div>
                    </td>

                    {/* Última Visita */}
                    <td className="py-space-md px-space-md">
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-on-surface font-medium">
                          {pet.lastVisit.date}
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          {pet.lastVisit.reason}
                        </span>
                      </div>
                    </td>

                    {/* Próxima Cita */}
                    <td className="py-space-md px-space-sm">
                      {pet.nextAppointment ? (
                        pet.nextAppointment.urgent ? (
                          <div className="flex items-center gap-space-xs text-error font-semibold">
                            <span className="material-symbols-outlined text-[16px]">
                              priority_high
                            </span>
                            <span className="font-label-md text-label-md">
                              {pet.nextAppointment.date}
                            </span>
                          </div>
                        ) : pet.nextAppointment.date === 'Pendiente' ? (
                          <button
                            onClick={() =>
                              onOpenNotice(
                                `Agendar Cita: ${pet.name}`,
                                `Programar cita preventiva para ${pet.name} (${pet.tutor.name}). Contactar al ${pet.tutor.phone}.`
                              )
                            }
                            className="inline-flex items-center gap-space-2xs text-primary font-label-sm text-label-sm font-semibold hover:underline cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[14px]">
                              add_alarm
                            </span>
                            <span>Agendar cita</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-space-xs text-on-surface">
                            <span className="material-symbols-outlined text-[16px] text-primary">
                              event
                            </span>
                            <span className="font-label-md text-label-md font-semibold">
                              {pet.nextAppointment.date}
                            </span>
                          </div>
                        )
                      ) : (
                        <span className="text-outline text-xs">Sin cita programada</span>
                      )}
                    </td>

                    {/* Acciones */}
                    <td className="py-space-md px-space-md text-right">
                      <div className="flex items-center justify-end gap-space-xs">
                        <button
                          onClick={() => onSelectPet(pet.id)}
                          className="px-space-sm py-space-xs rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors font-label-sm text-label-sm font-semibold cursor-pointer"
                          title={`Abrir ficha completa de ${pet.name}`}
                        >
                          Ver Ficha
                        </button>
                        <RequirePermission permission="clinical.evolution.create">
                          <button
                            onClick={() => onOpenEvolution(pet.id)}
                            className="p-space-xs rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors shadow-xs cursor-pointer"
                            title="Iniciar Nueva Consulta"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              stethoscope
                            </span>
                          </button>
                        </RequirePermission>

                        <div className="relative">
                          <button
                            onClick={() =>
                              setActiveMenuId(isMenuOpen ? null : pet.id)
                            }
                            className="p-space-xs rounded-lg hover:bg-surface-container transition-colors text-on-surface-variant cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              more_vert
                            </span>
                          </button>

                          {isMenuOpen && (
                            <div className="absolute right-0 top-full mt-1 w-52 bg-surface-container-lowest rounded-xl shadow-xl z-20 py-space-xs flex flex-col text-left border border-surface-container-high/60">
                              <RequirePermission permission="pets.manage">
                                <button
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    onOpenNotice(
                                      `Editar Mascota: ${pet.name}`,
                                      `Edición de datos censales, raza y señas de ${pet.name} (RU-REC-04, RN-01).`
                                    );
                                  }}
                                  className="w-full px-space-md py-space-xs text-on-surface hover:bg-surface-container flex items-center gap-space-xs font-label-sm text-label-sm cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-[16px]">edit</span>
                                  <span>Editar Mascota</span>
                                </button>
                              </RequirePermission>
                              <RequirePermission permission="owners.manage">
                                <button
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    onOpenNotice(
                                      `Editar Tutor: ${pet.tutor.name}`,
                                      `Actualización de teléfono y contacto para ${pet.tutor.name} (RU-REC-04, RN-02).`
                                    );
                                  }}
                                  className="w-full px-space-md py-space-xs text-on-surface hover:bg-surface-container flex items-center gap-space-xs font-label-sm text-label-sm cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-[16px]">manage_accounts</span>
                                  <span>Editar Tutor</span>
                                </button>
                              </RequirePermission>
                              <RequirePermission permission="pets.transfer">
                                <button
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    onOpenNotice(
                                      `Transferir Mascota: ${pet.name}`,
                                      `Transferir titularidad de ${pet.name} a otro propietario registrado (RU-REC-10, RN-01).`
                                    );
                                  }}
                                  className="w-full px-space-md py-space-xs text-on-surface hover:bg-surface-container flex items-center gap-space-xs font-label-sm text-label-sm cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-[16px]">move_up</span>
                                  <span>Transferir Mascota</span>
                                </button>
                              </RequirePermission>
                              <button
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onSelectPet(pet.id);
                                }}
                                className="px-space-md py-space-xs text-on-surface hover:bg-surface-container flex items-center gap-space-xs font-label-sm text-label-sm cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-[16px]">
                                  print
                                </span>
                                <span>Imprimir Cartilla</span>
                              </button>
                              <button
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onSelectPet(pet.id);
                                }}
                                className="px-space-md py-space-xs text-on-surface hover:bg-surface-container flex items-center gap-space-xs font-label-sm text-label-sm cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-[16px]">
                                  history_edu
                                </span>
                                <span>Historia Clínica</span>
                              </button>
                              <a
                                href={`https://wa.me/${pet.tutor.phone.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-space-md py-space-xs text-secondary hover:bg-surface-container flex items-center gap-space-xs font-label-sm text-label-sm cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-[16px]">
                                  mark_chat_unread
                                </span>
                                <span>Notificar WhatsApp</span>
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* SaaS Standard Table Pagination Footer */}
        <div className="px-space-md py-space-md bg-surface-container-low/50 flex flex-col sm:flex-row items-center justify-between gap-space-md border-t border-surface-container-high/40">
          {/* Total Counter & Page Sizer */}
          <div className="flex items-center gap-space-md">
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              Mostrando{' '}
              <strong className="text-on-surface font-semibold">
                1-{filteredAndSortedPets.length}
              </strong>{' '}
              de <strong className="text-on-surface font-semibold">1,248</strong> pacientes
            </span>
            <div className="flex items-center gap-space-xs">
              <span className="font-label-sm text-label-sm text-outline">Filas:</span>
              <select className="bg-surface-container-lowest px-space-xs py-1 rounded text-body-sm text-on-surface font-semibold focus:outline-none border border-surface-container-high/40">
                <option value="10">10 por página</option>
                <option value="25">25 por página</option>
                <option value="50">50 por página</option>
              </select>
            </div>
          </div>

          {/* Page Stepper */}
          <div className="flex items-center gap-space-xs">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-space-xs rounded-lg bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors disabled:opacity-40"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            <button className="w-8 h-8 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold flex items-center justify-center shadow-xs">
              1
            </button>
            <button className="w-8 h-8 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container font-label-md text-label-md font-medium flex items-center justify-center transition-colors">
              2
            </button>
            <button className="w-8 h-8 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container font-label-md text-label-md font-medium flex items-center justify-center transition-colors">
              3
            </button>
            <span className="px-1 text-outline font-bold">...</span>
            <button className="w-8 h-8 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container font-label-md text-label-md font-medium flex items-center justify-center transition-colors">
              125
            </button>
            <button className="p-space-xs rounded-lg bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors">
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
