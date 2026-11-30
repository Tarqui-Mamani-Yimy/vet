### **2.2 Participantes**

| Código | Participante | Responsabilidad en el Negocio |
| :---- | :---- | :---- |
| C-01 | Administrador | Responsable de la gestión general de la clínica, el personal, los catálogos y los reportes. |
| C-02 | Médico Veterinario | Responsable de la atención clínica, diagnóstico, prescripción de tratamientos y aplicación de vacunas. |
| C-03 | Recepcionista | Encargado del registro de propietarios y mascotas, la agenda de citas, la cola de atención y el cobro de servicios. |
| C-04 | Propietario / Tutor | Persona externa responsable de la mascota que solicita los servicios de la clínica. |

## **3\. Actores y Necesidades en General**

| Código | Actor | Tipo | Necesidades Principales |
| :---- | :---- | :---- | :---- |
| C-01 | Administrador | Interno | • Administrar las cuentas de usuario y los roles del personal. • Mantener los catálogos de vacunas, medicamentos y servicios. • Consultar reportes de atenciones y vacunación. • Auditar las operaciones críticas del sistema. • Consultar el tipo de cambio del dólar. |
| C-02 | Médico Veterinario | Interno | • Acceder a la historia clínica completa del paciente. • Registrar consultas, diagnósticos y evolución. • Prescribir tratamientos con dosis correctas. • Registrar vacunas y desparasitaciones con su próximo refuerzo. • Adjuntar exámenes y revisar la evolución del peso del paciente. |
| C-03 | Recepcionista | Interno | • Registrar y buscar propietarios y mascotas sin duplicados. • Agendar, reprogramar y cancelar citas. • Organizar la cola de atención. • Contactar a propietarios con vacunas pendientes y registrar cobros. • Abrir y cerrar la caja diaria. |
| C-04 | Propietario / Tutor | Externo | • Recibir una atención ágil y ordenada. • Obtener recetas claras y el registro de vacunas de su mascota. • Ser informado oportunamente de los refuerzos pendientes. |

**Codificación**

| Prefijo | Actor | Cantidad |
| :---- | :---- | :---- |
| RU-ADM | Administrador | 12 |
| RU-VET | Médico Veterinario | 14 |
| RU-REC | Recepcionista | 12 |
| RU-SIS | Requerimientos Transversales del Sistema | 8 |

**Priorización de requerimientos mediante la metodología MoSCoW**

| PRIORIDAD | SIGNIFICADO | CRITERIO DE ASIGNACIÓN |
| :---- | :---- | :---- |
| Must Have (Debe tener) | Imprescindible | Requerimientos indispensables para que el sistema sea funcional y operable en su primera versión. |
| Should Have (Debería tener) | Importante | Requerimientos de alta prioridad que añaden valor significativo, pero cuya ausencia temporal no impide el funcionamiento básico. |
| Could Have (Podría tener) | Deseable | Requerimientos deseables que se implementarán si los recursos y el tiempo lo permiten. |
| Won't Have (No tendrá por ahora) | Fuera del alcance | Requerimientos fuera del alcance de la primera versión, planificados para fases futuras. |

## **4\. Requerimientos de Usuario del Administrador**

Durante la sesión con el Administrador, el foco principal fue la falta de control sobre quién accede y modifica la información clínica, y la ausencia de datos consolidados para la toma de decisiones. El Administrador explicó que actualmente los registros se encuentran en fichas físicas y hojas de Excel sin control de versiones, que cualquier persona del personal puede alterar, y que no es posible conocer con rapidez cuántas atenciones o vacunas se realizaron en un periodo, ni qué servicios generan mayor demanda. Además, en ambas clínicas se expresó preocupación por el aumento del dólar, que encarece los medicamentos e insumos; ante ello, el equipo propuso incorporar una consulta en tiempo real del tipo de cambio del boliviano frente al dólar.

**Tabla 1\. Requerimientos del Administrador**

| ID | Necesidad Expresada del Cliente | Fuente | Prioridad | Criterio de Satisfacción |
| :---- | :---- | :---- | :---- | :---- |
| RU-ADM-01 | Necesito crear, modificar, activar y desactivar las cuentas de usuario del personal de la clínica. | ENT, PRO | Debe | El sistema permite gestionar cuentas individuales con estado activo/inactivo. |
| RU-ADM-02 | Necesito asignar a cada usuario un rol (Administrador, Médico Veterinario, Recepcionista) que defina lo que puede hacer. | ENT, VAL | Debe | Cada rol habilita únicamente los menús y acciones correspondientes a su función. |
| RU-ADM-03 | Necesito registrar el catálogo de vacunas y antiparasitarios con su especie destino e intervalo de refuerzo. | ENT, DOC | Debe | Cada vacuna registra nombre, laboratorio, especie, número de dosis e intervalo en días. |
| RU-ADM-04 | Necesito registrar el catálogo de medicamentos con su presentación, concentración y dosis de referencia por kilogramo. | ENT, DOC | Debe | El catálogo almacena principio activo, presentación, concentración y dosis mg/kg mínima y máxima. |
| RU-ADM-05 | Necesito registrar el catálogo de servicios médicos de la clínica con sus tarifas vigentes. | ENT, CLI | Debe | Cada servicio (consulta, cirugía, vacunación, etc.) tiene nombre, descripción y precio actualizable. |
| RU-ADM-06 | Necesito consultar el historial de operaciones críticas realizadas por cada usuario. | PRO, VAL | Debe | Bitácora con usuario, fecha, hora, módulo y acción realizada, sin posibilidad de edición. |
| RU-ADM-07 | Necesito obtener reportes de atenciones realizadas por periodo, médico veterinario y tipo de servicio. | ENT, CLI | Debe | Reporte filtrable por rango de fechas, veterinario y servicio con totales. |
| RU-ADM-08 | Necesito un reporte de vacunas aplicadas por periodo y especie. | ENT, DOC | Debería | Reporte con cantidad de dosis aplicadas por vacuna y especie en el rango seleccionado. |
| RU-ADM-09 | Necesito un panel de inicio con indicadores del día (citas, atenciones, vacunas pendientes). | PRO | Debería | El panel muestra los indicadores al ingresar al sistema. |
| RU-ADM-10 | Necesito configurar los datos de la clínica (nombre, NIT, dirección, logo) que aparecen en recetas y reportes. | PRO, CLI | Podría | Los documentos impresos muestran los datos configurados sin modificar código. |
| RU-ADM-11 | Necesito exportar los reportes a formato PDF y Excel. | DOC, PRO | Podría | Botón de exportación que genera archivos .pdf y .xlsx descargables. |
| RU-ADM-12 | Necesito consultar el tipo de cambio actualizado del boliviano frente al dólar para conocer su variación. | ENT, PRO | Debería | El sistema muestra el tipo de cambio referencial Bs/USD vigente (cotización USDT/BOB obtenida de la API de Binance P2P), con su fecha y hora de actualización y el historial de variación. |

## **5\. Requerimientos de Usuario del Médico Veterinario**

Durante la entrevista con los Médicos Veterinarios se analizó la dinámica de atención en consultorio. Señalaron que la principal dificultad es no contar con los antecedentes del paciente al momento de la consulta: las fichas en papel se extravían, están incompletas o son ilegibles, y el propietario no siempre recuerda las vacunas, alergias o tratamientos anteriores. Mencionaron además que el cálculo manual de dosis según el peso del animal es propenso a errores y que no existe un control de los refuerzos de vacunas pendientes.

**Tabla 2\. Requerimientos del Médico Veterinario**

| ID | Necesidad Expresada del Cliente | Fuente | Prioridad | Criterio de Satisfacción |
| :---- | :---- | :---- | :---- | :---- |
| RU-VET-01 | Necesito consultar la historia clínica completa del paciente: consultas, tratamientos, vacunas, alergias y antecedentes. | ENT, OBS | Debe | La ficha del paciente muestra todo su historial en orden cronológico en una sola pantalla. |
| RU-VET-02 | Necesito registrar cada consulta con motivo, anamnesis, constantes fisiológicas, examen físico y diagnóstico. | ENT, DOC | Debe | Formulario de consulta con peso y temperatura obligatorios y diagnóstico presuntivo/definitivo. |
| RU-VET-03 | Necesito registrar notas de evolución y seguimiento sobre una consulta o tratamiento en curso. | ENT, OBS | Debe | Las notas quedan vinculadas a la consulta con fecha, hora y médico responsable. |
| RU-VET-04 | Necesito prescribir tratamientos indicando medicamento, dosis, vía de administración, frecuencia y duración. | ENT, DOC | Debe | El tratamiento queda registrado en la historia clínica y vinculado a la consulta. |
| RU-VET-05 | Necesito que el sistema calcule la dosis del medicamento según el peso actual del paciente. | ENT, PRO | Debe | El sistema sugiere la dosis en mg y en ml según la dosis mg/kg del catálogo y el peso registrado. |
| RU-VET-06 | Necesito registrar la aplicación de vacunas y desparasitaciones con lote, fecha y próxima dosis. | ENT, DOC | Debe | Cada aplicación guarda vacuna, lote, fecha, médico y fecha calculada del refuerzo. |
| RU-VET-07 | Necesito ver alertas de vacunas o refuerzos vencidos al abrir la ficha del paciente. | ENT, PRO | Debe | Indicador visible en la ficha cuando existen dosis pendientes o vencidas. |
| RU-VET-08 | Necesito registrar las alergias, enfermedades crónicas y antecedentes relevantes del paciente. | ENT, OBS | Debe | Los antecedentes y alergias se muestran de forma destacada en la ficha del paciente. |
| RU-VET-09 | Necesito imprimir la receta médica del tratamiento prescrito. | DOC, CLI | Debería | Receta con datos de la clínica, paciente, propietario, medicamentos e indicaciones. |
| RU-VET-10 | Necesito ver mi agenda y la cola de pacientes en espera del día. | OBS, PRO | Debería | Lista de pacientes asignados ordenada por hora de cita o de llegada. |
| RU-VET-11 | Necesito registrar la baja o fallecimiento de un paciente. | ENT, VAL | Debería | El paciente queda en estado "Fallecido" o "Baja" conservando su historial. |
| RU-VET-12 | Necesito adjuntar resultados de laboratorio, radiografías o ecografías a la historia clínica. | ENT, PRO | Podría | Archivos PDF o imagen vinculados a la consulta correspondiente. |
| RU-VET-13 | Necesito emitir el carnet o certificado de vacunación del paciente. | CLI, DOC | Podría | Documento imprimible con el historial de vacunas aplicadas y próximas dosis. |
| RU-VET-14 | Necesito ver la evolución del peso del paciente a lo largo de sus consultas. | PRO, VAL | Podría | El sistema muestra una tabla y un gráfico con el peso registrado en cada consulta y su variación. |

