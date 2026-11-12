import { ClinicalPet, VaccineRecord, ParasiteTreatment, ClinicalEvolution, LegacyAppointment, PharmacyItem, Invoice } from '../types';

export const CURRENT_DOCTOR = {
  name: 'Dra. Sarah Jenkins',
  title: 'Directora Médica',
  colNumber: 'COL-28091',
  email: 'dra.jenkins@vetcare.com',
  currentBox: 'Box 2 (Consultas)',
  avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAnx37aFupY2StBOvXFf1FeZFC3GXzlnDVUM7wTpuxO3NcpHsx4Io78j-Mhd8QBfPyGJbY0f8WHuCDNnppcnIrL4tbRh2bJTgU_VVtN4NF2AGU_nC0CWXDs0NTN5pU1Uc0DFDw7ClFl4OQJbjJZAj3_tFkFn_BRy0Ny5O484gmlNVm_nLmkcAZsQijdL1EGkwgy5TAooLiUWd1mXUcNWIqt0rziOrtKLuqEkpdR91GK7JxTPDRnFG3r'
};

export const INITIAL_PETS: ClinicalPet[] = [
  {
    id: 'pet-bruno',
    name: 'Bruno',
    species: 'Canino',
    breed: 'Boxer Alemán',
    gender: 'Macho',
    neutered: true,
    age: '4 años 2 meses',
    birthDate: '15/08/2020',
    weight: 28.4,
    chipId: '981-002-991',
    bloodType: 'DEA 1.1+',
    photoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC4fdYTgCcechO-LJKFRUszsapSwqXlW82FUUy08lyjs4MkbJ7VcCfg2aTveDN1tdWz-p2Hu1pvw7X8mRfG9lysd7CbX0fydPeOynVlWvOoxDqbsCXX_9uCcNrX8fvTd6jZWsFHb3XsOpuoPc8lXt1_VKDRTyc5wyUJdzHlwCNp_dFkj-TaZlZcxs6-rar0i1bcxl-c1wnFaxG9m_iUwB_VklxYRON2fql7ffW3bJzrlkYWzzvPOYjI',
    status: 'Activo',
    criticalAllergy: {
      level: 'NIVEL 1 - CRÍTICO',
      substance: 'penicilina y derivados betalactámicos',
      warningText: 'Sensibilidad severa a la penicilina y derivados betalactámicos. NO administrar bajo ninguna circunstancia amoxicilina / ácido clavulánico, ampicilina o cefalosporinas de primera generación.',
      contraindicated: ['Amoxicilina', 'Ácido Clavulánico', 'Ampicilina', 'Cefalexina', 'Cefazolina'],
      historyText: 'Episodio anafiláctico agudo registrado el 14/02/2022 tras administración de amoxicilina/clavulánico para herida superficial. Presentó edema facial bilateral periorbital, urticaria generalizada, hipotensión súbita y estridor laríngeo. Requirió dexametasona EV y epinefrina 1:1000 con monitorización en UCI durante 24 horas.'
    },
    tutor: {
      name: 'Diego Morales',
      type: 'Tutor Principal',
      phone: '+34 654 987 321',
      email: 'diego.m@email.com'
    },
    vaccinationStatusText: 'Al día (3/4)',
    vaccinationSubtext: 'Refuerzo Bordetella en 27 días',
    vaccinationCoverage: 85,
    lastVisit: {
      date: '15 Oct 2024',
      reason: 'Claudicación MP Izquierdo'
    },
    nextAppointment: {
      date: '20 Nov 2024',
      urgent: false,
      reason: 'Vacunación Bordetella'
    },
    hasMedicalAlert: true
  },
  {
    id: 'pet-max',
    name: 'Max',
    species: 'Canino',
    breed: 'Golden Retriever',
    gender: 'Macho',
    neutered: true,
    age: '3 años 4 m',
    birthDate: '12/06/2021',
    weight: 29.4,
    chipId: '981-002-991',
    bloodType: 'DEA 1.2',
    photoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD8fdCxFYVVg6pqgLh6uztUnMojZJL_WBErYWyvFgot1_Z1b3XuPv7A9VZSlmFTwcxFVoLzFK6fBMcl57oZDCMEP3BChn7tyOd9NjnVQ_ALKpqmnugscnHnmFLGb4-ucEEjmQSpH4f_aacV3ZCtbM_9JO89hvWUf5ty5r9VcJLThMQ4myjmqntf1EUOTGmyibPj8rNXvz_ZAghafTwzyGpzUGgDN5C_wh1xhSQnAyltJseqkNQR3eP-',
    status: 'Activo',
    tutor: {
      name: 'Dra. Claudia Benítez',
      type: 'Tutor Principal',
      phone: '+34 612 345 678',
      email: 'c.benitez@mail.com'
    },
    vaccinationStatusText: 'Al día (Polivalente)',
    vaccinationSubtext: 'Vence en 8 meses',
    vaccinationCoverage: 100,
    lastVisit: {
      date: '15 Oct 2024',
      reason: 'Control anual & Dental'
    },
    nextAppointment: {
      date: '12 Nov 2024',
      urgent: false,
      reason: 'Revisión periódica y refuerzo séxtuple DHPP'
    },
    hasMedicalAlert: false
  },
  {
    id: 'pet-luna',
    name: 'Luna',
    species: 'Felino',
    breed: 'Siamés Tradicional',
    gender: 'Hembra',
    neutered: true,
    age: '6 años',
    birthDate: '04/03/2018',
    weight: 4.1,
    chipId: '981-004-322',
    bloodType: 'Tipo A',
    photoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCf_zlC5_kRYjLUjcoCJwRJJF7pBJEuylC8IaMXbIM35sN55YabcmWGJFOhIFa9KiGcZPPRjfwHbiNZ-wEgpgYDpAlV7zEGoCzKU0MKwq8HXC0QeorEC9wZzE041D_GfewV61BvowTiVrPrW6iJALmU3Wu7Lo4JZd0MuxPlkX3lgmWs1L0k1kqvM_bNJhvLH4rTNQdwzGLPKEVRSd3q4Q1ZaZUVuAM711EURVP1w4j2Mu4sH4SiEcU-',
    status: 'Activo',
    criticalAllergy: {
      level: 'NIVEL 1 - CRÍTICO',
      substance: 'Penicilina / Insuficiencia Renal Crónica II',
      warningText: 'Alergia estricta a betalactámicos e Insuficiencia Renal Estadio II (IRIS). Ajustar dosis renal y evitar nefrotóxicos.',
      contraindicated: ['Penicilina', 'Amoxicilina', 'AINEs nefrotóxicos', 'Aminoglucósidos']
    },
    tutor: {
      name: 'Marcos Silveira',
      type: 'Tutor Principal',
      phone: '+34 689 112 233',
      email: 'msilva@vets.es'
    },
    vaccinationStatusText: 'Alergia a Penicilina / IRC II',
    vaccinationSubtext: 'Tratamiento Renal Continuo',
    vaccinationCoverage: 75,
    lastVisit: {
      date: 'Ayer, 09:30',
      reason: 'Bioquímica & Ecografía Renal'
    },
    nextAppointment: {
      date: '28 Oct (Urgente)',
      urgent: true,
      reason: 'Ajuste de quelante de fósforo y control SDMA'
    },
    activeTreatment: 'Semintra + Dieta Renal + Quelante',
    hasMedicalAlert: true
  },
  {
    id: 'pet-milo',
    name: 'Milo',
    species: 'Canino',
    breed: 'Bulldog Francés',
    gender: 'Macho',
    neutered: false,
    age: '4 meses',
    birthDate: '20/06/2024',
    weight: 6.2,
    chipId: '981-008-119',
    bloodType: 'DEA 1.1-',
    photoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCbShCWTDA70ufWdgCFY6AlBHdNvoT6xq5k2AXbIpowU2N1A8ftj4Z-IQ_T1iuHqbsfdgXlsxUsQ7hZlgBMzs-dmJhXKPG7WA06FNdYIjNVQGo-oQhpvtdmm9pvNvV4sHP8JFNdfFh1AVusP5eKNlF2aSv7YEXRMy8DpNoWJuzxiOPPAv74s8iFvvO7MpR7QhGIjPiGUaEbulpSD002hpWJQySPgKWOKXEhWqvvYO9ufr3Fi2oU6AMd',
    status: 'Activo',
    tutor: {
      name: 'Lucía Hernando',
      type: 'Tutor Principal',
      phone: '+34 655 443 322',
      email: 'luciah@live.com'
    },
    vaccinationStatusText: 'Plan Cachorro (Fase 2/3)',
    vaccinationSubtext: 'Parvovirus + Moquillo',
    vaccinationCoverage: 60,
    lastVisit: {
      date: '10 Oct 2024',
      reason: 'Desparasitación interna'
    },
    nextAppointment: {
      date: '30 Oct 2024',
      urgent: false,
      reason: 'Tercera dosis Polivalente cachorros'
    },
    hasMedicalAlert: false
  },
  {
    id: 'pet-thor',
    name: 'Thor',
    species: 'Exótico',
    breed: 'Hurón Sable',
    gender: 'Macho',
    neutered: true,
    age: '2 años 1 m',
    birthDate: '10/09/2022',
    weight: 1.4,
    chipId: '981-019-450',
    bloodType: 'Especie N/A',
    photoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAU1_21yyvyb5FIlDYC0UPhvt3aUD4e4cutzkY2Qbo7t_xzlm2f-MbUUFzGmjLfpsuOt94eCpyUzYa0rhQRSs6Qar3eot8VgehQw2XCaFnBRjOpkR4OdQvTGLUNjxVqzj1d1dawiTOF1SQTAwewWYc15yiVZIe6FCCFWDqeOeHPVUnV0eABWkxC15sFRsP8GgFc7z-fNYCL2pxxChqP9fTpS8R2e6S9vay7kl8UyzEDcvdS6HQI_AqZ',
    status: 'Activo',
    tutor: {
      name: 'Javier Gómez Ruiz',
      type: 'Tutor Principal',
      phone: '+34 677 908 821',
      email: 'jgomez@telefonica.net'
    },
    vaccinationStatusText: 'Vacuna próx. vencer (Rabia)',
    vaccinationSubtext: 'Vence en 5 días',
    vaccinationCoverage: 70,
    lastVisit: {
      date: '04 Sep 2024',
      reason: 'Revisión glandular'
    },
    nextAppointment: {
      date: 'Pendiente',
      urgent: false,
      reason: 'Refuerzo antirrábico anual'
    },
    hasMedicalAlert: true
  },
  {
    id: 'pet-nala',
    name: 'Nala',
    species: 'Felino',
    breed: 'Común Europeo',
    gender: 'Hembra',
    neutered: true,
    age: '5 años',
    birthDate: '01/05/2019',
    weight: 3.8,
    chipId: '981-011-804',
    bloodType: 'Tipo A',
    photoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCwEbpr1sP1hvzB_uJgnit9SlvToEBkYIWdIgIFXmkgbsGRAawm6NRn4kfDdYsQWONEw6gjzmuyb92EE6TEMoOdPrNsdXHliWBPFIEgNKxECtX5SYQoMJ4qzXlS4bq3VWizv3zixuqI3NIcT56EkQgESFgSCtZD40JiC1MiKr_kmAp58iDQeemhSO9sDjXBqtCDffIMe8w78blggluhqtw82Ab0kO_KLS8_o7QedNoBspg07MK_9TUd',
    status: 'Activo',
    tutor: {
      name: 'Patricia Vega',
      type: 'Tutor Principal',
      phone: '+34 644 229 988',
      email: 'patti.vega@gmail.com'
    },
    vaccinationStatusText: 'En Tratamiento Activo (Dermatitis)',
    vaccinationSubtext: 'Apoquel 3.6mg diario',
    vaccinationCoverage: 90,
    lastVisit: {
      date: '18 Oct 2024',
      reason: 'Citología cutánea'
    },
    nextAppointment: {
      date: '05 Nov 2024',
      urgent: false,
      reason: 'Control dermatológico y prueba de exclusión'
    },
    activeTreatment: 'Apoquel 3.6mg diario',
    hasMedicalAlert: false
  }
];

