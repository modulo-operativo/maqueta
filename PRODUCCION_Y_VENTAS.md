# Tamago · Del galpón al cobro

[Probar el lote TP-25](http://127.0.0.1:8766/#tamago) · [Jornada sin movimientos iniciales](http://127.0.0.1:8766/#jornada)

La demo abre TP-25 en Ventas y cartera con una venta de ejemplo por $78.000, un abono de $30.000 y $48.000 pendientes. Usa los botones superiores para simular los perfiles en la misma pestaña. La recarga restablece los ejemplos. Cada empresa y lote tiene sus propios movimientos.

## Una prueba completa

1. **Galpón.** Registra el segundo turno con 400 huevos y envía la recogida a bodega. Cada envío toma la cantidad de su registro. Un turno que espera sincronización todavía no se puede enviar.
2. **Bodega.** Recibe 398 en TR-102. Los dos faltantes quedan abiertos. En Clasificar prueba una suma mayor que lo recibido. Luego registra 300 AA, 80 A, 10 rotos y 8 pérdidas. Marca la habilitación de las categorías limpias y confirma.
3. **Dirección.** Consulta la diferencia por traslado y revisa la línea de rotos. Para reproducir esta prueba, habilítala con una referencia ficticia. Esta decisión es una propuesta de interfaz pendiente de validar. No implica una política de comercialización.
4. **Ventas y cartera.** Crea un pedido de 30 Extra a $520 por unidad y una torre de AA de 300 unidades a $450 por huevo. Revisa el bruto de $150.600. La reserva reduce el disponible. Cancelarla antes de la salida libera las unidades.
5. **Bodega.** Abre el pedido, indica conductor o receptor y referencia, y confirma el despacho. Los precios quedan fuera de esta vista. La reserva se consume y el físico esperado baja en 330 huevos.
6. **Ventas y cartera.** Registra el número de la factura, una retención ficticia de $600 y dos recibos distintos por $100.000 y $50.000. El pedido queda pagado. La venta previa conserva su pendiente. Prueba los filtros de cliente, estado y factura.
7. **Dirección.** Revisa los totales y el detalle. El conteo físico independiente se registra en Bodega y conserva el esperado de ese momento. Una diferencia no modifica el libro por sí sola.

## Comprobaciones con datos ficticios

Al terminar el recorrido, los 1.600 huevos recogidos se explican con 4 de diferencia de custodia, 148 pendientes de clasificación, 8 pérdidas, 510 salidas y 930 en bodega. Los $228.600 facturados menos $600 de retenciones y $180.000 cobrados dejan $48.000 pendientes. Estos resultados se comprobaron en Chrome. También se probaron el rechazo de cantidades excesivas y el formulario móvil de 390 píxeles.

## Qué mejora respecto al Excel de AH2

Se leyeron las 17 hojas mensuales desde agosto de 2025 hasta diciembre de 2026. No se editaron ni recalcularon los archivos. Referencias de diciembre de 2026, salvo indicación distinta.

| Evidencia | Cambio de diseño |
|---|---|
| A2:I7. En F7 se suman los cuatro turnos y en I7 solo entra B7 sobre el saldo anterior. | Cada turno genera una captura única y el total suma todos los registros recibidos. El cuarto turno queda como propuesta frente al flujo actual de tres. |
| S39:V39. U39 copia T39 y V39 compara ambos. | Se contrasta el envío con una recepción independiente. Se conserva el faltante incluso después de clasificar. |
| B37:R37 y B75:U75. Diferentes categorías en clasificación y venta. | Sesiones parciales por traslado. Cada unidad tiene una sola línea de destino. Solo entran a la venta las líneas habilitadas. |
| V76:AH76. Cantidades por precio, retención, factura y cartera. | Los precios se registran por unidad. La retención se introduce como importe documentado. Cada recibo guarda su fecha, referencia y valor. |
| B144:T145 y B149. Conversiones por categoría y referencias rotas. | Base física en huevos. Las torres son una presentación. Equivalencias de prueba de 150 Yumbo, 210 Extra y 300 AA, A, B y C. No se usan las fórmulas rotas. |

## Validaciones antes de integrar

- La disponibilidad comercial es una simulación acotada a un lote, una jornada y una bodega, con apertura cero y los movimientos de ejemplo descritos. No activa el inventario general de huevos aplazado por DEV-018AT. Quedan fuera saldos históricos, múltiples bodegas, devoluciones, ventas de varios lotes, despachos parciales de un pedido y facturas agrupadas.
- La habilitación de líneas, los permisos de venta y cobro bajo Facturación y el cuarto turno requieren confirmación de negocio. La app funcional debe verificar identidad, empresa, rol y alcance en el servidor. El selector sirve para revisar la maqueta.
- Blanco se representa como una salida comercial excluyente en la demo. Antes de integrar debe mantenerse la pigmentación separada del tamaño. Sucio requiere tratamiento posterior. PIPO conserva el descarte de la maqueta manual aunque aparezca en ventas históricas. Confirmar su política. Para yemas no se deducen bolsas ni equivalencias de peso.
- La clasificación manual funcional conserva su contrato de tipología, condición y destino. La cuadrícula comercial es una propuesta de captura rápida. Resolver la correspondencia antes de integrar. Los regalos y consumos internos requieren motivo y despacho. No generan ingreso.
- Los precios sugeridos son ficticios. El registro de factura no expide documentos ni opera con Siigo. La simulación no calcula tasas fiscales, no recibe pagos reales y no persiste cambios.