## **6\. Requerimientos de Usuario del Recepcionista**

Durante la sesión con el personal de Recepción se revisó el proceso de registro y agenda. Explicaron que las citas se anotan en un cuaderno, lo que genera cruces de horario entre médicos y olvidos, y que es frecuente crear fichas duplicadas de una misma mascota o propietario porque la búsqueda en papel es lenta. Señalaron también que no cuentan con un medio para identificar qué mascotas tienen vacunas próximas a vencer para avisar a sus propietarios.

**Tabla 3\. Requerimientos del Recepcionista**

| ID | Necesidad Expresada del Cliente | Fuente | Prioridad | Criterio de Satisfacción |
| :---- | :---- | :---- | :---- | :---- |
| RU-REC-01 | Necesito registrar a los propietarios con sus datos personales y de contacto. | ENT, DOC | Debe | Formulario con CI, nombre, teléfono, dirección y correo; el CI no puede repetirse. |
| RU-REC-02 | Necesito registrar las mascotas vinculadas a su propietario con sus datos de identificación. | ENT, DOC | Debe | Cada mascota registra nombre, especie, raza, sexo, fecha de nacimiento, color, señas y esterilización. |
| RU-REC-03 | Necesito buscar rápidamente un propietario o mascota por CI, nombre o teléfono. | ENT, OBS | Debe | La búsqueda devuelve resultados en menos de 3 segundos mientras se escribe. |
| RU-REC-04 | Necesito actualizar los datos de propietarios y mascotas cuando cambian. | ENT | Debe | El sistema permite editar los datos conservando el registro de quién realizó el cambio. |
| RU-REC-05 | Necesito agendar citas indicando mascota, fecha, hora, médico veterinario y motivo. | ENT, OBS | Debe | El sistema impide asignar dos citas al mismo veterinario en el mismo horario. |
| RU-REC-06 | Necesito reprogramar o cancelar citas. | ENT, CLI | Debe | La cita cambia de fecha o pasa a estado "Cancelada" con el motivo registrado. |
| RU-REC-07 | Necesito registrar la llegada del paciente y ubicarlo en la cola de atención del veterinario. | OBS, PRO | Debe | El paciente aparece en la lista de espera del veterinario con su hora de llegada. |
| RU-REC-08 | Necesito consultar las mascotas con vacunas próximas a vencer para contactar a sus propietarios. | ENT, PRO | Debería | Lista filtrable por rango de fechas con datos de contacto del propietario. |
| RU-REC-09 | Necesito registrar el cobro de los servicios prestados en cada atención. | ENT, DOC | Debería | Registro del cobro con detalle de servicios, montos, descuentos, método de pago, total pagado y saldo pendiente. |
| RU-REC-10 | Necesito transferir una mascota a otro propietario cuando cambia de dueño. | CLI | Podría | La mascota se vincula al nuevo propietario conservando su historia clínica. |
| RU-REC-11 | Necesito abrir la caja al inicio de mi turno registrando el monto inicial en efectivo. | PRO, VAL | Debería | La apertura registra fecha, hora, recepcionista y monto inicial; sin caja abierta no se pueden registrar cobros. |
| RU-REC-12 | Necesito cerrar la caja al final de mi turno y cuadrar el dinero recibido. | PRO, VAL | Debería | El cierre muestra el total por método de pago, compara el efectivo contado con el esperado y registra la diferencia con su justificación. |

## **7\. Requerimientos de Usuario Transversales**

Estos requerimientos fueron identificados como necesidades comunes para todos los usuarios y como condiciones generales de aceptación del sistema.

**Tabla 4\. Requerimientos transversales**

| ID | Necesidad Expresada del Cliente | Fuente | Prioridad | Criterio de Satisfacción |
| :---- | :---- | :---- | :---- | :---- |
| RU-SIS-01 | Necesitamos que cada trabajador ingrese con su propia cuenta personal. | ENT, CLI | Debe | No se permite el uso de cuentas compartidas para operaciones clínicas. |
| RU-SIS-02 | Necesitamos que cada usuario vea únicamente las funciones que le corresponden según su rol. | ENT, CLI | Debe | El sistema limita el acceso a los menús según el rol asignado. |
| RU-SIS-03 | Necesitamos que las operaciones importantes (consultas, tratamientos, vacunas, cambios de datos) queden registradas. | ENT, PRO | Debe | Se conserva el usuario, fecha, hora y tipo de operación para auditoría. |
| RU-SIS-04 | Necesitamos no perder la información clínica ante una falla técnica. | ENT, CLI | Debe | Se realizan respaldos periódicos y existe un procedimiento de recuperación. |
| RU-SIS-05 | Necesitamos que el sistema sea sencillo de aprender para todo el personal. | ENT, CLI | Debe | Los usuarios realizan las tareas principales tras una capacitación básica. |
| RU-SIS-06 | Necesitamos que pantallas, mensajes y reportes estén en español y sean claros. | ENT, PRO | Debe | Todo el contenido del sistema utiliza un lenguaje comprensible para el personal. |
| RU-SIS-07 | Necesitamos que el sistema pueda ampliarse con nuevos módulos en el futuro. | CLI, PRO | Debería | Se pueden incorporar funciones nuevas sin reconstruir la arquitectura. |
| RU-SIS-08 | Necesitamos poder cambiar nuestra contraseña y recuperarla si la olvidamos. | PRO, VAL | Debe | El usuario cambia su contraseña desde su perfil y la recupera con un enlace temporal enviado a su correo registrado. |

## **8\. Necesidades Excluidas de la Primera Versión**

Durante la reunión se identificaron necesidades que, si bien aportan valor, no son críticas para la operatividad inicial del sistema.

| ID | Necesidad | Motivo de exclusión |
| :---- | :---- | :---- |
| RU-FUT-01 | Portal web para que los propietarios consulten la historia clínica y vacunas de su mascota. | La comunicación con los propietarios se mantendrá de forma directa en la primera versión. |
| RU-FUT-02 | Envío automático de recordatorios de citas y vacunas por WhatsApp, SMS o correo. | Requiere contratación de servicios de mensajería de terceros. |
| RU-FUT-03 | Emisión de facturas electrónicas en línea integradas con el Servicio de Impuestos Nacionales (SIN). | Se prioriza estabilizar primero el flujo clínico interno. |
| RU-FUT-04 | Control de inventario de farmacia con descuento automático de stock por prescripción. | Se gestionará en una fase posterior por su complejidad logística. |
| RU-FUT-05 | Módulo de hospitalización e internación con monitoreo por turnos. | La clínica no cuenta actualmente con servicio de internación permanente. |

## **9\. Reglas de Negocio Identificadas**

Las siguientes reglas fueron confirmadas durante la reunión como condiciones que el sistema debe respetar.

| Código | Regla de negocio |
| :---- | :---- |
| RN-01 | Toda mascota debe estar vinculada a un único propietario registrado en el sistema. |
| RN-02 | El número de CI de cada propietario debe ser único e irrepetible. |
| RN-03 | Solo el usuario con rol de Médico Veterinario puede registrar diagnósticos, prescribir tratamientos y registrar aplicación de vacunas. |
| RN-04 | Una consulta cerrada no puede modificarse; cualquier corrección se registra como nota aclaratoria. |
| RN-05 | No se pueden asignar dos citas al mismo médico veterinario en la misma fecha y hora. |
| RN-06 | La fecha de la próxima dosis se calcula según el intervalo definido para la vacuna, y solo se pueden aplicar vacunas compatibles con la especie del paciente. |
| RN-07 | No se puede prescribir un medicamento al que el paciente tenga alergia registrada sin la confirmación explícita del médico veterinario. |
| RN-08 | Un paciente en estado "Fallecido" o "Baja" no puede recibir nuevas citas, consultas ni vacunas. |
| RN-09 | El peso y la temperatura del paciente son obligatorios en cada consulta; el peso se utiliza además para el cálculo de dosis. |
| RN-10 | El tipo de cambio Bs/USD se obtiene de la API de Binance P2P (cotización USDT/BOB) como referencia de mercado y es solo informativo: no modifica automáticamente las tarifas ni los cobros, que se registran en bolivianos. |
| RN-11 | Solo se pueden registrar cobros si el recepcionista tiene una caja abierta, y cada recepcionista puede tener una sola caja abierta a la vez. |
| RN-12 | Al cerrar la caja, el sistema compara el efectivo contado con el esperado (monto inicial más cobros en efectivo); toda diferencia debe justificarse y una caja cerrada no puede reabrirse ni modificarse. |
| RN-13 | Los archivos adjuntos solo pueden ser PDF, JPG o PNG de hasta 10 MB; un adjunto no se elimina, solo puede anularse indicando el motivo. |
| RN-14 | La contraseña debe tener al menos 8 caracteres, con letras y números; el enlace de recuperación es de un solo uso y vence a los 15 minutos. |

## **10\. Matriz de Trazabilidad Inicial**

| Problema identificado en la reunión | Requerimiento de usuario | Proceso relacionado | Regla de negocio |
| :---- | :---- | :---- | :---- |
| Pérdida, deterioro e ilegibilidad de las historias clínicas en fichas de papel. | RU-VET-01, RU-VET-02, RU-VET-03, RU-VET-08 | Módulo de Historia Clínica | RN-04, RN-09 |
| Duplicidad de fichas de propietarios y mascotas por búsqueda manual lenta. | RU-REC-01, RU-REC-02, RU-REC-03 | Módulo de Propietarios y Pacientes | RN-01, RN-02 |
| Descontrol de esquemas de vacunación y refuerzos pendientes. | RU-VET-06, RU-VET-07, RU-REC-08, RU-ADM-03 | Módulo de Vacunación y Desparasitación | RN-06, RN-08 |
| Errores en la prescripción y cálculo manual de dosis. | RU-VET-04, RU-VET-05, RU-ADM-04 | Módulo de Tratamientos | RN-03, RN-07, RN-09 |
| Cruces de horario y desorden en la agenda y la sala de espera. | RU-REC-05, RU-REC-06, RU-REC-07, RU-VET-10 | Módulo de Citas y Atención | RN-05, RN-08 |
| Ausencia de control de accesos y de trazabilidad de los cambios. | RU-ADM-01, RU-ADM-02, RU-ADM-06, RU-SIS-03 | Módulo de Seguridad y Auditoría | RN-03 |
| Falta de información consolidada para la toma de decisiones. | RU-ADM-07, RU-ADM-08, RU-ADM-09 | Módulo de Reportes | — |
| Incertidumbre por el aumento del dólar, que afecta los costos de medicamentos e insumos. | RU-ADM-12 | Módulo de Tipo de Cambio | RN-10 |
| Pérdida de resultados de laboratorio y estudios entregados en papel. | RU-VET-12 | Módulo de Historia Clínica | RN-04, RN-13 |
| Falta de control del dinero recibido y ausencia de cuadre al final del turno. | RU-REC-09, RU-REC-11, RU-REC-12 | Módulo de Caja | RN-11, RN-12 |
| Dificultad para observar los cambios de peso del paciente entre consultas. | RU-VET-14 | Módulo de Historia Clínica | RN-09 |
| Usuarios bloqueados por olvido de contraseña. | RU-SIS-08 | Módulo de Seguridad y Auditoría | RN-14 |

    ## **13\. Observaciones de los Clientes**

