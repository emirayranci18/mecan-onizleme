// Night job site fixed behind the whole page: a truck crane sets steel beams onto a frame, on a loop.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas = document.querySelector('.mcn-3d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rich = innerWidth >= 700;   // small parts are left out on phones to keep them smooth
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, .1, 300);
const hemi = new THREE.HemisphereLight(0xffd9a8, 0x2a1a22, 1.4);
const sun = new THREE.DirectionalLight(0xffa850, 3);
sun.position.set(-44, 36, 28);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, far: 160 });
scene.add(hemi, sun);

const mat = (color, rough = .65, metal = .15) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
const amber = mat(0xf5a300, .45, .3), dark = mat(0x17171a, .8), steel = mat(0x8d8f96, .4, .7),
  white = mat(0xe9e6df), red = mat(0xb43c22), concrete = mat(0x4a403c, 1, 0), glass = mat(0x1d2b36, .1, .8);
const mesh = (geo, m, x, y, z, parent = scene) => {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
};
const box = (w, h, d, m, x, y, z, parent) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent);
const wheel = (x, z, parent) => {
  const tyre = mesh(new THREE.CylinderGeometry(.75, .75, .6, 24), dark, x, .75, z, parent);
  tyre.rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.32, .32, .64, 16), steel, 0, 0, 0, tyre);
  if (rich) for (const y of [-.31, .31]) {
    const rim = mesh(new THREE.TorusGeometry(.5, .05, 6, 20), steel, 0, y, 0, tyre);
    rim.rotation.x = Math.PI / 2;
    rim.castShadow = false;
  }
  return tyre;
};

const ground = mesh(new THREE.CircleGeometry(70, 64), concrete, 0, 0, 0);
ground.rotation.x = -Math.PI / 2;

// truck crane: chassis, cab, outriggers, turret, three-stage boom
box(8.4, .7, 2.5, dark, 0, 1.35, 0);
box(2.1, 2, 2.6, white, 3.6, 2.6, 0);
box(.1, .8, 2.2, glass, 4.68, 3, 0);
box(5.6, .5, 2.7, amber, -1.2, 1.95, 0);
[-3.3, -1.6, 1.7, 3.6].forEach(x => [-1.25, 1.25].forEach(z => wheel(x, z)));
[-3.9, 2.2].forEach(x => [-2.6, 2.6].forEach(z => {
  box(.35, .25, 1.6, steel, x, 1.2, z * .7);
  box(.3, 1.1, .3, steel, x, .6, z);
  box(1, .15, 1, dark, x, .08, z);
}));

const pivot = new THREE.Vector3(-1.6, 3.4, 0);
const turret = new THREE.Group();
turret.position.set(pivot.x, 2.2, 0);
scene.add(turret);
box(3.2, .9, 2.4, amber, -.3, .45, 0, turret);
box(1.3, 1.3, 1, amber, .7, 1.3, 1, turret);
box(.05, .7, .8, glass, 1.37, 1.45, 1, turret);
box(1.2, 1.4, 2.4, dark, -2.2, .9, 0, turret);

const boom = new THREE.Group();
boom.position.set(0, pivot.y - 2.2, 0);
turret.add(boom);
const stages = [[.85, amber], [.62, mat(0xd68f00, .45, .3)], [.42, mat(0xffbe3d, .45, .3)]]
  .map(([s, m]) => box(1, s, s, m, 0, 0, 0, boom));
const head = box(.7, .6, .6, dark, 0, 0, 0, boom);

const cable = mesh(new THREE.CylinderGeometry(.04, .04, 1, 6), steel, 0, 0, 0);
const hook = new THREE.Group();
scene.add(hook);
box(.6, .7, .4, amber, 0, 0, 0, hook);
const curl = mesh(new THREE.TorusGeometry(.28, .08, 10, 24, Math.PI * 1.5), dark, 0, -.6, 0, hook);
curl.rotation.z = Math.PI * .75;

const beam = () => {
  const g = new THREE.Group();
  box(5, .12, .7, red, 0, .3, 0, g);
  box(5, .12, .7, red, 0, -.3, 0, g);
  box(5, .5, .14, red, 0, 0, 0, g);
  scene.add(g);
  return g;
};

// steel frame being built, with a supply truck beside the crane
for (const x of [-12.4, -7.6]) for (const z of [-12, -7, -2]) box(.35, 6, .35, steel, x, 3, z);
for (const z of [-12, -7, -2]) box(5.1, .3, .3, steel, -10, 6, z);
for (const x of [-12.4, -7.6]) box(.3, .3, 10.3, steel, x, 3.2, -7);
box(8, .5, 2.6, dark, -1, 1.3, 9);
box(2, 2.2, 2.6, red, 4.2, 2.3, 9);
[-3.8, -2.2, 2.4, 4.4].forEach(x => [7.8, 10.2].forEach(z => wheel(x, z)));
for (const [x, z] of [[-1.5, 8.4], [-1.5, 9.6]]) beam().position.set(x, 1.9, z);

