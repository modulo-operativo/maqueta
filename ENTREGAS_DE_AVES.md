# La Paulina · Cupos, preventas, entregas y continuidad

[Planificar cupos y pedidos](http://127.0.0.1:8766/#cupos) · [Ventas durante el levante](http://127.0.0.1:8766/#paulina) · [Guías recibidas por Tamago](http://127.0.0.1:8766/#guias) · [Organizador](README.md)

La granja El Indostán y el galpón B ubican el ejemplo. Las cantidades, fechas, personas, remisiones y los lotes con sufijo DEMO son ficticios. El corte de la demo es el 22/12/2026. Abre los recorridos en una sola pestaña para conservar cambios. Recargar restaura los ejemplos. El sol o la luna cambia el tema. El selector superior cambia de perfil.

## Probar el ciclo de 16 semanas

1. En **Ventas de aves → Cupos y pedidos**, Dirección selecciona B32-DEMO. El galpón B tiene una referencia de 10.000 aves y el cupo para este ciclo es 9.000. Dos clientes suman 6.500 aves y La Paulina reserva 1.500 propias. Quedan 1.000 cupos comerciales. Prueba agregar una preventa de 1.001 y después una de 1.000.
2. En **Ajustar o cambiar lote**, modifica una cantidad, su fecha de salida o lleva toda la preventa a B33-DEMO. Indica el motivo. El acuerdo conserva las cuotas y los abonos. Si la venta adicional corresponde a otro lote, usa **Vender en otro lote** y elige un lote abierto o planifica uno nuevo. El ajuste de cupo conserva la edad de salida prevista cuando cambia la fecha inicial.
3. Revisa **Ocupación prevista**. Cada barra representa las aves comprometidas presentes al inicio de esa semana según el plan. El ejemplo de 2.000 aves que sale al final de semana 6 reduce de 8.000 a 6.000 la proyección desde semana 7. El cupo libre inicial continúa en 1.000. No se descuentan pérdidas supuestas.
4. **Cerrar venta del lote** requiere una decisión explícita. Las cantidades quedan fijas, las cuotas siguen disponibles y se puede **Registrar pedido** de pollitas de un día. Es un registro simulado. No se contacta a un proveedor. La fecha prevista de salida del lote anterior no desocupa automáticamente el galpón.
5. Para recorrer también la llegada, selecciona **C01-DEMO**. Tiene cupo completo, galpón de ejemplo disponible y fecha de llegada en el corte. Cierra la venta, registra pedido de 4.500 y prueba recibir 4.499 con un motivo. La ficha física conserva la recepción y los acuerdos originales por separado. La diferencia no se asigna a un cliente ni se registra como mortalidad. La revisión de disponibilidad física sigue pendiente.
6. La venta posterior de aves propias se conserva separada de la preventa. En los lotes abiertos desde un pedido, los nuevos acuerdos se limitan a la cantidad propia prevista sin acuerdo. Es una comprobación comercial, insuficiente para certificar existencias. Los lotes de ejemplo anteriores sin pedido admiten documentar un acuerdo histórico previo al encasete.

## Un solo lote por galpón

[Probar la preparación del galpón D](http://127.0.0.1:8766/#alistamiento). El ejemplo arranca con la última salida de D04-DEMO registrada y el pedido de D05-DEMO preparado. La confirmación del vacío sigue pendiente.

1. Abre **Llegada bloqueada**. Una salida parcial, la llegada a la semana 16, el cierre comercial y el registro de un pedido mantienen el bloqueo. En **Confirmar salida total**, prueba con una ave restante y después con cero verificado en la simulación. La confirmación conserva el historial sin volver a descontar aves. Los movimientos pendientes de revisión y las capturas por enviar deben resolverse primero en esta propuesta.
2. El galpón queda vacío y pendiente de limpieza. Registra **Limpieza → Esterilización → Alistamiento**. Se conserva persona, fecha y hora de cada confirmación. El registro de tareas se puede probar también en **Captura → Mi jornada → Paula Ríos**. La distribución de permisos es una propuesta para revisión.
3. En **Registrar llegada**, una hora anterior al último paso se rechaza. Si ambos hechos ocurren en el mismo minuto se respeta el orden de registro. La apertura directa usa el mismo control. El historial queda en **Granjas y galpones → El Indostán → Galpón D → Historial de lotes**. Al rotar, los permisos del lote anterior y sus mediciones quedan separados del siguiente.
4. La planificación del galpón evita superponer fechas de ciclos de levante y mantiene disponibles las preventas posteriores. Las fechas nunca confirman tareas ni liberan el galpón por sí solas. La demo considera disponibles los galpones nuevos sin ocupación anterior registrada. No presupone un número de días entre lotes.

La confirmación de cero es una declaración de campo simulada. La comprobación de existencias y de soportes de todas las salidas en un sistema real requiere integración. La maqueta registra estados, sin procedimientos técnicos de limpieza.

## Precio y pagos

La Paulina vende aves con alimento incluido. El comprador participa como cliente. Ninguna asignación de pago le concede participación en el negocio ni acceso a todo el lote. La empresa puede levantar aves propias y venderlas posteriormente, por ejemplo a Tamago.

En **Lotes en levante → B31-DEMO → Granja Horizonte → Plan de pagos**, 1.200 aves a 12.500 COP suman 15.000.000 COP. Hay una cuota de 5.500.000 para alimento con 2.500.000 abonados y una segunda de 9.500.000. Registra 3.000.000 con referencia nueva. La primera cuota queda cubierta y el pendiente del acuerdo es 9.500.000. El destino del dinero no cambia el valor de venta.

- El saldo comercial simulado es el precio pactado por ave multiplicado por las aves del acuerdo, menos los abonos registrados. La cantidad sin programar descuenta el total de cuotas pactadas, aunque estén impagas. Importes enteros en COP. Un pago parcial conserva el remanente en la cuota.
- Cada cuota tiene fecha, concepto e importe. Cada abono registra fecha efectiva, referencia, valor y destinatario opcional. Se comprueba la referencia dentro del acuerdo. El importe no se suma de nuevo a la factura del alimento. Faltan conciliación documental, reglas de descuentos y cambios de contrato, reversión y pagos únicos repartidos entre cuotas.
- En la demo Dirección controla la visibilidad económica. Administración registra la salida, y Dirección la revisa con motivo. La asignación definitiva de permisos económicos está por validar.

## Entregas y guía del comprador

1. En B31-DEMO, **Ver como Administración → Registrar cargue**. Prueba D-101 para ver el aviso de repetición y D-102 con 601 para verificar el máximo del acuerdo. Usa 600, una hora y el destino. Revisa antes de enviar. La misma remisión alimenta el movimiento de salida por venta y queda pendiente.
2. Cambia a **Captura** y entra en Pesaje de aves. Si hay una remisión vinculada pendiente del día, se puede identificar una muestra tomada exclusivamente a ese grupo. La hora de toma debe ser anterior o igual a la salida. Los datos generales de galpón quedan sin destinatario. En mortalidad se conserva el informe diario separado, incluido el cero explícito.
3. Vuelve a **Dirección → Ventas de aves → Remisiones y salidas → Revisar**. Aprueba con motivo. Una aprobación cambia el estado de la misma salida. Las aves sin remisión son las acordadas menos todas las vinculadas, aprobadas y pendientes. El lote sigue activo. El total de salidas del lote incluye las que no están vinculadas a un acuerdo.
4. **Guía Hy-Line → Ver como comprador** cambia de perspectiva a una sola entrega aprobada. Solo contiene las aves de esa remisión, fecha de entrega, edad, línea y mediciones atribuibles. Sin evidencia específica, se muestra la ausencia. No se distribuyen cifras globales en proporción a las aves vendidas. No se copian precios, personal, otros compradores ni totales del galpón.
5. Para ver una venta de aves propias, abre **Huevos Tamago → Mis guías Hy-Line → Continuar registro**. La remisión D-098 se entregó en semana 6. Guarda una observación en levante, luego **Simular semana 16 → Registrar día**. Ahora aparece la recogida de huevos. La edad avanza desde el nacimiento, sin reinicio al cambiar de empresa. Es posible imprimir el registro visible.
6. Se adopta día de nacimiento como día 1. La semana 16 comienza 105 días después del nacimiento. El plan de galpón dura 112 días calendario contando la llegada como primer día. El último día de semana 16 es llegada + 111. La referencia de producción describe el proceso indicado por el dueño y no genera una puesta automática.

## Límites y controles para integración

El cupo es una decisión configurable por ciclo. La demo advierte si se supera la referencia o el galpón está ocupado y rechaza el solapamiento de ciclos planificados. No calcula una capacidad técnica segura, no combina lotes físicos simultáneos en un galpón ni libera ubicaciones. Los primeros ciclos ficticios conservan datos de apertura simplificados. La bitácora técnica, el documento del proveedor y los movimientos oficiales requieren validación independiente.

Los identificadores de cliente y empresa deben vincularse explícitamente. Solo el ejemplo de Tamago trae el enlace entre empresas preparado. Escribir un nombre parecido en una venta no entrega acceso. La guía por remisión y la vista de comprador son propuestas. No hay envío, autorización de servidor, segregación real de sesiones ni persistencia. Para integrar, separar el historial entregado de los registros posteriores privados del comprador y validar toda consulta por empresa, persona, rol y grupo recibido.

| Prueba con Chrome automatizado | Resultado observado |
|---|---|
| Cupo, fecha de salida, ajuste, cambio de lote, cierre y pedido | Se bloquean excesos y se conserva la preventa al trasladarla |
| Cambio de lote | Una ave restante impide el cierre. La salida completa deja el galpón fuera de la lista de disponibles. Ambos formularios rechazan una llegada anterior al alistamiento |
| Historial | D04-DEMO permanece en la ficha al admitir D05-DEMO |
| Llegada física | Galpón ocupado bloqueado. Diferencia de una ave en galpón libre pide motivo |
| Pago | Se rechazan importes superiores al pendiente y referencias repetidas |
| Cargue y aprobación | D-102 completa el acuerdo sin alterar mortalidad |
| Muestra de 500 y 504 g | 502 g solo en D-102, ausente de D-101 y de Tamago |
| Registro del comprador | Continúa en levante y conserva el historial al simular semana 16 |
| Anchos 390, 820 y 1.366 px | Sin desbordamiento horizontal en las pantallas revisadas |
| Recarga | Se restablecen los datos ficticios |

Válido para revisar el recorrido visual. Sin prueba en campo, en dispositivos físicos o con cuentas reales.