A continuación se presentan las observaciones expresadas por los participantes y la forma en que fueron incorporadas en los requerimientos del sistema:

| Código | Observación | Tratamiento |
| :---- | :---- | :---- |
| OBS-CLI-01 | Los médicos veterinarios solicitan ver en una sola pantalla todo el historial del paciente al momento de la consulta. | Incorporado en RU-VET-01 |
| OBS-CLI-02 | Los médicos solicitan que el sistema calcule la dosis según el peso para evitar errores de cálculo manual. | Incorporado en RU-VET-05 |
| OBS-CLI-03 | Recepción solicita que el sistema impida registrar dos citas al mismo veterinario en el mismo horario. | Incorporado en RU-REC-05 |
| OBS-CLI-04 | El Administrador solicita que ninguna consulta pueda modificarse una vez cerrada. | Incorporado en RN-04 |
| OBS-CLI-05 | Los propietarios solicitan recibir la receta impresa y el registro de las vacunas de su mascota. | Incorporado en RU-VET-09 y RU-VET-13 |
| OBS-CLI-06 | Ambas clínicas expresaron su preocupación por el aumento del dólar; el equipo propuso incorporar una consulta en tiempo real del tipo de cambio. | Incorporado en RU-ADM-12 y UC-25 |

## **14\. Criterio de Aprobación**

Los requerimientos definidos se considerarán validados y aprobados cuando:

33. El representante de la clínica valide que la necesidad refleja adecuadamente la realidad operativa.

34. El rol asignado al requerimiento corresponda al usuario que ejecuta dicha función.

35. La clasificación de prioridad sea acordada por las partes.

36. Las condiciones para dar por cumplido el requerimiento sean claras y medibles.

37. La definición no presente inconsistencias ni conflictos con otras reglas o requerimientos.

38. La necesidad sea factible de implementarse y ponerse a prueba en el sistema.

El presente documento fue revisado y aprobado por los representantes de ambas clínicas el jueves 8 de octubre de 2026\.

# **III. CASOS DE USO**

## **1\. Propósito del Documento**

La presente sección especifica los casos de uso del Sistema de Gestión Integral de Historias Clínicas y Servicios Médicos para Centros Veterinarios. Cada caso de uso representa una interacción entre un actor y el sistema para alcanzar un objetivo concreto de la atención clínica o administrativa.

Los requerimientos funcionales referenciados en cada caso de uso se definen a continuación:

RF-01: El sistema debe autenticar a los usuarios con su nombre de usuario o correo registrado y su contraseña, verificar que la cuenta esté activa y habilitar solo las funciones de su rol.

RF-02: El sistema debe permitir crear, modificar, activar y desactivar cuentas de usuario y asignarles un rol.

RF-03: El sistema debe permitir registrar, actualizar y consultar propietarios, validando que el CI sea único.

RF-04: El sistema debe permitir registrar, actualizar y transferir mascotas vinculadas a un propietario, creando su historia clínica.

RF-05: El sistema debe permitir buscar propietarios y mascotas por CI, nombre o teléfono, mostrando resultados mientras se escribe.

RF-06: El sistema debe permitir agendar, reprogramar y cancelar citas, impidiendo cruces de horario por veterinario.

RF-07: El sistema debe registrar la llegada del paciente y gestionar la cola de atención de cada veterinario.

RF-08: El sistema debe mostrar la historia clínica completa en orden cronológico, con alergias, antecedentes y alertas de vacunas destacadas.

RF-09: El sistema debe registrar consultas con constantes fisiológicas obligatorias, adjuntos y cierre inalterable.

RF-10: El sistema debe registrar notas de evolución y notas aclaratorias vinculadas a una consulta.

RF-11: El sistema debe registrar tratamientos con medicamento, dosis, vía, frecuencia y duración.

RF-12: El sistema debe calcular la dosis sugerida en mg y ml a partir del peso y del catálogo.

RF-13: El sistema debe verificar alergias registradas y exigir confirmación explícita ante coincidencias.

RF-14: El sistema debe generar la receta médica en formato imprimible y PDF.

RF-15: El sistema debe registrar vacunas y desparasitaciones con lote y fecha, validando la especie.

RF-16: El sistema debe calcular la fecha de la próxima dosis según el intervalo del catálogo.

RF-17: El sistema debe listar los pacientes con vacunas próximas a vencer o vencidas, con filtros.

RF-18: El sistema debe gestionar el catálogo de vacunas, antiparasitarios y medicamentos.

RF-19: El sistema debe gestionar el catálogo de servicios y tarifas, y los datos institucionales de la clínica.

RF-20: El sistema debe registrar cobros con descuentos, método de pago y saldo pendiente.

RF-21: El sistema debe generar reportes y el panel de indicadores, con exportación a PDF y Excel.

RF-22: El sistema debe registrar y permitir consultar la bitácora de operaciones críticas y accesos fallidos.

RF-23: El sistema debe registrar la baja o fallecimiento del paciente y cancelar sus citas futuras.

RF-24: El sistema debe emitir el carnet o certificado de vacunación del paciente.

RF-25: El sistema debe consultar y mostrar el tipo de cambio referencial Bs/USD vigente desde la API de Binance P2P (cotización USDT/BOB), con su fecha de actualización, historial y conversión referencial de montos.

RF-26: El sistema debe permitir adjuntar, visualizar y anular resultados de laboratorio, radiografías y ecografías vinculados a la historia clínica del paciente.

RF-27: El sistema debe permitir abrir la caja registrando el monto inicial, e impedir el registro de cobros sin una caja abierta.

RF-28: El sistema debe permitir cerrar la caja calculando los totales por método de pago y la diferencia entre el efectivo esperado y el contado.

RF-29: El sistema debe mostrar el historial de peso del paciente en una tabla y un gráfico de evolución.

RF-30: El sistema debe permitir a los usuarios cambiar su contraseña y recuperarla mediante un enlace temporal enviado a su correo registrado.

Los casos de uso se derivan de los requerimientos de usuario elaborados durante la reunión con los clientes. Por ello, cada caso de uso se relaciona con:

39. Un actor principal.

40. Uno o varios requerimientos de usuario.

41. Uno o varios requerimientos funcionales.

42. Reglas de negocio.

43. Precondiciones y postcondiciones.

44. Flujo principal.

45. Flujos alternativos.

46. Flujos de excepción.

    ## **2\. Actores del Sistema**

| Actor | Tipo | Descripción |
| :---- | :---- | :---- |
| Administrador | Humano interno | Gestiona usuarios y roles, mantiene los catálogos de vacunas, medicamentos y servicios, consulta reportes y audita la bitácora. |
| Médico Veterinario | Humano interno | Consulta la historia clínica y la evolución del peso, registra consultas, evolución, tratamientos y vacunas, adjunta exámenes y estudios, e imprime recetas y carnets. |
| Recepcionista | Humano interno | Registra propietarios y mascotas, gestiona la agenda de citas, la cola de atención, el cobro de servicios y la apertura y cierre de caja. |
| Sistema | Sistema | Ejecuta subprocesos automáticos como el cálculo de dosis, la verificación de alergias y el cálculo de la próxima dosis de vacuna. |
| API de Binance | Sistema externo | Servicio externo (Binance P2P) que provee las cotizaciones de compra y venta de USDT en bolivianos, usadas como referencia del valor del dólar. |

    ## **3\. Reglas de Negocio**

Se aplican las reglas de negocio identificadas en el Acta de Reunión Inicial:

| Código | Regla de negocio |
| :---- | :---- |
| RN-01 | Toda mascota debe estar vinculada a un único propietario registrado en el sistema. |
| RN-02 | El número de CI de cada propietario debe ser único e irrepetible. |
| RN-03 | Solo el usuario con rol de Médico Veterinario puede registrar diagnósticos, prescribir tratamientos y registrar aplicación de vacunas. |
| RN-04 | Una consulta cerrada no puede modificarse; cualquier corrección se registra como nota aclaratoria. |
| RN-05 | No se pueden asignar dos citas al mismo médico veterinario en la misma fecha y hora. |
| RN-06 | La fecha de la próxima dosis se calcula según el intervalo definido para la vacuna, y solo se pueden aplicar vacunas compatibles con la especie del paciente. |
| RN-07 | No se puede prescribir un medicamento al que el paciente tenga alergia registrada sin la confirmación explícita del médico veterinario. |
| RN-08 | Un paciente en estado "Fallecido" o "Baja" no puede recibir nuevas citas, consultas ni vacunas. |
| RN-09 | El peso y la temperatura del paciente son obligatorios en cada consulta; el peso se utiliza además para el cálculo de dosis. |
| RN-10 | El tipo de cambio Bs/USD se obtiene de la API de Binance P2P (cotización USDT/BOB) como referencia de mercado y es solo informativo: no modifica automáticamente las tarifas ni los cobros, que se registran en bolivianos. |
| RN-11 | Solo se pueden registrar cobros si el recepcionista tiene una caja abierta, y cada recepcionista puede tener una sola caja abierta a la vez. |
| RN-12 | Al cerrar la caja, el sistema compara el efectivo contado con el esperado (monto inicial más cobros en efectivo); toda diferencia debe justificarse y una caja cerrada no puede reabrirse ni modificarse. |
| RN-13 | Los archivos adjuntos solo pueden ser PDF, JPG o PNG de hasta 10 MB; un adjunto no se elimina, solo puede anularse indicando el motivo. |
| RN-14 | La contraseña debe tener al menos 8 caracteres, con letras y números; el enlace de recuperación es de un solo uso y vence a los 15 minutos. |

## **4\. Catálogo General de Casos de Uso**