// crew with hard hats and a scissor lift
const crew = [[-6, 2], [-9, 1], [3, 6.5]].map(([x, z]) => {
  const g = new THREE.Group();
  mesh(new THREE.CapsuleGeometry(.3, .8, 4, 10), dark, 0, .75, 0, g);
  mesh(new THREE.CylinderGeometry(.33, .33, .5, 12), amber, 0, 1.05, 0, g);
  mesh(new THREE.SphereGeometry(.24, 16, 12), white, 0, 1.6, 0, g);
  mesh(new THREE.SphereGeometry(.29, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), amber, 0, 1.66, 0, g);
  g.position.set(x, 0, z);
  scene.add(g);
  return g;
});
box(2.4, .7, 1.4, red, -5, .75, -11);
[-5.8, -4.2].forEach(x => [-11.8, -10.2].forEach(z => wheel(x, z)));
const scissor = [...Array(8)].map(() => box(2.3, .1, .1, steel, -5, 0, 0));
const deck = new THREE.Group();
scene.add(deck);
box(2.5, .18, 1.5, red, 0, 0, 0, deck);
for (const x of [-1.2, 1.2]) for (const z of [-.7, .7]) box(.08, 1, .08, red, x, .5, z, deck);
for (const z of [-.7, .7]) box(2.5, .08, .08, red, 0, 1, z, deck);
deck.position.set(-5, 2, -11);

// loop: hook target keyframes as [time 0..1, angle, reach, height, carrying]
const polar = p => [Math.atan2(-(p.z - pivot.z), p.x - pivot.x), Math.hypot(p.x - pivot.x, p.z - pivot.z)];
const pick = polar(new THREE.Vector3(-1.5, 0, 8.4));
const slots = [-12, -10.3, -8.7, -7].map(z => polar(new THREE.Vector3(-9.6, 0, z)));
const load = beam(), placed = slots.map(() => beam());
const hookGap = 1.7, tipHeight = 14;
const keys = slot => [
  [0, ...pick, 8, 0], [.14, ...pick, 1.9 + hookGap, 0], [.19, ...pick, 1.9 + hookGap, 1],
  [.34, ...pick, 10, 1], [.62, ...slot, 10, 1], [.78, ...slot, 6.5 + hookGap, 1],
  [.83, ...slot, 6.5 + hookGap, 0], [.9, ...slot, 10, 0], [1, ...pick, 8, 0]
];
const smooth = v => v * v * (3 - 2 * v);
const tip = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
let pace = 16, loadScale = 1, clock = 0;

function pose(time) {
  const n = Math.floor(time), t = time - n, i = n % slots.length, k = keys(slots[i]);
  const b = Math.max(1, k.findIndex(f => f[0] >= t)), a = k[b - 1], c = k[b];
  const f = smooth(THREE.MathUtils.clamp((t - a[0]) / (c[0] - a[0]), 0, 1));
  const mix = j => a[j] + (c[j] - a[j]) * f;
  // turn the short way round
  const turn = Math.atan2(Math.sin(c[1] - a[1]), Math.cos(c[1] - a[1]));
  const angle = a[1] + turn * f, reach = mix(2), height = mix(3), carrying = a[4] === 1;

  const rise = tipHeight - pivot.y, length = Math.hypot(reach, rise);
  turret.rotation.y = angle;
  boom.rotation.z = Math.atan2(rise, reach);
  stages.forEach((s, j) => {
    const from = j * length * .28, to = Math.min(length, from + length * .46);
    const end = j === 2 ? length : to;
    s.scale.x = end - from;
    s.position.x = (from + end) / 2;
  });
  head.position.x = length;

  tip.set(pivot.x + Math.cos(angle) * reach, tipHeight, pivot.z - Math.sin(angle) * reach);
  const sway = calm ? 0 : Math.sin(clock * 1.7) * .06;
  hook.position.set(tip.x + sway, height, tip.z);
  const line = new THREE.Vector3().subVectors(tip, hook.position);
  cable.scale.y = line.length();
  cable.position.copy(hook.position).addScaledVector(line, .5);
  cable.quaternion.setFromUnitVectors(up, line.normalize());

  load.visible = carrying;
  load.scale.setScalar(loadScale);
  load.position.set(hook.position.x, height - hookGap, hook.position.z);
  load.rotation.y = angle * .4;
  // beams already set this round stay on the frame
  placed.forEach((p, j) => {
    p.visible = j < i || (j === i && t >= a[0] && t > .8);
    p.position.set(-9.6, 6.5, [-12, -10.3, -8.7, -7][j]);
  });

  const lift = 2 + (Math.sin(clock * .5) + 1) * 1.6, step = (lift - 1.2) / 4;
  scissor.forEach((s, j) => {
    const row = Math.floor(j / 2);
    s.position.set(-5, 1.2 + step * (row + .5), j % 2 ? -10.4 : -11.6);
    s.rotation.z = Math.asin(Math.min(1, step / 2.3)) * (j % 2 ? 1 : -1);
  });
  deck.position.y = lift;
  crew.forEach((g, j) => { g.rotation.y = Math.sin(clock * .6 + j * 2) * .8; });
}


