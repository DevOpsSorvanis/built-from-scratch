// HOW IS CHOCOLATE MADE?: the shot list (series: how stuff is made, Inside Out style).
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, circle, ell, line, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const sub = (word, i) => Wd(word, i) - 0.1;
  const bg = () => fillAll(C.bg);

  // ── 1 · HOOK: a cacao pod in his hand… a chocolate bar? ─────────────────
  {
    const st = cut(0), fr = Wd('fruit', 0) - st, ch = Wd('chocolate', 0) - st;
    add({ id: 'S01', at: st, cam: [560, 820], note: 'hero holds a cacao pod, chocolate bar pops in on "chocolate"',
      draw(lt) {
        K.room();
        const pulse = lt > fr ? Math.exp(-(lt - fr) * 5) : 0, pop = lt > ch ? eob(seg(lt, ch, ch + 0.25)) : 0;
        K.man({ x: 600, y: 1210, s: 1.2, arm: K.armPose(K.ARM.down, K.ARM.palm, eio(seg(lt, 0, 0.35))), look: pop > 0 ? -1 : 0, brow: pop > 0 ? 0.9 : 0.3,
          mouth: pop > 0 ? 'o' : 'smile', eyes: pop > 0 ? 'wide' : 'n', holding: (x, y) => K.pod(x + 4, y - 40, 0.3 * (1 + pulse * 0.2), 1.2) });
        if (pulse > 0.05) for (let i = 0; i < 4; i++) K.star(950 + Math.cos(i * 1.6) * 100, 990 + Math.sin(i * 1.6) * 70, 22 * pulse, pulse, C.yellow);
        if (pop > 0) { K.chocBar(250, 560, 0.5 * pop, -0.15); bigText('?', 440, 330, 200, C.yellow, 0.15, pop); }
      } });
    cue(st + fr, 'sparkle', { dur: 0.5, gain: 0.5 }); cue(st + ch, 'pop'); cue(st + ch + 0.05, 'boing', { gain: 0.4 });
  }

  // ── 2 · pods grow right on the trunk ────────────────────────────────────
  {
    const st = cut(1), po = Wd('pods', 1) - st, tr = Wd('trunk', 1) - st;
    const P = [[-10, -300, 0.15], [20, -520, -0.2], [-30, -700, 0.25], [15, -880, -0.1]];
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.14, note: 'cacao tree, pods pop out of the trunk on "pods", tag on "trunk"',
      draw(lt, d, t) {
        fillAll(C.sky); ctx.fillStyle = C.leaf; ctx.fillRect(-300, 1180, W + 600, 900);
        K.cacaoTree(540, 1200, 0.85, t, P.map(([x, y, r], i) => [x, y, r, eob(seg(lt, po - 0.1 + i * 0.12, po + 0.15 + i * 0.12))]));
        K.tag('CACAO POD', 820, 380, 560, 1200 - 0.85 * 520, 54, lt > tr ? eob(seg(lt, tr, tr + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); for (let i = 0; i < 4; i++) cue(st + po + i * 0.12, 'pop', { gain: 0.4 }); cue(st + tr, 'pop', { gain: 0.6 });
  }

  // ── 3 · inside: beans in sweet white pulp ───────────────────────────────
  {
    const st = cut(2), ins = Wd('inside', 2) - st, be = Wd('beans', 2) - st, pu = Wd('pulp', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 780], note: 'the pod splits open on "inside", beans glow on "beans", SWEET PULP tag on "pulp"',
      draw(lt) {
        bg();
        const op = eio(seg(lt, ins - 0.05, ins + 0.4));
        K.pod(540, 780, 1.9, 0, { open: op });
        if (lt > be && lt < be + 0.8) for (let i = 0; i < 6; i++) K.star(540 + (i % 2 ? 90 : -90), 560 + Math.floor(i / 2) * 200, 30, Math.sin(seg(lt, be + i * 0.05, be + 0.6) * Math.PI), C.yellow);
        K.tag('SWEET PULP', 540, 330, 440, 540, 56, lt > pu ? eob(seg(lt, pu, pu + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + ins, 'plop'); cue(st + be, 'sparkle', { dur: 0.6, gain: 0.5 }); cue(st + pu, 'pop');
  }

  // ── 4 · piled up to ferment for up to a week ────────────────────────────
  {
    const st = cut(3), pi = Wd('piled', 3) - st, fe = Wd('ferment', 3) - st, wk = Wd('week', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 820], zoom: 0.1, note: 'beans pour into a wooden box, banana leaves cover on "ferment", 7 DAYS calendar on "week"',
      draw(lt, d, t) {
        bg();
        const fill = eo(seg(lt, 0, pi + 0.4)), cover = eio(seg(lt, fe - 0.1, fe + 0.4)), heat = seg(lt, fe + 0.2, fe + 0.6);
        if (lt < pi + 0.4) for (let i = 0; i < 14; i++) { const ph = (lt * 2 + rnd(i)) % 1; K.bean(380 + rnd(i + 2) * 320, lerp(150, 760, ph), 0.9, ph * 6 + i, 'pulp'); }
        K.crate(540, 960, 760, 380, fill, cover, heat, t);
        const c = lt > wk ? eob(seg(lt, wk, wk + 0.3)) : 0;
        if (c > 0) K.calendar(820, 420, 0.42 * c, '7', 'DAYS', 0.12);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: pi + 0.2, gain: 0.5 }); cue(st + fe, 'bubbles', { dur: d4() - fe }); cue(st + wk, 'thud');
    function d4() { return cut(4) - st; }
  }

  // ── 5a · dried in the sun ───────────────────────────────────────────────
  {
    const st = cut(4), su = Wd('sun', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 820], note: 'beans spread on a drying mat, sun rises on "sun", beans turn brown',
      draw(lt, d, t) {
        fillAll(C.sky); ctx.fillStyle = C.floor; ctx.fillRect(-300, 900, W + 600, 1200);
        rr(90, 820, 900, 300, 20); ctx.fillStyle = C.wood; ctx.fill();
        const dry = seg(lt, su - 0.2, su + 0.6);
        for (let i = 0; i < 40; i++) K.bean(140 + (i % 10) * 88 + rnd(i) * 20, 870 + Math.floor(i / 10) * 66 + rnd(i + 4) * 10, 0.85, rnd(i + 7) * 3, dry > rnd(i + 11) ? 'dry' : 'raw');
        K.sun(760, lerp(700, 380, eo(seg(lt, su - 0.4, su + 0.2))), 110, t, lt > su - 0.4 ? 1 : 0);
      } });
    cue(st, 'whoosh'); cue(st + su, 'sparkle', { dur: 0.6, gain: 0.5 });
  }

  // ── 5b · …and roasted ──────────────────────────────────────────────────
  {
    const st = sub('and', 4);
    add({ id: 'S06', at: st, cam: [540, 800], zoom: 0.12, note: 'roasting drum spins over flames, beans tumble',
      draw(lt, d, t) { bg(); K.roaster(540, 760, 1.4, lt * 5, t); } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sizzle', { dur: cut(5) - st - 0.1, gain: 0.6 });
  }

  // ── 6 · shells cracked off, leaving nibs ────────────────────────────────
  {
    const st = cut(5), cr = Wd('cracked', 5) - st, ni = Wd('nibs', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a big roasted bean cracks on "cracked", shell bits blow away, nib pile on "nibs"',
      draw(lt) {
        bg();
        if (lt < cr) K.bean(540, 760 + Math.sin(lt * 30) * (lt > cr - 0.3 ? 6 : 0), 6, 0.2, 'roast');
        else {
          const p = seg(lt, cr, cr + 0.9);
          for (let i = 0; i < 10; i++) { const an = -1.2 + rnd(i) * 2.4, r = eo(p) * 700; ctx.save(); ctx.globalAlpha = 1 - p; ctx.translate(540 + Math.cos(an) * r, 760 + Math.sin(an) * r * 0.6 - p * 200); ctx.rotate(p * 5 + i);
            ctx.beginPath(); ctx.moveTo(-40, -20); ctx.quadraticCurveTo(0, -50, 40, -20); ctx.lineTo(30, 10); ctx.lineTo(-30, 10); ctx.closePath(); ctx.fillStyle = C.shell; ctx.fill(); ctx.restore(); }
          const n = eob(seg(lt, cr + 0.05, cr + 0.4));
          for (let i = 0; i < 18; i++) K.nib(540 + (rnd(i) - 0.5) * 460 * n, 840 - Math.floor(i / 6) * 70 + rnd(i + 3) * 30, 3.4 * n, rnd(i + 8) * 6);
        }
        K.pill('NIBS', 540, 470, 64, C.ink, C.white, lt > ni ? eob(seg(lt, ni, ni + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + cr, 'slam', { gain: 0.6 }); cue(st + cr + 0.05, 'zip', { gain: 0.5 }); cue(st + ni, 'pop');
  }

  // ── 7 · ground into chocolate liquor ────────────────────────────────────
  {
    const st = cut(6), li = Wd('liquid', 6) - st, lq = Wd('liquor', 6) - st;
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.12, note: 'nibs fall into a stone grinder, it fills with liquid chocolate; LIQUOR tag + 0% ALCOHOL',
      draw(lt, d, t) {
        bg();
        if (lt < li + 0.3) for (let i = 0; i < 14; i++) { const ph = (lt * 1.8 + rnd(i)) % 1; K.nib(380 + rnd(i + 1) * 320, lerp(120, 640, ph), 1.6, ph * 8 + i); }
        K.grinder(540, 850, 1.3, eio(seg(lt, 0.2, li + 0.3)), t);
        K.tag('CHOCOLATE LIQUOR', 540, 300, 540, 700, 54, lt > lq ? eob(seg(lt, lq, lq + 0.3)) : 0);
        K.pill('0% ALCOHOL', 800, 420, 44, C.red, C.white, lt > lq + 0.12 ? eob(seg(lt, lq + 0.12, lq + 0.35)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: li, gain: 0.45 }); cue(st + li, 'bubbles', { dur: 1.0, gain: 0.5 }); cue(st + lq, 'pop'); cue(st + lq + 0.12, 'boing', { gain: 0.4 });
  }

  // ── 8 · mix in sugar, stir for hours or days ────────────────────────────
  {
    const st = cut(7), su = Wd('sugar', 7) - st, ho = Wd('hours', 7) - st, da = Wd('days', 7) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'conche from above: sugar rains in on "sugar", paddle turns, stopwatch spins faster on "days"',
      draw(lt, d, t) {
        bg();
        const fast = lt > da ? 1 + (lt - da) * 6 : 1;
        K.conche(540, 820, 330, lt * 2 * fast, t);
        for (let i = 0; i < 26; i++) { const t0 = su - 0.2 + rnd(i) * 0.6, p = seg(lt, t0, t0 + 0.5); if (p <= 0 || p >= 1) continue; ctx.save(); ctx.translate(380 + rnd(i + 3) * 320, lerp(80, 760, eio(p))); ctx.rotate(i); ctx.fillStyle = C.white; ctx.fillRect(-14, -14, 28, 28); ctx.restore(); }
        const sw = lt > ho ? eob(seg(lt, ho, ho + 0.3)) : 0;
        if (sw > 0) K.stopwatch(860, 360, 0.42 * sw, (lt - ho) * 8 * fast);
        K.pill('UP TO 3 DAYS', 330, 330, 50, C.ink, C.white, lt > da ? eob(seg(lt, da, da + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + su, 'sparkle', { dur: 0.6, gain: 0.5 }); cue(st + ho, 'tock'); cue(st + ho + 0.3, 'tock'); cue(st + da, 'pop');
  }

  // ── 9a · tempering: cool, then warm ─────────────────────────────────────
  {
    const st = cut(8), co = Wd('cool', 8) - st, wa = Wd('warm', 8) - st;
    add({ id: 'S10', at: st, cam: [540, 820], note: 'chocolate spread on marble, thermometer drops on "cool", rises a bit on "warm"',
      draw(lt, d, t) {
        bg();
        K.slab(500, 900, 760, 460, 0.5 + 0.4 * Math.sin(lt * 4), t);
        const v = lt < co ? 0.85 : lt < wa ? lerp(0.85, 0.3, eio(seg(lt, co, co + 0.35))) : lerp(0.3, 0.5, eio(seg(lt, wa, wa + 0.3)));
        K.thermometer(930, 470, 0.9, v, lt > co && lt < wa ? C.shirt : C.red);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.4, gain: 0.4 }); cue(st + co, 'tock'); cue(st + wa, 'tock');
  }

  // ── 9b · so it snaps and shines ─────────────────────────────────────────
  {
    const st = sub('so', 8), sn = Wd('snaps', 8) - st, sh = Wd('shines', 8) - st;
    add({ id: 'S11', at: st, cam: [540, 760], zoom: 0.12, note: 'bar drops in, SNAP! on "snaps", shine sweep on "shines"',
      draw(lt) {
        bg();
        K.chocBar(540, lerp(-400, 760, eob(seg(lt, 0, 0.3))), 1.25, 0, { snap: lt > sn ? eob(seg(lt, sn, sn + 0.2)) : 0, shine: lt > sh ? seg(lt, sh, sh + 0.6) : -1 });
        if (lt > sn) { K.burst(540, 760, 3, 1 - seg(lt, sn, sn + 0.5)); if (lt < sn + 0.7) bigText('SNAP!', 760, 330, 110, C.white, 0.15, eob(seg(lt, sn, sn + 0.15))); }
        if (lt > sh) for (let i = 0; i < 5; i++) K.star(300 + i * 120, 420 + (i % 2) * 650, 36, Math.sin(seg(lt, sh + i * 0.08, sh + 0.6 + i * 0.08) * Math.PI), C.yellow);
      } });
    cue(st + 0.28, 'thud'); cue(st + sn, 'slam', { gain: 0.6 }); cue(st + sh, 'sparkle', { dur: 0.7 });
  }

  // ── 10 · but here's the twist ───────────────────────────────────────────
  {
    const st = cut(9), tw = Wd('twist', 9) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.1, note: 'hero close-up, finger up, eyes wide on "twist"',
      draw(lt) {
        K.room();
        const w = lt > tw, shake = w ? Math.sin(lt * 70) * 6 * Math.max(0, 1 - (lt - tw) * 2) : 0;
        K.man({ x: 540 + shake, y: 1300, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, 0, 0.3))), finger: 0, eyes: w ? 'wide' : 'n', brow: w ? 1 : 0.4, mouth: w ? 'o' : 'smirk', smirk: !w });
        K.shockLines(540, 640, 300, w ? clamp((lt - tw) * 5) : 0);
      } });
    cue(st, 'whoosh'); cue(st + tw, 'boing', { gain: 0.5 });
  }

  // ── 11 · a raw bean tastes bitter ───────────────────────────────────────
  {
    const st = cut(10), bn = Wd('bean', 10) - st, bi = Wd('bitter', 10) - st;
    add({ id: 'S13', at: st, cam: [540, 760], note: 'hero pops a raw bean in his mouth, face scrunches on "bitter"',
      draw(lt) {
        K.room();
        const up = eio(seg(lt, bn - 0.3, bn + 0.05)), down = eio(seg(lt, bi - 0.2, bi + 0.15)), b = lt > bi;
        const shake = b ? Math.sin(lt * 60) * 7 * Math.max(0, 1 - (lt - bi) * 1.5) : 0;
        K.man({ x: 540 + shake, y: 1260, s: 1.7, arm: K.armPose(K.armPose(K.ARM.down, K.ARM.mouth, up), K.ARM.down, down),
          holding: lt < bn + 0.05 ? (x, y) => K.bean(x, y, 0.8, 0.4, 'raw') : null,
          mouth: b ? 'flat' : lt > bn ? 'chew' : 'smile', chew: Math.abs(Math.sin(lt * 14)), eyes: b ? 'closed' : 'n', brow: b ? 0 : 0.3, frown: b });
        if (b) { K.shockLines(540, 1260 - 350 * 1.7, 290, clamp((lt - bi) * 5)); bigText('BLEH!', 820, 420, 96, C.white, -0.15, eob(seg(lt, bi, bi + 0.15))); }
      } });
    cue(st, 'whoosh'); cue(st + bn + 0.05, 'gulp', { gain: 0.6 }); cue(st + bi, 'boing', { gain: 0.5 });
  }

  // ── 12 · nothing like chocolate at all ──────────────────────────────────
  {
    const st = cut(11), ch = Wd('chocolate', 11) - st;
    add({ id: 'S14', at: st, cam: [540, 760], note: 'raw bean vs chocolate bar, a big red ≠ slams on "chocolate"',
      draw(lt) {
        bg();
        K.bean(290, 760, 5 * eob(seg(lt, 0, 0.3)), 0.2, 'raw');
        K.chocBar(800, 760, 0.62 * eob(seg(lt, 0.15, 0.45)), 0.1);
        if (lt > ch) { const p = eob(seg(lt, ch, ch + 0.2)); bigText('≠', 545, 760, 220, C.red, 0, p); }
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop', { gain: 0.4 }); cue(st + ch, 'slam', { gain: 0.6 });
  }

  // ── 13 · that bar in your hand? it started as a fruit on a tree ─────────
  {
    const st = cut(12), ba = Wd('bar', 12) - st, sa = Wd('started', 12) - st, fr = Wd('fruit', 12) - st;
    add({ id: 'S15', at: st, cam: [540, 880], zoom: 0.08, note: 'hero holds a chocolate bar to camera; on "started… fruit" it turns back into a cacao pod (loops to the hook)',
      draw(lt) {
        K.room();
        const m = eio(seg(lt, sa, fr + 0.1));
        K.man({ x: 540, y: 1130, s: 1.6, arm: K.armPose(K.ARM.down, K.ARM.hold, eio(seg(lt, 0, 0.3))), brow: 0.4, mouth: lt > fr ? 'grin' : 'smirk', smirk: lt <= fr,
          front: () => {
            if (m < 1) K.chocBar(0, -40, 0.42 * (1 - m), 0, { shine: lt > ba ? seg(lt, ba, ba + 0.6) : -1 });
            if (m > 0) K.pod(0, -40, 0.62 * m, Math.PI / 2);
          } });
        if (m > 0 && m < 1) for (let i = 0; i < 6; i++) K.star(540 + Math.cos(i * 1.05) * 260, 1060 + Math.sin(i * 1.05) * 160, 40 * Math.sin(m * Math.PI), 1, C.yellow);
      } });
    cue(st, 'whoosh'); cue(st + ba, 'pop', { gain: 0.4 }); cue(st + sa, 'sparkle', { dur: fr - sa + 0.5 }); cue(st + fr + 0.1, 'boing', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