| Código | Caso de Uso | Actor Principal | Prioridad |
| :---- | :---- | :---- | :---- |
| UC-01 | Iniciar sesión y control de acceso por rol | Todos los usuarios | Debe |
| UC-02 | Gestionar usuarios y roles | Administrador | Debe |
| UC-03 | Gestionar propietarios | Recepcionista | Debe |
| UC-04 | Gestionar mascotas (pacientes) | Recepcionista | Debe |
| UC-05 | Buscar propietario o paciente | Recepcionista | Debe |
| UC-06 | Gestionar citas | Recepcionista | Debe |
| UC-07 | Registrar llegada y cola de atención | Recepcionista | Debe |
| UC-08 | Consultar historia clínica | Médico Veterinario | Debe |
| UC-09 | Registrar consulta clínica | Médico Veterinario | Debe |
| UC-10 | Registrar evolución y seguimiento | Médico Veterinario | Debe |
| UC-11 | Prescribir tratamiento | Médico Veterinario | Debe |
| UC-12 | Calcular dosis según peso | Sistema | Debe |
| UC-13 | Verificar alergias y contraindicaciones | Sistema | Debe |
| UC-14 | Imprimir receta médica | Médico Veterinario | Debería |
| UC-15 | Registrar aplicación de vacuna o desparasitación | Médico Veterinario | Debe |
| UC-16 | Calcular fecha de próxima dosis | Sistema | Debe |
| UC-17 | Consultar alertas de vacunas pendientes | Recepcionista | Debería |
| UC-18 | Gestionar catálogo de vacunas y medicamentos | Administrador | Debe |
| UC-19 | Gestionar catálogo de servicios y tarifas | Administrador | Debe |
| UC-20 | Registrar cobro de servicios | Recepcionista | Debería |
| UC-21 | Generar reportes de atenciones y vacunación | Administrador | Debe |
| UC-22 | Auditar bitácora del sistema | Administrador | Debe |
| UC-23 | Registrar baja o fallecimiento del paciente | Médico Veterinario | Debería |
| UC-24 | Emitir carnet o certificado de vacunación | Médico Veterinario | Podría |
| UC-25 | Consultar tipo de cambio Bs/USD | Administrador | Debería |
| UC-26 | Gestionar exámenes y estudios complementarios | Médico Veterinario | Podría |
| UC-27 | Abrir caja | Recepcionista | Debería |
| UC-28 | Cerrar caja y cuadre | Recepcionista | Debería |
| UC-29 | Consultar historial de peso | Médico Veterinario | Podría |
| UC-30 | Recuperar o cambiar contraseña | Todos los usuarios | Debe |

## **5\. Relaciones entre Casos de Uso**

Algunos casos de uso reutilizan operaciones comunes:

47. UC-11 (Prescribir tratamiento) incluye UC-12 (Calcular dosis según peso).

48. UC-11 (Prescribir tratamiento) incluye UC-13 (Verificar alergias y contraindicaciones).

49. UC-15 (Registrar aplicación de vacuna) incluye UC-16 (Calcular fecha de próxima dosis).

50. UC-14 (Imprimir receta médica) extiende a UC-11 (Prescribir tratamiento).

51. UC-24 (Emitir carnet de vacunación) extiende a UC-08 (Consultar historia clínica).

52. UC-03, UC-06 y UC-08 utilizan UC-05 (Buscar propietario o paciente) para localizar al propietario o paciente.

53. UC-11 (Prescribir tratamiento) y UC-15 (Registrar aplicación de vacuna) extienden a UC-09 (Registrar consulta clínica).  
54. UC-06 (Gestionar citas) extiende a UC-17 (Consultar alertas de vacunas pendientes).  
55. UC-26 (Gestionar exámenes y estudios complementarios) extiende a UC-09 (Registrar consulta clínica).  
56. UC-29 (Consultar historial de peso) extiende a UC-08 (Consultar historia clínica).  
57. UC-30 (Recuperar o cambiar contraseña) extiende a UC-01 (Iniciar sesión y control de acceso por rol).  
58. UC-20 (Registrar cobro de servicios) requiere una caja abierta mediante UC-27 (Abrir caja); UC-28 (Cerrar caja y cuadre) consolida los cobros registrados en UC-20.

    ## **6\. Diagrama General de Casos de Uso**

![][image1]

## **7\. Especificación Detallada de Casos de Uso**

### **UC-01: Iniciar sesión y control de acceso por rol**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-01 |
| **Nombre** | Iniciar sesión y control de acceso por rol |
| **Módulo** | Seguridad y acceso |
| **Actor principal** | Todos los usuarios |
| **Actores secundarios** | — |
| **Descripción** | Permite verificar la identidad del usuario e iniciar sesión habilitando únicamente las opciones correspondientes a su rol. |
| **Requerimientos de usuario** | RU-SIS-01, RU-SIS-02 |
| **Requerimientos funcionales relacionados** | RF-01 |
| **Reglas de negocio** | RN-03 |
| **Precondiciones** | El usuario debe estar registrado con una cuenta activa. |
| **Postcondiciones** | Se inicia la sesión y se muestra la interfaz correspondiente al rol. |
| **Frecuencia** | Alta, al inicio de cada jornada. |
| **Prioridad** | Debe |

**Flujo principal**

1\. El usuario ingresa a la dirección web del sistema.

2\. El sistema muestra el formulario de inicio de sesión.

3\. El usuario introduce su nombre de usuario o correo registrado y su contraseña.

4\. El sistema verifica las credenciales en la base de datos.

5\. El sistema verifica que la cuenta esté en estado "Activa".

6\. El sistema identifica el rol del usuario (Administrador, Médico Veterinario, Recepcionista).

7\. El sistema crea la sesión segura y muestra el menú habilitado según el rol.

**Flujo alternativo A: Credenciales incorrectas**

1\. El sistema detecta que el usuario o la contraseña no coinciden.

2\. El sistema muestra el mensaje: "Usuario o contraseña incorrectos".

3\. El sistema registra el intento fallido en la bitácora.

4\. El sistema solicita nuevamente las credenciales.

**Flujo de excepción E1: Usuario desactivado**

1\. El sistema detecta que la cuenta está desactivada.

2\. El sistema rechaza el acceso e indica comunicarse con el Administrador.

3\. El intento queda registrado en la bitácora.

![][image2]

### **UC-02: Gestionar usuarios y roles**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-02 |
| **Nombre** | Gestionar usuarios y roles |
| **Módulo** | Seguridad y acceso |
| **Actor principal** | Administrador |
| **Actores secundarios** | — |
| **Descripción** | Permite crear, modificar, activar y desactivar cuentas de usuario y asignarles un rol. |
| **Requerimientos de usuario** | RU-ADM-01, RU-ADM-02, RU-SIS-01 |
| **Requerimientos funcionales relacionados** | RF-02 |
| **Reglas de negocio** | RN-03 |
| **Precondiciones** | El Administrador debe haber iniciado sesión. |
| **Postcondiciones** | La cuenta queda creada, actualizada, activada o desactivada. |
| **Frecuencia** | Media |
| **Prioridad** | Debe |

**Flujo principal**

1\. El Administrador selecciona "Gestión de Usuarios".

2\. El sistema muestra la lista de usuarios con su rol y estado.

3\. El Administrador selecciona "Nuevo Usuario" e ingresa nombre, usuario, correo, rol y contraseña inicial.

4\. El sistema valida que el nombre de usuario no esté duplicado.

5\. El sistema guarda el usuario con los permisos del rol asignado.

6\. El sistema muestra un mensaje de confirmación.

**Flujo alternativo A: Modificar rol o desactivar usuario**

1\. El Administrador selecciona un usuario y presiona "Editar".

2\. El Administrador cambia el rol o el estado a "Inactivo".

3\. El sistema guarda los cambios y actualiza los permisos de inmediato.

**Flujo de excepción E1: Usuario duplicado**

1\. El sistema detecta que el nombre de usuario ya existe.

2\. El sistema rechaza la operación y solicita otro nombre de usuario.

![][image3]

### **UC-03: Gestionar propietarios**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-03 |
| **Nombre** | Gestionar propietarios |
| **Módulo** | Propietarios y pacientes |
| **Actor principal** | Recepcionista |
| **Actores secundarios** | — |
| **Descripción** | Permite registrar, actualizar y consultar los datos personales y de contacto de los propietarios de mascotas. |
| **Requerimientos de usuario** | RU-REC-01, RU-REC-04 |
| **Requerimientos funcionales relacionados** | RF-03 |
| **Reglas de negocio** | RN-02 |
| **Precondiciones** | El Recepcionista debe haber iniciado sesión. |
| **Postcondiciones** | El propietario queda registrado o actualizado. |
| **Frecuencia** | Alta |
| **Prioridad** | Debe |

**Flujo principal**

1\. El Recepcionista selecciona "Propietarios" y luego "Nuevo Propietario".

2\. El sistema muestra el formulario de registro.

3\. El Recepcionista ingresa CI, nombres, apellidos, teléfono, dirección y correo.

4\. El sistema valida que el CI no esté registrado (RN-02).

5\. El sistema guarda el propietario.

6\. El sistema confirma el registro y ofrece registrar una mascota.

**Flujo alternativo A: Actualizar datos del propietario**

1\. El Recepcionista busca al propietario (UC-05) y presiona "Editar".

2\. El Recepcionista modifica los datos de contacto.

3\. El sistema guarda los cambios y los registra en la bitácora.

**Flujo de excepción E1: CI duplicado**

1\. El sistema detecta que el CI ya pertenece a otro propietario.

2\. El sistema rechaza el registro y muestra el propietario existente.

![][image4]

### **UC-04: Gestionar mascotas (pacientes)**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-04 |
| **Nombre** | Gestionar mascotas (pacientes) |
| **Módulo** | Propietarios y pacientes |
| **Actor principal** | Recepcionista |
| **Actores secundarios** | Médico Veterinario |
| **Descripción** | Permite registrar y actualizar los datos de identificación de las mascotas vinculadas a un propietario. |
| **Requerimientos de usuario** | RU-REC-02, RU-REC-04, RU-REC-10 |
| **Requerimientos funcionales relacionados** | RF-04 |
| **Reglas de negocio** | RN-01, RN-08 |
| **Precondiciones** | El propietario debe estar registrado. |
| **Postcondiciones** | La mascota queda registrada y con su historia clínica creada. |
| **Frecuencia** | Alta |
| **Prioridad** | Debe |

**Flujo principal**

1\. El Recepcionista selecciona un propietario y presiona "Agregar Mascota".

2\. El sistema muestra el formulario de la mascota.

3\. El Recepcionista ingresa nombre, especie, raza, sexo, fecha de nacimiento, color, señas particulares y esterilización.

4\. El sistema valida los campos obligatorios.

5\. El sistema guarda la mascota vinculada al propietario (RN-01) y crea su historia clínica vacía.

6\. El sistema confirma el registro.

**Flujo alternativo A: Transferir mascota a otro propietario**

1\. El Recepcionista selecciona la mascota y presiona "Transferir".

2\. El Recepcionista busca y selecciona al nuevo propietario.

3\. El sistema actualiza el vínculo conservando la historia clínica.

**Flujo de excepción E1: Propietario no seleccionado**

1\. El sistema detecta que no se seleccionó un propietario.

2\. El sistema impide el registro (RN-01) y solicita seleccionar o registrar un propietario.

![][image5]