// the rest of the yard
const group = (x, z, turn = 0) => {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = turn;
  scene.add(g);
  return g;
};
const blue = mat(0x2a5f8f), green = mat(0x3f6b4a), orange = mat(0xd9661f);

const headMat = new THREE.MeshBasicMaterial({ color: 0xfff4cf }), tailMat = new THREE.MeshBasicMaterial({ color: 0xff3b24 });
const beaconMat = new THREE.MeshBasicMaterial({ color: 0xffa31a });
const beacons = [];
// small parts glow or sit flush, so they cast no shadow
const bit = (w, h, d, m, x, y, z, parent) => { const o = box(w, h, d, m, x, y, z, parent); o.castShadow = false; return o; };
// bumper, grille, lamps and a flashing beacon for any cab whose face is at +x
function cabDetail(g, x, y) {
  bit(.3, .45, 2.8, dark, x, y - .95, 0, g);
  for (let i = 0; i < 3; i++) bit(.05, .1, 1.3, dark, x, y - .45 + i * .2, 0, g);
  for (const z of [-.98, .98]) bit(.08, .24, .38, headMat, x + .05, y - .5, z, g);
  beacons.push(bit(.3, .22, .5, beaconMat, x - 1.1, y + 1.28, 0, g));
}
const truck = (x, z, turn, color, cargo) => {
  const g = group(x, z, turn);
  box(10, .45, 2.5, dark, -.6, 1.3, 0, g);
  box(2.2, 2.3, 2.6, color, 5.4, 2.4, 0, g);
  box(.1, .9, 2.2, glass, 6.53, 2.9, 0, g);
  for (const z of [-.9, .9]) bit(.08, .2, .34, tailMat, -5.65, 1.35, z, g);
  [-4.6, -3, 2.6, 5.4].forEach(wx => [-1.2, 1.2].forEach(wz => wheel(wx, wz, g)));
  cabDetail(g, 6.55, 2.4);
  for (const z of [-1.36, 1.36]) {
    box(1, .8, .04, glass, 5.6, 2.95, z, g);                      // side windows
    box(.08, .5, .3, dark, 6.3, 2.9, z * 1.18, g);                // mirrors
    box(1.6, .55, .35, steel, 1, 1, z * .82, g);                  // fuel tank
    for (const wx of [-3.8, 5.4]) box(2.4, .14, .7, dark, wx, 1.62, z * .9, g);  // mudguards
  }
  mesh(new THREE.CylinderGeometry(.13, .13, 2.2, 10), steel, 4, 3.3, -1.1, g);   // exhaust
  cargo?.(g);
  return g;
};
const container = (m, x, y, z, parent) => {
  box(6, 2.5, 2.5, m, x, y, z, parent);
  for (let i = -2.5; i <= 2.5; i += 1) box(.12, 2.3, 2.56, m, x + i, y, z, parent);
};

// storage yard: stacked containers
[[14, -26, red], [21, -26, blue], [28, -26, green], [14, -31, blue], [21, -31, orange], [-20, -30, green], [-13, -30, red]]
  .forEach(([x, z, m], i) => {
    container(m, x, 1.25, z);
    if (i === 0 || i === 3) container(i ? orange : blue, x, 3.8, z);
  });

// parked trucks, one low loader carrying a transformer
truck(-30, -12, .5, white, g => {
  box(5, 3, 2.2, steel, -1.4, 3, 0, g);
  for (let i = -3.4; i <= .6; i += .8) box(.2, 2.4, 2.7, dark, i, 3, 0, g);
  [-2.4, -.4].forEach(x => mesh(new THREE.CylinderGeometry(.25, .25, 1.4, 10), white, x, 5.1, 0, g));
});
truck(43, -6, Math.PI - .35, blue, g => container(orange, -2, 2.8, 0, g));
truck(-33, 14, -.25, orange, g => [-.7, 0, .7].forEach(z => box(7, .5, .4, red, -1.5, 1.8, z, g)));

