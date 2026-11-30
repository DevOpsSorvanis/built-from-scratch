// HOW ARE JEANS MADE?: the shot list (the only file that changes per video, with script.json).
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
  // a polyline sampled into n points (for ropes that change colour along their length)
  const sample = (pts, n) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const len = cum[cum.length - 1], out = []; for (let k = 0; k <= n; k++) { const d = k / n * len; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const f = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); out.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]); } return out; };

  // ── 1 · HOOK: a cotton boll… your jeans? ────────────────────────────────
  {
    const st = cut(0), fl = Wd('fluffy', 0) - st, je = Wd('jeans', 0) - st;
    add({ id: 'S01', at: st, cam: [560, 820], note: 'hero holds a cotton boll, jeans pop in on "jeans"',
      draw(lt) {
        K.room();
        const pulse = lt > fl ? Math.exp(-(lt - fl) * 4) : 0, pop = lt > je ? eob(seg(lt, je, je + 0.25)) : 0;
        K.man({ x: 600, y: 1210, s: 1.2, arm: K.armPose(K.ARM.down, K.ARM.palm, eio(seg(lt, 0, 0.35))), look: pop > 0 ? -1 : 0, brow: pop > 0 ? 0.9 : 0.3,
          mouth: pop > 0 ? 'o' : 'smile', eyes: pop > 0 ? 'wide' : 'n', holding: (x, y) => K.cottonBoll(x + 6, y - 40, 0.55 * (1 + pulse * 0.2)) });
        if (pulse > 0.05) for (let i = 0; i < 4; i++) K.star(950 + Math.cos(i * 1.6) * 110, 960 + Math.sin(i * 1.6) * 80, 24 * pulse, pulse, C.yellow);
        if (pop > 0) { K.jeans(250, 330, 0.5 * pop); bigText('?', 470, 360, 200, C.yellow, 0.15, pop); }
      } });
    cue(st + fl, 'sparkle', { dur: 0.5, gain: 0.5 }); cue(st + je, 'pop'); cue(st + je + 0.05, 'boing', { gain: 0.4 });
  }

  // ── 2 · picked, cleaned, spun into yarn ────────────────────────────────
  {
    const st = cut(1), pk = Wd('picked', 1) - st, cl = Wd('cleaned', 1) - st, sp = Wd('spun', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.08, note: 'boll picked off the plant, seeds pop out on "cleaned", it spins into yarn on a spool',
      draw(lt) {
        bg();
        K.cottonPlant(280, 1200, 1.1);
        K.cottonBoll(115, 804, 0.55); K.cottonBoll(445, 694, 0.55);
        const pick = eio(seg(lt, pk - 0.15, pk + 0.3)), spin = eio(seg(lt, sp - 0.05, sp + 0.7));
        const bx = lerp(280, 620, pick), by = lerp(628, 560, pick) - Math.sin(pick * Math.PI) * 120;
        if (spin < 1) K.cottonBoll(bx, by, lerp(0.55, 1.2, pick) * (1 - spin * 0.85), pick * 0.4);
        if (lt > cl) for (let i = 0; i < 9; i++) { const p = seg(lt, cl + i * 0.03, cl + 0.6 + i * 0.03); if (p <= 0 || p >= 1) continue; const an = -0.5 - rnd(i) * 2.2;
          ell(620 + Math.cos(an) * (80 + p * 340), 560 + Math.sin(an) * (80 + p * 200) + p * p * 500, 13, 9, C.bract, an); }
        if (spin > 0) { line([[bx, by], [820, 840]], C.cotton, 12); line([[bx, by], [820, 840]], C.cottonShade, 3); }
        K.spool(820, 950, 1.1, spin, C.cotton);
        K.tag('YARN', 820, 1180, 820, 1110, 48, spin > 0.6 ? eob(seg(lt, sp + 0.45, sp + 0.75)) : 0);
      } });
    cue(st + pk, 'pop'); cue(st + cl, 'sparkle', { dur: 0.5, gain: 0.5 }); cue(st + sp, 'slide', { dur: 0.7, gain: 0.5 }); cue(st + sp + 0.6, 'pop', { gain: 0.4 });
  }

  // ── 3 · the yarn takes a bath in indigo ────────────────────────────────
  {
    const st = cut(2), ba = Wd('bath', 2) - st, ind = Wd('indigo', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'yarn unwinds from the spool over a roller into a yellow-green indigo vat',
      draw(lt, d, t) {
        bg();
        const feed = eio(seg(lt, 0.1, ba));
        K.spool(200, 420, 0.85, 1 - feed * 0.4);
        const tip = lerp(360, 1060, feed);
        const pts = [[250, 360], [540, 300], [540, Math.max(360, tip)]];
        line([[250, 360], [500, 300]], C.cotton, 22); line([[540, 340], [540, Math.max(340, tip)]], C.cotton, 22);
        K.roller(520, 320, 44);
        K.dyeVat(540, 880, 760, 300, C.vat, t);
        if (lt > ba) for (let i = 0; i < 10; i++) { const p = seg(lt, ba, ba + 0.6); if (p >= 1) break; const an = -Math.PI / 2 + (rnd(i) - 0.5) * 2.2; circle(540 + Math.cos(an) * p * 260, 870 + Math.sin(an) * p * 220 + p * p * 260, 14 * (1 - p), C.vat); }
        K.tag('INDIGO DYE', 800, 560, 760, 860, 50, lt > ind ? eob(seg(lt, ind, ind + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: ba - 0.1, gain: 0.5 }); cue(st + ba, 'plop'); cue(st + ba + 0.1, 'bubbles', { dur: 1.3, gain: 0.5 }); cue(st + ind, 'pop');
  }

  // ── 4a · but here's the weird part ──────────────────────────────────────
  {
    const st = cut(3), we = Wd('weird', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.1, note: 'hero close-up, brows up and eyes wide on "weird"',
      draw(lt) {
        K.room();
        const w = lt > we, shake = w ? Math.sin(lt * 70) * 6 * Math.max(0, 1 - (lt - we) * 2) : 0;
        K.man({ x: 540 + shake, y: 1300, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, 0, 0.35))), finger: 0, eyes: w ? 'wide' : 'n', brow: w ? 1 : 0.4, mouth: w ? 'o' : 'smirk', smirk: !w });
        K.shockLines(540, 640, 300, w ? clamp((lt - we) * 5) : 0);
      } });
    cue(st, 'whoosh'); cue(st + we, 'boing', { gain: 0.5 });
  }

  // ── 4b · it comes out green ─────────────────────────────────────────────
  {
    const st = sub('it', 3), gr = Wd('green', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 700], zoom: 0.12, note: 'the dyed yarn rises out of the vat GREEN, "GREEN?!" on "green"',
      draw(lt, d, t) {
        bg();
        const up = eo(seg(lt, 0, 0.8)), top = lerp(1000, 330, up);
        line([[540, 1100], [540, top]], C.vat, 46); line([[528, 1100], [528, top]], C.vatDark, 8);
        for (let i = 0; i < 6; i++) { const ph = (lt * 1.4 + rnd(i)) % 1, y = lerp(top + 40, 900, ph); circle(540 + (rnd(i + 2) - 0.5) * 40, y, 10 * (1 - ph), C.vat); }
        K.roller(540, top - 40, 50);
        K.dyeVat(540, 980, 700, 260, C.vat, t);
        if (lt > gr) bigText('GREEN?!', 540, 560, 150, C.vat, -0.08, eob(seg(lt, gr, gr + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.7, gain: 0.5 }); cue(st + gr, 'pop'); cue(st + gr + 0.05, 'boing', { gain: 0.4 });
  }

  // ── 5 · turns blue when it hits the air ────────────────────────────────
  {
    const st = cut(4), bl = Wd('blue', 4) - st, ai = Wd('air', 4) - st;
    const path = sample([[260, 1100], [260, 360], [820, 360], [820, 1100]], 120);
    add({ id: 'S06', at: st, cam: [540, 700], note: 'yarn loops through the air over rollers; blue spreads along it from "blue", air swirls on "air"',
      draw(lt, d, t) {
        bg();
        const front = clamp(seg(lt, bl - 0.35, bl + 0.9));         // how much of the rope (from the vat outward) has turned
        for (let k = 0; k < path.length - 1; k++) { const u = k / (path.length - 1); line([path[k], path[k + 1]], u < front ? C.indigo : C.vat, 40); }
        for (let k = 0; k < path.length - 1; k += 6) { const q = path[(k + Math.floor(lt * 30)) % (path.length - 1)]; circle(q[0], q[1], 5, C.white); }
        K.roller(260, 360, 48); K.roller(820, 360, 48);
        K.dyeVat(260, 1060, 300, 160, C.vat, t);
        ctx.fillStyle = C.metalDark; rr(680, 1040, 280, 180, 24); ctx.fill();
        if (lt > ai) { ctx.save(); ctx.globalAlpha = clamp((lt - ai) * 4); ctx.strokeStyle = C.sky; ctx.lineWidth = 14; ctx.lineCap = 'round';
          for (let i = 0; i < 4; i++) { const y = 520 + i * 130, ox = ((lt - ai) * 500 + i * 140) % 700; ctx.beginPath(); ctx.moveTo(320 + ox, y); ctx.quadraticCurveTo(380 + ox, y - 60, 440 + ox, y); ctx.quadraticCurveTo(480 + ox, y + 40, 520 + ox, y - 10); ctx.stroke(); }
          ctx.restore(); K.pill('AIR', 540, 240, 56, C.ink, C.white, eob(seg(lt, ai, ai + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + bl - 0.3, 'sparkle', { dur: 1.1 }); cue(st + ai, 'whoosh', { gain: 0.6 });
  }

  // ── 6 · dipped again and again ──────────────────────────────────────────
  {
    const st = cut(5), dp = Wd('dipped', 5) - st, dk = Wd('darker', 5) - st;
    const VX = [210, 540, 870], SH = [C.vat, C.fade, C.indigoLight, C.indigoDark];
    const pts = [[-100, 640]]; VX.forEach((x) => { pts.push([x - 70, 640], [x - 40, 1080], [x + 40, 1080], [x + 70, 640]); }); pts.push([1200, 640]);
    const path = sample(pts, 200), dips = [dp, (dp + dk) / 2, dk];
    add({ id: 'S07', at: st, cam: [540, 760], note: 'yarn dips through three vats, getting darker after each; shade chips pop on each dip',
      draw(lt, d, t) {
        bg();
        for (let k = 0; k < path.length - 1; k++) { const x = path[k][0]; let v = 0; VX.forEach((vx, i) => { if (x > vx + 40) v = i + 1; }); line([path[k], path[k + 1]], SH[v], 34); }
        for (let k = 0; k < path.length - 1; k += 8) { const q = path[(k + Math.floor(lt * 40)) % (path.length - 1)]; circle(q[0], q[1], 4, C.white); }
        VX.forEach((x) => { K.roller(x - 70, 620, 34); K.roller(x + 70, 620, 34); K.dyeVat(x, 960, 250, 200, C.vat, t + x); });
        dips.forEach((tp, i) => { const s = lt > tp ? eob(seg(lt, tp, tp + 0.25)) : 0; if (s <= 0) return; ctx.save(); ctx.translate(VX[i], 380); ctx.scale(s, s); rr(-90, -90, 180, 180, 26); ctx.fillStyle = C.ink; ctx.fill(); rr(-76, -76, 152, 152, 18); ctx.fillStyle = SH[i + 1]; ctx.fill(); ctx.restore(); });
      } });
    cue(st, 'whoosh'); dips.forEach((tp) => { cue(st + tp, 'plop'); cue(st + tp + 0.05, 'pop', { gain: 0.4 }); });
  }

  // ── 7 · blue threads woven across plain white ones ──────────────────────
  {
    const st = cut(6), bl = Wd('blue', 6) - st, wo = Wd('woven', 6) - st, wh = Wd('white', 6) - st, d7 = cut(7) - st;
    const X0 = 150, NW = 16, SP = 50, Y0 = 380, NR = 22, RH = 34;
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.1, note: 'loom: blue warp threads, a shuttle weaves white weft rows in a twill (blue dominant)',
      draw(lt) {
        bg();
        const rows = Math.floor(clamp(seg(lt, wo - 0.2, d7 - 0.1)) * NR);
        for (let c = 0; c < NW; c++) line([[X0 + c * SP, 300], [X0 + c * SP, 1170]], C.indigo, 34);
        for (let r = 0; r < rows; r++) { const y = Y0 + r * RH; rr(X0 - 30, y - 14, (NW - 1) * SP + 60, 28, 12); ctx.fillStyle = C.cotton; ctx.fill(); ctx.fillStyle = C.cottonShade; ctx.fillRect(X0 - 30, y + 8, (NW - 1) * SP + 60, 6);
          for (let c = 0; c < NW; c++) if ((c + r) % 3 !== 0) { rr(X0 + c * SP - 17, y - 17, 34, 34, 6); ctx.fillStyle = C.indigo; ctx.fill(); rr(X0 + c * SP - 17, y - 17, 10, 34, 4); ctx.fillStyle = C.indigoLight; ctx.fill(); } }
        if (rows < NR && lt > wo - 0.2) { const y = Y0 + rows * RH, ph = (lt * 7) % 1, dir = rows % 2 ? -1 : 1, sx = dir > 0 ? lerp(100, 980, ph) : lerp(980, 100, ph);
          line([[dir > 0 ? 100 : 980, y], [sx, y]], C.cotton, 22); ctx.save(); ctx.translate(sx, y); ctx.beginPath(); ctx.ellipse(0, 0, 70, 22, 0, 0, Math.PI * 2); ctx.fillStyle = C.pot; ctx.fill(); ell(0, 0, 40, 9, '#A85E3A'); ctx.restore(); }
        K.tag('BLUE', 340, 230, 350, 300, 50, lt > bl ? eob(seg(lt, bl, bl + 0.3)) : 0);
        K.tag('WHITE', 760, 230, 760, Y0 + 2 * RH, 50, lt > wh ? eob(seg(lt, wh, wh + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); for (let k = 0; k < 8; k++) cue(st + wo + k * 0.36, 'tock', { gain: 0.35 }); cue(st + bl, 'pop', { gain: 0.5 }); cue(st + wh, 'pop', { gain: 0.5 });
  }

  // ── 8 · why the inside is lighter (jeans flip inside out) ──────────────
  {
    const st = cut(7), ins = Wd('inside', 7) - st, li = Wd('lighter', 7) - st;
    add({ id: 'S09', at: st, cam: [540, 740], note: 'jeans flip over on "inside": the inside is pale',
      draw(lt) {
        bg();
        const p = eio(seg(lt, ins - 0.2, ins + 0.3)), sx = Math.cos(p * Math.PI);
        ctx.save(); ctx.translate(540, 0); ctx.scale(Math.max(0.02, Math.abs(sx)), 1); ctx.translate(-540, 0);
        K.jeans(540, 400, 1, { inside: p > 0.5 }); ctx.restore();
        K.pill(p > 0.5 ? 'INSIDE' : 'OUTSIDE', 540, 290, 54, C.ink, C.white, lt < 0.3 ? eob(seg(lt, 0, 0.3)) : Math.abs(sx));
        if (lt > li) for (let i = 0; i < 5; i++) K.star(320 + i * 110, 600 + (i % 2) * 200, 30, Math.sin(seg(lt, li + i * 0.08, li + 0.6 + i * 0.08) * Math.PI), C.yellow);
      } });
    cue(st, 'whoosh'); cue(st + ins - 0.2, 'zip', { gain: 0.6 }); cue(st + li, 'sparkle', { dur: 0.6 });
  }

  // ── 9 · cut, sewn, punched with rivets ──────────────────────────────────
  {
    const st = cut(8), cu = Wd('cut', 8) - st, se = Wd('sewn', 8) - st, pu = Wd('punched', 8) - st, ri = Wd('rivets', 8) - st;
    const outline = [[-220, 0], [220, 0], [240, 690], [40, 690], [0, 210], [-40, 690], [-240, 690], [-220, 0]].map(([x, y]) => [540 + x, 400 + y]);
    const cutPath = sample(outline, 120);
    add({ id: 'S10', at: st, cam: [540, 760], note: 'scissors cut the jeans shape from denim, it becomes sewn jeans on "sewn", rivets punch in on "punched…rivets"',
      draw(lt) {
        bg();
        const sewn = lt > se - 0.1;
        if (!sewn) {
          K.swatch(540, 740, 860, 860, 'out');
          ctx.setLineDash([22, 16]); ctx.beginPath(); outline.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.strokeStyle = C.white; ctx.lineWidth = 7; ctx.stroke(); ctx.setLineDash([]);
          const u = clamp(seg(lt, 0.15, se - 0.15)), q = cutPath[Math.floor(u * (cutPath.length - 1))], q2 = cutPath[Math.min(cutPath.length - 1, Math.floor(u * (cutPath.length - 1)) + 1)];
          line(cutPath.slice(0, Math.floor(u * (cutPath.length - 1)) + 1), C.yellow, 8);
          K.scissors(q[0], q[1], 0.9, 0.5 + 0.5 * Math.abs(Math.sin(lt * 14)), Math.atan2(q2[1] - q[1], q2[0] - q[0]));
        } else {
          const pop = eob(seg(lt, se - 0.1, se + 0.15)), rv = (i) => seg(lt, pu + i * 0.25, pu + i * 0.25 + 0.12);
          K.jeans(540, 400, pop);
          [[-200, 56], [200, 56], [-100, 150], [100, 150]].forEach(([rx, ry], i) => { const p = rv(i); if (p > 0) { K.rivet(540 + rx, 400 + ry, lerp(2.4, 0.95, eo(p))); if (p < 1) K.burst(540 + rx, 400 + ry, 0.9, 1 - p); } });
          const needle = lt < pu - 0.1 ? Math.abs(Math.sin(lt * 20)) : 0;
          if (lt < pu - 0.1) { rr(500, 200, 80, 220 + needle * 30, 10); ctx.fillStyle = C.metalDark; ctx.fill(); line([[540, 420 + needle * 30], [540, 470 + needle * 30]], C.metalLight, 8); }
        }
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'slide', { dur: se - 0.35, gain: 0.5 }); cue(st + se, 'pop'); cue(st + se + 0.1, 'bubbles', { dur: pu - se - 0.3, gain: 0.3 });
    for (let i = 0; i < 4; i++) cue(st + pu + i * 0.25, 'thud', { gain: 0.6 }); void ri;
  }

  // ── 10a · an idea from 1873 ─────────────────────────────────────────────
  {
    const st = cut(9), ei = Wd('eighteen', 9) - st;
    add({ id: 'S11', at: st, cam: [540, 760], note: 'a big copper rivet spins in; an old patent card drops with 1873 on "eighteen"',
      draw(lt) {
        bg();
        const card = lt > ei - 0.1 ? eob(seg(lt, ei - 0.1, ei + 0.3)) : 0;
        if (card > 0) { ctx.save(); ctx.translate(540, lerp(-500, 720, card)); ctx.rotate(-0.05);
          rr(-330, -380, 660, 760, 24); ctx.fillStyle = C.sandLight; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.sandShade; ctx.stroke();
          ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.font = '900 70px Inter'; ctx.letterSpacing = '6px'; ctx.fillText('PATENT', 0, -260); ctx.letterSpacing = '0px';
          ctx.font = '900 210px Inter'; ctx.fillText('1873', 0, -40);
          for (let k = 0; k < 4; k++) { rr(-240, 40 + k * 50, 480 - (k % 2) * 120, 18, 9); ctx.fillStyle = C.sandShade; ctx.fill(); }
          K.rivet(220, 270, 3.0);
          ctx.restore(); }
        else { const s = eob(seg(lt, 0, 0.35)); ctx.save(); ctx.translate(540, 720); ctx.rotate(lt * 2); K.rivet(0, 0, 9 * s); ctx.restore(); }
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.5 }); cue(st + ei + 0.2, 'thud');
  }

  // ── 10b · to stop pockets ripping ───────────────────────────────────────
  {
    const st = sub('stop', 9), rp = Wd('ripping', 9) - st, slam = rp + 0.12;
    add({ id: 'S12', at: st, cam: [540, 740], zoom: 0.1, note: 'pocket corner close-up: a red rip starts, a rivet slams in and stops it',
      draw(lt) {
        bg();
        K.swatch(540, 760, 900, 860, 'out');
        ctx.setLineDash([22, 14]); ctx.strokeStyle = C.stitch; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(160, 420); ctx.quadraticCurveTo(420, 440, 520, 700); ctx.lineTo(560, 1120); ctx.stroke(); ctx.setLineDash([]);
        const grow = clamp(seg(lt, 0.15, slam)) * (lt > slam ? 0.55 : 1), fadeR = lt > slam ? 1 - seg(lt, slam + 0.2, slam + 0.5) : 1;
        if (grow > 0 && fadeR > 0) { ctx.save(); ctx.globalAlpha = fadeR; const pts = []; for (let i = 0; i <= 10 * grow; i++) pts.push([520 + i * 34, 700 + (i % 2 ? -22 : 22) + i * 10]); line(pts, C.red, 16); ctx.restore(); }
        if (lt > slam) { const p = seg(lt, slam, slam + 0.14); K.rivet(520, 700, lerp(6, 2.6, eo(p))); K.burst(520, 700, 2.4, 1 - seg(lt, slam, slam + 0.5)); }
      } });
    cue(st + 0.15, 'slide', { dur: slam - 0.2, gain: 0.4 }); cue(st + slam, 'slam');
  }

  // ── 11 · the dye never reaches the middle of each thread ────────────────
  {
    const st = cut(10), mi = Wd('middle', 10) - st, th = Wd('thread', 10) - st;
    add({ id: 'S13', at: st, cam: [540, 760], zoom: 0.1, note: 'a cut thread end-on: blue outside, WHITE CORE tag on "middle"',
      draw(lt) {
        bg();
        const z = eo(seg(lt, 0, 0.5));
        line([[-200, 760], [540, 760]], C.indigo, lerp(60, 520, z) * 0.98);
        ctx.save(); ctx.globalAlpha = 0.4; line([[-200, 760 - lerp(20, 170, z)], [540, 760 - lerp(20, 170, z)]], C.indigoLight, lerp(8, 40, z)); ctx.restore();
        K.threadSection(540, 760, lerp(40, 260, z));
        const core = lt > mi ? eob(seg(lt, mi, mi + 0.3)) : 0;
        if (core > 0) { ctx.beginPath(); ctx.arc(540, 760, 130 + 10 * Math.sin(lt * 8), 0, Math.PI * 2); ctx.lineWidth = 12; ctx.strokeStyle = C.yellow; ctx.globalAlpha = clamp(core); ctx.stroke(); ctx.globalAlpha = 1; }
        K.tag('WHITE CORE', 540, 330, 540, 640, 56, core);
        K.tag('BLUE OUTSIDE', 760, 1150, 760, 940, 46, lt > th ? eob(seg(lt, th, th + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.45, gain: 0.5 }); cue(st + mi, 'pop'); cue(st + th, 'pop', { gain: 0.5 });
  }

  // ── 12 · so when your jeans fade ────────────────────────────────────────
  {
    const st = cut(11), fa = Wd('fade', 11) - st;
    add({ id: 'S14', at: st, cam: [540, 760], zoom: 0.08, note: 'new dark jeans, fade patches bloom on thighs and knees on "fade"',
      draw(lt) {
        bg();
        const f = eio(seg(lt, fa - 0.3, fa + 0.5));
        K.jeans(540, 400, 1, { fade: f, rivets: 1 });
        if (f > 0.2) for (let i = 0; i < 4; i++) K.star([255, 825, 255, 825][i], [560, 560, 840, 840][i], 34, Math.sin(seg(lt, fa + i * 0.06, fa + 0.6 + i * 0.06) * Math.PI), C.white);
      } });
    cue(st, 'whoosh'); cue(st + fa - 0.3, 'sparkle', { dur: 0.9 });
  }

  // ── 13 · the white cotton peeking through (loops to the hook) ──────────
  {
    const st = cut(12), wh = Wd('white', 12) - st, co = Wd('cotton', 12) - st, pe = Wd('peeking', 12) - st;
    add({ id: 'S15', at: st, cam: [540, 820], zoom: 0.1, note: 'hero in faded jeans, a cotton boll pops into his hand on "cotton", smirk to camera',
      draw(lt) {
        K.room();
        const boll = lt > co ? eob(seg(lt, co, co + 0.3)) : 0;
        K.man({ x: 540, y: 760, s: 0.85, pants: C.indigo, pantsShade: C.indigoDark, fade: eio(seg(lt, 0, wh + 0.2)) * 0.6 + 0.4,
          arm: K.armPose(K.ARM.down, K.ARM.palm, eio(seg(lt, co - 0.3, co))), mouth: lt > pe ? 'grin' : 'smirk', smirk: lt <= pe, brow: 0.4,
          holding: boll > 0 ? (x, y) => K.cottonBoll(x + 6, y - 40, 0.55 * boll) : null });
        if (lt > pe) for (let i = 0; i < 4; i++) K.star([420, 660, 420, 660][i], [1000, 1000, 1140, 1140][i], 26, Math.sin(seg(lt, pe + i * 0.08, pe + 0.7 + i * 0.08) * Math.PI), C.white);
      } });
    cue(st, 'whoosh'); cue(st + co, 'pop'); cue(st + pe, 'sparkle', { dur: 0.8 });
  }

  return { shots: S, cues: CUES };
}