export const BRUNO_VACCINES: VaccineRecord[] = [
  {
    id: 'vac-1',
    name: 'Polivalente (DHPPi/L)',
    diseases: 'Moquillo, Parvovirus, Hepatitis, Leptospirosis',
    appliedDate: '15/09/2024',
    lotNumber: 'Lote #B9284',
    manufacturer: 'Zoetis',
    nextBoosterDate: '15/09/2025',
    nextBoosterCountdown: 'En 10 meses',
    status: 'Completada'
  },
  {
    id: 'vac-2',
    name: 'Vacuna Antirrábica (Rabia)',
    diseases: 'Obligatoria autonómica • Cód. Reg. 4402',
    appliedDate: '10/05/2024',
    lotNumber: 'Lote #R4412',
    manufacturer: 'Merial',
    nextBoosterDate: '10/05/2025',
    nextBoosterCountdown: 'En 6 meses',
    status: 'Al día'
  },
  {
    id: 'vac-3',
    name: 'Tos de las Perreras (Bordetella)',
    diseases: 'Inmunización intranasal activa',
    appliedDate: '- - -',
    lotNumber: 'Dosis pendiente',
    manufacturer: 'MSD Animal Health',
    nextBoosterDate: '20/11/2024',
    nextBoosterCountdown: 'En 27 días',
    status: 'Próxima fecha'
  },
  {
    id: 'vac-4',
    name: 'Leishmania Preventiva',
    diseases: 'Test serológico previo Negativo (02/03/24)',
    appliedDate: '12/03/2024',
    lotNumber: 'Lote #L9011',
    manufacturer: 'Leti',
    nextBoosterDate: '12/03/2025',
    nextBoosterCountdown: 'En 4 meses',
    status: 'Al día'
  }
];