### **UC-05: Buscar propietario o paciente**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-05 |
| **Nombre** | Buscar propietario o paciente |
| **Módulo** | Propietarios y pacientes |
| **Actor principal** | Recepcionista |
| **Actores secundarios** | Médico Veterinario |
| **Descripción** | Permite localizar de forma rápida a un propietario o mascota por CI, nombre o teléfono. |
| **Requerimientos de usuario** | RU-REC-03 |
| **Requerimientos funcionales relacionados** | RF-05 |
| **Reglas de negocio** | RN-01 |
| **Precondiciones** | El usuario debe haber iniciado sesión. |
| **Postcondiciones** | Se muestran los registros que coinciden con la búsqueda. |
| **Frecuencia** | Alta |
| **Prioridad** | Debe |

**Flujo principal**

1\. El usuario escribe el CI, nombre del propietario, nombre de la mascota o teléfono en el buscador.

2\. El sistema muestra resultados mientras se escribe.

3\. El usuario selecciona un resultado.

4\. El sistema muestra la ficha del propietario con sus mascotas.

**Flujo alternativo A: Búsqueda por nombre de mascota**

1\. El sistema lista las mascotas con ese nombre junto al nombre de su propietario para diferenciarlas.

**Flujo de excepción E1: Sin resultados**

1\. El sistema no encuentra coincidencias.

2\. El sistema muestra "No se encontraron registros" y ofrece registrar un nuevo propietario.

![][image6]

### **UC-06: Gestionar citas**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-06 |
| **Nombre** | Gestionar citas |
| **Módulo** | Citas y atención |
| **Actor principal** | Recepcionista |
| **Actores secundarios** | Médico Veterinario |
| **Descripción** | Permite agendar, reprogramar y cancelar citas asignando paciente, médico veterinario, fecha, hora y motivo. |
| **Requerimientos de usuario** | RU-REC-05, RU-REC-06, RU-VET-10 |
| **Requerimientos funcionales relacionados** | RF-06 |
| **Reglas de negocio** | RN-05, RN-08 |
| **Precondiciones** | El paciente debe estar registrado y no estar en estado "Fallecido". |
| **Postcondiciones** | La cita queda registrada en la agenda del veterinario. |
| **Frecuencia** | Alta |
| **Prioridad** | Debe |

**Flujo principal**

1\. El Recepcionista selecciona "Agenda" y luego "Nueva Cita".

2\. El Recepcionista busca al paciente (UC-05).

3\. El Recepcionista selecciona veterinario, fecha, hora y motivo.

4\. El sistema verifica que el veterinario no tenga otra cita en ese horario (RN-05).

5\. El sistema verifica que el paciente no esté fallecido (RN-08).

6\. El sistema guarda la cita en estado "Programada" y confirma la operación.

**Flujo alternativo A: Reprogramar o cancelar cita**

1\. El Recepcionista selecciona la cita en la agenda.

2\. El Recepcionista cambia fecha y hora, o la cancela indicando el motivo.

3\. El sistema valida nuevamente el horario y guarda los cambios.

**Flujo de excepción E1: Horario ocupado**

1\. El sistema detecta que el veterinario ya tiene una cita en ese horario.

2\. El sistema rechaza la cita y muestra los horarios disponibles.

![][image7]

### **UC-07: Registrar llegada y cola de atención**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-07 |
| **Nombre** | Registrar llegada y cola de atención |
| **Módulo** | Citas y atención |
| **Actor principal** | Recepcionista |
| **Actores secundarios** | Médico Veterinario |
| **Descripción** | Permite registrar la llegada del paciente a la clínica y ubicarlo en la lista de espera del veterinario. |
| **Requerimientos de usuario** | RU-REC-07, RU-VET-10 |
| **Requerimientos funcionales relacionados** | RF-07 |
| **Reglas de negocio** | RN-08 |
| **Precondiciones** | El paciente debe estar registrado. |
| **Postcondiciones** | El paciente aparece en la cola de atención del veterinario. |
| **Frecuencia** | Alta |
| **Prioridad** | Debe |

**Flujo principal**

1\. El Recepcionista busca la cita del día del paciente.

2\. El Recepcionista presiona "Registrar Llegada".

3\. El sistema cambia la cita a estado "En Espera" con la hora de llegada.

4\. El sistema muestra al paciente en la cola del veterinario asignado.

**Flujo alternativo A: Paciente sin cita previa**

1\. El Recepcionista selecciona "Atención sin cita".

2\. El Recepcionista elige el veterinario disponible.

3\. El sistema agrega al paciente al final de la cola de atención.

**Flujo de excepción E1: Paciente fallecido**

1\. El sistema detecta que el paciente está en estado "Fallecido" (RN-08).

2\. El sistema impide registrar la llegada.

![][image8]

### **UC-08: Consultar historia clínica**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-08 |
| **Nombre** | Consultar historia clínica |
| **Módulo** | Historia clínica |
| **Actor principal** | Médico Veterinario |
| **Actores secundarios** | — |
| **Descripción** | Permite visualizar el expediente completo del paciente: datos, antecedentes, alergias, consultas, tratamientos y vacunas. |
| **Requerimientos de usuario** | RU-VET-01, RU-VET-07, RU-VET-08 |
| **Requerimientos funcionales relacionados** | RF-08 |
| **Reglas de negocio** | RN-03 |
| **Precondiciones** | El usuario debe haber iniciado sesión como Médico Veterinario. |
| **Postcondiciones** | Se muestra la historia clínica del paciente. |
| **Frecuencia** | Alta, en cada atención. |
| **Prioridad** | Debe |

**Flujo principal**

1\. El Médico Veterinario selecciona un paciente de su cola de atención o lo busca (UC-05).

2\. El sistema muestra los datos del paciente y del propietario.

3\. El sistema muestra de forma destacada las alergias y antecedentes.

4\. El sistema muestra las consultas, tratamientos y vacunas en orden cronológico.

5\. El sistema muestra las alertas de vacunas pendientes o vencidas del paciente.

**Flujo alternativo A: Ver detalle de una consulta anterior**

1\. El Médico selecciona una consulta del historial.

2\. El sistema muestra el detalle completo con sus notas de evolución y tratamientos.

**Flujo de excepción E1: Paciente sin registros clínicos**

1\. El sistema detecta que el paciente no tiene consultas previas.

2\. El sistema muestra "El paciente no registra atenciones anteriores".

### **![][image9]**

### **UC-09: Registrar consulta clínica**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-09 |
| **Nombre** | Registrar consulta clínica |
| **Módulo** | Historia clínica |
| **Actor principal** | Médico Veterinario |
| **Actores secundarios** | — |
| **Descripción** | Permite registrar el acto médico: motivo, anamnesis, constantes fisiológicas, examen físico y diagnóstico. |
| **Requerimientos de usuario** | RU-VET-02, RU-VET-08, RU-VET-12 |
| **Requerimientos funcionales relacionados** | RF-09 |
| **Reglas de negocio** | RN-03, RN-04, RN-09 |
| **Precondiciones** | El paciente debe estar en la cola de atención o seleccionado desde su historia clínica. |
| **Postcondiciones** | La consulta queda registrada en la historia clínica. |
| **Frecuencia** | Alta |
| **Prioridad** | Debe |

**Flujo principal**

1\. El Médico Veterinario selecciona "Nueva Consulta" desde la historia clínica.

2\. El Médico ingresa motivo de consulta y anamnesis.

3\. El Médico registra peso, temperatura, frecuencia cardiaca y frecuencia respiratoria.

4\. El Médico registra los hallazgos del examen físico y el diagnóstico presuntivo o definitivo.

5\. El sistema valida que el peso y la temperatura estén registrados (RN-09).

6\. El sistema guarda la consulta y actualiza el peso actual del paciente.

7\. El Médico puede prescribir un tratamiento (UC-11) o aplicar una vacuna (UC-15).

8\. El Médico cierra la consulta y el sistema la marca como inalterable (RN-04).

**Flujo alternativo A: Registrar alergias o antecedentes nuevos**

1\. Durante la consulta el Médico selecciona "Antecedentes".

2\. El Médico registra una alergia o enfermedad crónica.

3\. El sistema la agrega a la ficha del paciente.

Flujo alternativo B: Adjuntar resultados de estudios

1\. Durante la consulta el Médico selecciona "Adjuntar archivo" (UC-26).

2\. El Médico carga un resultado de laboratorio, radiografía o ecografía en formato PDF o imagen.

3\. El sistema vincula el archivo a la consulta y lo muestra en la historia clínica.

**Flujo de excepción E1: Datos obligatorios faltantes**

1\. El sistema detecta que falta el peso o la temperatura.

2\. El sistema impide guardar la consulta y señala los campos faltantes.

![][image10]

### **UC-10: Registrar evolución y seguimiento**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-10 |
| **Nombre** | Registrar evolución y seguimiento |
| **Módulo** | Historia clínica |
| **Actor principal** | Médico Veterinario |
| **Actores secundarios** | — |
| **Descripción** | Permite agregar notas de evolución o aclaratorias a una consulta, incluso cuando ya está cerrada. |
| **Requerimientos de usuario** | RU-VET-03 |
| **Requerimientos funcionales relacionados** | RF-10 |
| **Reglas de negocio** | RN-03, RN-04 |
| **Precondiciones** | Debe existir una consulta registrada. |
| **Postcondiciones** | La nota queda vinculada a la consulta. |
| **Frecuencia** | Media |
| **Prioridad** | Debe |

**Flujo principal**

1\. El Médico selecciona una consulta de la historia clínica.

2\. El Médico presiona "Agregar Nota de Evolución".

3\. El Médico describe el estado actual del paciente y la respuesta al tratamiento.

4\. El sistema guarda la nota con fecha, hora y médico responsable.

**Flujo alternativo A: Nota aclaratoria sobre consulta cerrada**

1\. El Médico necesita corregir un dato de una consulta cerrada.

2\. El sistema permite registrar la corrección únicamente como nota aclaratoria (RN-04).

**Flujo de excepción E1: Nota vacía**

1\. El sistema detecta que la nota no tiene contenido.

2\. El sistema impide guardarla.

![][image11]

### **UC-11: Prescribir tratamiento**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-11 |
| **Nombre** | Prescribir tratamiento |
| **Módulo** | Tratamientos |
| **Actor principal** | Médico Veterinario |
| **Actores secundarios** | — |
| **Descripción** | Permite registrar los medicamentos indicados al paciente con dosis, vía, frecuencia y duración. |
| **Requerimientos de usuario** | RU-VET-04, RU-VET-05 |
| **Requerimientos funcionales relacionados** | RF-11 |
| **Reglas de negocio** | RN-03, RN-07, RN-09 |
| **Precondiciones** | Debe existir una consulta abierta del paciente. |
| **Postcondiciones** | El tratamiento queda registrado en la historia clínica. |
| **Frecuencia** | Alta |
| **Prioridad** | Debe |

**Flujo principal**

