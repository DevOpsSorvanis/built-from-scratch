// HOW DOES A 3D PRINTER WORK? : the shot list (Deep Dive 3D).
// Worlds: (A) kitchen with a desktop printer, (B) x-ray stage (sliced gear, glass extruder, giant honeycomb), (C) macro at the nozzle tip.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import * as P from './core/printer.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08), sub = (w, i) => Wd(w, i) - 0.08;
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.0015, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.45 };
  const MLOOK = { aperture: 0.004, maxblur: 0.012, bloom: 0.4, bloomThreshold: 0.75, vignette: 0.5, warm: 0.04, exposure: 0.9 };

  // ── the worlds ─────────────────────────────────────────────────────────
  const K = SETS.kitchen(E), hero = new Human({}); hero.group.position.set(0.38, 0, -0.95); K.scene.add(hero.group);
  const PR = P.makePrinter(); PR.group.position.set(-0.42, 0.955, -1.66); PR.group.rotation.y = 0.18; K.scene.add(PR.group);
  const handGear = P.layeredGear(); handGear.set(P.GEAR.layers); handGear.group.rotation.x = Math.PI / 2; handGear.group.visible = false; K.scene.add(handGear.group);
  const X = SETS.xrayStage(E);
  const xg = SETS.xrayMaterial('#4FD1E8', 0.2), sliced = P.slicedGear(xg); sliced.group.scale.setScalar(9); sliced.group.position.set(0, 1.3, 0); X.scene.add(sliced.group);
  const EX = P.xrayExtruder(); EX.group.visible = false; X.scene.add(EX.group);
  const bigInfill = P.infillGear(new THREE.MeshPhysicalMaterial({ color: P.PRINT, roughness: 0.35, clearcoat: 0.6, emissive: '#FF5A00', emissiveIntensity: 0.25 }), P.GEAR, { h: P.GEAR.h * 0.55 });
  bigInfill.group.scale.setScalar(40); bigInfill.group.visible = false; X.scene.add(bigInfill.group);
  const shell = P.slicedGear(SETS.xrayMaterial('#4FD1E8', 0.35), P.GEAR, 1); shell.set(0); shell.group.position.y = P.GEAR.h * 20; shell.group.scale.setScalar(40); shell.group.visible = false; X.scene.add(shell.group);
  const NM = P.nozzleMacro(E);
  const only = (...gs) => { for (const g of [sliced.group, EX.group, bigInfill.group, shell.group]) g.visible = gs.includes(g); };
  const kitchen = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const xray = (focus, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus, ...extra });
  // the printer drawing a ring around the gear: head swings in x, bed in y, so the tip traces the outline
  const printing = (t, layers, o = {}) => { const w = 7.5, r = 0.036; PR.set({ x: Math.cos(t * w) * r, y: Math.sin(t * w) * r, layers, spin: t, ...o }); };
  const pw = (v) => { const p = v.clone(); PR.group.localToWorld(p); return p; };
  const FACE = V3(0.38, 1.68, -0.95);
  const reset = () => { hero.pose({}); handGear.group.visible = false; };

  // 1 · HOOK: a printer at work on the kitchen counter, the hero watching; push in to the nozzle
  { const st = cut(0), any = Wd('anything', 0) - st;
    add({ id: 'S01', at: st, note: 'kitchen: printer printing a gear, hero watches; push in to the nozzle', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [12, -38, 0], spine: [4, -10, 0], look: [-14, 6], lid: -0.1, shL: [10, 0, 8], elL: 20 });
      printing(t, 26 + lt * 1.2);
      const tgt = PR.tip.clone(); const k = eio(lt / d);
      cam.position.copy(lerpV(V3(0.0, 1.62, 2.3), V3(-0.27, 1.13, -1.05), k)); cam.lookAt(lerpV(V3(-0.02, 1.36, -1.2), tgt, k)); kitchen(cam.position.distanceTo(tgt)); blit();
      pill('3D PRINTER', 540, 300, lt > any - 0.3 ? eob(seg(lt, any - 0.3, any)) : 0, '#FFD43B');
    } });
    cue(st + 0.1, 'slide', { dur: 3.5, gain: 0.25 }); cue(st + any - 0.3, 'pop', { gain: 0.5 }); }

  // 2a · software slices your design (x-ray gear splits into slices)
  { const st = cut(1), sl = Wd('slices', 1) - st, end = sub('hundreds', 1) - st;
    add({ id: 'S02', at: st, note: 'x-ray: glass gear turns, splits into slices on "slices"', draw(lt, d, t, blit) {
      only(sliced.group); const gap = eo(seg(lt, sl - 0.1, sl + 0.6)) * 0.006; sliced.set(gap); sliced.group.rotation.set(0.5, lt * 0.5, 0);
      const C0 = V3(0, 1.3, 0); cam.position.copy(lerpV(V3(0.2, 1.85, 2.9), V3(0.1, 1.7, 2.3), eio(lt / d))); cam.lookAt(C0); xray(cam.position.distanceTo(C0), { bloom: 0.35, bloomThreshold: 0.6 }); blit();
    } });
    cue(st, 'whoosh'); cue(st + sl, 'sparkle', { dur: 0.9 }); }
  // 2b · hundreds of thin layers (close on the slice stack, 0.2 mm pill)
  { const st = sub('hundreds', 1), la = Wd('layers', 1) - st;
    add({ id: 'S03', at: st, note: 'close on the slice stack, "0.2 mm" pill on "layers"', draw(lt, d, t, blit) {
      only(sliced.group); sliced.set(0.006 + 0.001 * Math.sin(lt * 2)); sliced.group.rotation.set(0.5, 0.95 + lt * 0.25, 0);
      const C0 = V3(0.1, 1.3, 0.1); cam.position.copy(lerpV(V3(1.5, 1.75, 1.9), V3(1.2, 1.6, 1.55), eio(lt / d))); cam.lookAt(C0); xray(cam.position.distanceTo(C0), { aperture: 0.002, bloom: 0.35, bloomThreshold: 0.6 }); blit();
      pill('EACH ONE 0.2 mm', 540, 330, eob(seg(lt, la - 0.1, la + 0.2)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(st + la, 'pop', { gain: 0.5 }); }

  // 3a · a motor feeds in a thread of plastic (x-ray feeder: the drive gear grips the filament)
  { const st = cut(2), th = Wd('thread', 2) - st;
    add({ id: 'S04', at: st, note: 'x-ray feeder: glowing drive gear pulls the orange filament down', draw(lt, d, t, blit) {
      only(EX.group); EX.set(t, lt * 0.22, 0.15, 0);
      const C0 = V3(0, 1.62, 0.12); cam.position.copy(lerpV(V3(1.2, 2.0, 2.6), V3(0.9, 1.85, 2.05), eio(lt / d))); cam.lookAt(C0); xray(cam.position.distanceTo(C0), { bloom: 0.4, bloomThreshold: 0.6 }); blit();
      const [lx, ly] = screen(V3(0, 2.15, 0.12), cam); label('FILAMENT', 780, 420, lx, ly, eob(seg(lt, th - 0.1, th + 0.2)));
      const [mx, my] = screen(V3(-0.36, 1.4, 0.15), cam); label('MOTOR', 290, 1150, mx, my, eob(seg(lt, 0.4, 0.7)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: d0(2) - 0.3, gain: 0.4 }); }
  function d0(i) { return sub('often', 2) - cut(i); }
  // 3b · often made from corn (the spool on the real printer)
  { const st = sub('often', 2), co = Wd('corn', 2) - st;
    add({ id: 'S05', at: st, note: 'kitchen: spool close-up turning, PLA pill on "corn"', draw(lt, d, t, blit) {
      reset(); printing(t, 26);
      const C0 = pw(V3(0.265, 0.4, -0.07)); cam.position.copy(lerpV(C0.clone().add(V3(0.3, 0.06, 0.55)), C0.clone().add(V3(0.18, 0.03, 0.38)), eio(lt / d))); cam.lookAt(C0); kitchen(cam.position.distanceTo(C0), { aperture: 0.005 }); blit();
      pill('PLA: MADE FROM PLANT STARCH', 540, 330, eob(seg(lt, co - 0.15, co + 0.15)), '#9BE38A', 'rgba(12,14,20,0.8)', 48);
    } });
    cue(st, 'whoosh'); cue(st + co, 'pop', { gain: 0.5 }); }

  // 4 · into a nozzle heated to about 200 °C (x-ray hot end glows, counter)
  { const st = cut(3), hd = Wd('heated', 3) - st, two = Wd('two', 3) - st;
    add({ id: 'S06', at: st, note: 'x-ray hot end: heater glows up, temperature counts to 200 C', draw(lt, d, t, blit) {
      only(EX.group); const heat = eio(seg(lt, hd - 0.2, two + 0.4)); EX.set(t, 0.5 + lt * 0.12, heat, 0);
      const C0 = V3(0, 0.86, 0.06); cam.position.copy(lerpV(V3(-0.9, 1.45, 2.3), V3(-0.6, 1.1, 1.75), eio(lt / d))); cam.lookAt(lerpV(V3(0, 1.2, 0.06), C0, eio(seg(lt, 0, 1.2)))); xray(cam.position.distanceTo(C0), { bloom: 0.45, bloomThreshold: 0.6 }); blit();
      const temp = Math.round(lerp(25, 200, heat)); pill(`${temp} °C`, 540, 330, eob(seg(lt, hd - 0.3, hd)), heat > 0.6 ? '#FF9A4A' : '#FFFFFF', 'rgba(12,14,20,0.8)', 74);
    } });
    cue(st, 'whoosh'); cue(st + hd, 'sizzle', { dur: 2.2, gain: 0.5 }); }

  // 5 · it melts and squeezes out of a tiny hole (macro at the nozzle tip)
  { const st = cut(4), ti = Wd('tiny', 4) - st;
    add({ id: 'S07', at: st, note: 'macro: glowing plastic squeezes from the brass tip onto the layers, "0.4 mm" label', draw(lt, d, t, blit) {
      NM.set(t);
      const C0 = V3(-0.25, -0.12, 0); cam.position.copy(lerpV(V3(1.1, 0.35, 2.6), V3(0.55, 0.0, 1.55), eio(lt / d))); cam.lookAt(lerpV(V3(0, 0.3, 0), C0, eio(lt / d))); E.render(NM.scene, cam, { ...MLOOK, focus: cam.position.distanceTo(C0) }); blit();
      const [hx, hy] = screen(V3(0, -0.02, 0.06), cam); label('0.4 mm HOLE', 300, 560, hx, hy, eob(seg(lt, ti - 0.15, ti + 0.15)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sizzle', { dur: 1.4, gain: 0.35 }); cue(st + ti, 'pop', { gain: 0.5 }); }

  // 6 · motors steer it left, right, forward and back (printer medium shot)
  { const st = cut(5), le = Wd('left', 5) - st, ri = Wd('right', 5) - st, fw = Wd('forward', 5) - st, bk = Wd('back', 5) - st;
    add({ id: 'S08', at: st, note: 'printer 3/4: head swings left on "left", right on "right", bed forward/back', draw(lt, d, t, blit) {
      reset();
      const x = lerp(0, -0.11, eio(seg(lt, le - 0.3, le + 0.1))) + 0.22 * eio(seg(lt, ri - 0.3, ri + 0.1)) - 0.11 * eio(seg(lt, fw - 0.2, fw + 0.2));
      const y = 0.08 * eio(seg(lt, fw - 0.3, fw + 0.05)) - 0.13 * eio(seg(lt, bk - 0.25, bk + 0.1)) + 0.05 * eio(seg(lt, bk + 0.2, bk + 0.6));
      PR.set({ x, y, layers: 26, spin: t });
      const C0 = pw(V3(0, 0.2, 0)); const a = lerp(0.55, 0.3, eio(lt / d));
      cam.position.set(C0.x + Math.sin(a) * 1.05, C0.y + 0.3, C0.z + Math.cos(a) * 1.05); cam.lookAt(C0); kitchen(cam.position.distanceTo(C0)); blit();
      pill('X: LEFT / RIGHT', 540, 300, eob(seg(lt, le - 0.2, le + 0.1)) * (1 - seg(lt, fw - 0.2, fw)), '#FFD43B');
      pill('Y: FORWARD / BACK', 540, 300, eob(seg(lt, fw - 0.1, fw + 0.2)), '#FFD43B');
    } });
    cue(st, 'whoosh'); for (const w of [le, ri, fw, bk]) cue(st + w - 0.2, 'zip', { gain: 0.35 }); }

  // 7 · drawing one layer, then rising to draw the next (time-lapse close-up, the gantry climbs)
  { const st = cut(6), ri = Wd('rising', 6) - st;
    add({ id: 'S09', at: st, note: 'time-lapse close-up: the gear grows layer by layer, gantry rises', draw(lt, d, t, blit) {
      reset(); const lay = lerp(6, P.GEAR.layers, eio(seg(lt, 0.1, d)));
      printing(t * 3, lay);
      const C0 = pw(V3(0, PR.BEDTOP + lay * P.GEAR.h / P.GEAR.layers, -0.045)); cam.position.copy(C0.clone().add(lerpV(V3(0.12, 0.07, 0.3), V3(0.1, 0.09, 0.24), eio(lt / d)))); cam.lookAt(C0); kitchen(cam.position.distanceTo(C0), { aperture: 0.006, maxblur: 0.012 }); blit();
      pill(`LAYER ${Math.max(1, Math.round(lay * 3))}`, 540, 300, eob(seg(lt, 0.1, 0.35)), '#FFD43B');
      if (lt > ri) pill('↑ 0.2 mm', 540, 430, eob(seg(lt, ri, ri + 0.25)), '#FFFFFF', 'rgba(12,14,20,0.8)', 50);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: d1(), gain: 0.3 }); cue(st + ri, 'pop', { gain: 0.4 }); }
  function d1() { return cut(7) - cut(6) - 0.2; }

  // 8 · but here's the surprising part (hero face)
  { const st = cut(7), su = Wd('surprising', 7) - st;
    add({ id: 'S10', at: st, note: 'hero face close-up, eyes widen on "surprising"', draw(lt, d, t, blit) {
      reset(); const k = eob(seg(lt, su - 0.1, su + 0.25)); hero.pose({ head: [-4 * k, -6, 4 * k], lid: lerp(0, -0.38, clamp(k)), look: [0, 0] });
      printing(t, 26);
      cam.position.copy(lerpV(V3(0.3, 1.64, 0.25), V3(0.34, 1.66, 0.0), eio(lt / d))); cam.lookAt(FACE); kitchen(cam.position.distanceTo(FACE), { aperture: 0.004 }); blit();
    } });
    cue(st, 'whoosh'); cue(st + su, 'boing', { gain: 0.35 }); }

  // 9 · the inside usually isn't solid (top-down on a half-printed gear: walls + honeycomb)
  { const st = cut(8), so = Wd('solid', 8) - st;
    add({ id: 'S11', at: st, note: 'top-down on a half-done print: outer wall and honeycomb infill showing', draw(lt, d, t, blit) {
      reset(); const w = 7.5; PR.set({ x: 0.11 + Math.cos(t * w) * 0.006, y: -0.04 + Math.sin(t * w) * 0.006, infillOn: true, spin: t });
      const C0 = pw(V3(0, PR.BEDTOP + P.GEAR.h * 0.6, -0.045)); cam.position.copy(C0.clone().add(lerpV(V3(-0.06, 0.28, 0.2), V3(-0.03, 0.16, 0.11), eio(lt / d)))); cam.lookAt(C0); kitchen(cam.position.distanceTo(C0), { aperture: 0.005 }); blit();
      const [ix, iy] = screen(pw(V3(-0.012, PR.BEDTOP + P.GEAR.h * 0.6, -0.04)), cam); label('INFILL', 300, 420, ix, iy, eob(seg(lt, so - 0.2, so + 0.1)));
    } });
    cue(st, 'whoosh'); cue(st + so, 'pop', { gain: 0.5 }); }

  // 10 · a honeycomb that's often 80% air (x-ray: fly low over the giant honeycomb)
  { const st = cut(9), ei = Wd('eighty', 9) - st;
    add({ id: 'S12', at: st, note: 'x-ray: camera glides over the giant honeycomb inside a glass gear, "80% AIR" pill', draw(lt, d, t, blit) {
      only(bigInfill.group); bigInfill.group.position.set(0, 0, 0); shell.group.position.set(0, P.GEAR.h * 20, 0);
      const k = eio(lt / d), C0 = lerpV(V3(0.75, 0.3, 0.25), V3(0.6, 0.3, -0.15), k);
      cam.position.copy(lerpV(V3(0.7, 2.5, 1.7), V3(0.75, 1.55, 0.95), k)); cam.lookAt(C0); xray(cam.position.distanceTo(C0), { bloom: 0.5, bloomThreshold: 0.55 }); blit();
      pill('ABOUT 80% AIR', 540, 330, lt > ei - 0.15 ? eob(seg(lt, ei - 0.15, ei + 0.15)) : 0, '#FFD43B', 'rgba(12,14,20,0.8)', 64);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.6, gain: 0.35 }); cue(st + ei, 'sparkle', { dur: 0.8 }); }

  // 11 · that part you're holding? it started as a thread of plastic (hero holds the gear; focus racks to the spool)
  { const st = cut(10), sa = Wd('started', 10) - st, th = Wd('thread', 10) - st;
    add({ id: 'S13', at: st, note: 'hero holds the gear up; focus racks to the spool on "started" (loops to the hook)', draw(lt, d, t, blit) {
      reset(); hero.pose({ shR: [40, -8, 14], elR: 72, head: [8, 16, 0], look: [6, 4], lid: 0 });
      const hand = V3(0, -0.36, 0.05); hero.arm.R.el.localToWorld(hand); handGear.group.position.copy(hand).add(V3(0, 0.0, 0.02)); handGear.group.visible = true;
      handGear.group.rotation.set(Math.PI / 2, 0, lt * 0.4);
      printing(t, 26);
      const spool = pw(V3(0.265, 0.4, -0.07)), rack = eio(seg(lt, sa - 0.1, th + 0.2));
      cam.position.copy(lerpV(lerpV(V3(0.85, 1.5, 0.35), V3(0.75, 1.46, 0.15), eio(seg(lt, 0, sa))), V3(0.05, 1.42, -0.35), rack));
      cam.lookAt(lerpV(lerpV(hand, FACE, 0.4), spool, rack));
      kitchen(lerp(cam.position.distanceTo(hand), cam.position.distanceTo(spool), rack), { aperture: 0.005, maxblur: 0.012 }); blit();
    } });
    cue(st, 'whoosh'); cue(st + sa, 'slide', { dur: 1.0, gain: 0.3 }); cue(st + th, 'sparkle', { dur: 0.8, gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
