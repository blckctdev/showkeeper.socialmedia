# Boton

Botón para lanzar una acción: principal en rojo telón, secundario con borde y de texto para acciones menores.

- **Qué pones tú:** un `<button>` (o un `<a>` si lleva a otra página) con la clase `bb-boton` y una variante: `bb-boton--principal`, `bb-boton--secundario` o `bb-boton--texto`. El texto va dentro.
- **Principal** (`telon`, texto en `sobre-telon`, `telon-hondo` al pasar el ratón): una sola vez por pantalla, para lo que la pantalla quiere que hagas: «Reserva una llamada», «Publicar».
- **Secundario** (borde `tinta-suave`): alternativas al principal: «Ver precios».
- **De texto** (`telon`): acciones menores o para volver: «Volver atrás».
- El texto empieza por un verbo y va en tipo de frase, sin punto final. Máximo cuatro palabras.
- El foco del teclado se ve con `anillo-foco`. No lo quites.
- No pongas dos botones principales juntos ni uses `telon` para acciones peligrosas; borrar o cancelar va en secundario con una confirmación.