1\. El Médico selecciona "Prescribir Tratamiento" dentro de la consulta.

2\. El Médico selecciona el medicamento del catálogo.

3\. El sistema incluye el UC-13 (Verificar alergias y contraindicaciones).

4\. El sistema incluye el UC-12 (Calcular dosis según peso) y muestra la dosis sugerida.

5\. El Médico confirma o ajusta la dosis e indica vía, frecuencia y duración.

6\. El sistema guarda el tratamiento vinculado a la consulta.

7\. El Médico puede imprimir la receta (UC-14).

**Flujo alternativo A: Medicamento fuera de catálogo**

1\. El Médico ingresa manualmente el nombre del medicamento y la dosis.

2\. El sistema guarda el tratamiento sin cálculo automático y lo indica en el registro.

**Flujo de excepción E1: Alergia detectada**

1\. El UC-13 detecta una alergia registrada al medicamento.

2\. El sistema muestra una advertencia y solo permite continuar con la confirmación explícita del Médico (RN-07).

![][image12]

### **UC-12: Calcular dosis según peso**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-12 |
| **Nombre** | Calcular dosis según peso |
| **Módulo** | Tratamientos |
| **Actor principal** | Sistema |
| **Actores secundarios** | Médico Veterinario |
| **Descripción** | Subproceso que calcula la dosis sugerida del medicamento a partir del peso actual del paciente y la dosis mg/kg del catálogo. |
| **Requerimientos de usuario** | RU-VET-05 |
| **Requerimientos funcionales relacionados** | RF-12 |
| **Reglas de negocio** | RN-09 |
| **Precondiciones** | Invocado por el UC-11. |
| **Postcondiciones** | Se devuelve la dosis sugerida en mg y en ml. |
| **Frecuencia** | Alta |
| **Prioridad** | Debe |

**Flujo principal**

1\. El sistema recibe el medicamento seleccionado y el peso actual del paciente.

2\. El sistema obtiene del catálogo la dosis mg/kg y la concentración del medicamento.

3\. El sistema calcula la dosis en mg (peso × dosis mg/kg).

4\. El sistema convierte la dosis a ml según la concentración.

5\. El sistema devuelve la dosis sugerida al UC-11.

**Flujo alternativo A: Rango de dosis**

1\. Si el catálogo define dosis mínima y máxima, el sistema muestra el rango calculado para que el Médico elija.

**Flujo de excepción E1: Peso no registrado**

1\. El sistema detecta que el paciente no tiene peso en la consulta actual.

2\. El sistema interrumpe el cálculo y solicita registrar el peso (RN-09).

![][image13]

### **UC-13: Verificar alergias y contraindicaciones**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-13 |
| **Nombre** | Verificar alergias y contraindicaciones |
| **Módulo** | Tratamientos |
| **Actor principal** | Sistema |
| **Actores secundarios** | Médico Veterinario |
| **Descripción** | Subproceso que compara el medicamento seleccionado con las alergias registradas del paciente. |
| **Requerimientos de usuario** | RU-VET-08 |
| **Requerimientos funcionales relacionados** | RF-13 |
| **Reglas de negocio** | RN-07 |
| **Precondiciones** | Invocado por el UC-11. |
| **Postcondiciones** | Se aprueba la prescripción o se emite una advertencia. |
| **Frecuencia** | Alta |
| **Prioridad** | Debe |

**Flujo principal**

1\. El sistema recibe el medicamento y el identificador del paciente.

2\. El sistema consulta las alergias registradas del paciente.

3\. El sistema verifica que no exista coincidencia con el principio activo del medicamento.

4\. El sistema permite continuar la prescripción.

**Flujo alternativo A: Paciente sin alergias registradas**

1\. El sistema no encuentra alergias y continúa sin advertencias.

**Flujo de excepción E1: Coincidencia con alergia**

1\. El sistema detecta la coincidencia.

2\. El sistema muestra la advertencia y registra en la bitácora si el Médico decide continuar.

![][image14]

### **UC-14: Imprimir receta médica**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-14 |
| **Nombre** | Imprimir receta médica |
| **Módulo** | Tratamientos |
| **Actor principal** | Médico Veterinario |
| **Actores secundarios** | Recepcionista |
| **Descripción** | Permite generar la receta del tratamiento prescrito para entregarla al propietario. |
| **Requerimientos de usuario** | RU-VET-09, RU-ADM-10 |
| **Requerimientos funcionales relacionados** | RF-14 |
| **Reglas de negocio** | RN-03 |
| **Precondiciones** | Debe existir un tratamiento registrado. |
| **Postcondiciones** | Se genera la receta en formato imprimible. |
| **Frecuencia** | Alta |
| **Prioridad** | Debería |

**Flujo principal**

1\. El Médico selecciona "Imprimir Receta" en el tratamiento.

2\. El sistema arma la receta con datos de la clínica, del paciente, del propietario, medicamentos, dosis e indicaciones.

3\. El sistema muestra la vista previa.

4\. El Médico imprime o descarga la receta en PDF.

**Flujo alternativo A: Reimpresión**

1\. El Recepcionista busca al paciente (UC-05) y reimprime una receta emitida desde el listado de recetas, sin acceder al detalle de la historia clínica.

**Flujo de excepción E1: Tratamiento incompleto**

1\. El sistema detecta que falta la dosis o la frecuencia.

2\. El sistema impide generar la receta.

![][image15]

### **UC-15: Registrar aplicación de vacuna o desparasitación**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-15 |
| **Nombre** | Registrar aplicación de vacuna o desparasitación |
| **Módulo** | Vacunación |
| **Actor principal** | Médico Veterinario |
| **Actores secundarios** | — |
| **Descripción** | Permite registrar la vacuna o antiparasitario aplicado al paciente con su lote y fecha. |
| **Requerimientos de usuario** | RU-VET-06 |
| **Requerimientos funcionales relacionados** | RF-15 |
| **Reglas de negocio** | RN-03, RN-06, RN-08 |
| **Precondiciones** | El paciente debe estar registrado y no fallecido. |
| **Postcondiciones** | La aplicación queda registrada con la fecha de su próxima dosis. |
| **Frecuencia** | Alta |
| **Prioridad** | Debe |

**Flujo principal**

1\. El Médico selecciona "Registrar Vacuna" desde la historia clínica.

2\. El Médico selecciona la vacuna o antiparasitario del catálogo.

3\. El sistema verifica que sea compatible con la especie del paciente (RN-06).

4\. El Médico ingresa el número de lote y la fecha de aplicación.

5\. El sistema incluye el UC-16 (Calcular fecha de próxima dosis).

6\. El sistema guarda la aplicación y actualiza el esquema de vacunación del paciente.

**Flujo alternativo A: Última dosis del esquema**

1\. Si la vacuna no requiere refuerzo, el sistema registra el esquema como completo.

**Flujo de excepción E1: Vacuna incompatible con la especie**

1\. El sistema detecta que la vacuna no corresponde a la especie del paciente.

2\. El sistema rechaza el registro (RN-06).

![][image16]

### **UC-16: Calcular fecha de próxima dosis**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-16 |
| **Nombre** | Calcular fecha de próxima dosis |
| **Módulo** | Vacunación |
| **Actor principal** | Sistema |
| **Actores secundarios** | Médico Veterinario |
| **Descripción** | Subproceso que calcula la fecha del siguiente refuerzo según el intervalo de la vacuna. |
| **Requerimientos de usuario** | RU-VET-06, RU-VET-07 |
| **Requerimientos funcionales relacionados** | RF-16 |
| **Reglas de negocio** | RN-06 |
| **Precondiciones** | Invocado por el UC-15. |
| **Postcondiciones** | Se registra la fecha de la próxima dosis. |
| **Frecuencia** | Alta |
| **Prioridad** | Debe |

**Flujo principal**

1\. El sistema recibe la vacuna y la fecha de aplicación.

2\. El sistema obtiene del catálogo el intervalo en días.

3\. El sistema suma el intervalo a la fecha de aplicación.

4\. El sistema devuelve la fecha de la próxima dosis al UC-15.

**Flujo alternativo A: Ajuste manual**

1\. El Médico modifica la fecha sugerida por criterio clínico y el sistema guarda la fecha indicada.

**Flujo de excepción E1: Intervalo no configurado**

1\. El sistema detecta que la vacuna no tiene intervalo registrado.

2\. El sistema solicita ingresar la fecha manualmente y notifica al Administrador.

![][image17]

### **UC-17: Consultar alertas de vacunas pendientes**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-17 |
| **Nombre** | Consultar alertas de vacunas pendientes |
| **Módulo** | Vacunación |
| **Actor principal** | Recepcionista |
| **Actores secundarios** | Médico Veterinario |
| **Descripción** | Permite listar los pacientes con vacunas o desparasitaciones próximas a vencer o vencidas. |
| **Requerimientos de usuario** | RU-REC-08 |
| **Requerimientos funcionales relacionados** | RF-17 |
| **Reglas de negocio** | RN-08 |
| **Precondiciones** | El usuario debe haber iniciado sesión. |
| **Postcondiciones** | Se muestra la lista de pacientes con dosis pendientes. |
| **Frecuencia** | Diaria |
| **Prioridad** | Debería |

**Flujo principal**

1\. El usuario selecciona "Vacunas Pendientes".

2\. El sistema consulta las próximas dosis registradas.

3\. El sistema muestra los pacientes con dosis en los próximos días o vencidas, con los datos de contacto del propietario.

4\. El usuario selecciona un paciente para agendar una cita (UC-06).

**Flujo alternativo A: Filtrar por rango de fechas o especie**

1\. El usuario define el rango de fechas o la especie.

2\. El sistema actualiza la lista.

**Flujo de excepción E1: Sin vacunas pendientes**

1\. El sistema muestra "No existen vacunas pendientes en el periodo seleccionado".

![][image18]

### **UC-18: Gestionar catálogo de vacunas y medicamentos**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-18 |
| **Nombre** | Gestionar catálogo de vacunas y medicamentos |
| **Módulo** | Catálogos |
| **Actor principal** | Administrador |
| **Actores secundarios** | Médico Veterinario |
| **Descripción** | Permite registrar y actualizar las vacunas, antiparasitarios y medicamentos utilizados en la clínica. |
| **Requerimientos de usuario** | RU-ADM-03, RU-ADM-04 |
| **Requerimientos funcionales relacionados** | RF-18 |
| **Reglas de negocio** | RN-06 |
| **Precondiciones** | El Administrador debe haber iniciado sesión. |
| **Postcondiciones** | El catálogo queda actualizado. |
| **Frecuencia** | Baja |
| **Prioridad** | Debe |

**Flujo principal**

1\. El Administrador selecciona "Catálogo de Vacunas y Medicamentos".

2\. El Administrador selecciona "Nuevo" y el tipo de registro.

