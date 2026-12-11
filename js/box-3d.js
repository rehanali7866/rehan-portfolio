/* NeverMissed box as a slowly turning 3D object. Drag to spin it. Modelled on the real box:
   a silver aluminium case (about 92 x 66 x 26 mm) with a black lid and the NeverMissed label. */
import * as THREE from '/js/vendor/three.module.min.js';

document.querySelectorAll('canvas.box-3d').forEach(start);

function labelTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 720;
  const g = c.getContext('2d');
  g.fillStyle = '#3a3a45'; g.fillRect(0, 0, c.width, c.height);
  // pill behind the name
  const pw = 860, ph = 120, px = (c.width - pw) / 2, py = 230;
  const tg = g.createLinearGradient(0, py, 0, py + ph);
  tg.addColorStop(0, '#e6e8ee'); tg.addColorStop(0.5, '#ffffff'); tg.addColorStop(1, '#d8dbe3');
  g.fillStyle = tg;
  g.font = '800 104px "Space Grotesk", Arial, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = '6px';
  g.fillText('NEVERMISSED', c.width / 2, py + ph / 2 + 4);
  // red rule
  const lg = g.createLinearGradient(250, 0, 774, 0); lg.addColorStop(0, '#e8102e'); lg.addColorStop(0.5, '#f5a623'); lg.addColorStop(1, '#e8102e');
  g.fillStyle = lg; g.fillRect(250, 395, 524, 8);
  // R AVOLUTION
  g.font = '700 46px "Space Grotesk", Arial, sans-serif';
  if ('letterSpacing' in g) g.letterSpacing = '22px';
  g.fillStyle = '#e8102e'; g.textAlign = 'left';
  const word = 'AVOLUTION', total = g.measureText('R' + word).width, x0 = (c.width - total) / 2;
  g.fillText('R', x0, 640);
  g.fillStyle = '#c9ccd3'; g.fillText(word, x0 + g.measureText('R').width, 640);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function roundedShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function start(cv) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { cv.style.display = 'none'; return; }
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  cam.position.set(0, 2.6, 6.2); cam.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8178, 1.6));
  const fill = new THREE.DirectionalLight(0xffffff, 1.6); fill.position.set(0, 1.5, 6); scene.add(fill);
  const side = new THREE.DirectionalLight(0xffffff, 1.2); side.position.set(6, 1, 0); scene.add(side);
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe2d0, 1.0); rim.position.set(-4, 2, -3); scene.add(rim);

  const W = 2.3, D = 1.65, H = 0.62, R = 0.22; // ~92 x 66 x 25 mm, scaled
  const box = new THREE.Group(); scene.add(box);

  // silver body: rounded rectangle extruded upwards
  const bodyGeo = new THREE.ExtrudeGeometry(roundedShape(W, D, R), { depth: H, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 16 });
  bodyGeo.rotateX(-Math.PI / 2); bodyGeo.translate(0, -H / 2, 0);
  const alu = new THREE.MeshStandardMaterial({ color: 0xdadde2, metalness: 0.35, roughness: 0.42 });
  box.add(new THREE.Mesh(bodyGeo, alu));

  // black lid inset on top, with the label
  const lidGeo = new THREE.ExtrudeGeometry(roundedShape(W - 0.12, D - 0.12, R - 0.05), { depth: 0.04, bevelEnabled: false, curveSegments: 16 });
  lidGeo.rotateX(-Math.PI / 2); lidGeo.translate(0, H / 2 + 0.01, 0);
  box.add(new THREE.Mesh(lidGeo, new THREE.MeshStandardMaterial({ color: 0x1b1c1f, metalness: 0.3, roughness: 0.45 })));
  const label = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.5, (W - 0.5) * 0.703), new THREE.MeshStandardMaterial({ map: labelTexture(), roughness: 0.35, metalness: 0.05 }));
  label.rotation.x = -Math.PI / 2; label.position.y = H / 2 + 0.056; box.add(label);

  // ports
  const portMat = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.6, metalness: 0.4 });
  const blue = new THREE.MeshStandardMaterial({ color: 0x1f6fd1, roughness: 0.5 });
  const port = (w, h, x, y, z, ry, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), mat || portMat); m.position.set(x, y, z); m.rotation.y = ry; box.add(m); };
  // long side: USB-C, 2 micro HDMI, audio
  const zf = D / 2 + 0.031;
  port(0.2, 0.07, -0.7, 0.02, zf, 0); port(0.17, 0.07, -0.3, 0.02, zf, 0); port(0.17, 0.07, 0.05, 0.02, zf, 0);
  const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 24), portMat); jack.rotation.x = Math.PI / 2; jack.position.set(0.42, 0.02, zf); box.add(jack);
  // end: 4 USB (2 blue) and Ethernet
  const xe = W / 2 + 0.031, ry = Math.PI / 2;
  port(0.2, 0.09, xe, 0.13, -0.55, ry); port(0.2, 0.09, xe, 0.13, -0.15, ry);
  port(0.2, 0.09, xe, -0.07, -0.55, ry, blue); port(0.2, 0.09, xe, -0.07, -0.15, ry, blue);
  port(0.3, 0.22, xe, 0.02, 0.35, ry);

  // soft shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sg = sc.getContext('2d');
  const rg = sg.createRadialGradient(64, 64, 4, 64, 64, 62); rg.addColorStop(0, 'rgba(0,0,0,.45)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = rg; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.7, D * 1.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -H / 2 - 0.25; scene.add(shadow);

  box.rotation.set(0.12, -0.6, 0);
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let spin = REDUCED ? 0 : 0.0045, drag = null, vel = 0, visible = true, raf = 0;

  function size() { const w = cv.clientWidth || 300, h = cv.clientHeight || 220; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(cv); size();

  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, ry: box.rotation.y, rx: box.rotation.x }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; vel = dx * 0.0004; box.rotation.y = drag.ry + dx * 0.01; box.rotation.x = Math.max(-0.2, Math.min(0.9, drag.rx + (e.clientY - drag.y) * 0.006)); kick(); });
  const end = () => { drag = null; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);

  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }, { threshold: 0.05 }).observe(cv);
  function frame() {
    raf = 0;
    if (!drag) { box.rotation.y += spin + vel; vel *= 0.95; box.position.y = REDUCED ? 0 : Math.sin(performance.now() / 1400) * 0.04; }
    renderer.render(scene, cam);
    if (visible && (spin || Math.abs(vel) > 1e-4 || drag)) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { label.material.map = labelTexture(); label.material.needsUpdate = true; kick(); });
  kick();
}