// second mobile crane, slowly slewing with a crate on the hook
const crane2 = group(21, -9);
box(7, .7, 2.4, dark, 0, 1.3, 0, crane2);
box(1.9, 1.8, 2.5, amber, 3, 2.5, 0, crane2);
[-2.6, -1, 2.6].forEach(x => [-1.2, 1.2].forEach(z => wheel(x, z, crane2)));
[-3, 1.4].forEach(x => [-2.2, 2.2].forEach(z => box(1, 1.2, 1, dark, x, .6, z, crane2)));
const slew = new THREE.Group();
slew.position.set(-1, 2.1, 0);
crane2.add(slew);
box(2.8, 1, 2.2, amber, -.4, .5, 0, slew);
const arm = new THREE.Group();
arm.position.y = 1.1;
arm.rotation.z = .85;
slew.add(arm);
box(9, .7, .7, amber, 4.5, 0, 0, arm);
box(7, .45, .45, mat(0xffbe3d, .45, .3), 12, 0, 0, arm);
const tipX = Math.cos(.85) * 15.5, tipY = 1.1 + Math.sin(.85) * 15.5;
box(.07, 6, .07, steel, tipX, tipY - 3, 0, slew);
box(2, 1.4, 1.6, red, tipX, tipY - 6.6, 0, slew);

// articulated boom lifts
const lift = (x, z, turn) => {
  const g = group(x, z, turn);
  box(3.6, .9, 2, orange, 0, 1, 0, g);
  [-1.3, 1.3].forEach(wx => [-1.1, 1.1].forEach(wz => wheel(wx, wz, g)));
  const low = new THREE.Group();
  low.position.set(-1, 1.6, 0);
  g.add(low);
  box(6, .4, .4, orange, 3, 0, 0, low);
  const high = new THREE.Group();
  high.position.x = 6;
  low.add(high);
  box(5, .28, .28, orange, 2.5, 0, 0, high);
  const basket = new THREE.Group();
  basket.position.x = 5;
  high.add(basket);
  box(1.3, .15, 1.2, dark, .4, 0, 0, basket);
  for (const a of [-.2, 1]) for (const b of [-.55, .55]) box(.08, 1, .08, amber, a, .5, b, basket);
  for (const b of [-.55, .55]) box(1.3, .08, .08, amber, .4, 1, b, basket);
  box(.35, .9, .35, white, .4, .6, 0, basket);
  return { low, high, basket };
};
const lifts = [lift(-22, 3, -.4), lift(9, -18, 2.4)];

// forklifts shuttling pallets
const forklift = () => {
  const g = group(0, 0);
  box(2.2, 1.1, 1.5, amber, 0, 1, 0, g);
  box(.8, .7, 1.4, dark, -.9, 1.7, 0, g);
  for (const x of [-.5, .7]) for (const z of [-.65, .65]) box(.1, 1.5, .1, dark, x, 2.3, z, g);
  box(1.4, .1, 1.5, dark, .1, 3.05, 0, g);
  [-.8, .8].forEach(x => [-.8, .8].forEach(z => wheel(x, z, g).scale.setScalar(.65)));
  for (const z of [-.5, .5]) { box(.15, 2.8, .15, steel, 1.3, 1.7, z, g); box(1.4, .1, .2, steel, 2, .7, z, g); }
  box(1.2, 1, 1.2, concrete, 2.1, 1.3, 0, g);
  return g;
};
const forks = [forklift(), forklift()];

// a truck passing along the road
box(200, .06, 6, dark, 0, .04, 21);
for (let x = -90; x <= 90; x += 8) box(3, .02, .18, white, x, .09, 21);
const passing = truck(0, 21, 0, red, g => container(blue, -2, 2.8, 0, g));

// stacked pipes, cones and more people
for (const [x, y] of [[0, .6], [1.25, .6], [2.5, .6], [.62, 1.65], [1.87, 1.65]]) {
  mesh(new THREE.CylinderGeometry(.6, .6, 7, 16), steel, 11 + x, y, 3).rotation.x = Math.PI / 2;
}
for (let i = 0; i < 12; i++) mesh(new THREE.ConeGeometry(.35, .9, 10), orange, -16 + i * 3, .45, 16.5);
[[-18, 9], [-26, -4], [8, 6], [17, -3], [6, -20], [-14, -20], [31, -16], [-4, 14], [23, 3]].forEach(([x, z], i) => {
  const g = crew[i % 3].clone();
  g.position.set(x, 0, z);
  scene.add(g);
  crew.push(g);
});

