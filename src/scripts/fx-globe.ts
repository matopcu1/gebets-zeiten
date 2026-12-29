/**
 * 3D-Globus (three.js) mit Qibla-Bogen von der Stadt nach Mekka.
 * Ziehen = drehen (mit Schwung), Mausrad/Pinch = zoomen, im Leerlauf dreht er langsam weiter.
 */
import * as THREE from 'three';

const D = Math.PI / 180;
const vec = (lat: number, lng: number, r = 1) => {
  const phi = (90 - lat) * D, th = (lng + 180) * D;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
};

export interface GlobePoint { lat: number; lng: number; label: string }

export async function mountGlobe(el: HTMLElement, from: GlobePoint, to: GlobePoint) {
  const dots: number[] = await fetch('/globe-dots.json').then((r) => r.json());

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  let camZ = 4.1;
  camera.position.set(0, 0, camZ);

  const globe = new THREE.Group();
  scene.add(globe);

  // Kugel mit weichem Verlauf
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.995, 64, 64),
    new THREE.ShaderMaterial({
      uniforms: {},
      vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `varying vec3 vN; void main(){ float l = clamp(dot(vN, normalize(vec3(-0.4,0.6,1.0))),0.0,1.0);
        vec3 c = mix(vec3(0.97,0.86,0.87), vec3(1.0,0.97,0.96), l); gl_FragColor = vec4(c,1.0); }`,
    }),
  );
  globe.add(sphere);

  // Atmosphäre (Rand-Glühen)
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(1.07, 64, 64),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, transparent: true, depthWrite: false,
      vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `varying vec3 vN; void main(){ float i = pow(max(0.0, 0.66 - dot(vN, vec3(0,0,1.0))), 2.2); gl_FragColor = vec4(0.95,0.55,0.6, i*0.9); }`,
    }),
  );
  scene.add(atmo);

  // Landpunkte
  const pos = new Float32Array(dots.length / 2 * 3);
  for (let i = 0; i < dots.length; i += 2) {
    const v = vec(dots[i], dots[i + 1], 1.002);
    pos.set([v.x, v.y, v.z], (i / 2) * 3);
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  globe.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xb98189, size: 0.016, sizeAttenuation: true })));

  // Gradnetz (dezent)
  const gridMat = new THREE.LineBasicMaterial({ color: 0xe9c9cc, transparent: true, opacity: 0.55 });
  for (let lat = -60; lat <= 60; lat += 30) {
    const pts = []; for (let lng = -180; lng <= 180; lng += 4) pts.push(vec(lat, lng, 1.001));
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
  }
  for (let lng = -180; lng < 180; lng += 30) {
    const pts = []; for (let lat = -90; lat <= 90; lat += 4) pts.push(vec(lat, lng, 1.001));
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
  }

  // Marker
  const marker = (p: GlobePoint, color: number) => {
    const g = new THREE.Group();
    const v = vec(p.lat, p.lng, 1.004);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 16), new THREE.MeshBasicMaterial({ color }));
    dot.position.copy(v);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.04, 40), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide }));
    ring.position.copy(v); ring.lookAt(v.clone().multiplyScalar(2));
    g.add(dot, ring); globe.add(g);
    return { v, ring };
  };
  const mA = marker(from, 0xd42a3c);
  const mB = marker(to, 0xe8a33a);

  // Großkreis-Bogen
  const a = vec(from.lat, from.lng), b = vec(to.lat, to.lng);
  const angle = a.angleTo(b);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 80; i++) {
    const s = i / 80;
    const v = new THREE.Vector3().copy(a).multiplyScalar(Math.sin((1 - s) * angle) / Math.sin(angle))
      .add(new THREE.Vector3().copy(b).multiplyScalar(Math.sin(s * angle) / Math.sin(angle)));
    pts.push(v.normalize().multiplyScalar(1 + 0.18 * Math.sin(Math.PI * s)));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  globe.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.006, 8), new THREE.MeshBasicMaterial({ color: 0xd42a3c })));
  const comet = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffc94a }));
  globe.add(comet);

  // Beschriftungen (HTML)
  const mkLabel = (txt: string, cls: string) => { const d = document.createElement('div'); d.className = `globe-label ${cls}`; d.textContent = txt; el.appendChild(d); return d; };
  const lA = mkLabel(from.label, 'a'), lB = mkLabel(to.label, 'b');

  // Startausrichtung: Bogenmitte zur Kamera
  const mid = curve.getPoint(0.5).normalize();
  const homeY = -Math.atan2(mid.x, mid.z), homeX = Math.asin(mid.y) * 0.9;
  let rotY = homeY, rotX = homeX;
  let velY = 0, velX = 0, idle = 0;

  // Interaktion
  let drag = false, lx = 0, ly = 0;
  const cv = renderer.domElement;
  cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', (e) => { drag = true; lx = e.clientX; ly = e.clientY; cv.setPointerCapture(e.pointerId); el.classList.add('is-drag'); });
  cv.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    velY = dx * 0.006; velX = dy * 0.006; rotY += velY; rotX = Math.max(-1.2, Math.min(1.2, rotX + velX)); idle = 0;
  });
  const up = () => { drag = false; el.classList.remove('is-drag'); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', (e) => { e.preventDefault(); camZ = Math.max(2.9, Math.min(5.5, camZ + e.deltaY * 0.002)); }, { passive: false });

  // Größe
  const resize = () => {
    const w = el.clientWidth, h = el.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(el);
  resize();

  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(el);

  const tmp = new THREE.Vector3();
  const place = (label: HTMLElement, v: THREE.Vector3) => {
    tmp.copy(v).applyMatrix4(globe.matrixWorld);
    const facing = tmp.clone().normalize().dot(camera.position.clone().normalize()) > 0.15;
    tmp.project(camera);
    label.style.transform = `translate(${(tmp.x * 0.5 + 0.5) * el.clientWidth}px, ${(-tmp.y * 0.5 + 0.5) * el.clientHeight}px)`;
    label.style.opacity = facing ? '1' : '0';
  };

  const clock = new THREE.Clock();
  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible) return;
    const dt = clock.getDelta();
    const t = clock.elapsedTime;
    if (!drag) {
      velY *= 0.94; velX *= 0.9; rotY += velY; rotX = Math.max(-1.2, Math.min(1.2, rotX + velX));
      idle += dt;
      // im Leerlauf sanft zurück zur Qibla-Ansicht, mit leichtem Pendeln
      if (idle > 2.5) {
        let dy = (homeY + Math.sin(t * 0.35) * 0.25) - rotY;
        dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        rotY += dy * 0.02; rotX += (homeX - rotX) * 0.02;
      }
    }
    globe.rotation.set(rotX, rotY, 0, 'XYZ');
    camera.position.z += (camZ - camera.position.z) * 0.12;
    const k = (t * 0.28) % 1;
    comet.position.copy(curve.getPoint(k));
    const s = 1 + ((t * 1.2) % 1) * 1.6;
    [mA.ring, mB.ring].forEach((r) => { r.scale.setScalar(s); (r.material as THREE.MeshBasicMaterial).opacity = 1 - (s - 1) / 1.6; });
    renderer.render(scene, camera);
    place(lA, mA.v); place(lB, mB.v);
  };
  tick();
}
