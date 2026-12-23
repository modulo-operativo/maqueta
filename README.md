# Nexo · Propuesta de organización y diseño

Nombre de trabajo. Copia independiente de maqueta-redisenio-integral. Simulación local de una sesión con información ficticia. Recargar restablece los ejemplos. No conecta con el piloto, APIs, cuentas, autenticación ni almacenamiento real.

Desde esta carpeta, ejecutar `python3 -m http.server 8774 --bind 127.0.0.1`.

## Recorrido

1. [Comparar diseños](http://127.0.0.1:8774/comparar.html). Alterna Dirección y Captura en móvil. Las seis imágenes son capturas de la demo. Probar abre el dashboard con la variante elegida.
2. [Inicio](http://127.0.0.1:8774/#C). Cambia A, B y C arriba sin reiniciar los datos. Prueba la luna, el selector de perfil, el periodo de la gráfica y el filtro de granja. A destaca el total, B concentra la información y C destaca la evolución y los detalles. La comparación visual se concentra en el inicio de producción de huevo y las acciones de Captura. Las otras pantallas comparten la estructura general.
3. [Organización](http://127.0.0.1:8774/#organizacion). Abre Transporte en Tamago. Comienza vinculado a Transagro. Prueba equipo propio, proveedor externo o ambos. Las tres opciones se pueden combinar. Otra empresa requiere una empresa elegible del mismo conjunto de ejemplos o del conjunto creado por el usuario. Una relación describe quién interviene y no comparte información automáticamente.
4. Si el equipo gestiona viajes, aparece Viajes y rutas. En Usuarios y permisos crea una persona ficticia con rol Transporte y alcance de toda la empresa. Abre su acceso y simula completar el primer ingreso. Programa un viaje interno. Comprueba los gastos sin tarifa de venta. Para transporte externo con recorrido gestionado internamente selecciona un camión de tercero y registra el precio pactado. Un proveedor que se encarga por completo del transporte queda descrito en Organización, sin recorrido propio.
5. [Transagro](http://127.0.0.1:8774/#transagro). Al programar se elige entre servicio a clientes y traslado interno. Las tarifas se aplican al primero. La opción de costo mensual por bulto se activa de forma independiente en Organización. En flota propia usa combustible y otros gastos del mes por vehículo divididos entre bultos transportados. Requiere base y denominador positivo. Cambiar la opción altera la vista, conserva los registros y no versiona políticas. Los terceros se contrastan con el precio pactado.
6. [Mis empresas](http://127.0.0.1:8774/#empresas). [Crear empresa](http://127.0.0.1:8774/#crear) abre el alta en tres pasos. Elige el modelo inicial, ajusta las actividades propias y completa la identificación. La información fiscal, de contacto y del negocio es desplegable. Las sugerencias reproducen las áreas internas de los tres ejemplos. Producción de huevo incluye clasificación y empaque, Cría y levante propone solo esa actividad y Transporte propone gestionar viajes. Desde cero permite elegir libremente. Cambiar de modelo conserva los ajustes manuales y los datos escritos. Restablecer sugerencias descarta solo los cambios de actividades. Ningún modelo asigna proveedores, permisos, tarifas ni fórmulas. Tras crear la empresa puedes cambiar responsabilidades en Organización. La demo conserva el requisito de al menos una actividad propia. Usa Ficha y procesos para describir entradas, unidades, responsables y resultados. Actividades industriales sin flujo existente quedan como fichas. Para volver a ejemplos usa el selector de empresa.
7. [Mi jornada](http://127.0.0.1:8774/#jornada). Como Ana Rojas registra 100 huevos en segunda recogida de TP-24 y confirma. Cambia a Dirección y revisa el origen de la cifra. El registro simulado por enviar se excluye hasta simular su envío. Los estados de conexión y los permisos son demostrativos.

## Entrega para diseño y desarrollo

El modelo de la propuesta separa las actividades internas (areas), la responsabilidad compartida (links por actividad), la empresa vinculada (partner), el proveedor declarado (supplier), la prestación a clientes (sell), el uso del costo por bulto (bagCost), el carácter interno de cada viaje (internal) y la propiedad del vehículo (mode). La configuración nueva se concentra en nexo.js, organizador.js y transporte.js. El tablero está en tablero.js. No usar estos índices en memoria como identificadores de producción.

Pendiente de definir con el propietario del producto antes de integrar vínculos reales, autorización de ambas empresas, información mínima compartida, vigencia de los cambios y reglas por tramo para viajes que combinen cargas propias y de clientes. Se admite una empresa vinculada y un proveedor externo por actividad. Fuera de transporte, las relaciones externas son descriptivas y no rediseñan las reglas de custodia, clasificación ni permisos. El catálogo de métricas sigue siendo una biblioteca de definiciones. Las series anteriores a hoy son ilustrativas y solo existen en el ejemplo agregado de Tamago.

## Revisión local

Ejecutar `node probar.cjs` con el servidor iniciado, Chrome y el Playwright existente en el proyecto. El archivo usa un contexto temporal. Las pruebas del piloto se ejecutan desde la carpeta superior.

| Caso | Esperado y observado | Evidencia |
|---|---|---|
| Transporte interno, mixto y delegado | Viajes aparece solo al gestionar rutas. Sin venta interna. Se protege el historial al intentar desactivar viajes | probar.cjs, pasa |
| Modelos | Los cuatro puntos de partida, el rechazo de una selección vacía, los cambios manuales y el regreso al paso anterior conservando los datos se verificaron en Chrome. Sin desbordamiento en los tres pasos a 320, 390, 768 y 1280 px | probar.cjs, pasa |
| Otra empresa | Alta en tres pasos y configuración independiente del costo por bulto | probar.cjs, pasa |
| Captura y Dirección | 24.850 + 100 = 24.950. El filtro La Esperanza muestra 10.400 antes del cambio | probar.cjs, pasa |
| Tres diseños | Sin desbordamiento de página en Inicio, Organización y Captura a 320, 375, 390, 768, 820, 1024 y 1440 px | Chrome, probar.cjs, pasa |
| Regresión de referencia | 12 pruebas del modelo y sintaxis de pilot-app.mjs | Node, pasa |
| Dispositivos físicos y permisos reales | Fuera de esta prueba visual | Sin probar |

Se corrigió la validación del proveedor oculto al seleccionar transporte propio. Se repitió el recorrido hasta programar un viaje sin tarifa. La demostración no implica validación en campo.
