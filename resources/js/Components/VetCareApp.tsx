import React, { useState, useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { DashboardView } from './DashboardView';
import { DirectorioView } from './DirectorioView';
import { ExpedienteView } from './ExpedienteView';
import { AgendaView } from './AgendaView';
import { FarmaciaView } from './FarmaciaView';
import { FacturacionView } from './FacturacionView';
import { UsuariosView } from './UsuariosView';
import { CatalogosView } from './CatalogosView';
import { ReportesView } from './ReportesView';
import { BitacoraView } from './BitacoraView';
import { PermisosView } from './PermisosView';
import { AccessDeniedView } from './AccessDeniedView';
import { RoleProvider } from '../auth/RoleContext';
import { AppView, canAccessView, Role } from '../auth/permissions';
import {
  NewAppointmentModal,
  NewEvolutionModal,
  ApplyDoseModal,
  NewPetModal,
  ReorderModal,
  DocViewerModal,
  NoticeModal,
  TriageModal,
} from './Modals';
import {
  CURRENT_DOCTOR,
  INITIAL_PETS,
  BRUNO_VACCINES,
  BRUNO_EVOLUTIONS,
  BRUNO_PARASITE_PLAN,
  TODAY_APPOINTMENTS,
  INITIAL_PHARMACY_STOCK,
  INITIAL_INVOICES,
} from '../data/clinicalData';
import { ClinicalPet, VaccineRecord, ClinicalEvolution, LegacyAppointment, PharmacyItem } from '../types';
import { PageProps } from '../types';

export type ViewType = AppView | 'login';

interface VetCareAppProps {
  initialView?: ViewType;
  initialAuthenticated?: boolean;
}

export function VetCareApp({ initialView = 'dashboard', initialAuthenticated = true }: VetCareAppProps) {
  const { auth } = usePage<PageProps>().props;
  const serverRole = auth?.user?.role;
  const initialRole = serverRole ?? 'veterinario';
  const [role, setRole] = useState<Role>(initialRole);
  const [currentUser, setCurrentUser] = useState({
    ...CURRENT_DOCTOR,
    ...(auth?.user ? {
      name: auth.user.name,
      title: auth.user.role_label,
      email: auth.user.email,
    } : {}),
  });
  const [isAuthenticated, setIsAuthenticated] = useState(initialAuthenticated);
  const [currentView, setCurrentView] = useState<ViewType>(initialView);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (!serverRole || !auth?.user) {
      return;
    }

    setRole(serverRole);
    setCurrentUser((user) => ({
      ...user,
      name: auth.user.name,
      title: auth.user.role_label,
      email: auth.user.email,
    }));
  }, [auth?.user, serverRole]);

  // Clinical Datasets
  const [pets, setPets] = useState<ClinicalPet[]>(INITIAL_PETS);
  const [selectedPetId, setSelectedPetId] = useState<string>('pet-bruno');
  const [appointments, setAppointments] = useState<LegacyAppointment[]>(TODAY_APPOINTMENTS);
  const [vaccines, setVaccines] = useState<VaccineRecord[]>(BRUNO_VACCINES);
  const [evolutions, setEvolutions] = useState<ClinicalEvolution[]>(BRUNO_EVOLUTIONS);
  const [parasitePlan] = useState(BRUNO_PARASITE_PLAN);
  const [stockList, setStockList] = useState<PharmacyItem[]>(INITIAL_PHARMACY_STOCK);
  const [invoices] = useState(INITIAL_INVOICES);

  // Modals state
  const [isNewAppointmentModalOpen, setIsNewAppointmentModalOpen] = useState(false);
  const [isNewEvolutionModalOpen, setIsNewEvolutionModalOpen] = useState(false);
  const [isApplyDoseModalOpen, setIsApplyDoseModalOpen] = useState(false);
  const [isNewPetModalOpen, setIsNewPetModalOpen] = useState(false);
  const [isReorderModalOpen, setIsReorderModalOpen] = useState(false);
  const [isTriageModalOpen, setIsTriageModalOpen] = useState(false);

  const [docViewer, setDocViewer] = useState<{
    isOpen: boolean;
    title: string;
    type: 'pdf' | 'image';
    url?: string;
  }>({
    isOpen: false,
    title: '',
    type: 'pdf',
  });

  const [notice, setNotice] = useState<{
    isOpen: boolean;
    title: string;
    desc: string;
  }>({
    isOpen: false,
    title: '',
    desc: '',
  });

  const currentPet = pets.find((p) => p.id === selectedPetId) || pets[0];

  const handleNavigate = (view: ViewType) => {
    setCurrentView(view);
    const targetUrl = view === 'dashboard' ? '/dashboard' : `/${view}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.replace('/', '') as ViewType;
      const validViews: ViewType[] = ['dashboard', 'agenda', 'cola', 'directorio', 'expediente', 'farmacia', 'facturacion', 'usuarios', 'catalogos', 'reportes', 'bitacora', 'permisos', 'login'];
      if (validViews.includes(path)) {
        setCurrentView(path);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectPet = (petId: string) => {
    setSelectedPetId(petId);
    handleNavigate('expediente');
  };

  const handleOpenDocViewer = (title: string, type: 'pdf' | 'image', url?: string) => {
    setDocViewer({
      isOpen: true,
      title,
      type,
      url,
    });
  };

  const handleOpenNotice = (title: string, desc: string) => {
    setNotice({
      isOpen: true,
      title,
      desc,
    });
  };

  const handleSaveAppointment = (newApt: LegacyAppointment) => {
    setAppointments([newApt, ...appointments]);
    handleOpenNotice(
      'Cita Programada con Éxito',
      `Se ha asignado turno a las ${newApt.time} para ${newApt.petName} en ${newApt.room} con ${newApt.doctorName}. Tutor notificado por WhatsApp.`
    );
  };

  const handleSaveEvolution = (newEvo: ClinicalEvolution) => {
    setEvolutions([newEvo, ...evolutions]);
    handleOpenNotice(
      'Evolución Médica Firmada',
      `Se ha registrado la entrada clínica para ${currentPet.name} en el libro facultativo colegiado (Col. Vet #28091).`
    );
  };

  const handleSaveVaccineDose = (newVac: VaccineRecord) => {
    setVaccines([newVac, ...vaccines]);
    handleOpenNotice(
      'Inoculación Registrada en Cartilla',
      `Dosis de ${newVac.name} (${newVac.lotNumber}) aplicada correctamente. Se ha renovado la vigencia inmunológica por 12 meses.`
    );
  };

  const handleSaveNewPet = (newPet: ClinicalPet) => {
    setPets([newPet, ...pets]);
    setSelectedPetId(newPet.id);
    handleNavigate('expediente');
    handleOpenNotice(
      'Mascota Registrada en Censo',
      `Se ha generado el expediente de ${newPet.name} (${newPet.chipId}) asociado al tutor ${newPet.tutor.name}.`
    );
  };

  const handleReorderSuccess = () => {
    setStockList((prev) =>
      prev.map((item) =>
        item.code === 'VAC-FEL-03'
          ? { ...item, stock: item.stock + 20, status: 'Normal' }
          : item
      )
    );
    handleOpenNotice(
      'Orden de Compra Confirmada',
      'Se han solicitado 20 dosis de Vacuna Felina Triple a Zoetis Sanidad Animal con envío isotermo urgente 24h. Stock actualizado preventivamente.'
    );
  };

  // If user navigated to Login view or logged out
  if (!isAuthenticated || currentView === 'login') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-6">
        <div className="rounded-2xl bg-surface-container-lowest p-8 text-center shadow-xl">
          <h1 className="font-headline-md text-headline-md text-on-surface">Sesión requerida</h1>
          <p className="mt-2 text-sm text-on-surface-variant">Ingresa para acceder a VetCare OS.</p>
          <button onClick={() => router.visit('/login')} className="mt-5 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-on-primary">Ir al inicio de sesión</button>
        </div>
      </div>
    );
  }

  const canSeeCurrentView = canAccessView(role, currentView);

  return (
    <RoleProvider role={role}>
    <div className="min-h-screen bg-surface font-body-md text-body-md text-on-surface antialiased">
      {/* Fixed Left Sidebar */}
      <Sidebar
        currentView={currentView}
        onNavigate={(view) => handleNavigate(view as ViewType)}
        onLogout={() => {
          router.post('/logout');
        }}
        currentUser={currentUser}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area (offset left by 260px on desktop) */}
      <div className="lg:pl-[260px] min-h-screen flex flex-col">
        {/* Fixed Top Header */}
        <Header
          onToggleMobile={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          onOpenNewAppointment={() => setIsNewAppointmentModalOpen(true)}
          onSelectPet={handleSelectPet}
          allPets={pets}
          currentUser={currentUser}
          onLogout={() => {
            router.post('/logout');
          }}
          onOpenNotice={handleOpenNotice}
        />

        {/* Dynamic Route View */}
        <main className="w-full pt-16 bg-surface px-space-md lg:px-space-lg pb-space-2xl min-h-screen">
          {!canSeeCurrentView && (
            <AccessDeniedView view={currentView} onNavigate={(view) => handleNavigate(view)} />
          )}

          {canSeeCurrentView && currentView === 'dashboard' && (
            <DashboardView
              appointments={appointments}
              allPets={pets}
              onSelectPet={handleSelectPet}
              onOpenNewAppointment={() => setIsNewAppointmentModalOpen(true)}
              onOpenPrescription={() => setIsNewEvolutionModalOpen(true)}
              onOpenEvolution={() => setIsNewEvolutionModalOpen(true)}
              onOpenReorder={() => setIsReorderModalOpen(true)}
              onOpenDocViewer={handleOpenDocViewer}
              onOpenNotice={handleOpenNotice}
            />
          )}

          {canSeeCurrentView && currentView === 'directorio' && (
            <DirectorioView
              pets={pets}
              onSelectPet={handleSelectPet}
              onOpenNewPetModal={() => setIsNewPetModalOpen(true)}
              onOpenEvolution={() => setIsNewEvolutionModalOpen(true)}
              onOpenNotice={handleOpenNotice}
            />
          )}

          {canSeeCurrentView && currentView === 'expediente' && (
            <ExpedienteView
              currentPet={currentPet}
              allPets={pets}
              onSelectPet={handleSelectPet}
              vaccines={vaccines}
              evolutions={evolutions}
              parasitePlan={parasitePlan}
              onOpenEvolutionModal={() => setIsNewEvolutionModalOpen(true)}
              onOpenPrescriptionModal={() => setIsNewEvolutionModalOpen(true)}
              onOpenApplyDoseModal={() => setIsApplyDoseModalOpen(true)}
              onOpenScheduleModal={() => setIsNewAppointmentModalOpen(true)}
              onOpenTriageModal={() => setIsTriageModalOpen(true)}
              onOpenDocViewer={handleOpenDocViewer}
              onOpenNotice={handleOpenNotice}
            />
          )}

          {canSeeCurrentView && currentView === 'agenda' && (
            <AgendaView
              appointments={appointments}
              onOpenNewAppointment={() => setIsNewAppointmentModalOpen(true)}
              onSelectPet={handleSelectPet}
              onOpenNotice={handleOpenNotice}
            />
          )}

          {canSeeCurrentView && currentView === 'farmacia' && (
            <FarmaciaView
              stockList={stockList}
              onOpenReorder={() => setIsReorderModalOpen(true)}
              onOpenNotice={handleOpenNotice}
            />
          )}

          {canSeeCurrentView && currentView === 'facturacion' && (
            <FacturacionView invoices={invoices} onOpenNotice={handleOpenNotice} />
          )}

          {canSeeCurrentView && currentView === 'usuarios' && <UsuariosView onOpenNotice={handleOpenNotice} />}
          {canSeeCurrentView && currentView === 'catalogos' && <CatalogosView onOpenNotice={handleOpenNotice} />}
          {canSeeCurrentView && currentView === 'reportes' && <ReportesView onOpenNotice={handleOpenNotice} />}
          {canSeeCurrentView && currentView === 'bitacora' && <BitacoraView onOpenNotice={handleOpenNotice} />}
          {canSeeCurrentView && currentView === 'permisos' && <PermisosView />}
        </main>
      </div>

      {/* Global Modals */}
      {isNewAppointmentModalOpen && (
        <NewAppointmentModal
          pets={pets}
          onClose={() => setIsNewAppointmentModalOpen(false)}
          onSave={handleSaveAppointment}
        />
      )}

      {isNewEvolutionModalOpen && (
        <NewEvolutionModal
          currentPet={currentPet}
          onClose={() => setIsNewEvolutionModalOpen(false)}
          onSave={handleSaveEvolution}
        />
      )}

      {isApplyDoseModalOpen && (
        <ApplyDoseModal
          currentPet={currentPet}
          onClose={() => setIsApplyDoseModalOpen(false)}
          onSave={handleSaveVaccineDose}
        />
      )}

      {isNewPetModalOpen && (
        <NewPetModal
          onClose={() => setIsNewPetModalOpen(false)}
          onSave={handleSaveNewPet}
        />
      )}

      {isReorderModalOpen && (
        <ReorderModal
          onClose={() => setIsReorderModalOpen(false)}
          onSuccess={handleReorderSuccess}
        />
      )}

      {isTriageModalOpen && (
        <TriageModal
          currentPet={currentPet}
          onClose={() => setIsTriageModalOpen(false)}
        />
      )}

      {docViewer.isOpen && (
        <DocViewerModal
          title={docViewer.title}
          type={docViewer.type}
          url={docViewer.url}
          onClose={() => setDocViewer({ ...docViewer, isOpen: false })}
        />
      )}

      {notice.isOpen && (
        <NoticeModal
          title={notice.title}
          desc={notice.desc}
          onClose={() => setNotice({ ...notice, isOpen: false })}
        />
      )}
    </div>
    </RoleProvider>
  );
}
export default VetCareApp;
