// ===== Reacción-difusión Gray-Scott (versión 2D) =====

const N = 200;              // la grilla es de N x N celdas
const ESCALA = 3;           // cada celda se dibuja de 3x3 píxeles (200*3 = 600)

let A, B, nA, nB;           // A y B actuales; nA y nB son los del siguiente paso
let f = 0.055;              // feed
let k = 0.062;              // kill
const Da = 1.0;             // velocidad de difusión de A
const Db = 0.5;             // velocidad de difusión de B
let pasosPorFrame = 8;      // cuántas veces se simula antes de dibujar

let img;                    // imagen N x N donde pintamos el resultado

// colores de la textura en formato [rojo, verde, azul] (0 a 255)
let colA = [20, 20, 40];     // color de fondo (donde no hay B)
let colB = [255, 190, 60];   // color del patrón (donde hay B)

let sombreador;              // aquí guardaremos el shader ya compilado

// ---------- Shaders ----------
const vert = `
precision highp float;
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec2 aTexCoord;
uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;
uniform mat3 uNormalMatrix;
varying vec3 vN;
varying vec3 vPos;
varying vec2 vUV;
void main() {
  vec4 p = uModelViewMatrix * vec4(aPosition, 1.0);
  vPos = p.xyz;
  vN = normalize(uNormalMatrix * aNormal);
  vUV = aTexCoord;
  gl_Position = uProjectionMatrix * p;
}`;

const frag = `
precision highp float;
varying vec3 vN;
varying vec3 vPos;
varying vec2 vUV;
uniform sampler2D uTex;
uniform vec3 uSolid;
uniform float uUseTex;
uniform vec3 uLightPos;   // posición de la luz (espacio de vista)
uniform float uShine;     // brillo: más alto = punto más pequeño
uniform float uKs;        // intensidad del brillo especular
void main() {
  vec3 base = mix(uSolid, texture2D(uTex, vUV).rgb, uUseTex);

  vec3 N = normalize(vN);                 // normal
  vec3 L = normalize(uLightPos - vPos);   // hacia la luz
  vec3 V = normalize(-vPos);              // hacia la cámara
  vec3 R = reflect(-L, N);                // rebote de la luz

  vec3 ambiente = 0.25 * base;
  vec3 difusa   = max(dot(N, L), 0.0) * base;
  vec3 especular = uKs * pow(max(dot(R, V), 0.0), uShine) * vec3(1.0);

  gl_FragColor = vec4(ambiente + difusa + especular, 1.0);
}`;



function setup() {
  const cnv = createCanvas(720, 600, WEBGL);
  cnv.parent('canvas-holder');
  pixelDensity(1);
  img = createImage(N, N);
  sombreador = createShader(vert, frag);   // compila los shaders
  iniciarRD();
}

function draw() {
  background(27, 27, 34);
  // avanzar la simulación y actualizar la textura
  for (let i = 0; i < pasosPorFrame; i++) {
    pasoRD();
  }
  pintar();
  // dibujar el gato con el shader
  orbitControl();
  shader(sombreador);
  sombreador.setUniform('uTex', img);      // le pasamos la textura
  sombreador.setUniform('uLightPos', [200, -250, 300]);   // luz arriba, a la derecha y al frente
  sombreador.setUniform('uShine', 40.0);                  // tamaño del brillo
  sombreador.setUniform('uKs', 0.6);                      // intensidad del brillo
  noStroke();
  rotateX(0.2);
  dibujarGato();
}

function parte(usaTextura, rgb) {
  sombreador.setUniform('uUseTex', usaTextura ? 1.0 : 0.0);
  if (rgb) sombreador.setUniform('uSolid', rgb);
}

