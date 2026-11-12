import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { DirectorioView } from './components/DirectorioView';
import { ExpedienteView } from './components/ExpedienteView';
import { AgendaView } from './components/AgendaView';
import { FarmaciaView } from './components/FarmaciaView';
import { FacturacionView } from './components/FacturacionView';
import { LoginView } from './components/LoginView';
import {
  NewAppointmentModal,
  NewEvolutionModal,
  ApplyDoseModal,
  NewPetModal,
  ReorderModal,
  DocViewerModal,
  NoticeModal,
  TriageModal,
} from './components/Modals';
import {
  CURRENT_DOCTOR,
  INITIAL_PETS,
  BRUNO_VACCINES,
  BRUNO_EVOLUTIONS,
  BRUNO_PARASITE_PLAN,
  TODAY_APPOINTMENTS,
  INITIAL_PHARMACY_STOCK,
  INITIAL_INVOICES,
} from './data/clinicalData';
import { Pet, VaccineRecord, ClinicalEvolution, Appointment, PharmacyItem } from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState(CURRENT_DOCTOR);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [currentView, setCurrentView] = useState<'dashboard' | 'agenda' | 'directorio' | 'expediente' | 'farmacia' | 'facturacion' | 'login'>('expediente');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Clinical Datasets
  const [pets, setPets] = useState<Pet[]>(INITIAL_PETS);
  const [selectedPetId, setSelectedPetId] = useState<string>('pet-bruno');
  const [appointments, setAppointments] = useState<Appointment[]>(TODAY_APPOINTMENTS);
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

  const handleSelectPet = (petId: string) => {
    setSelectedPetId(petId);
    setCurrentView('expediente');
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

  const handleSaveAppointment = (newApt: Appointment) => {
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

  const handleSaveNewPet = (newPet: Pet) => {
    setPets([newPet, ...pets]);
    setSelectedPetId(newPet.id);
    setCurrentView('expediente');
    handleOpenNotice(
      'Mascota Registrada en Censo',
      `Se ha generado el expediente de ${newPet.name} (${newPet.chipId}) asociado al tutor ${newPet.tutor.name}.`
    );
  };

  const handleReorderSuccess = () => {
    // Increase stock for critical item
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
      <div className="min-h-screen bg-surface">
        <LoginView
          onLoginSuccess={(user) => {
            setCurrentUser({
              ...CURRENT_DOCTOR,
              name: user.name,
              title: user.title,
              avatarUrl: user.avatarUrl,
              email: user.email,
            });
            setIsAuthenticated(true);
            setCurrentView('expediente');
          }}
          onOpenNotice={handleOpenNotice}
        />

        {notice.isOpen && (
          <NoticeModal
            title={notice.title}
            desc={notice.desc}
            onClose={() => setNotice({ ...notice, isOpen: false })}
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface font-body-md text-body-md text-on-surface antialiased">
      {/* Fixed Left Sidebar */}
      <Sidebar
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view as any)}
        onLogout={() => {
          setIsAuthenticated(false);
          setCurrentView('login');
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
            setIsAuthenticated(false);
            setCurrentView('login');
          }}
          onOpenNotice={handleOpenNotice}
        />

        {/* Dynamic Route View */}
        <main className="w-full pt-16 bg-surface px-space-md lg:px-space-lg pb-space-2xl min-h-screen">
          {currentView === 'dashboard' && (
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

          {currentView === 'directorio' && (
            <DirectorioView
              pets={pets}
              onSelectPet={handleSelectPet}
              onOpenNewPetModal={() => setIsNewPetModalOpen(true)}
              onOpenEvolution={() => setIsNewEvolutionModalOpen(true)}
              onOpenNotice={handleOpenNotice}
            />
          )}

          {currentView === 'expediente' && (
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

          {currentView === 'agenda' && (
            <AgendaView
              appointments={appointments}
              onOpenNewAppointment={() => setIsNewAppointmentModalOpen(true)}
              onSelectPet={handleSelectPet}
              onOpenNotice={handleOpenNotice}
            />
          )}

          {currentView === 'farmacia' && (
            <FarmaciaView
              stockList={stockList}
              onOpenReorder={() => setIsReorderModalOpen(true)}
              onOpenNotice={handleOpenNotice}
            />
          )}

          {currentView === 'facturacion' && (
            <FacturacionView invoices={invoices} onOpenNotice={handleOpenNotice} />
          )}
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
  );
}