export const BRUNO_PARASITE_PLAN: ParasiteTreatment[] = [
  {
    type: 'Externa (Garrapatas / Pulgas)',
    productName: 'Bravecto 1000mg (Comprimido)',
    activeIngredients: 'Protección sistémica trimestral',
    lastDoseDate: '18/08/2024',
    nextRenewalDate: '18/11/2024',
    countdownDays: 25,
    status: 'Activa'
  },
  {
    type: 'Interna (Nematodos / Cestodos)',
    productName: 'Milbemax Perros Grandes',
    activeIngredients: 'Milbemicina oxima + Praziquantel',
    lastDoseDate: '15/09/2024',
    nextRenewalDate: '15/12/2024',
    countdownDays: 52,
    status: 'Activa'
  }
];

export const BRUNO_EVOLUTIONS: ClinicalEvolution[] = [
  {
    id: 'evo-1',
    dateTime: '15 Octubre 2024 • 11:30',
    type: 'Consulta General',
    doctorName: 'Dra. Sarah Jenkins',
    doctorLicense: 'Col. Vet #28091',
    vitals: {
      temperature: 38.6,
      heartRate: 92,
      respiratoryRate: 24
    },
    anamnesis: 'Tutor refiere claudicación leve en miembro pélvico izquierdo tras carrera intensa en el parque. Sin apetito disminuido ni letargo.',
    examination: 'Buena condición corporal (3/5). Palpación articular sin crepitación evidente ni distensión capsular en rodilla. Reflejo de cajón negativo. Leve molestia a la hiperextensión de cadera izquierda.',
    diagnosis: 'Sobrecarga muscular / leve tendinopatía glútea.',
    therapeuticPlan: 'Reposo activo 7 días con paseos cortos. Cimalgex 80mg (1 comprimido diario durante 5 días con comida). Control de peso riguroso.',
    attachments: [
      {
        name: 'RX_Pelvis_Ventrodorsal.dcm',
        size: '2.4 MB',
        format: 'DICOM',
        type: 'image',
        previewUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB1_AnTYN_lo7fdNLzXNp2EEym82anDKledsZQsqZNHOVmonWWhARLwhEq84tCA_B-TYKwpq-b5TIO2XsAjCwGn9Ssl07OXWQCvDFCe9T5IuW5S97xbE6SRI7bpJYznuEodxuFIMhJq7pSbloanF3w8irRPkGWclZwXWiDBAhSV0BWSiriKvnTFelHmW0BUpHMkeXwe2zlNgsMLUP0u2EFCyOX7wepdDSasFGaQiQWveJ7M4vvXD5K1'
      },
      {
        name: 'Analitica_Hematologia.pdf',
        size: 'IDEXX Lab',
        format: 'OK (Normovolemia)',
        type: 'pdf'
      }
    ]
  },
  {
    id: 'evo-2',
    dateTime: '15 Septiembre 2024 • 17:00',
    type: 'Vacunación & Chequeo Anual',
    doctorName: 'Dr. Marco Silva',
    doctorLicense: 'Col. Vet #24119',
    doctorSpecialty: 'Especialista en Medicina Interna',
    vitals: {
      temperature: 38.4,
      heartRate: 88,
      weight: 28.1
    },
    anamnesis: 'Visita programada de medicina preventiva anual. Sin sintomatología aguda reportada por el tutor.',
    examination: 'Exploración clínica preventiva: Mucosas rosadas y húmedas, TRC < 2s. Ganglios linfáticos periféricos simétricos y normales. Auscultación cardiopulmonar limpia sin soplos ni estertores.',
    diagnosis: 'Paciente sano apto para inmunoprofilaxis.',
    therapeuticPlan: 'Inoculación subcutánea escápula derecha vacuna Polivalente DHPPi/L (Lote B9284). Buena tolerancia inmediata. Se entrega recordatorio de refuerzo anual.'
  }
];