// the flagship: Demag AC 500-8, eight axles, white telescopic boom on a blue carrier
const demag = group(29, 9, Math.PI - .14);
const paint = mat(0xf1f2f4, .4, .25), navy = mat(0x1f4fb0, .4, .3);
box(19, 1.1, 3, navy, 0, 1.6, 0, demag);
for (let i = 0; i < 8; i++) [-1.55, 1.55].forEach(z => wheel(-8 + i * 2.2 + (i > 3 ? .6 : 0), z, demag));
box(3, 2.2, 3.1, paint, 8.4, 3.2, 0, demag);
box(.12, 1, 2.7, glass, 9.95, 3.6, 0, demag);
for (const x of [-9, 5.6]) for (const z of [-1, 1]) {
  box(.7, .45, 2.6, paint, x, 1.5, z * 2.4, demag);
  box(.45, 1.5, .45, steel, x, .75, z * 3.5, demag);
  box(1.6, .22, 1.6, dark, x, .12, z * 3.5, demag);
  box(.75, .5, .5, red, x, 1.5, z * 3.6, demag);
}
const tower = new THREE.Group();
tower.position.set(-3, 2.15, 0);
demag.add(tower);
box(6, 1.6, 3, navy, -1, .8, 0, tower);
box(2.4, 2.6, 3.4, paint, -4.6, 1.5, 0, tower);
box(2.2, 1.7, 1.2, paint, 1.6, 1.6, 1.8, tower);
box(.1, .9, 1, glass, 2.75, 1.8, 1.8, tower);
const jib = new THREE.Group();
jib.position.set(-2, 2.4, 0);
jib.rotation.z = .42;
tower.add(jib);
box(10, 1.7, 1.7, paint, 5, 0, 0, jib);
box(8, 1.35, 1.35, paint, 13.5, 0, 0, jib);
box(7, 1.05, 1.05, paint, 20.5, 0, 0, jib);
for (const x of [9.8, 17.3]) box(.45, 1.9, 1.9, dark, x, 0, 0, jib);
box(1, 1.4, 1.2, red, 24.3, -.2, 0, jib);
const ram = box(6, .5, .5, steel, 3.4, -1.4, 0, jib);
ram.rotation.z = .25;
const end = { x: -2 + Math.cos(.42) * 24.3, y: 2.4 + Math.sin(.42) * 24.3 };
box(.09, 6.5, .09, steel, end.x, end.y - 3.25, 0, tower);
box(.9, 1.2, .7, amber, end.x, end.y - 7, 0, tower);

// cab details for the three cranes and hazard striping on their counterweights
const rig = group(0, 0);
cabDetail(rig, 4.72, 2.6);
cabDetail(demag, 9.98, 3.2);
cabDetail(crane2, 4, 2.5);
for (let i = 0; i < 7; i++) {
  bit(.04, 1.2, .18, i % 2 ? dark : amber, -3.83, .95, -.9 + i * .3, turret);
  bit(.04, 2.2, .24, i % 2 ? red : white, -5.83, 1.5, -1.45 + i * .48, tower);
}
for (const z of [-1.52, 1.52]) for (let x = -8.6; x < 6; x += 1.2) bit(.6, .18, .04, white, x, 1.75, z, demag);

// warehouse along the back, with roller doors and lit windows
const shed = group(-14, -41);
box(38, 8.5, 7, mat(0x2b2f3a, .9), 0, 4.25, 0, shed);
box(39, .5, 8, mat(0x1c1f27, .8), 0, 8.7, 0, shed);
const windowMat = new THREE.MeshBasicMaterial({ color: 0xffd58a });
for (let x = -16; x <= 16; x += 8) {
  bit(4.2, 3.2, .1, steel, x, 1.6, 3.55, shed);
  for (let y = .5; y < 3; y += .5) bit(4.2, .06, .12, dark, x, y, 3.58, shed);
  if (Math.abs(x + 4) > 8 && Math.abs(x + 4) < 18) bit(1.6, .9, .1, windowMat, x + 4, 6, 3.55, shed);
}

// site office, fence, pallets, drums, barriers and a generator
const office = group(-44, -4, .5);
box(7, 3, 3.2, white, 0, 1.5, 0, office);
box(7.3, .25, 3.5, dark, 0, 3.1, 0, office);
for (const x of [-2.2, 0]) bit(1.4, 1, .08, windowMat, x, 1.8, 1.62, office);
bit(1, 2.1, .08, blue, 2.3, 1.05, 1.62, office);

for (let x = -46; x <= 46; x += 4) bit(.18, 1.4, .18, steel, x, .7, -35, scene);
for (const y of [.6, 1.2]) bit(92, .08, .08, steel, 0, y, -35, scene);

const wood = mat(0x8a6236, .9, 0);
[[-16, 12], [-13.4, 12.6], [3, -17], [35, 1], [-27, -20]].forEach(([x, z], i) => {
  box(2, .25, 2, wood, x, .13, z);
  box(1.5, 1.1, 1.5, i % 2 ? wood : concrete, x, .8, z);
  if (i % 2 === 0) box(1, .8, 1, wood, x, 1.75, z);
});
[[-9, 11], [-8, 11.6], [-8.6, 12.4], [18, -19], [19.1, -19.4], [37, -12]].forEach(([x, z], i) => {
  const m = i % 2 ? blue : red;
  mesh(new THREE.CylinderGeometry(.5, .5, 1.3, 14), m, x, .65, z);
  for (const y of [.35, .95]) mesh(new THREE.TorusGeometry(.51, .05, 6, 18), steel, x, y, z).rotation.x = Math.PI / 2;
});
for (let i = 0; i < 9; i++) {
  const x = 4 + i * 2.2;
  bit(1.8, .5, .25, i % 2 ? white : red, x, .8, 16.6, scene);
  for (const dx of [-.7, .7]) bit(.15, .8, .5, dark, x + dx, .4, 16.6, scene);
}
box(3, 1.8, 1.6, green, -2, .9, -15);
for (let i = 0; i < 6; i++) bit(.12, 1.2, .05, dark, -3 + i * .4, 1, -14.18, scene);

