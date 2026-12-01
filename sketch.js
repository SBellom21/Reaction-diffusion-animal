function setup() {
  const cnv = createCanvas(720, 600, WEBGL);
  cnv.parent('canvas-holder');
}

function draw() {
  background(27, 27, 34);
  orbitControl();
  rotateY(frameCount * 0.01);
  normalMaterial();
  box(120);
}