export const TODAY_APPOINTMENTS: LegacyAppointment[] = [
  {
    id: 'apt-1',
    time: '10:30 AM',
    petId: 'pet-max',
    petName: 'Max',
    petSpecies: 'Canino',
    petBreed: 'G. Retriever',
    petPhotoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB4AxWFV1B0b6wK6Q4K8gvoZ3ywydZiwLzpU5X016xEo-RePK2pruJEzY1FvuG4Z2hKTP1eB09t7kA-6pm66dkE0ZlFKGmSbXaWKFh7k7ulqSjmYYWnLEqIcstJwZjP7ObN-ma_SofHCpu6RkMDWuFUv4Cd_zfbflHLAe9sKeUahYZi_FPHrLUi_W_g0FkH0Ruj2cf8p6Tx2COAS8TAg7koqAg_HMD_2_avfexzjtibQBhBGbpfnQRn',
    tutorName: 'Carlos Mendoza',
    tutorPhone: '+34 612 889 004',
    reason: 'Revisión anual y refuerzo séxtuple DHPP',
    doctorName: 'Dra. Jenkins',
    room: 'Box 2',
    status: 'En Consulta'
  },
  {
    id: 'apt-2',
    time: '11:00 AM',
    petId: 'pet-luna',
    petName: 'Luna',
    petSpecies: 'Felino',
    petBreed: 'Europeo Común',
    petPhotoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAzvGrufNWqTnNrqr1x3Nts51tyT0b2h0Wua-AKyhqUcuLG9LRJeUX14zCm5caNLWoFzHEFimovdicroxkPFJqL5LD0AOa9llsEer_R3cRpov3GUhEDo19VmzGetUmy1Aoea7-fXPkwD-UkRfXIf5c8_iXWfjZdryW1BMx3_SoM6Nx3cJGWHHeBXBQNzcc5JaVialb0MxtYYTM4etqCf8pzwb8zz-DvlRYGfM30MGMOnRyKJanzBq4F',
    tutorName: 'Elena Rovira',
    tutorPhone: '+34 655 421 990',
    reason: 'Control otitis externa derecha',
    doctorName: 'Dr. Silva',
    room: 'Box 1',
    status: 'En Espera'
  },
  {
    id: 'apt-3',
    time: '09:45 AM',
    petId: 'pet-rocky',
    petName: 'Rocky',
    petSpecies: 'Canino',
    petBreed: 'Bulldog Francés',
    petPhotoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAKqqK_HFmi8QZXZGWqlzXvFt1lMrFeOHI3Nge0S2NK1salNjeErNXTJZVWvIVMQ5T3TGFvMhVAPeCvfFYD4cqNyIDvqe4qiAdkGVhD19hIYu4hOk2ggR0uiGt-IjXIR5lbSw-1koUhKOSoCdsAqC_iu7yloVoA9IRDFK0QIXnZVQnJAz6BU8q6BCeqWxev6PN3hMXInmnn7bJ9BrUGeM-8-Z1Nvlxwvy8he40cj4oqp0bp9Bu---V0',
    tutorName: 'Marcos Valls',
    tutorPhone: '+34 689 312 005',
    reason: 'Ecocardiograma control trimestral',
    doctorName: 'Dra. Jenkins',
    room: 'Box 2',
    status: 'Completado'
  },
  {
    id: 'apt-4',
    time: '11:30 AM',
    petId: 'pet-thor-husky',
    petName: 'Thor',
    petSpecies: 'Canino',
    petBreed: 'Husky Siberiano',
    petPhotoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDGIpY7FOv1NPj6x71aisvCl5G3y8FJyMA8Urxe5bAUYj1sYXX2NUxXwNjrgV-2WNl5t7UjL7FlrYsOVNF2wd5v3oHVPkumT8oDqi-RmqT19pLLG6X2EZLiP0Vu53KwwXSKgMpFFojEsXKapy_vkyfFchWVDpox_9zW9oErZRlpiftWTZO3bL10Vi4s0dskBKXOPft2zs2BcBU5YR9YOUwIDZhLcVt-44WjU46X0n4pMgoxf8RD_sVo',
    tutorName: 'Laura Beltrán',
    tutorPhone: '+34 601 773 219',
    reason: 'Cojera súbita post. der.',
    doctorName: 'Dr. Silva',
    room: 'Box Traumatología',
    status: 'En Espera'
  },
  {
    id: 'apt-5',
    time: '12:00 PM',
    petId: 'pet-misi',
    petName: 'Misi',
    petSpecies: 'Felino',
    petBreed: 'Siames',
    petPhotoUrl: '',
    tutorName: 'Javier Gómez',
    tutorPhone: '+34 633 118 724',
    reason: 'Desparasitación + Chip',
    doctorName: 'Dra. Jenkins',
    room: 'Box 2',
    status: 'Cancelado'
  }
];