// MECAN lettering, drawn once and reused as flat signs
const sign = (w, h, x, y, z, parent, turn = 0, ink = '#f5a300', back = '#0b0b0e') => {
  const c = document.createElement('canvas');
  c.width = 512; c.height = Math.round(512 * h / w);
  const g = c.getContext('2d');
  g.fillStyle = back; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `800 ${c.height * .72}px Archivo, Arial, sans-serif`;
  g.fillText('MECAN', c.width / 2, c.height * .54, c.width * .92);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  o.position.set(x, y, z);
  o.rotation.y = turn;
  parent.add(o);
};
document.fonts.load('800 100px Archivo').finally(() => {
  sign(4.4, .8, -2, 2.8, 1.33, passing);
  sign(4.4, .8, -2, 2.8, -1.33, passing, Math.PI);
  sign(5, .8, -1, .8, 1.52, tower, 0, '#0b0b0e', '#f1f2f4');
  sign(2.6, .6, -1, 1.6, 3.62 - 2, office, 0);
});

// cargo from the field photos: an aircraft fuselage and an industrial boiler on low loaders
const round = (r, len, m, x, y, z, parent, r2 = r) => {
  const o = mesh(new THREE.CylinderGeometry(r2, r, len, 24), m, x, y, z, parent);
  o.rotation.z = -Math.PI / 2;
  return o;
};
truck(46, -24, Math.PI + .3, white, g => {
  round(1.5, 9, white, -1.5, 3.4, 0, g);
  round(1.5, 2.6, white, 4.3, 3.4, 0, g, .35);
  round(.5, 3, white, -7.5, 3.4, 0, g, 1.5);
  const fin = box(1.6, 2.6, .14, red, -7.6, 5, 0, g);
  fin.rotation.z = .5;
  for (let x = -5; x < 3; x += .8) for (const z of [-1.5, 1.5]) bit(.35, .3, .06, glass, x, 3.7, z, g);
  for (const x of [-4.5, 1.5]) box(.5, .9, 2.4, dark, x, 1.95, 0, g);
});
truck(-48, 14, .15, red, g => {
  const skin = mat(0x9a9690, .5, .6);
  round(1.7, 7.5, skin, -1.6, 3.5, 0, g);
  for (const x of [-4.8, -2.6, -.4, 1.6]) round(1.82, .22, steel, x, 3.5, 0, g);
  round(.75, 2, mat(0x7a4a2e, .8), -6.2, 3.3, 0, g);
  mesh(new THREE.CylinderGeometry(.8, .8, .9, 18), skin, -.5, 5.4, 0, g);
  for (const x of [-4, .8]) box(.6, 1.1, 2.8, mat(0x7a4a2e, .8), x, 2, 0, g);
});

