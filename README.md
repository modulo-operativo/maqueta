# Organizador del SaaS avícola

[Abrir la demo local](http://127.0.0.1:8766/) · [Abrir sin servidor](index.html)

La maqueta se puede abrir directamente. Para volver a servirla desde esta carpeta se puede usar `python3 -m http.server 8766 --bind 127.0.0.1`. Los cambios viven en la pestaña y desaparecen al recargar. Usa datos ficticios. El corte simulado es el 22 de diciembre de 2026.

## Rotación de galpones

[Probar el cambio de lote](http://127.0.0.1:8766/#alistamiento). Dirección o Administración confirma la salida total del lote D04-DEMO. Después se registran limpieza, esterilización y alistamiento en orden. Solo entonces queda habilitada la llegada del D05-DEMO. La demo conserva los cuatro eventos en la ficha del galpón durante esta sesión.

## Preventas, levante y continuidad del comprador

[Cupos y pedidos](http://127.0.0.1:8766/#cupos) · [Ventas de aves](http://127.0.0.1:8766/#paulina) · [Guías de Tamago](http://127.0.0.1:8766/#guias) · [Guía de la simulación y límites](ENTREGAS_DE_AVES.md). Un acuerdo puede tener varias remisiones. El informe de mortalidad se registra por separado.

## Producción, clasificación y ventas

[Probar Tamago](http://127.0.0.1:8766/#tamago) · [Guía de roles, controles y conciliación](PRODUCCION_Y_VENTAS.md). La propuesta conecta la recogida, el envío, la recepción, la clasificación y la venta en la misma sesión.

## Captura en origen y resultados

[Probar Mi jornada](http://127.0.0.1:8766/#jornada) · [Consultar el mapa de fuentes, tareas, permisos e indicadores](CAPTURA_Y_METRICAS.md). La vista Indicadores sustituye al gráfico de ejemplo anterior.

## Llegadas y salidas parciales

[Probar el lote LV-24](http://127.0.0.1:8766/#levante). En Aves y movimientos, selecciona **Ver como Administración → Registrar movimiento → Rellenar ejemplo de venta en semana 4**. Revisa y registra. Vuelve a Dirección, abre Pendiente, indica un motivo y confirma. La simulación conserva las 10.000 aves recibidas el 24/11/2026 y registra una salida independiente de 500 el 15/12/2026. Puedes añadir varios movimientos. La semana 16 sigue siendo una previsión editable. El lote permanece activo.

En la apertura, la fecha de llegada es independiente del nacimiento y del inicio de producción. La semana prevista es opcional. En la demo cada semana abarca siete días desde la fecha de referencia elegida, con la primera iniciando ese mismo día. El dato de traslado real se completa cuando se conoce. Registrar una previsión no genera un movimiento físico.

Administración declara el hecho con fecha, hora de Colombia, tipo, cantidad, motivo y soporte. Dirección lo revisa. Los totales son solo de movimientos aprobados en esta sesión. El saldo oficial de aves requiere validar apertura documental, mortalidad y cobertura del libro. La maqueta no registra facturas ni activa el saldo.

## Alta desde cero

En **Mis empresas** se separan las empresas creadas en la sesión de los tres ejemplos. La cuenta del dueño es un perfil simulado. Crear una empresa no crea una cuenta real ni acredita permisos.

1. Pulsa **Crear empresa**. Para probar usa una razón social ficticia, país y código interno. NIT, dígito de verificación, domicilio y correo son informativos, sin validación fiscal. Selecciona **Cría y levante** y **Producción de huevo**. Añade otras actividades si corresponde.
2. En **Modelo de negocio**, usa **Añadir proceso** para relacionar actividad, área, entrada, unidad, transformación, salida y destino. Por ejemplo, un área recibe materias primas, prepara alimento y lo entrega al galpón. Se describen los procesos sin ejecutar recetas ni calcular conversiones. La actividad determina qué secciones se muestran. Las fichas especializadas de incubación, manufactura o logística quedan pendientes.
3. Pulsa **Granja**. El propietario del predio puede diferir de la empresa operadora. Prueba Colombia, Cundinamarca y Fómeque. Solo esta combinación tiene una referencia de muestra extraída de la captura. El dato mayor de 1.901 m es un intervalo del ejemplo. No se asigna a todo el municipio. El cambio de ubicación limpia las referencias ambientales. Como mejora, proponer altitud por coordenadas con fuente y fecha, confirmar en campo y registrar temperatura del ciclo aparte.
4. Añade **Galpón** con su área útil, capacidad, alojamiento y equipos. Crea un segundo galpón para probar dos ciclos simultáneos.
5. Abre **Lotes y aperturas → Abrir lote**. Selecciona un galpón libre y levante. Completa código, propietario de las aves, fecha de inicio y pollitas iniciales. La fecha de nacimiento se registra por separado. Revisa los equipos, condiciones y resumen. Abre producción en el segundo galpón y vincula el levante si corresponde. Una procedencia externa se puede escribir como referencia.
6. Desde **Ver ficha → Actualizar manejo** registra una revisión con fecha y motivo. La ficha conserva los valores anteriores. Editar después los equipos del galpón o la ubicación de la granja deja intacta la copia tomada al abrir el lote.

### Distribución de los campos del registro aportado

| Nivel | Datos de referencia | Qué cambia con el tiempo |
|---|---|---|
| Empresa | Identidad, actividades, áreas, negocio, insumos y productos | La política comercial y el precio tienen su propia vigencia. |
| Granja | Propietario del predio, ubicación, altitud y clima con fuente | Cada apertura conserva una copia del lugar. |
| Galpón | Superficie, capacidad, tipo de alojamiento, comedero, bebedero e iluminación | La ficha del ciclo permite indicar los equipos realmente usados. |
| Lote | Empresa, predio y galpón al inicio, etapa, propietario de aves, código, línea, procedencia, nacimiento, inicio y cantidad | Manejo de luz, intensidad, fotoperiodo, presentación del alimento, temperatura y densidades finales en piso o jaulón. |
| Levante | Pollitas iniciales, asesor, peso inicial y uniformidad | Edad de despique y traslado sin semanas prefijadas. |
| Producción | Inicio de producción, aves encasetadas, veterinario y referencia de levante | Edad del fotoestímulo y condiciones del ciclo. |

La interpretación de propietario de la ficha como propietario de las aves es una propuesta por confirmar. La vinculación es documental y opcional. En la maqueta cada apertura usa un galpón libre y código único por empresa. No se deduce mortalidad de dos cantidades de etapas diferentes, ni se genera un traslado. Antes de integrar conviene resolver divisiones de un levante entre varios destinos, cambios de empresa y ocupaciones sucesivas. El formulario del proveedor registra cantidad, referencia y hora con la fecha de inicio del lote. La aprobación documental, el saldo oficial y el cierre siguen separados de la simulación.

## Recorrido con ejemplos

Abre **Huevos Tamago** dentro de **Explorar ejemplos** para estos ejercicios.

1. En **Granjas y galpones**, selecciona La Esperanza → Galpón 01 → Historial de lotes. Compara el ciclo anterior con TP-24. Selecciona después Galpón 03 → Abrir lote. Prueba primero TP-24 y después TP-99. El galpón queda ocupado y se actualizan los contadores.
2. En **Usuarios y permisos**, abre el acceso de Ana Rojas. Añade Captura para el lote TP-99. Compara en el selector superior la vista Captura, donde aparecen sus lotes de trabajo, con Dirección. Retira solo la segunda asignación. Para probar el primer acceso, crea otro miembro ficticio. Hasta completar el primer acceso simulado, su asignación queda fuera del resumen del galpón.
3. En **Precios y tarifas**, prueba AA con 100 huevos y 500 COP por huevo. El valor teórico pasa de 44.500 a 50.000 COP. Escribe una fuente ficticia, guarda y entra en Versiones. La lista base permanece intacta.
4. En **Pesos y tipologías**, intenta ampliar un intervalo sobre el siguiente. Después ve a Muestras y prueba 650 g para 10 huevos. La media es 65 g por huevo. El dato queda vinculado al lote, tipo, fecha y método en Versiones. No reclasifica huevos.
5. Cambia de empresa en el lateral. La Paulina permite explorar la transferencia por ave y Transagro el precio por viaje como hipótesis. Regresa a Tamago para ver tus cambios. La luna alterna los dos temas. En móvil usa el menú superior.
6. Selecciona **Captura** y alterna el estado de conexión. En Mortalidad prueba el cero explícito. En Bodega y clasificación comprueba el caso PIPO. En Dirección revisa el traslado TR-104 y los registros recibidos. El perfil se simula con el primer miembro activo del rol principal. Facturación y Transporte carecen de tareas de captura representadas.

## Mi recomendación de producto

Construir primero el organizador y después vincularle indicadores. El error más costoso sería que cambiar el responsable de un galpón o el precio de hoy modificara la interpretación de la producción anterior.

| Pregunta | Dónde se resuelve | Qué debe quedar separado |
|---|---|---|
| ¿Qué empresa realizó la operación? | Empresa activa y sus miembros | La consolidación del grupo requiere vínculos bilaterales y eliminaciones. |
| ¿Dónde sucedió? | Granja → galpón reutilizable | Cambiar el nombre de una instalación conserva sus vínculos. |
| ¿Con qué aves? | Lote temporal con inicio e historial | El alta no acredita el saldo inicial de aves ni de alimento. |
| ¿Quién puede intervenir? | Cuenta → membresía → asignaciones de rol y alcance | La lista diaria indica a quién se espera ese día. Una constancia solo informa de un corte. |
| ¿Qué significa AA? | Tipología manual, condición y destino | Intervalos de máquina, muestras reales y precios son referencias diferentes. |
| ¿Cuánto vale lo producido? | Cantidades por categoría y precio de referencia neto | Una venta necesita cantidad vendida y precio neto efectivo. Un cobro es otro hecho. |

### Orden propuesto para implementar

**1. Identidad, lugares y acceso.** Conservar identificadores estables y el contexto completo de empresa, granja, galpón y lote. La selección de un permiso debe mostrar su cobertura antes de confirmarlo. El alcance por granja incluye nuevos galpones y lotes. Si la persona solo cubre un ciclo, asignar ese lote. Confirmar con cada servicio qué acciones concede el rol. El selector de la demo no valida autorización.

**2. Aperturas y trabajo diario.** Definir el fin del lote, la autoridad que admite una excepción de ocupación y cómo se tratan los traslados. La demo ofrece altas únicamente en galpones libres. El cierre y las excepciones no se ejecutan. Para el piloto usar un lote nuevo, documentar la apertura de aves, contar alimento y revisar la lista diaria. La diferencia de custodia no compensa automáticamente una pérdida en bodega.

**3. Catálogos con vigencia.** Antes de activar precios o rangos, definir responsable de propuesta y aprobación, ámbito, unidad, fuente, motivo y fechas. Mostrar la versión anterior, detectar intervalos sin cobertura o superpuestos y previsualizar el impacto. La demo bloquea solapamientos con rangos base y admite escenarios de prueba independientes. No aplica cambios retroactivos, aprobaciones ni reglas de clasificación automática. Si falta precio o muestra, mostrar el faltante y la cantidad sin valorar o sin pesar.

**4. Panel explicable.** Para cada indicador económico mostrar periodo, unidad, fórmula, versión aplicada, cobertura y documentos. Separar el valor teórico de producción, el ingreso realizado y la tarifa interna. El tablero diario se actualiza al recibir los registros de la demo. La comparación semanal queda pendiente.

## Decisiones que faltan

- **PIPO.** La clasificación manual del prototipo exige Descarte. La referencia comercial histórica contempla venta separada. Mantener el comportamiento manual en la simulación hasta resolver si se trata de la misma tipología y cuál es su destino. No asignar gramos a PIPO ni a No determinada.
- **Pesos.** Confirmar si los límites dependen de máquina, empresa o vigencia, la precisión de la báscula y el protocolo de muestra. Los intervalos mostrados son inventados para revisar la interfaz. No son estándares.
- **Precios.** Separar precio de referencia, precio negociado y transferencia interna. Definir si la lista de referencia distingue mercado, canal o cliente. Para La Paulina y Transagro confirmar la política bilateral y la base de cobro. No se presupone una tarifa porcentual.
- **Accesos.** Validar altas, revocaciones, primer director y privilegios por servicio. La propuesta muestra una asignación principal y alcances adicionales, sin gestionar credenciales ni reproducir todos los casos de vigencia. El acceso a Configuración se limita a preferencias de la demo.

## Evidencia y límites de la entrega

- [Arquitectura inicial](../../outputs/saas_avicola_architecture_20260904/ARQUITECTURA_SAAS_OPERATIVO_AVICOLA.md), §§ 4, 7 y 16. Distingue instalación y ciclo, versiones y decisiones abiertas.
- [Replanteamiento V2](../../outputs/saas_avicola_architecture_20260904/REPLANTEAMIENTO_SAAS_INTELIGENCIA_EMPRESARIAL_V2.md), §§ 6, 10 y 12. Explica las tres empresas, la masa de huevo y las distintas lecturas económicas.
- [Diccionario MVP](../../outputs/01a06805-5d1f-7160-bdcb-c1cd5279ecfc/DICCIONARIO_DECISIONES_METRICAS_MVP_V1.xlsx). DEC-013, DEC-014, DEC-020, DQ-009, EVT-TAM-004, TAM-MASS-001, TAM-VAL-001 y TAM-COM-001 orientan las propuestas.
- [Modelo suministrado](/Users/monicongo/Downloads/data-model.md), apartados Acceso y Empresas y lugares. Describe un backend EF Core. El [entorno local](../../environment/README.md) y el [prototipo experimental](../ESTADO_PROYECTO.md) corresponden a otra configuración técnica. No se presume equivalencia de endpoints o autorizaciones.
- [Accesos](../src/admin/admin.js), [clasificación](../src/maquetas/clasificacion/clasificacion.js), [modelo operativo](../MODELO_OPERATIVO.md) e [inventario de pantallas](../../environment/web/src/features/index.ts). Se usaron como referencia de vocabulario, captura, custodia, revisiones y límites.

La presentación, altas y ediciones del organizador son propuestas visuales. Los ejemplos de operación son recorridos parciales de revisión y captura. No hay integración de datos, cuentas, autenticación, escritura persistente, envío, sincronización ni cierre real. La interfaz ilustra la separación por empresa, sin acreditar seguridad del backend.

**Comprobaciones.** Chrome local en 1370, 820 y 390 píxeles. Se revisaron las capturas de escritorio, tableta y móvil, modos claro y oscuro, navegación y ancho de página, creación de lugares y lote, alta y primer acceso, asignación adicional y retirada, precio, muestra, mortalidad cero y cambio de empresa. No se hicieron pruebas en dispositivos físicos ni contra servicios reales.

En la revisión de alta multiempresa se usó Chrome local a 1280, 820 y 390 píxeles. Se probaron alta combinada, sugerencia ambiental, galpones, levante, revisión del manejo y producción. Los datos se descartan al recargar.