3\. Para vacunas ingresa nombre, laboratorio, especie, número de dosis e intervalo en días.

4\. Para medicamentos ingresa principio activo, presentación, concentración y dosis mg/kg mínima y máxima.

5\. El sistema valida los datos numéricos.

6\. El sistema guarda el registro.

**Flujo alternativo A: Desactivar un producto**

1\. El Administrador marca el producto como inactivo.

2\. El sistema deja de mostrarlo para nuevas prescripciones sin afectar el historial.

**Flujo de excepción E1: Datos numéricos inválidos**

1\. El sistema detecta valores negativos o vacíos en intervalos o dosis.

2\. El sistema impide guardar.

![][image19]

### **UC-19: Gestionar catálogo de servicios y tarifas**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-19 |
| **Nombre** | Gestionar catálogo de servicios y tarifas |
| **Módulo** | Catálogos |
| **Actor principal** | Administrador |
| **Actores secundarios** | — |
| **Descripción** | Permite registrar los servicios médicos de la clínica y sus precios vigentes. |
| **Requerimientos de usuario** | RU-ADM-05, RU-ADM-10 |
| **Requerimientos funcionales relacionados** | RF-19 |
| **Reglas de negocio** | — |
| **Precondiciones** | El Administrador debe haber iniciado sesión. |
| **Postcondiciones** | El servicio queda registrado con su tarifa. |
| **Frecuencia** | Baja |
| **Prioridad** | Debe |

**Flujo principal**

1\. El Administrador selecciona "Servicios y Tarifas".

2\. El Administrador ingresa nombre, descripción y precio del servicio.

3\. El sistema valida que el precio sea mayor a cero.

4\. El sistema guarda el servicio.

**Flujo alternativo A: Actualizar tarifa**

1\. El Administrador modifica el precio.

2\. El sistema aplica el nuevo precio solo a las atenciones posteriores.

**Flujo de excepción E1: Servicio duplicado**

1\. El sistema detecta un servicio con el mismo nombre y rechaza el registro.

**Flujo alternativo B: Configurar datos de la clínica**

1\. El Administrador selecciona "Datos de la Clínica".

2\. El Administrador actualiza nombre, NIT, dirección y logo.

3\. El sistema guarda los datos y los aplica en recetas, carnets y reportes.

**Flujo de excepcion A**

![][image20]

**Flujo de Excepción B**

![][image21]

### **UC-20: Registrar cobro de servicios**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-20 |
| **Nombre** | Registrar cobro de servicios |
| **Módulo** | Caja |
| **Actor principal** | Recepcionista |
| **Actores secundarios** | — |
| **Descripción** | Permite registrar el cobro de los servicios prestados en una atención. |
| **Requerimientos de usuario** | RU-REC-09 |
| **Requerimientos funcionales relacionados** | RF-20, RF-27 |
| **Reglas de negocio** | RN-11 |
| **Precondiciones** | Debe existir una atención realizada y el Recepcionista debe tener una caja abierta (UC-27). |
| **Postcondiciones** | El cobro queda registrado y la atención marcada como "Pagada" o, si existe saldo, como "Pago parcial". |
| **Frecuencia** | Alta |
| **Prioridad** | Debería |

**Flujo principal**

1\. El Recepcionista selecciona la atención finalizada.

2\. El sistema carga los servicios registrados con sus tarifas.

3\. El Recepcionista agrega o quita servicios si corresponde.

4\. El sistema calcula el total.

5\. El Recepcionista registra el monto pagado y el método de pago.

6\. El sistema guarda el cobro y emite el comprobante interno.

**Flujo alternativo A: Descuento autorizado**

1\. El Recepcionista aplica un descuento autorizado por el Administrador, indicando su motivo.

2\. El sistema recalcula el total y lo registra en la bitácora.

**Flujo de excepción E1: Monto insuficiente**

1\. El sistema detecta que el monto pagado es menor al total.

2\. El sistema registra el saldo pendiente y marca la atención como "Pago parcial".

![][image22]

### **UC-21: Generar reportes de atenciones y vacunación**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-21 |
| **Nombre** | Generar reportes de atenciones y vacunación |
| **Módulo** | Reportes |
| **Actor principal** | Administrador |
| **Actores secundarios** | — |
| **Descripción** | Permite obtener reportes de atenciones, servicios y vacunas aplicadas en un periodo. |
| **Requerimientos de usuario** | RU-ADM-07, RU-ADM-08, RU-ADM-09, RU-ADM-11 |
| **Requerimientos funcionales relacionados** | RF-21 |
| **Reglas de negocio** | — |
| **Precondiciones** | El Administrador debe haber iniciado sesión. |
| **Postcondiciones** | Se muestra el reporte solicitado. |
| **Frecuencia** | Media |
| **Prioridad** | Debe |

**Flujo principal**

1\. El Administrador selecciona "Reportes".

2\. El Administrador elige el tipo de reporte (atenciones, servicios o vacunación).

3\. El Administrador define el rango de fechas y filtros (veterinario, especie, servicio).

4\. El sistema procesa la información y muestra tablas y totales.

**Flujo alternativo A: Exportar reporte**

1\. El Administrador selecciona "Exportar" en PDF o Excel.

2\. El sistema genera el archivo descargable.

Flujo alternativo B: Panel de indicadores

1\. Al iniciar sesión, el Administrador visualiza el panel de inicio.

2\. El sistema muestra las citas, atenciones y vacunas pendientes del día.

**Flujo de excepción E1: Sin datos en el periodo**

1\. El sistema muestra "No existen registros en el rango seleccionado".

![][image23]

### **UC-22: Auditar bitácora del sistema**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-22 |
| **Nombre** | Auditar bitácora del sistema |
| **Módulo** | Seguridad y auditoría |
| **Actor principal** | Administrador |
| **Actores secundarios** | — |
| **Descripción** | Permite revisar el registro de operaciones críticas realizadas por los usuarios. |
| **Requerimientos de usuario** | RU-ADM-06, RU-SIS-03 |
| **Requerimientos funcionales relacionados** | RF-22 |
| **Reglas de negocio** | RN-04, RN-07 |
| **Precondiciones** | El Administrador debe haber iniciado sesión. |
| **Postcondiciones** | Se muestra el registro histórico de eventos. |
| **Frecuencia** | Media |
| **Prioridad** | Debe |

**Flujo principal**

1\. El Administrador selecciona "Bitácora".

2\. El Administrador define filtros por usuario, módulo, acción y rango de fechas.

3\. El sistema muestra fecha y hora, usuario, rol, módulo, acción y valores anteriores y nuevos.

**Flujo alternativo A: Intentos de acceso fallidos**

1\. El Administrador selecciona "Accesos fallidos".

2\. El sistema lista los intentos fallidos y con cuentas desactivadas.

**Flujo de excepción E1: Sin eventos**

1\. El sistema muestra "No se registraron eventos con los criterios especificados".

![][image24]

### **UC-23: Registrar baja o fallecimiento del paciente**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-23 |
| **Nombre** | Registrar baja o fallecimiento del paciente |
| **Módulo** | Propietarios y pacientes |
| **Actor principal** | Médico Veterinario |
| **Actores secundarios** | Recepcionista |
| **Descripción** | Permite cambiar el estado del paciente a "Fallecido" o "Baja" conservando su historia clínica. |
| **Requerimientos de usuario** | RU-VET-11 |
| **Requerimientos funcionales relacionados** | RF-23 |
| **Reglas de negocio** | RN-08 |
| **Precondiciones** | El paciente debe estar registrado y activo. |
| **Postcondiciones** | El paciente queda inactivo y se cancelan sus citas futuras. |
| **Frecuencia** | Baja |
| **Prioridad** | Debería |

**Flujo principal**

1\. El Médico abre la ficha del paciente y selecciona "Registrar Fallecimiento".

2\. El Médico ingresa la fecha y la causa.

3\. El sistema solicita confirmación.

4\. El sistema cambia el estado del paciente y cancela sus citas programadas (RN-08).

**Flujo alternativo A: Baja por otro motivo**

1\. El Recepcionista registra la baja por traslado o pérdida de contacto.

2\. El sistema inactiva al paciente con el motivo indicado.

**Flujo de excepción E1: Operación no confirmada**

1\. El usuario cancela la confirmación y el sistema no realiza cambios.

![][image25]

### **UC-24: Emitir carnet o certificado de vacunación**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-24 |
| **Nombre** | Emitir carnet o certificado de vacunación |
| **Módulo** | Vacunación |
| **Actor principal** | Médico Veterinario |
| **Actores secundarios** | Recepcionista |
| **Descripción** | Permite generar un documento imprimible con las vacunas aplicadas y próximas dosis del paciente. |
| **Requerimientos de usuario** | RU-VET-13 |
| **Requerimientos funcionales relacionados** | RF-24 |
| **Reglas de negocio** | RN-06 |
| **Precondiciones** | El paciente debe tener al menos una vacuna registrada. |
| **Postcondiciones** | Se genera el documento en PDF. |
| **Frecuencia** | Media |
| **Prioridad** | Podría |

**Flujo principal**

1\. El Médico Veterinario abre la historia clínica, o el Recepcionista abre la ficha del paciente (UC-05), y selecciona "Carnet de Vacunación".

2\. El sistema reúne las vacunas aplicadas, lotes, fechas y próximas dosis.

3\. El sistema muestra la vista previa.

4\. El usuario imprime o descarga el documento.

**Flujo alternativo A: Certificado de una vacuna específica**

1\. El usuario selecciona una aplicación y genera el certificado individual (por ejemplo, antirrábica).

**Flujo de excepción E1: Sin vacunas registradas**

1\. El sistema muestra "El paciente no registra vacunas aplicadas".

![][image26]

### **UC-25: Consultar tipo de cambio Bs/USD**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-25 |
| **Nombre** | Consultar tipo de cambio Bs/USD |
| **Módulo** | Tipo de cambio |
| **Actor principal** | Administrador |
| **Actores secundarios** | Recepcionista, API de Binance |
| **Descripción** | Permite consultar en tiempo real la cotización referencial del boliviano frente al dólar estadounidense, obtenida de la API de Binance P2P (USDT/BOB), y su variación reciente. |
| **Requerimientos de usuario** | RU-ADM-12 |
| **Requerimientos funcionales relacionados** | RF-25 |
| **Reglas de negocio** | RN-10 |
| **Precondiciones** | El usuario debe haber iniciado sesión y el sistema debe tener conexión con la API de Binance. |
| **Postcondiciones** | Se muestra el tipo de cambio vigente y la cotización queda almacenada en el historial. |
| **Frecuencia** | Diaria |
| **Prioridad** | Debería |

**Flujo principal**

1\. El usuario selecciona "Tipo de Cambio" en el menú o en el panel de inicio.

2\. El sistema envía una solicitud a la API de Binance P2P para el par USDT/BOB.