function dibujarGato() {
  parte(true); 

  // cuerpo
  push();
  scale(1.6, 1, 1);
  sphere(60, 32, 24);
  pop();

  // cabeza
  push();
  translate(105, -35, 0);
  sphere(42, 32, 24);
  pop();

  // orejas
  for (const z of [-22, 22]) {
    push();
    translate(108, -78, z);
    rotateZ(QUARTER_PI);
    box(24, 24, 8);
    pop();
  }

  // patas
  for (const [x, z] of [[-55, -30], [-55, 30], [55, -30], [55, 30]]) {
    push();
    translate(x, 55, z);
    cylinder(12, 50, 16);
    pop();
  }

  // cola
  push();
  translate(-110, -25, 0);
  rotateZ(-0.8);
  cylinder(8, 75, 12);
  pop();

  // ojos 
  parte(false, [0.05, 0.05, 0.05]);
  for (const z of [-16, 16]) {
    push();
    translate(138, -45, z);
    sphere(6, 12, 12);
    pop();
  }

  // nariz 
  parte(false, [0.95, 0.5, 0.6]);
  push();
  translate(146, -32, 0);
  sphere(5, 12, 12);
  pop();
}



// ---------- Estado inicial ----------
function iniciarRD() {
  A = new Float32Array(N * N).fill(1);   // A lleno en todas partes
  B = new Float32Array(N * N).fill(0);   // B vacío
  nA = new Float32Array(N * N);
  nB = new Float32Array(N * N);

  // un cuadro de B en el centro y unas semillas al azar
  semilla(floor(N / 2), floor(N / 2), 6);
  for (let i = 0; i < 12; i++) {
    semilla(floor(random(N)), floor(random(N)), 4);
  }
}

// pone B = 1 en un cuadrado de radio r alrededor de (cx, cy)
function semilla(cx, cy, r) {
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const x = (cx + dx + N) % N;       // el % hace que los bordes den la vuelta
      const y = (cy + dy + N) % N;
      B[y * N + x] = 1;
    }
  }
}

// ---------- Un paso de la simulación ----------
function pasoRD() {
  for (let y = 0; y < N; y++) {
    const arriba = (y - 1 + N) % N;
    const abajo  = (y + 1) % N;
    for (let x = 0; x < N; x++) {
      const izq = (x - 1 + N) % N;
      const der = (x + 1) % N;
      const i = y * N + x;

      // Laplaciano: -1 centro, 0.2 vecinas directas, 0.05 diagonales
      const lapA = -A[i]
        + 0.2  * (A[y * N + izq] + A[y * N + der] + A[arriba * N + x] + A[abajo * N + x])
        + 0.05 * (A[arriba * N + izq] + A[arriba * N + der] + A[abajo * N + izq] + A[abajo * N + der]);

      const lapB = -B[i]
        + 0.2  * (B[y * N + izq] + B[y * N + der] + B[arriba * N + x] + B[abajo * N + x])
        + 0.05 * (B[arriba * N + izq] + B[arriba * N + der] + B[abajo * N + izq] + B[abajo * N + der]);

      const reaccion = A[i] * B[i] * B[i];

      nA[i] = constrain(A[i] + Da * lapA - reaccion + f * (1 - A[i]), 0, 1);
      nB[i] = constrain(B[i] + Db * lapB + reaccion - (k + f) * B[i], 0, 1);
    }
  }

  // intercambiamos: lo nuevo pasa a ser lo actual
  [A, nA] = [nA, A];
  [B, nB] = [nB, B];
}

// ---------- Dibujar ----------
function pintar() {
  img.loadPixels();
  for (let i = 0; i < N * N; i++) {
    const t = constrain(B[i] * 2.2, 0, 1);     // 0 = fondo, 1 = patrón
    img.pixels[i * 4]     = colA[0] + (colB[0] - colA[0]) * t;
    img.pixels[i * 4 + 1] = colA[1] + (colB[1] - colA[1]) * t;
    img.pixels[i * 4 + 2] = colA[2] + (colB[2] - colA[2]) * t;
    img.pixels[i * 4 + 3] = 255;
  }
  img.updatePixels();
}
