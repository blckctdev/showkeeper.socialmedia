# Estado

Etiqueta del panel que dice en qué estado está la app o las comprobaciones de un cambio, con una palabra técnica, una forma y un color.

- **Qué pones tú:** un `<span class="bb-estado bb-estado--ok|aviso|fallo">` con un `<span class="bb-estado__marca" aria-hidden="true">` dentro y el texto.
- **Estado de la app:** «Operativa» (`ok`, círculo lleno), «Degradada» (`aviso`, anillo: funciona con errores o lenta) y «Caída» (`fallo`, rombo).
- **Comprobaciones de un cambio:** «Superadas» (`ok`), «En curso» (`aviso`) y «Fallidas» (`fallo`).
- Colores: `ok` sobre `ok-suave`, `foco-tinta` sobre `foco-suave` y `fallo` sobre `fallo-suave`.
- El estado nunca depende solo del color: lleva siempre la palabra y la forma.
- En el panel no se usan palabras de teatro: solo las de «Vocabulario de la app» del README.
- No inventes estados nuevos ni uses `telon` para un estado.