3\. La API devuelve los anuncios vigentes de compra y venta, y el sistema calcula el precio promedio de cada uno.

4\. El sistema muestra la cotización Bs/USD con su fecha y hora de actualización y la variación respecto al día anterior.

5\. El sistema guarda la cotización en el historial.

**Flujo alternativo A: Consultar historial de variación**

1\. El usuario selecciona "Historial" y define un rango de fechas.

2\. El sistema muestra las cotizaciones registradas en una tabla y un gráfico de evolución.

**Flujo alternativo B: Convertir un monto**

1\. El usuario ingresa un monto en dólares o en bolivianos.

2\. El sistema muestra su equivalente con el tipo de cambio vigente, como valor referencial (RN-10).

**Flujo de excepción E1: Servicio no disponible**

1\. El sistema no logra conectarse con la API de Binance o no recibe una respuesta válida.

2\. El sistema muestra la última cotización almacenada con su fecha y el mensaje "Cotización no actualizada".

![][image27]

### **UC-26: Gestionar exámenes y estudios complementarios**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-26 |
| **Nombre** | Gestionar exámenes y estudios complementarios |
| **Módulo** | Historia clínica |
| **Actor principal** | Médico Veterinario |
| **Actores secundarios** | — |
| **Descripción** | Permite adjuntar, visualizar y anular resultados de laboratorio, radiografías y ecografías en la historia clínica del paciente, incluso cuando llegan después de cerrada la consulta. |
| **Requerimientos de usuario** | RU-VET-12 |
| **Requerimientos funcionales relacionados** | RF-26 |
| **Reglas de negocio** | RN-04, RN-13 |
| **Precondiciones** | El Médico debe haber iniciado sesión y el paciente debe tener una historia clínica activa. |
| **Postcondiciones** | El archivo queda vinculado a la historia clínica (y a la consulta, si corresponde) y la operación se registra en la bitácora. |
| **Frecuencia** | Media |
| **Prioridad** | Podría |

**Flujo principal**

1\. El Médico abre la historia clínica del paciente (UC-08) y selecciona "Exámenes y estudios".

2\. El Médico selecciona "Adjuntar" e indica el tipo de estudio (laboratorio, radiografía, ecografía u otro).

3\. El Médico elige la consulta a la que corresponde el estudio y carga el archivo.

4\. El sistema valida el formato y el tamaño del archivo (RN-13).

5\. El sistema guarda el archivo con la fecha, el tipo de estudio y el médico responsable, y lo muestra en la historia clínica.

**Flujo alternativo A: Visualizar o descargar un estudio**

1\. El Médico selecciona un estudio de la lista.

2\. El sistema lo muestra en pantalla y permite descargarlo.

**Flujo alternativo B: Anular un adjunto**

1\. El Médico selecciona "Anular" en un adjunto cargado por error e indica el motivo.

2\. El sistema marca el adjunto como "Anulado", lo conserva sin mostrarlo en la historia clínica y registra la operación en la bitácora (RN-13).

**Flujo de excepción E1: Archivo no válido**

1\. El sistema detecta que el archivo no es PDF, JPG o PNG, o que supera los 10 MB.

2\. El sistema rechaza la carga y muestra los formatos y el tamaño permitidos.

### **UC-27: Abrir caja**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-27 |
| **Nombre** | Abrir caja |
| **Módulo** | Caja |
| **Actor principal** | Recepcionista |
| **Actores secundarios** | — |
| **Descripción** | Permite iniciar el turno de caja registrando el monto inicial en efectivo, condición necesaria para registrar cobros. |
| **Requerimientos de usuario** | RU-REC-11 |
| **Requerimientos funcionales relacionados** | RF-27 |
| **Reglas de negocio** | RN-11 |
| **Precondiciones** | El Recepcionista debe haber iniciado sesión y no tener otra caja abierta. |
| **Postcondiciones** | La caja queda en estado "Abierta" y se habilita el registro de cobros (UC-20). |
| **Frecuencia** | Diaria |
| **Prioridad** | Debería |

**Flujo principal**

1\. El Recepcionista selecciona "Caja" y luego "Abrir caja".

2\. El sistema verifica que el Recepcionista no tenga otra caja abierta (RN-11).

3\. El Recepcionista cuenta el efectivo disponible e ingresa el monto inicial.

4\. El sistema registra la apertura con fecha, hora, recepcionista y monto inicial.

5\. El sistema cambia la caja a estado "Abierta" y habilita el registro de cobros.

**Flujo alternativo A: Apertura sin efectivo inicial**

1\. El Recepcionista ingresa un monto inicial de Bs 0\.

2\. El sistema solicita confirmación y registra la apertura.

**Flujo de excepción E1: Caja ya abierta**

1\. El sistema detecta que el Recepcionista ya tiene una caja abierta.

2\. El sistema impide la nueva apertura y muestra la caja abierta con su fecha y hora.

### **UC-28: Cerrar caja y cuadre**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-28 |
| **Nombre** | Cerrar caja y cuadre |
| **Módulo** | Caja |
| **Actor principal** | Recepcionista |
| **Actores secundarios** | Administrador |
| **Descripción** | Permite cerrar el turno de caja, consolidar los cobros por método de pago y comparar el efectivo contado con el esperado. |
| **Requerimientos de usuario** | RU-REC-12 |
| **Requerimientos funcionales relacionados** | RF-28 |
| **Reglas de negocio** | RN-11, RN-12 |
| **Precondiciones** | El Recepcionista debe tener una caja abierta. |
| **Postcondiciones** | La caja queda en estado "Cerrada" con su reporte de cierre y no puede modificarse. |
| **Frecuencia** | Diaria |
| **Prioridad** | Debería |

**Flujo principal**

1\. El Recepcionista selecciona "Caja" y luego "Cerrar caja".

2\. El sistema muestra el monto inicial, los cobros del turno y los totales por método de pago (efectivo, QR, tarjeta o transferencia).

3\. El sistema calcula el efectivo esperado (monto inicial más cobros en efectivo).

4\. El Recepcionista cuenta el efectivo e ingresa el monto real.

5\. El sistema compara ambos montos y muestra la diferencia.

6\. El Recepcionista confirma el cierre.

7\. El sistema cambia la caja a estado "Cerrada", genera el reporte de cierre y lo registra en la bitácora (RN-12).

**Flujo alternativo A: Diferencia en el cuadre**

1\. El sistema detecta un sobrante o faltante.

2\. El sistema solicita la justificación de la diferencia.

3\. El Recepcionista ingresa la justificación y el sistema la guarda junto al cierre.

**Flujo alternativo B: Consultar cierres anteriores**

1\. El Administrador selecciona "Historial de cierres" y define un rango de fechas.

2\. El sistema muestra los cierres con sus totales y diferencias, y permite exportarlos (RF-21).

**Flujo de excepción E1: Diferencia sin justificar**

1\. El Recepcionista intenta confirmar un cierre con diferencia sin ingresar la justificación.

2\. El sistema impide el cierre hasta que se registre la justificación.

### **UC-29: Consultar historial de peso**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-29 |
| **Nombre** | Consultar historial de peso |
| **Módulo** | Historia clínica |
| **Actor principal** | Médico Veterinario |
| **Actores secundarios** | — |
| **Descripción** | Muestra la evolución del peso del paciente a partir de los pesos registrados en cada consulta. |
| **Requerimientos de usuario** | RU-VET-14 |
| **Requerimientos funcionales relacionados** | RF-29 |
| **Reglas de negocio** | RN-09 |
| **Precondiciones** | El paciente debe tener al menos una consulta registrada. |
| **Postcondiciones** | Se muestra el historial de peso; no se modifican datos. |
| **Frecuencia** | Media |
| **Prioridad** | Podría |

**Flujo principal**

1\. El Médico abre la historia clínica del paciente (UC-08) y selecciona "Historial de peso".

2\. El sistema obtiene el peso registrado en cada consulta (RN-09).

3\. El sistema muestra una tabla con fecha, peso y variación respecto a la consulta anterior.

4\. El sistema muestra un gráfico de la evolución del peso.

**Flujo alternativo A: Filtrar por periodo**

1\. El Médico define un rango de fechas.

2\. El sistema actualiza la tabla y el gráfico.

**Flujo de excepción E1: Datos insuficientes**

1\. El sistema detecta que el paciente tiene una sola consulta registrada.

2\. El sistema muestra el único peso y el mensaje "No hay datos suficientes para mostrar la evolución".

### **UC-30: Recuperar o cambiar contraseña**

| Campo | Descripción |
| :---- | :---- |
| **Identificador** | UC-30 |
| **Nombre** | Recuperar o cambiar contraseña |
| **Módulo** | Seguridad |
| **Actor principal** | Todos los usuarios |
| **Actores secundarios** | Administrador |
| **Descripción** | Permite a cada usuario cambiar su contraseña y recuperarla si la olvidó, mediante un enlace temporal enviado a su correo registrado. |
| **Requerimientos de usuario** | RU-SIS-08 |
| **Requerimientos funcionales relacionados** | RF-30 |
| **Reglas de negocio** | RN-14 |
| **Precondiciones** | El usuario debe tener una cuenta activa con correo electrónico registrado. |
| **Postcondiciones** | La contraseña queda actualizada y la operación se registra en la bitácora. |
| **Frecuencia** | Baja |
| **Prioridad** | Debe |

**Flujo principal**

1\. En la pantalla de inicio de sesión, el usuario selecciona "¿Olvidó su contraseña?".

2\. El usuario ingresa su nombre de usuario o correo registrado.

3\. El sistema envía al correo registrado un enlace de recuperación de un solo uso.

4\. El usuario abre el enlace, que lo lleva a la página de nueva contraseña, y la escribe dos veces.

5\. El sistema valida el enlace y la contraseña (RN-14).

6\. El sistema actualiza la contraseña, registra la operación en la bitácora y muestra el inicio de sesión.

**Flujo alternativo A: Cambiar contraseña desde el perfil**

1\. El usuario con sesión iniciada selecciona "Mi perfil" y luego "Cambiar contraseña".

2\. El usuario ingresa su contraseña actual y la nueva dos veces.

3\. El sistema valida los datos (RN-14) y guarda la nueva contraseña.

**Flujo alternativo B: Restablecimiento por el Administrador**

1\. El usuario no tiene acceso a su correo y solicita ayuda al Administrador.

2\. El Administrador asigna una contraseña temporal desde la gestión de usuarios (UC-02).

3\. El sistema obliga al usuario a cambiarla en su siguiente inicio de sesión.

**Flujo de excepción E1: Enlace vencido o incorrecto**

1\. El sistema detecta que el enlace es incorrecto, ya fue usado o pasaron más de 15 minutos.

2\. El sistema rechaza el enlace y permite solicitar uno nuevo.



