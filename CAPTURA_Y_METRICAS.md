# Del trabajo en el lote al tablero de Dirección

[Probar Mi jornada](http://127.0.0.1:8766/#jornada) · [Volver a Mis empresas](http://127.0.0.1:8766/)

## Decisión de diseño

Cada hecho tiene un lugar de origen, una persona que lo declara, una fecha física y una unidad. La vista diaria, el informe semanal y el análisis de costos deben consultar esos hechos. Pedir a Administración que los transcriba introduce una segunda versión del mismo trabajo. Administración registra los hechos que le corresponden, como el documento del proveedor o un movimiento físico de aves, y revisa excepciones dentro de su atribución.

La primera decisión al diseñar un indicador es determinar qué dato lo alimenta, quién puede medirlo y cuándo ocurre. La segunda es decidir quién puede consultar su resultado y con qué detalle. El responsable sugerido en el diccionario no otorga permisos.

## Prueba de la maqueta

1. En Mi jornada, con el perfil Captura, selecciona Ana Rojas y registra 124 huevos en la primera recogida, cero aves muertas y una muestra de 500, 510 y 520 gramos en la sección 1. La fecha pertenece a la jornada ficticia. La hora se sugiere según Colombia y es editable.
2. Pulsa En línea para simular una desconexión. Declara 2,25 bultos suministrados. Cambia a Dirección. Verás 124 huevos parciales, cero muertes declaradas, 510 g por ave en la muestra y el suministro sin informe.
3. Vuelve a Captura, recupera conexión si hace falta y pulsa Simular envío. Dirección verá 90 kg suministrados. Abre esa tarjeta para identificar el registro y la persona. Despliega Resumen de empresa para ver la cobertura. Los demás lotes no se convierten en ceros.
4. En Producción y ventas, envía la recogida a bodega. Desde Bodega confirma la recepción y registra las líneas de clasificación por traslado. Consulta [Producción y ventas](PRODUCCION_Y_VENTAS.md) para probar la venta y el cobro.
5. En Dirección → Usuarios y permisos → Ana Rojas → Ver acceso, usa **Asignar tareas de hoy** para retirar Pesaje. En **Permisos de indicadores** concede solo Huevos recogidos para TP-24. Vuelve a Captura. Ana conserva los comprobantes propios y puede abrir solo ese total. Cambia a Carlos para comprobar el aislamiento visual. Retira el permiso desde Dirección.
6. Busca una métrica por nombre o código en Indicadores y revisa su unidad, fórmula, versión, requisitos y control de calidad. La navegación por rol y persona es una simulación deliberada para revisar la interfaz.

## Lectura de AH2 y responsabilidades propuestas

Los cuatro archivos se consultaron en modo de lectura, por estructura, encabezados y fórmulas representativas. No se recalcularon ni se conciliaron las cifras históricas. Las siguientes son referencias para el diseño y no una certificación de los saldos.

| Fuente y ubicación | Registro en el momento del trabajo | Resultado o uso posterior |
|---|---|---|
| Registro producción del 29 de julio, DiarioProducción A12:N16 y Sem-Producción D14:F14 | Galponero por recogida, alimento suministrado y mortalidad. Administración por selección o venta física | La hoja semanal suma columnas diarias. La demo conserva eventos separados. El resumen semanal automático queda pendiente. |
| Hy Line V2, DiarioLevante A19:O21 y DiarioProducción A19:Q21 | El receptor declara la entrega física. El galponero declara lo suministrado. Registrar una novedad en el turno | Separar recepción, suministro, consumo biológico y libro de alimento. Registrar el consumo real requiere una fuente adicional. |
| Hy Line V2, SEM 1 A12:P16 y Sem-Levante A14:AN14 | Persona de captura asignada al pesaje, sección y gramos individuales | La maqueta calcula media por ave pesada. Uniformidad, CV y comparación con patrón requieren método y curva aprobados. |
| Hy Line V2, ClasificaciónDiaria A11:L14 y Registro producción, Clasificación D8:O9 | Bodega registra cantidad por tipología, condición y destino al procesar | Los catálogos históricos difieren. Clasificar una unidad sucia no produce una segunda unidad. La demo conserva la restricción manual de PIPO. |
| Lote AH2-2026, CONSUMO y CONSUMO (2), A3:P5 | Una recepción y una salida física se identifican en origen | Ambas pestañas repiten la estructura del saldo. No consolidarlas como dos consumos sin identificar sus registros. |
| Lote AH2-2026, GASTOS A5:O5 y VALOR DEL ALIMENTO A2:P2 | Compras o finanzas registra proveedor, factura e importes al recibir el documento. Tesorería registra pagos | El costo se vincula al lote y producto según la política aprobada. El galponero no digita impuestos, precios ni pagos. Integración pendiente. |
| Lote AH2-2026, Entrega de pollas D8:J8 | Administración declara el movimiento físico con soporte. Dirección revisa. Transporte y comercial documentan sus propios hechos | Separar salida de aves, traslado, facturación y cobro. La aprobación no activa el saldo oficial. |
| Registro Semanal vacunas, hojas de plan y Vacunas B3:H4 | Propuesta de ejecución por personal habilitado, con fecha, referencia y lote del insumo. Planificación y ejecución separadas | La pestaña de vacunas indica A27 aunque el archivo menciona AH2. Verificar identidad antes de importar. Este flujo especializado sigue pendiente. |
| Registro Semanal vacunas, Registro personal semanal A4:F4 y Alistamiento-cargue-reemplazos A3:N4 | Quien realiza la labor declara actividad, cantidad y unidad. El usuario y lote provienen de su ámbito | Tarifas e importes corresponden al área autorizada. En la maqueta hay una constancia de labor y no una liquidación. |

## Criterios de cálculo y visibilidad

- **Recogidas.** La suma recibida es parcial mientras no haya tres turnos o una excepción validada. La demo no gestiona excepciones. El mismo turno no se envía dos veces. Una ausencia no equivale a cero.
- **Mortalidad.** Un informe del total diario por lote, incluido cero explícito. No sumar informes sustitutivos. La corrección y su historial de aprobación siguen fuera de esta demo.
- **Postura.** En el primer libro, DiarioProducción N16 usa la producción dividida por el saldo de esa fila. TAM-PROD-002 requiere aves-día. Con movimientos dentro del día los denominadores pueden diferir. El tablero conserva el indicador sin valor hasta validar población, cobertura y regla de exposición. Evitar publicar un cero cuando el denominador falta.
- **Peso.** Sumar todas las lecturas y dividir por el número total pesado, sin promediar medias de secciones. El resumen de empresa representa la muestra recibida, no una estimación de todas las aves. Para decisiones técnicas filtrar por edad, etapa y línea.
- **Ámbito.** Dirección ve los resultados y registros de origen dentro de su alcance de demostración. Las demás personas parten sin tablero. La propuesta permite conceder cada uno de los seis totales a un miembro activo por lote, sin los registros de terceros. La selección de tareas toma por defecto las correspondientes al rol y etapa. Los permisos de consulta son independientes. En la aplicación real el servidor debe aplicar ambos filtros, también al detalle, agregados y exportaciones. El selector de la demo no autentica personas.
- **Catálogo.** Se extrajeron 112 definiciones únicas de las hojas 02 a 06 del diccionario V1. Incluye 43 de empresa, 15 de levante, 27 de producción, 15 de transporte y 12 de grupo. TAM-PROD-001 y TAM-PROD-003 enlazan sus acumulados de prueba. Los otros cuatro totales operativos del tablero no sustituyen métricas económicas o biológicas. El resto del catálogo se consulta sin inventar resultados.
- **Límite.** Una jornada ficticia en memoria por pestaña. No hay sincronización entre dispositivos, autorización real, persistencia, consolidación contable, importación de datos reales ni cierre. La pantalla de tareas es una propuesta de interfaz y no modifica las listas de participantes vigentes del backend.