if (rich) {
  // transformer bushings and cooling fins on the low loader parked at the left
  const lowloader = group(-30, -12, .5);
  for (let x = -3.6; x <= .8; x += .4) for (const z of [-1.5, 1.5]) bit(.12, 2.1, .5, steel, x, 3, z, lowloader);
  for (const x of [-3, -1.4, .2]) for (let i = 0; i < 4; i++) {
    mesh(new THREE.CylinderGeometry(.34 - i * .04, .34 - i * .04, .16, 12), white, x, 4.75 + i * .32, -.6, lowloader).castShadow = false;
  }
  // handrails, ladders, winches and drivers on the cranes
  const rail = (from, to, y, z, parent) => {
    for (let x = from; x <= to; x += 1) bit(.07, .8, .07, amber, x, y + .4, z, parent);
    bit(to - from, .07, .07, amber, (from + to) / 2, y + .8, z, parent);
  };
  for (const z of [-1.45, 1.45]) { rail(-8, 5, 2.15, z, demag); rail(-3.5, 1.5, 1.6, z, tower); rail(-3.8, 1.4, 2.2, z * .9, rig); }
  const ladder = (x, z, parent) => {
    for (const dx of [-.3, .3]) bit(.08, 1.8, .08, steel, x + dx, 1.1, z, parent);
    for (let y = .4; y < 2; y += .3) bit(.6, .06, .08, steel, x, y, z, parent);
  };
  ladder(6.6, 1.62, demag); ladder(2.2, 1.4, rig); ladder(1.6, 1.3, crane2);
  for (const [x, y, z, parent] of [[-3.4, 3, 0, tower], [-1.9, 1.75, 0, turret], [-2.2, 1.3, 0, slew]]) {
    const drum = mesh(new THREE.CylinderGeometry(.55, .55, 1.8, 16), dark, x, y, z, parent);
    drum.rotation.x = Math.PI / 2;
    for (const dz of [-1, 1]) mesh(new THREE.CylinderGeometry(.75, .75, .14, 16), steel, x, y, z + dz, parent).rotation.x = Math.PI / 2;
  }
  for (const [x, y, z, parent] of [[1, 1.55, 1.25, turret], [2, 1.85, 1.9, tower]]) {
    mesh(new THREE.SphereGeometry(.24, 10, 8), white, x, y, z, parent).castShadow = false;
    mesh(new THREE.SphereGeometry(.28, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), amber, x, y + .06, z, parent).castShadow = false;
  }
  // sheaves at the boom heads and lifting rams
  for (const [x, parent] of [[24.6, jib], [15.6, arm]]) {
    mesh(new THREE.TorusGeometry(.55, .16, 8, 18), dark, x, -.3, 0, parent);
  }
  const ram2 = box(4.2, .32, .32, steel, 1.9, -.9, 0, arm);
  ram2.rotation.z = .3;

  // yard markings, floor lamps, tyre stacks, hose reels and a gate with a barrier
  for (let x = -38; x <= -14; x += 4) bit(.18, .04, 5, white, x, .05, 8, scene);
  for (let x = 6; x <= 30; x += 2) bit(1.1, .05, .3, amber, x, .05, -4.5, scene);
  for (const [x, z] of [[-37, -18], [40, 3], [-22, -24]]) for (let i = 0; i < 4; i++) {
    mesh(new THREE.TorusGeometry(.6, .25, 8, 18), dark, x, .25 + i * .45, z).rotation.x = Math.PI / 2;
  }
  for (const x of [-52, -38]) box(.6, 3, .6, amber, x, 1.5, 18);
  for (let i = 0; i < 10; i++) bit(1, .22, .22, i % 2 ? white : red, -51 + i, 1.4, 18, scene);
  // lit roof units, gutters and doors on the warehouse
  for (let x = -18; x <= 18; x += 9) box(2.4, .9, 2, steel, x, 9.4, 0, shed);
  for (let x = -22.5; x <= 22.5; x += 5) if (Math.abs(x) > 7 && Math.abs(x) < 19) bit(.14, 8.5, .14, steel, x, 4.25, 3.6, shed);
}

// the real logo on the warehouse; the file has no pixel size of its own, so give it one before drawing
fetch('assets/img/marka/mcn-logo.svg').then(r => r.text()).then(svg => {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 390;
    const g = c.getContext('2d');
    // LED look: wide amber halo first, then a tight hot edge, no backing panel
    for (const [color, blur, times] of [['#ff9d00', 14, 1], ['#ffd27a', 4, 1]]) {
      g.shadowColor = color; g.shadowBlur = blur;
      for (let i = 0; i < times; i++) g.drawImage(img, 72, 20, 880, 350);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const board = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 4), new THREE.MeshBasicMaterial({ map: tex, color: 0xd8d8d8, transparent: true, depthWrite: false }));
    board.position.set(0, 6.2, 3.65);
    shed.add(board);
    const glow = new THREE.PointLight(0xffa522, 18, 11);   // spills onto the wall around the letters
    glow.position.set(0, 6.2, 5);
    shed.add(glow);
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg width="880" height="350" '));
});

function yard() {
  beacons.forEach((b, i) => { b.visible = calm || Math.sin(clock * 5 + i * 1.7) > -.2; });
  tower.rotation.y = Math.sin(clock * .14) * .12;
  slew.rotation.y = 2.4 + Math.sin(clock * .18) * .9;
  lifts.forEach(({ low, high, basket }, i) => {
    low.rotation.z = .75 + Math.sin(clock * .3 + i * 3) * .25;
    high.rotation.z = -.55 + Math.sin(clock * .22 + i) * .3;
    basket.rotation.z = -low.rotation.z - high.rotation.z;
  });
  forks.forEach((g, i) => {
    const s = clock * .35 + i * 2.4;
    g.position.set((i ? -16 : 16) + Math.sin(s) * 7, 0, i ? -23 : -19);
    g.rotation.y = Math.cos(s) > 0 ? 0 : Math.PI;
  });
  passing.position.x = (clock * 5 + 30) % 180 - 90;
}

sun.color.set(0x9db4ff); sun.intensity = 1.6;
hemi.color.set(0x6a78a8); hemi.groundColor.set(0x05060a); hemi.intensity = 1.2;
ground.material.color.set(0x1b1d26);
ground.scale.set(4, 4, 1);
// the ground melts into the page: solid under the yard, gone before its edge can draw a horizon
const fade = document.createElement('canvas');
fade.width = fade.height = 512;
const paintFade = fade.getContext('2d'), ring = paintFade.createRadialGradient(256, 256, 0, 256, 256, 256);
ring.addColorStop(0, '#fff'); ring.addColorStop(.16, '#fff'); ring.addColorStop(.38, '#000');
paintFade.fillStyle = ring;
paintFade.fillRect(0, 0, 512, 512);
ground.material = ground.material.clone();
ground.material.alphaMap = new THREE.CanvasTexture(fade);
ground.material.transparent = true;
for (const [x, z] of [[-26, 6], [20, -14], [14, 14], [-38, -22], [32, -18]]) {
  box(.25, 9, .25, steel, x, 4.5, z);
  box(1.2, .6, .5, new THREE.MeshBasicMaterial({ color: 0xfff1c4 }), x, 9, z);
  const lamp = new THREE.PointLight(0xffb347, 300, 44);
  lamp.position.set(x, 8.6, z);
  scene.add(lamp);
}