export const INITIAL_PHARMACY_STOCK: PharmacyItem[] = [
  {
    id: 'pharm-1',
    code: 'VAC-FEL-03',
    name: 'Vacuna Felina Triple (Nobivac Tricat Trio)',
    category: 'Biológico / Vacuna',
    stock: 3,
    minStock: 10,
    unit: 'Viales monodosis',
    lot: 'L-8829-M',
    expiration: '28/11/2024',
    price: 38.50,
    status: 'Crítico',
    location: 'Nevera Box Farmacia B - Estante 2'
  },
  {
    id: 'pharm-2',
    code: 'PAR-EXT-01',
    name: 'Bravecto 1000mg Fluralaner (20-40 kg)',
    category: 'Antiparasitario',
    stock: 24,
    minStock: 8,
    unit: 'Comprimidos masticables',
    lot: 'L-5512-Z',
    expiration: '15/06/2026',
    price: 44.00,
    status: 'Normal',
    location: 'Armario A - Cajón 3'
  },
  {
    id: 'pharm-3',
    code: 'PAR-INT-02',
    name: 'Milbemax Perros Grandes (>5kg)',
    category: 'Antiparasitario',
    stock: 38,
    minStock: 12,
    unit: 'Comprimidos',
    lot: 'L-3011-E',
    expiration: '20/09/2025',
    price: 18.20,
    status: 'Normal',
    location: 'Armario A - Cajón 1'
  },
  {
    id: 'pharm-4',
    code: 'MED-AIN-01',
    name: 'Cimalgex 80mg (Cimicoxib)',
    category: 'Antiinflamatorio / Analgésico',
    stock: 14,
    minStock: 6,
    unit: 'Comprimidos ranurados',
    lot: 'L-4491-C',
    expiration: '10/03/2026',
    price: 29.80,
    status: 'Normal',
    location: 'Cajón Seguro AINEs'
  },
  {
    id: 'pharm-5',
    code: 'MED-DER-01',
    name: 'Apoquel 3.6mg (Oclacitinib)',
    category: 'Antiinflamatorio / Analgésico',
    stock: 19,
    minStock: 5,
    unit: 'Comprimidos',
    lot: 'L-9921-A',
    expiration: '30/08/2025',
    price: 52.00,
    status: 'Normal',
    location: 'Armario B - Dermatología'
  },
  {
    id: 'pharm-6',
    code: 'VAC-CAN-01',
    name: 'Polivalente Canina DHPPi/L Vanguard Plus',
    category: 'Biológico / Vacuna',
    stock: 32,
    minStock: 15,
    unit: 'Viales monodosis',
    lot: 'L-B9284',
    expiration: '15/09/2025',
    price: 32.00,
    status: 'Normal',
    location: 'Nevera Box Farmacia A'
  }
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'inv-1',
    number: 'FAC-2024-0891',
    date: '24/10/2024 10:45',
    clientName: 'Marcos Valls',
    petName: 'Rocky (Bulldog Francés)',
    items: [
      { description: 'Ecocardiograma Doppler Cardíaco Completo', quantity: 1, unitPrice: 85.00, total: 85.00 },
      { description: 'Sedación leve monitorizada', quantity: 1, unitPrice: 35.00, total: 35.00 }
    ],
    total: 120.00,
    paymentMethod: 'Tarjeta',
    status: 'Cobrado'
  },
  {
    id: 'inv-2',
    number: 'FAC-2024-0890',
    date: '24/10/2024 09:30',
    clientName: 'Elena Rovira',
    petName: 'Luna (Europeo Común)',
    items: [
      { description: 'Citología ótica bilateral', quantity: 1, unitPrice: 24.00, total: 24.00 },
      { description: 'Gotas óticas Aurizon 10ml', quantity: 1, unitPrice: 19.50, total: 19.50 }
    ],
    total: 43.50,
    paymentMethod: 'Efectivo',
    status: 'Cobrado'
  },
  {
    id: 'inv-3',
    number: 'FAC-2024-0889',
    date: '23/10/2024 18:20',
    clientName: 'Diego Morales',
    petName: 'Bruno (Boxer)',
    items: [
      { description: 'Consulta Traumatológica Especializada', quantity: 1, unitPrice: 48.00, total: 48.00 },
      { description: 'Estudio Radiográfico Digital Pelvis (2 proyecciones)', quantity: 1, unitPrice: 62.00, total: 62.00 },
      { description: 'Cimalgex 80mg Blíster x8', quantity: 1, unitPrice: 18.50, total: 18.50 }
    ],
    total: 128.50,
    paymentMethod: 'Tarjeta',
    status: 'Cobrado'
  }
];
