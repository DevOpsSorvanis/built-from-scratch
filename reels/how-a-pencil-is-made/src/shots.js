// HOW IS A PENCIL MADE?: the shot list (the only file that changes per video, with script.json).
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
  const GROOVES = [62, 126, 190, 254, 318, 382];                     // groove y offsets in a 444-px slat
  const SL = { x: 140, y: 540, w: 800, h: 444 };

  // ── 1 · HOOK: what's inside your pencil? (x-ray lens) ───────────────────
  {
    const st = cut(0), ins = Wd('inside', 0) - st;
    add({ id: 'S01', at: st, cam: [640, 760], note: 'hero holds up a pencil, x-ray lens slides over it on "inside"',
      draw(lt) {
        K.room();
        const up = eio(seg(lt, 0, 0.35)), arm = K.armPose(K.ARM.down, K.ARM.point, up);
        const s = 1.25, hx = 520 + arm.h[0] * s, hy = 1200 + arm.h[1] * s;
        K.man({ x: 520, y: 1200, s, arm, look: 1, brow: lt > ins ? 0.9 : 0.3, mouth: lt > ins ? 'o' : 'smile' });
        const px = hx - 10, py = hy - 220;
        K.pencil(px, py, 480, -Math.PI / 2);
        const m = eo(seg(lt, ins - 0.35, ins + 0.1));
        if (m > 0) { const mx = lerp(1300, px, m), my = lerp(260, py - 190, m);
          K.magnifier(mx, my, 160, () => { ctx.fillStyle = C.navy; ctx.fillRect(mx - 170, my - 170, 340, 340); K.pencil(px, py, 480, -Math.PI / 2, { xray: true }); }); }
      } });
    cue(st + ins - 0.35, 'slide', { dur: 0.45, gain: 0.5 }); cue(st + ins + 0.1, 'pop');
  }

  // ── 2a · it's not lead (red X) ─────────────────────────────────────────
  {
    const st = cut(1), le = Wd('lead', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 780], note: 'Pb LEAD tile drops, red X slams on "lead"',
      draw(lt) {
        bg();
        const slam = le + 0.12, shake = lt > slam ? Math.sin(lt * 90) * 16 * Math.max(0, 1 - (lt - slam) * 4) : 0;
        ctx.save(); ctx.translate(shake, 0);
        const drop = eob(seg(lt, 0, 0.4));
        K.elementTile(540, lerp(-300, 780, drop), 1.3, 'Pb', '82', 'LEAD', lerp(-0.2, -0.04, drop));
        if (lt > slam) { const p = seg(lt, slam, slam + 0.2); K.redX(540, 780, lerp(1.9, 1, eo(p)), clamp(p * 3)); }
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.38, 'thud'); cue(st + le + 0.18, 'slam');
  }

  // ── 2b · it's graphite, a form of carbon ───────────────────────────────
  {
    const st = sub('graphite', 1), ca = Wd('carbon', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'shiny graphite lump lands, CARBON tile pops on "carbon"',
      draw(lt) {
        bg();
        const land = eob(seg(lt, 0, 0.35));
        K.lump(540, lerp(380, 860, land), 2.0, Math.sin(lt * 1.3) * 0.06);
        for (let i = 0; i < 4; i++) K.star(400 + i * 100, 760 + (i % 2) * 140, 26, Math.sin(seg(lt, 0.4 + i * 0.15, 1.0 + i * 0.15) * Math.PI), C.white);
        K.pill('GRAPHITE', 540, 1140, 56, C.ink, C.white, eob(seg(lt, 0.15, 0.4)));
        if (lt > ca) K.elementTile(820, 430, 0.62 * eob(seg(lt, ca, ca + 0.3)), 'C', '6', 'CARBON', 0.08);
      } });
    cue(st + 0.32, 'thud'); cue(st + 0.4, 'sparkle', { dur: 0.6, gain: 0.5 }); cue(st + ca, 'pop');
  }

  // ── 3 · ground into powder, mixed with clay ────────────────────────────
  {
    const st = cut(2), gr = Wd('ground', 2) - st, mx = Wd('mixed', 2) - st, cl = Wd('clay', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 800], note: 'lump crushed between rollers into powder; clay slides in, piles swirl into grey paste on "clay"',
      draw(lt, d) {
        bg();
        const fall = seg(lt, 0, gr + 0.2), crush = seg(lt, gr, gr + 0.8);
        for (const sd of [-1, 1]) { circle(540 + sd * 105, 520, 100, C.metalDark); circle(540 + sd * 105, 520, 86, C.metal);
          ctx.save(); ctx.translate(540 + sd * 105, 520); ctx.rotate(-sd * lt * 8); ctx.fillStyle = C.metalDark; for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-6, -80, 12, 40); } ctx.restore(); }
        if (crush < 1) K.lump(540, lerp(140, 420, eio(fall)), 0.9 * (1 - crush * 0.8), lt * 2);
        if (crush > 0 && crush < 1) for (let i = 0; i < 30; i++) { const ph = (lt * 2 + rnd(i)) % 1; circle(540 + (rnd(i + 3) - 0.5) * 60, 620 + ph * 340, 7, C.graphite); }
        const merge = eio(seg(lt, cl - 0.1, cl + 0.35)), clayIn = eo(seg(lt, mx - 0.1, mx + 0.35));
        const gx = lerp(420, 540, merge), cx = lerp(1350, 660, clayIn) - 120 * merge * clayIn;
        if (merge < 1) { K.pile(gx, 1060, 1.0, crush * (1 - merge * 0.3), [C.graphite, C.chipTop, C.graphiteLight]); K.pile(cx, 1060, 0.9, clayIn > 0 ? 1 - merge * 0.3 : 0, [C.clay, C.clayShade, C.white]); }
        if (merge > 0) { ctx.save(); ctx.globalAlpha = merge; K.pile(540, 1060, 1.25, merge, [C.paste, C.graphite, C.clay]);
          ctx.strokeStyle = C.clay; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(540, 990, 60, lt * 6, lt * 6 + 3.5); ctx.stroke(); ctx.restore(); }
      } });
    cue(st, 'whoosh'); cue(st + gr, 'sizzle', { dur: 0.8, gain: 0.45 }); cue(st + mx, 'slide', { dur: 0.4, gain: 0.5 }); cue(st + cl, 'plop');
  }

  // ── 4 · more clay = harder, more graphite = darker ─────────────────────
  {
    const st = cut(3), ha = Wd('harder', 3) - st, da = Wd('darker', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'on paper: 2H pencil draws a pale line ("harder"), 6B draws a dark line ("darker")',
      draw(lt) {
        bg();
        rr(110, 330, 860, 860, 20); ctx.fillStyle = C.paper; ctx.fill();
        const rows = [{ y: 560, t0: 0.1, t1: ha, col: C.lineInk, w: 10, lab: '2H', at: ha }, { y: 960, t0: ha + 0.5, t1: da, col: C.chipBlack, w: 26, lab: '6B', at: da }];
        for (const r of rows) {
          const p = eio(seg(lt, r.t0, r.t1)); if (lt < r.t0 - 0.3) continue;
          const tipX = lerp(220, 860, p), tipY = r.y + Math.sin(p * 18) * 10;
          if (p > 0) { ctx.beginPath(); for (let k = 0; k <= 40; k++) { const q = k / 40 * p, xx = lerp(220, 860, q), yy = r.y + Math.sin(q * 18) * 10; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.strokeStyle = r.col; ctx.lineWidth = r.w; ctx.lineCap = 'round'; ctx.stroke(); }
          const len = 520, ang = 2.3; K.pencil(tipX - Math.cos(ang) * len / 2, tipY - Math.sin(ang) * len / 2, len, ang, { lead: r.col === C.lineInk ? C.graphiteLight : C.chipBlack });
          K.pill(r.lab, 220, r.y - 120, 60, C.ink, C.white, lt > r.at ? eob(seg(lt, r.at, r.at + 0.3)) : 0);
        }
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: ha - 0.1, gain: 0.4 }); cue(st + ha, 'pop'); cue(st + ha + 0.5, 'slide', { dur: da - ha - 0.5, gain: 0.5 }); cue(st + da, 'pop');
  }

  // ── 5 · squeezed into thin strings ─────────────────────────────────────
  {
    const st = cut(4), sq = Wd('squeezed', 4) - st, str = Wd('strings', 4) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'press squeezes paste out as thin strings, blade chops them on "strings"',
      draw(lt) {
        bg();
        const push = eio(seg(lt, sq - 0.3, str + 0.3));
        rr(40, 520, 360, 420, 30); ctx.fillStyle = C.metal; ctx.fill(); rr(70, 560, 300, 340, 18); ctx.fillStyle = C.paste; ctx.fill();
        rr(lerp(-200, 120, push), 560, 60, 340, 12); ctx.fillStyle = C.metalDark; ctx.fill(); ctx.fillStyle = C.chipTop; ctx.fillRect(-300, 715, lerp(-100, 220, push) + 300, 30);
        rr(390, 640, 70, 180, 14); ctx.fillStyle = C.metalDark; ctx.fill();
        const chop = lt > str, cx = 760;
        for (const [k, yy] of [[0, 670], [1, 730], [2, 790]]) {
          const end = lerp(460, 1250, eo(seg(lt, sq - 0.1 + k * 0.05, str + 0.6)));
          if (!chop) K.leadRod(460, end, yy, 16);
          else { const gap = eo(seg(lt, str, str + 0.3)) * 40; K.leadRod(460, cx - gap / 2, yy, 16); K.leadRod(cx + gap / 2, end, yy, 16); }
        }
        const by = chop ? lerp(500, 880, eo(seg(lt, str - 0.05, str + 0.12))) - 380 * seg(lt, str + 0.15, str + 0.4) : 500;
        ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 14, by - 120); ctx.lineTo(cx + 14, by - 120); ctx.lineTo(cx + 14, by + 30); ctx.lineTo(cx, by + 60); ctx.lineTo(cx - 14, by + 30); ctx.closePath(); ctx.fillStyle = C.metalLight; ctx.fill(); ctx.restore();
        rr(cx - 40, by - 220, 80, 110, 14); ctx.fillStyle = C.chipTop; ctx.fill();
      } });
    cue(st, 'whoosh'); cue(st + sq - 0.3, 'slide', { dur: 1.2, gain: 0.5 }); cue(st + str, 'zip', { gain: 0.6 });
  }

  // ── 6 · baked hard in a super hot kiln ─────────────────────────────────
  {
    const st = cut(5), bk = Wd('baked', 5) - st, ki = Wd('kiln', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'rack of leads inside a glowing kiln, heat rises on "baked"',
      draw(lt, d, t) {
        bg();
        const heat = seg(lt, bk - 0.1, ki);
        for (let i = 0; i < 7; i++) K.leadRod(260, 820, 640 + i * 52, 16, heat);
        K.oven(540, 760, 720, 560, heat, t);
        if (lt > ki) for (let i = 0; i < 5; i++) K.star(300 + i * 120, 600 + (i % 2) * 280, 30, Math.sin(seg(lt, ki + i * 0.06, ki + 0.5 + i * 0.06) * Math.PI), C.yellow);
      } });
    cue(st, 'whoosh'); cue(st + bk, 'sizzle', { dur: ki - bk + 0.5, gain: 0.6 }); cue(st + ki, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 7 · cedar cut into grooved slats ───────────────────────────────────
  {
    const st = cut(6), ce = Wd('cedar', 6) - st, gv = Wd('grooved', 6) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'cedar slat drops, INCENSE CEDAR tag on "cedar", gang cutter runs six grooves',
      draw(lt) {
        bg();
        const drop = eob(seg(lt, 0, 0.35)), c = eio(seg(lt, gv - 0.6, gv + 0.5));
        ctx.save(); ctx.translate(0, lerp(-900, 0, drop)); K.slat(SL.x, SL.y, SL.w, SL.h, GROOVES, c); ctx.restore();
        if (c > 0 && c < 1) { const x = SL.x + SL.w * c; rr(x - 26, SL.y - 40, 52, SL.h + 80, 14); ctx.fillStyle = C.chipTop; ctx.fill();
          for (const g of GROOVES) K.millBit(x, SL.y + g, 22, lt * 30);
          for (let i = 0; i < 14; i++) { const ph = (lt * 3 + rnd(i)) % 1; circle(x - 40 - ph * 200, SL.y + GROOVES[i % 6] - 30 + rnd(i + 4) * 60 - ph * 80, 7 * (1 - ph), C.woodLight); } }
        if (lt > ce) { K.cedarTree(220, 470, 0.7 * eob(seg(lt, ce, ce + 0.3))); K.pill('INCENSE CEDAR', 640, 400, 52, C.ink, C.white, eob(seg(lt, ce, ce + 0.3))); }
      } });
    cue(st + 0.33, 'thud'); cue(st + ce, 'pop'); cue(st + gv - 0.6, 'slide', { dur: 1.1, gain: 0.5 });
  }

  // ── 8 · leads go in, second slat glued on top ──────────────────────────
  {
    const st = cut(7), inn = Wd('in', 7) - st, se = Wd('second', 7) - st, tp = Wd('top', 7) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'leads drop into the grooves on "in", glue lines, second slat lands on "top"',
      draw(lt) {
        bg();
        K.slat(SL.x, SL.y, SL.w, SL.h, GROOVES, 1);
        GROOVES.forEach((g, i) => { const p = eob(seg(lt, inn - 0.45 + i * 0.06, inn - 0.1 + i * 0.06)); if (p <= 0) return; ctx.save(); ctx.translate(0, (1 - p) * -700); K.leadRod(SL.x + 20, SL.x + SL.w - 20, SL.y + g, 18); ctx.restore(); });
        const glue = seg(lt, inn + 0.2, se); if (glue > 0) [31, 94, 158, 222, 286, 350, 413].forEach((g) => line([[SL.x + 20, SL.y + g], [SL.x + 20 + (SL.w - 40) * glue, SL.y + g]], C.white, 8));
        const lid = eo(seg(lt, se - 0.1, tp));
        if (lid > 0) { ctx.save(); ctx.translate(lerp(1100, -18, lid), -22); K.slat(SL.x, SL.y, SL.w, SL.h, [], 0, 1); ctx.restore(); }
        if (lt > tp) K.burst(540, SL.y - 40, 2.6, 1 - seg(lt, tp, tp + 0.5));
      } });
    cue(st, 'whoosh'); cue(st + inn, 'thud', { gain: 0.6 }); cue(st + inn + 0.2, 'slide', { dur: 0.6, gain: 0.35 }); cue(st + se, 'slide', { dur: tp - se, gain: 0.5 }); cue(st + tp, 'slam', { gain: 0.6 });
  }

  // ── 9 · the sandwich is sliced into pencils ────────────────────────────
  {
    const st = cut(8), sl = Wd('sliced', 8) - st, pc = Wd('pencils', 8) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'saw cuts the slat sandwich into six strips, they spread apart and become bare pencils on "pencils"',
      draw(lt) {
        bg();
        const c = eio(seg(lt, sl - 0.55, sl + 0.15)), spread = eo(seg(lt, sl + 0.15, pc)), become = seg(lt, pc - 0.1, pc + 0.15);
        const sx = SL.x - 18, sy = SL.y - 22, pitch = SL.h / 6;
        for (let i = 0; i < 6; i++) {
          const dy = (i - 2.5) * spread * 46, y = sy + i * pitch + dy;
          if (become < 1) { ctx.save(); ctx.beginPath(); ctx.rect(-300, y, W + 600, pitch - (spread > 0 ? 4 : 0)); ctx.clip(); ctx.translate(0, dy); K.slat(SL.x, SL.y, SL.w, SL.h, [], 0, 1); ctx.translate(-18, -22); K.slat(SL.x, SL.y, SL.w, SL.h, [], 0); ctx.restore(); }
          if (become > 0) { ctx.save(); ctx.globalAlpha = become; K.pencil(540 - 18, y + pitch / 2 - 2, SL.w, 0, { paint: null, sharp: false, ferrule: 0 }); ctx.restore(); }
        }
        if (c > 0 && c < 1) { const x = sx + SL.w * c; for (let i = 1; i < 6; i++) line([[sx, sy + i * pitch], [x, sy + i * pitch]], C.woodDark, 6);
          circle(x, sy + SL.h / 2, 300, C.metalDark); circle(x, sy + SL.h / 2, 270, C.metal); ctx.save(); ctx.translate(x, sy + SL.h / 2); ctx.rotate(lt * 20); for (let k = 0; k < 24; k++) { ctx.rotate(Math.PI / 12); ctx.fillStyle = C.metalDark; ctx.fillRect(-8, -300, 16, 34); } ctx.restore(); circle(x, sy + SL.h / 2, 40, C.chipTop); }
        else if (c < 1) {} else for (let i = 1; i < 6 && spread === 0; i++) line([[sx, sy + i * pitch], [sx + SL.w, sy + i * pitch]], C.woodDark, 6);
      } });
    cue(st, 'whoosh'); cue(st + sl - 0.55, 'slide', { dur: 0.7, gain: 0.6 }); cue(st + sl + 0.15, 'zip', { gain: 0.5 }); cue(st + pc, 'pop');
  }

  // ── 10 · painted, metal band, eraser ───────────────────────────────────
  {
    const st = cut(9), pa = Wd('painted', 9) - st, ba = Wd('band', 9) - st, er = Wd('eraser', 9) - st;
    add({ id: 'S11', at: st, cam: [540, 760], zoom: 0.1, note: 'one big pencil: yellow paint sweeps on, metal band slides on "band", eraser pops on "eraser"',
      draw(lt) {
        bg();
        const pk = eio(seg(lt, Math.max(0.05, pa - 0.05), pa + 0.7));
        ctx.save(); ctx.translate(620, 760); ctx.rotate(-0.3); ctx.scale(1.55, 1.55);       // one BIG pencil, on a slight diagonal
        K.pencil(0, 0, 460, 0, { paintK: pk, sharp: false, ferrule: seg(lt, ba - 0.3, ba + 0.05), eraser: lt > er ? seg(lt, er, er + 0.25) : 0 });
        if (pk > 0 && pk < 1) { const x = -230 + 460 * pk; for (let i = 0; i < 6; i++) { const ph = (lt * 4 + rnd(i)) % 1; circle(x + 14 + ph * 40, -50 + rnd(i + 2) * 100, 7 * (1 - ph), C.yellow); } }
        if (lt > er) K.burst(-330, 0, 1.1, 1 - seg(lt, er, er + 0.45));
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + pa, 'slide', { dur: 0.7, gain: 0.5 }); cue(st + ba + 0.05, 'thud', { gain: 0.6 }); cue(st + er, 'pop'); cue(st + er + 0.05, 'boing', { gain: 0.35 });
  }

  // ── 11 · but here's the crazy part ─────────────────────────────────────
  {
    const st = cut(10), cr = Wd('crazy', 10) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.1, note: 'hero close-up raises a finger, eyes wide on "crazy"',
      draw(lt) {
        K.room();
        const w = lt > cr, shake = w ? Math.sin(lt * 70) * 6 * Math.max(0, 1 - (lt - cr) * 2) : 0;
        K.man({ x: 540 + shake, y: 1300, s: 1.9, arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, 0, 0.35))), finger: 0, eyes: w ? 'wide' : 'n', brow: w ? 1 : 0.4, mouth: w ? 'o' : 'smirk', smirk: !w });
        K.shockLines(540, 640, 300, w ? clamp((lt - cr) * 5) : 0);
      } });
    cue(st, 'whoosh'); cue(st + cr, 'boing', { gain: 0.5 });
  }

  // ── 12 · one man copied an entire novel ────────────────────────────────
  {
    const st = cut(11), co = Wd('copied', 11) - st, no = Wd('novel', 11) - st, pe = Wd('pencil', 11) - st;
    add({ id: 'S13', at: st, cam: [600, 780], note: 'hero copies an open novel onto a notepad, page stack grows; ONE PENCIL tag on "pencil"',
      draw(lt) {
        K.room();
        const wig = Math.sin(lt * 22) * 6, mv = (lt * 0.9) % 1;
        const write = { e: [255, -10], h: [lerp(-40, 90, mv) + wig, 40 + Math.floor(lt * 0.9) % 3 * 0] };
        K.man({ x: 640, y: 1080, s: 1.3, arm: write, armL: K.ARM.hold, eyes: 'n', look: lt > no ? -1 : 0.3, brow: 0.2, mouth: 'flat',
          front: () => { rr(-170, -40, 300, 220, 10); ctx.fillStyle = C.paper; ctx.fill(); rr(-170, -40, 300, 28, [10, 10, 0, 0]); ctx.fillStyle = C.red; ctx.fill();
            for (let i = 0; i < 5; i++) { const full = clamp((lt * 0.9 - i * 0.2) * 1.2); if (full > 0) line([[-140, 10 + i * 30], [-140 + 230 * full, 10 + i * 30]], C.lineInk, 7); } },
          holding: (x, y) => { const a = 2.1, l = 230, g = l / 2 - 50; K.pencil(x + 20 - Math.cos(a) * g, y + 10 - Math.sin(a) * g, l, a, {}); } });
        K.openBook(250, 520, lt > no ? lerp(0.6, 0.75, eob(seg(lt, no, no + 0.3))) : 0.6, -0.1);
        const pages = Math.min(14, Math.floor(seg(lt, co, d0 - 0.2) * 15));
        for (let i = 0; i < pages; i++) { rr(110 + (rnd(i) - 0.5) * 16, 1090 - i * 12, 250, 40, 4); ctx.fillStyle = i % 2 ? C.paper : C.suitShade; ctx.fill(); }
        K.tag('ONE PENCIL', 860, 380, 900, 720, 52, lt > pe ? eob(seg(lt, pe, pe + 0.3)) : 0);
      } });
    const d0 = cut(12) - st;
    cue(st, 'whoosh'); cue(st + co, 'slide', { dur: 1.6, gain: 0.35 }); cue(st + no, 'pop', { gain: 0.5 }); cue(st + pe, 'pop');
  }

  // ── 13 · over a hundred thousand words, still not used up ──────────────
  {
    const st = cut(12), wo = Wd('words', 12) - st, us = Wd('used', 12) - st;
    add({ id: 'S14', at: st, cam: [540, 760], note: 'pencil writes and shrinks, counter to 100,388 WORDS, STUB LEFT pill on "used up"',
      draw(lt, d) {
        bg();
        rr(80, 300, 920, 900, 20); ctx.fillStyle = C.paper; ctx.fill();
        const p = eio(seg(lt, 0, us - 0.1)), scroll = lt * 160;
        ctx.save(); rr(80, 300, 920, 900, 20); ctx.clip();
        for (let i = 0; i < 16; i++) { const y = 360 + i * 60 - (scroll % 60); if (y > 900) continue; line([[140, y], [900 - rnd(i + Math.floor(scroll / 60)) * 200, y]], C.lineInk, 8); }
        ctx.restore();
        const len = lerp(640, 150, p), ang = 2.3, tipX = 620 + Math.sin(lt * 9) * 140, tipY = 930;
        K.pencil(tipX - Math.cos(ang) * len / 2, tipY - Math.sin(ang) * len / 2, len, ang, {});
        const n = Math.round(lerp(0, 100388, eio(seg(lt, 0.05, wo + 0.5))));
        K.pill(n.toLocaleString('en-US') + ' WORDS', 540, 400, 64, C.ink, C.white, eob(seg(lt, 0, 0.25)));
        if (lt > us) { K.pill('STILL A STUB LEFT!', 540, 1120, 54, C.red, C.white, eob(seg(lt, us, us + 0.3))); K.burst(tipX - 40, tipY - 40, 2, 1 - seg(lt, us, us + 0.5)); }
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: wo + 0.4, gain: 0.4 }); cue(st + us, 'pop'); cue(st + us + 0.05, 'boing', { gain: 0.4 });
  }

  // ── 14 · that pencil? carbon, clay and a tree (loops to the hook) ──────
  {
    const st = cut(13), ca = Wd('carbon', 13) - st, cl = Wd('clay', 13) - st, tr = Wd('tree', 13) - st;
    add({ id: 'S15', at: st, cam: [560, 760], zoom: 0.08, note: 'hero holds up the pencil; graphite, clay and cedar tree pop on their words',
      draw(lt) {
        K.room();
        const arm = K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, 0, 0.3))), s = 1.25, hx = 640 + arm.h[0] * s, hy = 1220 + arm.h[1] * s;
        K.man({ x: 640, y: 1220, s, arm, look: lt > ca ? -1 : 0, mouth: lt > tr ? 'grin' : 'smirk', smirk: lt <= tr, brow: 0.5 });
        K.pencil(hx - 10, hy - 220, 480, -Math.PI / 2);
        const pop = (w) => (lt > w ? eob(seg(lt, w, w + 0.3)) : 0);
        K.lump(200, 570, 0.6 * pop(ca), 0.2);
        K.pile(200, 790, 0.5, pop(cl), [C.clay, C.clayShade, C.white]);
        K.cedarTree(200, 1030, 0.55 * pop(tr));
      } });
    cue(st, 'whoosh'); cue(st + ca, 'pop'); cue(st + cl, 'pop'); cue(st + tr, 'pop'); cue(st + tr + 0.05, 'sparkle', { dur: 0.6, gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
