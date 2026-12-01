# Gato de Turing

Reacción-difusión (Gray-Scott) en p5.js usada como textura de un gato 3D, con iluminación Phong en un shader propio.

**Autores:**
- Santiago Bello Moreno
- Daniel Diaz
- Julian Neuta
- Fabian Espitia

**Animal:** gato

**Demo en vivo:** 
El repo quedo desplegado en el siguiente link:
- https://sbellom21.github.io/Reaction-diffusion-animal/

## Cómo ejecutarlo en local
Abre la carpeta en VS Code y ejecuta `index.html` con la extensión Live Server. Necesita internet para cargar p5.js.
Arrastra con el mouse para rotar el gato y usa la rueda para hacer zoom.

## Qué incluye
- Simulación Gray-Scott (Karl Sims) en una grilla de 200×200 con bordes periódicos.
- Textura generada en tiempo real a partir de la simulación y aplicada al gato por UV.
- Gato hecho con esferas, cajas y cilindros.
- Phong (ambiente + difusa + especular) en un fragment shader.

## Botones
- **Patrón:** Coral, Manchas, Mitosis, Rayas, Laberinto y un Diseño Personalizado.
- **Color:** Naranja, Cebra, Océano, Rosa y un colo Personalizado.
- **Acciones:** Reiniciar, Pausa, Más semillas, Mover luz, Guardar imagen.
- **Sliders:** Feed (f), Kill (k) y Velocidad.

## Qué hacen los sliders
La simulación imita dos sustancias que compiten: una que sirve de alimento y otra que se alimenta de ella y va creando el patrón.

- **Feed (f):** cuánto alimento nuevo le llega al patrón. Con más feed, el patrón crece más grueso y lleno, y con menos se vuelve fino o se apaga.
- **Kill (k):** qué tan rápido desaparece el patrón. Con más kill quedan manchas sueltas, y con menos se unen en rayas o laberintos.
- **Velocidad:** cuántos pasos avanza la simulación en cada imagen. No cambia el patrón final, solo qué tan rápido se forma.


## Referencias
- https://www.karlsims.com/rd.html
- https://youtu.be/alH3yc6tX98
