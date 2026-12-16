# Tarjeta

Tarjeta para presentar un servicio o un bloque de contenido, rematada arriba con el festón del telón.

- **Qué pones tú:** un `<article class="bb-tarjeta">` con, en este orden: el festón (el `<svg class="bb-tarjeta__feston">` de la vista previa), un antetítulo `bb-tarjeta__ante`, el título `bb-tarjeta__titulo`, el precio `bb-tarjeta__precio` (con la cifra en `<strong>`), el texto `bb-tarjeta__texto` y, si hace falta, un botón.
- Fondo `sala-elevada`, borde `linea`, esquinas `radio-m`, relleno `espacio-6`. El festón va en `telon`.
- Añade `bb-tarjeta--pulsable` solo si toda la tarjeta lleva a algún sitio; entonces gana `sombra-tarjeta` al pasar el ratón.
- El precio va siempre con «+ IVA» o «sin IVA», igual que en el catálogo.
- El antetítulo puede usar el vocabulario de escena («Antes del estreno», «En cartel cada mes»); el título y el texto, en lenguaje llano.
- Un solo botón por tarjeta. En una fila de tarjetas, el principal (`telon`) solo en la recomendada; las demás, en secundario.