// scrolling flies the camera over the yard: one stop per section. Only the scroll moves it, nothing is clickable.
// [section, what to look at, where the camera stands relative to it]
const tour = [
  ['#hakkimizda', [-14, 5, -41], [-10, 9, 46]],   // warehouse and the LED sign
  ['#filo', [1, 7, -1], [34, 16, 40]],            // the working crane
  ['#hizmetler', [-34, 2, -2], [-12, 20, 46]],    // heavy transport
  ['#platform', [-20, 5, 3], [20, 10, 30]],       // boom lift
  ['#sahadan', [27, 6, 7], [-34, 16, 36]],        // Demag AC 500-8
  ['#iletisim', [38, 4, -22], [-22, 22, 52]],     // aircraft load
];
let hero, w = 0, h = 0, narrow = false;
function frame() {
  w = canvas.clientWidth; h = canvas.clientHeight; narrow = w < 700;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = narrow ? 52 : 30;
  const far = narrow ? 1.6 : 1.9;
  const pos = new THREE.Vector3(-30 * far, 19 * far, 62 * far), look = new THREE.Vector3(-2, 3, -4);
  camera.position.copy(pos);
  camera.lookAt(look);
  // hang the yard right under the "Teklif al" button, whatever the screen height
  camera.clearViewOffset();
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const roof = new THREE.Vector3(-14, 9, -41).project(camera);
  const button = document.querySelector('.mcn-gece .mcn-dugme').getBoundingClientRect().bottom + scrollY;
  hero = { pos, look, ox: narrow ? w * -.03 : 0, oy: (1 - roof.y) / 2 * h - button - (narrow ? 40 + h * .06 : Math.min(80, h * .08)) };
}
addEventListener('resize', frame);
frame();
document.fonts.ready.then(frame);

const goal = { pos: new THREE.Vector3(), look: new THREE.Vector3(), ox: 0, oy: 0 };
const now3 = { pos: hero.pos.clone(), look: hero.look.clone(), ox: hero.ox, oy: hero.oy };
function fly(dt) {
  const max = document.documentElement.scrollHeight - innerHeight;
  const stops = [{ at: 0, ...hero }];
  if (!calm) for (const [id, look, from] of tour) {
    const r = document.querySelector(id).getBoundingClientRect();
    // parked when the empty gap above the section is in the middle of the screen
    const gap = parseFloat(getComputedStyle(document.querySelector(id)).marginTop);
    const at = Math.min(max, r.top + scrollY - gap / 2 - innerHeight / 2);
    const l = new THREE.Vector3(...look);
    stops.push({ at, look: l, pos: new THREE.Vector3(...from).multiplyScalar(narrow ? 1.15 : 1).add(l), ox: 0, oy: 0 });
  }
  let i = 0;
  while (i < stops.length - 2 && scrollY > stops[i + 1].at) i++;
  const from = stops[i], to = stops[i + 1] ?? from;
  const t = THREE.MathUtils.smoothstep(scrollY, from.at, Math.max(to.at, from.at + 1));
  goal.pos.lerpVectors(from.pos, to.pos, t);
  goal.look.lerpVectors(from.look, to.look, t);
  goal.ox = THREE.MathUtils.lerp(from.ox, to.ox, t);
  goal.oy = THREE.MathUtils.lerp(from.oy, to.oy, t);
  const k = 1 - Math.exp(-dt * 3.5);   // glide instead of snapping to the scroll
  now3.pos.lerp(goal.pos, k);
  now3.look.lerp(goal.look, k);
  now3.ox += (goal.ox - now3.ox) * k;
  now3.oy += (goal.oy - now3.oy) * k;
  camera.position.copy(now3.pos);
  camera.lookAt(now3.look);
  camera.setViewOffset(w, h, now3.ox, now3.oy, w, h);
}

let last = 0, cycle = .4;
renderer.setAnimationLoop(now => {
  const dt = Math.min(.05, (now - last) / 1000);
  last = now;
  if (!calm) { clock += dt; cycle += dt / pace; }
  pose(cycle);
  yard();
  fly(dt);
  renderer.render(scene, camera);
});

// past the headline the yard goes out of focus so the text stays readable
const soften = () => document.documentElement.classList.toggle('mcn-asagi', scrollY > innerHeight * .3);
addEventListener('scroll', soften, { passive: true });
soften();
