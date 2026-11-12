import React, { useState } from 'react';
import { ClinicalPet, LegacyAppointment, ClinicalEvolution, VaccineRecord } from '../types';

interface NewAppointmentModalProps {
  pets: ClinicalPet[];
  onClose: () => void;
  onSave: (apt: LegacyAppointment) => void;
}

export const NewAppointmentModal: React.FC<NewAppointmentModalProps> = ({ pets, onClose, onSave }) => {
  const [petId, setPetId] = useState(pets[0]?.id || 'pet-bruno');
  const [time, setTime] = useState('12:30 PM');
  const [reason, setReason] = useState('Revisión clínica y control de medicación');
  const [doctorName, setDoctorName] = useState('Dra. Jenkins');
  const [room, setRoom] = useState('Box 2');

  const selectedPet = pets.find((p) => p.id === petId) || pets[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newApt: LegacyAppointment = {
      id: `apt-${Date.now()}`,
      time,
      petId: selectedPet.id,
      petName: selectedPet.name,
      petSpecies: selectedPet.species,
      petBreed: selectedPet.breed,
      petPhotoUrl: selectedPet.photoUrl,
      tutorName: selectedPet.tutor.name,
      tutorPhone: selectedPet.tutor.phone,
      reason,
      doctorName,
      room,
      status: 'En Espera'
    };
    onSave(newApt);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-surface-container-high relative">
        <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
          <div className="flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined text-[24px]">calendar_add_on</span>
            <h3 className="font-bold text-base text-on-surface">Agendar Nueva Cita Veterinaria</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container text-outline">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="py-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Seleccionar Paciente *
            </label>
            <select
              value={petId}
              onChange={(e) => setPetId(e.target.value)}
              className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {pets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.species} - {p.breed}) - Tutor: {p.tutor.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Hora de la Cita *
              </label>
              <input
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="12:30 PM"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Ubicación / Box *
              </label>
              <select
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="Box 1">Box 1 (Consultas)</option>
                <option value="Box 2">Box 2 (Atención Inmediata)</option>
                <option value="Box 3">Box 3 (Especialidades)</option>
                <option value="Quirófano A">Quirófano A (Cirugía)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Facultativo Asignado *
            </label>
            <select
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="Dra. Jenkins">Dra. Sarah Jenkins (Directora Médica)</option>
              <option value="Dr. Silva">Dr. Marco Silva (Cirugía & Quirófano)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Motivo de la Consulta *
            </label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-2 focus:ring-primary"
              required
            ></textarea>
          </div>

          <div className="pt-3 border-t border-surface-container-high/60 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container shadow-xs"
            >
              Confirmar y Notificar Tutor
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface NewEvolutionModalProps {
  currentPet: ClinicalPet;
  onClose: () => void;
  onSave: (evo: ClinicalEvolution) => void;
}

export const NewEvolutionModal: React.FC<NewEvolutionModalProps> = ({ currentPet, onClose, onSave }) => {
  const [type, setType] = useState('Consulta General');
  const [temperature, setTemperature] = useState('38.5');
  const [heartRate, setHeartRate] = useState('90');
  const [respiratoryRate, setRespiratoryRate] = useState('22');
  const [weight, setWeight] = useState(currentPet.weight ? String(currentPet.weight) : '');
  const [weightError, setWeightError] = useState('');
  const [anamnesis, setAnamnesis] = useState('Tutor acude para control evolutivo. Paciente muestra mejoría de la sintomatología.');
  const [examination, setExamination] = useState('Constantes vitales estables. Palpación abdominal blanda y depresible. Mucosas normocoloreadas.');
  const [diagnosis, setDiagnosis] = useState('Evolución favorable.');
  const [therapeuticPlan, setTherapeuticPlan] = useState('Mantener pauta farmacológica pautada. Próxima revisión en 7 días.');
  const [selectedDrug, setSelectedDrug] = useState('');
  const [allergyConfirmed, setAllergyConfirmed] = useState(false);
  const [allergyError, setAllergyError] = useState('');

  // RN-07: Contraindicated drug detection if patient has critical allergy
  const contraindicatedList = currentPet.criticalAllergy?.contraindicated || [
    'Amoxicilina',
    'Ácido Clavulánico',
    'Ampicilina',
    'Cefalexina',
    'Cefazolina',
    'Penicilina'
  ];

  const matchedContraindication = currentPet.criticalAllergy
    ? contraindicatedList.find(
        (drug) =>
          therapeuticPlan.toLowerCase().includes(drug.toLowerCase()) ||
          selectedDrug.toLowerCase().includes(drug.toLowerCase())
      )
    : undefined;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Enforce RN-09: Patient weight is required for dosage calculation
    const parsedWeight = parseFloat(weight);
    if (!weight || isNaN(parsedWeight) || parsedWeight <= 0) {
      setWeightError('El peso del paciente es obligatorio en cada consulta para el cálculo de dosis (RN-09).');
      return;
    }

    // Enforce RN-07: Explicit confirmation required when prescribing contraindicated drug to allergic patient
    if (matchedContraindication && !allergyConfirmed) {
      setAllergyError(
        `RN-07: Debe confirmar explícitamente la prescripción de "${matchedContraindication}" debido a la alergia crítica del paciente.`
      );
      return;
    }

    const newEvo: ClinicalEvolution = {
      id: `evo-${Date.now()}`,
      dateTime: `Hoy, 24 Octubre 2024 • ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      type,
      doctorName: 'Dra. Sarah Jenkins',
      doctorLicense: 'Col. Vet #28091',
      vitals: {
        temperature: parseFloat(temperature) || 38.5,
        heartRate: parseInt(heartRate) || 90,
        respiratoryRate: parseInt(respiratoryRate) || 22,
        weight: parsedWeight
      },
      anamnesis,
      examination,
      diagnosis,
      therapeuticPlan
    };
    onSave(newEvo);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-surface-container-high relative max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
          <div className="flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined text-[24px]">clinical_notes</span>
            <h3 className="font-bold text-base text-on-surface">
              Nueva Evolución Médica: {currentPet.name} ({currentPet.breed})
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container text-outline">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="py-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Tipo de Entrada Clínica *
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option>Consulta General</option>
              <option>Revisión Traumatológica</option>
              <option>Control Dermatológico</option>
              <option>Seguimiento Post-Quirúrgico</option>
              <option>Urgencia / Triaje</option>
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Tª Corporal (°C)
              </label>
              <input
                type="number"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Frec. Cardíaca (lpm)
              </label>
              <input
                type="number"
                value={heartRate}
                onChange={(e) => setHeartRate(e.target.value)}
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Frec. Resp. (rpm)
              </label>
              <input
                type="number"
                value={respiratoryRate}
                onChange={(e) => setRespiratoryRate(e.target.value)}
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Peso (kg) * <span className="text-primary font-bold">(RN-09)</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={weight}
                onChange={(e) => {
                  setWeight(e.target.value);
                  if (parseFloat(e.target.value) > 0) setWeightError('');
                }}
                className={`w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border focus:outline-none focus:ring-2 focus:ring-primary ${
                  weightError ? 'border-error ring-1 ring-error' : 'border-surface-container-high/60'
                }`}
                placeholder="28.4"
                required
              />
              {weightError && (
                <span className="text-[10px] text-error font-medium block mt-0.5">{weightError}</span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Anamnesis *
            </label>
            <textarea
              rows={2}
              value={anamnesis}
              onChange={(e) => setAnamnesis(e.target.value)}
              className="w-full p-2.5 bg-surface-container-low rounded-lg text-xs text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Exploración Clínica *
            </label>
            <textarea
              rows={2}
              value={examination}
              onChange={(e) => setExamination(e.target.value)}
              className="w-full p-2.5 bg-surface-container-low rounded-lg text-xs text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Juicio Diagnóstico *
            </label>
            <input
              type="text"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-on-surface-variant">
                Plan Terapéutico y Prescripción *
              </label>
              {currentPet.criticalAllergy && (
                <span className="text-[11px] text-error font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">warning</span>
                  Alergia: {currentPet.criticalAllergy.substance}
                </span>
              )}
            </div>

            <div className="mb-2">
              <select
                value={selectedDrug}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedDrug(val);
                  if (val) {
                    setTherapeuticPlan((prev) =>
                      prev ? `${prev}\nPrescripción: ${val}` : `Prescripción: ${val}`
                    );
                  }
                }}
                className="w-full h-9 px-3 bg-surface-container-low rounded-lg text-xs text-on-surface border border-surface-container-high/60 focus:outline-none"
              >
                <option value="">-- Seleccionar fármaco de referencia o escribir abajo --</option>
                <option value="Amoxicilina / Ácido Clavulánico (875/125 mg)">
                  ⚠️ Amoxicilina / Ácido Clavulánico (Betalactámico - Contraindicado en alérgicos)
                </option>
                <option value="Cefalexina 500 mg">
                  ⚠️ Cefalexina (Cefalosporina - Contraindicado en alérgicos)
                </option>
                <option value="Ampicilina 250 mg">
                  ⚠️ Ampicilina (Penicilina - Contraindicado en alérgicos)
                </option>
                <option value="Marbofloxacino 20 mg (Fluoroquinolona segura)">
                  ✓ Marbofloxacino 20 mg (Alternativa segura)
                </option>
                <option value="Clindamicina 150 mg (Lincosamida segura)">
                  ✓ Clindamicina 150 mg (Alternativa segura)
                </option>
                <option value="Meloxicam 1.5 mg/ml">Meloxicam suspensión oral 1.5 mg/ml</option>
              </select>
            </div>

            <textarea
              rows={2}
              value={therapeuticPlan}
              onChange={(e) => setTherapeuticPlan(e.target.value)}
              className="w-full p-2.5 bg-surface-container-low rounded-lg text-xs text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          {/* RN-07: Contraindicated drug warning and explicit confirmation checkbox */}
          {matchedContraindication && (
            <div className="p-3.5 rounded-xl bg-error-container text-on-error-container border border-error/40 flex flex-col gap-2 animate-fade-in">
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-error text-[22px] flex-shrink-0">
                  warning
                </span>
                <div className="flex-1">
                  <div className="font-bold text-xs uppercase tracking-wide text-error">
                    Alerta Crítica de Contraindicación Farmacológica (RN-07)
                  </div>
                  <p className="text-xs text-on-error-container/90 mt-0.5">
                    El paciente tiene alergia registrada a{' '}
                    <strong>{currentPet.criticalAllergy?.substance}</strong>. El fármaco{' '}
                    <strong>"{matchedContraindication}"</strong> está contraindicado y puede inducir
                    reacciones anafilácticas severas.
                  </p>
                </div>
              </div>
              <label className="flex items-center gap-2 pt-2 border-t border-error/20 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allergyConfirmed}
                  onChange={(e) => {
                    setAllergyConfirmed(e.target.checked);
                    if (e.target.checked) setAllergyError('');
                  }}
                  className="w-4 h-4 rounded text-error focus:ring-error cursor-pointer"
                />
                <span className="text-xs font-semibold text-on-error-container">
                  Confirmo explícitamente la prescripción bajo mi criterio y responsabilidad facultativa (RN-07) *
                </span>
              </label>
              {allergyError && (
                <span className="text-[11px] text-error font-bold">{allergyError}</span>
              )}
            </div>
          )}

          <div className="pt-3 border-t border-surface-container-high/60 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container shadow-xs"
            >
              Firmar y Registrar en Historial
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ApplyDoseModalProps {
  currentPet: Pet;
  onClose: () => void;
  onSave: (vac: VaccineRecord) => void;
}

export const ApplyDoseModal: React.FC<ApplyDoseModalProps> = ({ currentPet, onClose, onSave }) => {
  const [vaccineName, setVaccineName] = useState('Tos de las Perreras (Bordetella)');
  const [lotNumber, setLotNumber] = useState('Lote #MSD-2024');
  const [manufacturer, setManufacturer] = useState('MSD Animal Health');
  const [route, setRoute] = useState('Intranasal');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord: VaccineRecord = {
      id: `vac-${Date.now()}`,
      name: vaccineName,
      diseases: 'Inmunización activa administrada en clínica',
      appliedDate: '24/10/2024',
      lotNumber,
      manufacturer,
      nextBoosterDate: '24/10/2025',
      nextBoosterCountdown: 'En 12 meses',
      status: 'Al día'
    };
    onSave(newRecord);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl border border-surface-container-high relative">
        <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
          <div className="flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined text-[24px]">vaccines</span>
            <h3 className="font-bold text-base text-on-surface">
              Inoculación de Dosis: {currentPet.name}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container text-outline">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="py-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Biológico / Vacuna *
            </label>
            <select
              value={vaccineName}
              onChange={(e) => setVaccineName(e.target.value)}
              className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none"
            >
              <option value="Tos de las Perreras (Bordetella)">Tos de las Perreras (Bordetella)</option>
              <option value="Polivalente (DHPPi/L)">Polivalente Canina (DHPPi/L)</option>
              <option value="Vacuna Antirrábica (Rabia)">Vacuna Antirrábica (Rabia Oficial)</option>
              <option value="Leishmania Preventiva">Leishmania Preventiva (Leti)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Lote Sanitario *
              </label>
              <input
                type="text"
                value={lotNumber}
                onChange={(e) => setLotNumber(e.target.value)}
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Laboratorio *
              </label>
              <input
                type="text"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Vía de Aplicación *
            </label>
            <select
              value={route}
              onChange={(e) => setRoute(e.target.value)}
              className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none"
            >
              <option>Intranasal</option>
              <option>Subcutánea Escápula Derecha</option>
              <option>Subcutánea Escápula Izquierda</option>
              <option>Intramuscular</option>
            </select>
          </div>

          <div className="p-3 rounded-lg bg-surface-container-low text-xs text-on-surface-variant">
            Facultativo inoculador: <strong>Dra. Sarah Jenkins (COL-28091)</strong>. Se estampará sello
            digital en la cartilla comunitaria UE.
          </div>

          <div className="pt-3 border-t border-surface-container-high/60 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
            >
              Certificar Inoculación
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface NewPetModalProps {
  onClose: () => void;
  onSave: (pet: ClinicalPet) => void;
}

export const NewPetModal: React.FC<NewPetModalProps> = ({ onClose, onSave }) => {
  const [name, setName] = useState('');
  const [species, setSpecies] = useState<'Canino' | 'Felino' | 'Exótico'>('Canino');
  const [breed, setBreed] = useState('');
  const [gender, setGender] = useState<'Macho' | 'Hembra'>('Macho');
  const [neutered, setNeutered] = useState(false);
  const [chipId, setChipId] = useState('');
  const [weight, setWeight] = useState('10.0');
  const [age, setAge] = useState('1 año');
  const [tutorName, setTutorName] = useState('');
  const [tutorPhone, setTutorPhone] = useState('+34 ');
  const [tutorEmail, setTutorEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPet: ClinicalPet = {
      id: `pet-${Date.now()}`,
      name: name.trim() || 'Nuevo Paciente',
      species,
      breed: breed.trim() || 'Común',
      gender,
      neutered,
      age: age.trim() || 'Desconocida',
      weight: parseFloat(weight) || 5.0,
      chipId: chipId.trim() || '981-XXX-XXX',
      photoUrl:
        species === 'Canino'
          ? 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=200&auto=format&fit=crop&q=80'
          : species === 'Felino'
          ? 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=200&auto=format&fit=crop&q=80',
      status: 'Activo',
      tutor: {
        name: tutorName.trim() || 'Tutor Registrado',
        type: 'Tutor Principal',
        phone: tutorPhone.trim() || '+34 600 000 000',
        email: tutorEmail.trim() || 'tutor@email.com'
      },
      vaccinationStatusText: 'Al día',
      vaccinationSubtext: 'Registrado en sistema',
      vaccinationCoverage: 100,
      lastVisit: {
        date: 'Hoy',
        reason: 'Alta de censo clínico'
      }
    };
    onSave(newPet);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-surface-container-high relative max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
          <div className="flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined text-[24px]">app_registration</span>
            <h3 className="font-bold text-base text-on-surface">Alta de Mascota &amp; Tutor</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container text-outline">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="py-4 space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Nombre Mascota *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Toby"
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Especie *
              </label>
              <select
                value={species}
                onChange={(e) => setSpecies(e.target.value as any)}
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none"
              >
                <option value="Canino">Canino</option>
                <option value="Felino">Felino</option>
                <option value="Exótico">Exótico / Pequeño Mamífero</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">Raza *</label>
              <input
                type="text"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                placeholder="Ej. Labrador / Siamés"
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Microchip (15 dígitos) *
              </label>
              <input
                type="text"
                value={chipId}
                onChange={(e) => setChipId(e.target.value)}
                placeholder="981-002-XXX"
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">Sexo</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none"
              >
                <option value="Macho">Macho</option>
                <option value="Hembra">Hembra</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">Peso (kg)</label>
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">Edad</label>
              <input
                type="text"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="Ej. 2 años"
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-surface-container-high/40">
            <span className="text-xs uppercase font-bold text-outline block mb-2">
              Datos del Tutor Principal
            </span>
            <div className="grid grid-cols-2 gap-3 mb-2">
              <div>
                <label className="block text-xs text-on-surface-variant mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  value={tutorName}
                  onChange={(e) => setTutorName(e.target.value)}
                  placeholder="Nombre y apellidos"
                  className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-on-surface-variant mb-1">Teléfono Contacto *</label>
                <input
                  type="text"
                  value={tutorPhone}
                  onChange={(e) => setTutorPhone(e.target.value)}
                  placeholder="+34 600 000 000"
                  className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-on-surface-variant mb-1">Correo Electrónico</label>
              <input
                type="email"
                value={tutorEmail}
                onChange={(e) => setTutorEmail(e.target.value)}
                placeholder="ejemplo@email.com"
                className="w-full h-10 px-3 bg-surface-container-low rounded-lg text-sm text-on-surface border border-surface-container-high/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-surface-container-high/60 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container shadow-xs"
            >
              Guardar Ficha en Censo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ReorderModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export const ReorderModal: React.FC<ReorderModalProps> = ({ onClose, onSuccess }) => {
  const [doses, setDoses] = useState(20);
  const [supplier] = useState('Zoetis Sanidad Animal S.L.');
  const [urgency] = useState('Envío Express Frío 24 Horas');

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl border border-surface-container-high relative">
        <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
          <div className="flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined text-[24px]">local_shipping</span>
            <h3 className="font-bold text-base text-on-surface">Repedido Urgente de Farmacia</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container text-outline">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="py-4 space-y-3 text-xs">
          <div className="p-3 rounded-lg bg-error-container text-on-error-container font-semibold">
            Medicamento Crítico: Vacuna Felina Triple (Nobivac Tricat Trio)
          </div>
          <div>
            <label className="block text-outline font-semibold mb-1">Proveedor Oficial:</label>
            <div className="p-2.5 rounded bg-surface-container-low font-bold text-on-surface">
              {supplier}
            </div>
          </div>
          <div>
            <label className="block text-outline font-semibold mb-1">Cantidad de Dosis a Solicitar:</label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="10"
                max="100"
                value={doses}
                onChange={(e) => setDoses(parseInt(e.target.value) || 20)}
                className="w-24 h-10 px-3 rounded bg-surface-container-low font-bold text-base text-on-surface border border-surface-container-high/60"
              />
              <span className="text-on-surface-variant font-medium">Viales monodosis con disolvente</span>
            </div>
          </div>
          <div>
            <label className="block text-outline font-semibold mb-1">Prioridad de Transporte:</label>
            <div className="p-2.5 rounded bg-surface-container-low text-secondary font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">ac_unit</span>
              <span>{urgency} (Isotermo 2°C - 8°C)</span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-surface-container-high/60 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-semibold"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              onSuccess();
              onClose();
            }}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container shadow-xs"
          >
            Emitir Orden de Compra
          </button>
        </div>
      </div>
    </div>
  );
};

interface DocViewerModalProps {
  title: string;
  type: 'pdf' | 'image';
  url?: string;
  onClose: () => void;
}

export const DocViewerModal: React.FC<DocViewerModalProps> = ({ title, type, url, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-surface-container-high relative max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60 flex-shrink-0">
          <div className="flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined text-[24px]">
              {type === 'image' ? 'radiology' : 'picture_as_pdf'}
            </span>
            <h3 className="font-bold text-base text-on-surface">{title}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container text-outline">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="py-4 flex-1 overflow-y-auto">
          {type === 'image' && url ? (
            <div className="flex flex-col items-center justify-center bg-black/90 p-4 rounded-xl">
              <img src={url} alt={title} className="max-h-[60vh] object-contain rounded-lg" />
              <div className="mt-3 flex items-center gap-4 text-xs text-white/80">
                <span>Visualizador DICOM Integrado</span>
                <span>•</span>
                <span>Proyección: Ventrodorsal Estricta</span>
                <span>•</span>
                <span>Resolución: 2048 x 1536</span>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-surface-container-low border border-surface-container-high/60 space-y-4">
              <div className="flex justify-between items-start pb-3 border-b border-surface-container-high/60">
                <div>
                  <h4 className="font-bold text-base text-primary">IDEXX VETLAB DIAGNOSTICS</h4>
                  <p className="text-xs text-on-surface-variant">Laboratorio Central Veterinario de Referencia</p>
                </div>
                <span className="px-2.5 py-1 bg-secondary-container text-on-secondary-container rounded text-xs font-bold">
                  Validación Digital OK
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-outline block">Paciente:</span>
                  <strong className="text-on-surface">Bruno (Boxer Alemán)</strong>
                </div>
                <div>
                  <span className="text-outline block">Microchip ID:</span>
                  <strong className="text-on-surface">981-002-991</strong>
                </div>
                <div>
                  <span className="text-outline block">Tutor:</span>
                  <span className="text-on-surface">Diego Morales</span>
                </div>
                <div>
                  <span className="text-outline block">Facultativo Solicitante:</span>
                  <span className="text-on-surface">Dra. Sarah Jenkins</span>
                </div>
              </div>

              <div className="bg-surface-container-lowest p-4 rounded-lg border border-surface-container-high/40 text-xs space-y-2">
                <div className="font-bold text-on-surface pb-1 border-b border-surface-container-high/40">
                  PANEL HEMATOLÓGICO Y BIOQUÍMICA SÉRICA
                </div>
                <div className="flex justify-between py-1">
                  <span>Hematíes (RBC):</span>
                  <span className="font-bold">7.2 x10^6/µL (Normal: 5.5 - 8.5)</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Hemoglobina (HGB):</span>
                  <span className="font-bold">15.4 g/dL (Normal: 12.0 - 18.0)</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Leucocitos (WBC):</span>
                  <span className="font-bold">8.9 x10^3/µL (Normal: 6.0 - 17.0)</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Creatinina Sérica:</span>
                  <span className="font-bold">1.1 mg/dL (Normal: 0.5 - 1.5)</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Alanina Aminotransferasa (ALT):</span>
                  <span className="font-bold">34 U/L (Normal: 10 - 100)</span>
                </div>
              </div>

              <p className="text-xs text-on-surface-variant italic">
                Conclusión analítica: Perfil hematológico y metabólico compatible con normovolemia y función
                hepatorrenal preservada.
              </p>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-surface-container-high/60 flex justify-between items-center flex-shrink-0">
          <span className="text-xs text-outline font-medium">VetCare OS • Cifrado Clínico Sanitario</span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
          >
            Cerrar Visualizador
          </button>
        </div>
      </div>
    </div>
  );
};

interface NoticeModalProps {
  title: string;
  desc: string;
  onClose: () => void;
}

export const NoticeModal: React.FC<NoticeModalProps> = ({ title, desc, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl border border-surface-container-high relative">
        <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
          <div className="flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined text-[24px]">info</span>
            <h3 className="font-bold text-base text-on-surface">{title}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container text-outline">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
        <div className="py-4 text-xs sm:text-sm text-on-surface leading-relaxed">
          {desc}
        </div>
        <div className="pt-3 border-t border-surface-container-high/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container shadow-xs"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
};

interface TriageModalProps {
  currentPet: ClinicalPet;
  onClose: () => void;
}

export const TriageModal: React.FC<TriageModalProps> = ({ currentPet, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-surface-container-high relative max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/60">
          <div className="flex items-center gap-2 text-error">
            <span className="material-symbols-outlined text-[24px]">emergency</span>
            <h3 className="font-bold text-base text-on-surface">
              Protocolo de Choque &amp; Triaje: {currentPet.name}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container text-outline">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="py-4 space-y-3.5 text-xs">
          <div className="p-3 rounded-lg bg-error-container text-on-error-container font-semibold">
            ESTADO CRÍTICO PREVENTIVO: Peso {currentPet.weight} kg • Grupo {currentPet.bloodType || 'DEA 1.1+'}
          </div>

          <div className="space-y-2">
            <div className="font-bold text-on-surface">1. Vía Venosa y Acceso Vascular:</div>
            <p className="text-on-surface-variant">
              Cateterismo cefálico o safeno con catéter 18G o 20G. Fijación estéril y purgado con suero fisiológico heparinizado.
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-on-surface">2. Fluidoterapia de Resucitación:</div>
            <p className="text-on-surface-variant">
              Ringer Lactato a dosis de choque: bolo inicial de 15-20 ml/kg en 15 minutos ({Math.round(currentPet.weight * 18)} ml), monitorizando presión arterial media (PAM &gt; 65 mmHg).
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-on-surface">3. Monitorización Multiparamétrica:</div>
            <p className="text-on-surface-variant">
              Pulsioximetría continua (SpO2 &gt; 95%), electrocardiograma derivación II, capnografía y temperatura rectal con manta térmica activa.
            </p>
          </div>

          {currentPet.criticalAllergy && (
            <div className="p-3 rounded-lg bg-error-container/60 text-error font-bold">
              RECORDATORIO: Prohibida la administración de betalactámicos en este paciente.
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-surface-container-high/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container"
          >
            Entendido / Cerrar Ficha
          </button>
        </div>
      </div>
    </div>
  );
};
