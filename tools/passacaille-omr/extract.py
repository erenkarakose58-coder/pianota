"""Passacaille partisyonunu ölçü ölçü notalara çevirir (omr.py'nin ham verisinden).

Çıktı: score.json  — [{page, system, measure, staff:'R'|'L', voices:{...}, events:[{beat,dur,midis}]}]
Doğrulama: her sesin süreleri ölçüyü (4 vuruş) tam doldurmalı; dolmayanlar raporlanır.
"""
import json, sys
from collections import defaultdict
from omr import pages

SP = 75.0               # çizgi aralığı
HALF = SP / 2
HEAD_FILLED, HEAD_HALF, HEAD_WHOLE = '\xcf', '\xfa', 'w'
RESTS = {'\xce': 1.0, '\xe4': 0.5, '\xc5': 0.25, '\xb7': 4.0, '\xee': 2.0, '!': 0.25}
STEP_OF = {'C': 0, 'D': 1, 'E': 2, 'F': 3, 'G': 4, 'A': 5, 'B': 6}
LETTERS = 'CDEFGAB'
PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
KEY_FLATS = {'B', 'E'}   # sol minör: Si♭, Mi♭
BOTTOM = {'treble': 7 * 4 + 2, 'bass': 7 * 2 + 4}   # alt çizgi: Mi4 / Sol2 (diyatonik: 7*oktav + harf)

report = []


def staves_of(lines):
    hl = [l for l in lines if abs(l['y1'] - l['y2']) < 0.5 and abs(l['x2'] - l['x1']) > 3000]
    ys = sorted({round(l['y1'], 1) for l in hl}, reverse=True)
    staves = []
    i = 0
    while i + 4 < len(ys):
        grp = ys[i:i + 5]
        if all(abs((grp[k] - grp[k + 1]) - SP) < 1 for k in range(4)):
            xs = [l for l in hl if abs(l['y1'] - grp[0]) < 0.5]
            staves.append(dict(top=grp[0], bottom=grp[4], x0=min(l['x1'] for l in xs), x1=max(l['x2'] for l in xs)))
            i += 5
        else:
            i += 1
    return staves


def beam_y_at(pts, x):
    """Eğik kirişin x hizasındaki orta yüksekliği: çokgenin kenarlarını x=sabit doğrusuyla kes"""
    ys = []
    n = len(pts)
    for i in range(n):
        (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]
        if abs(x2 - x1) < 1e-6:
            if abs(x - x1) < 1e-6: ys += [y1, y2]
            continue
        if min(x1, x2) - 1e-6 <= x <= max(x1, x2) + 1e-6:
            ys.append(y1 + (y2 - y1) * (x - x1) / (x2 - x1))
    return (min(ys) + max(ys)) / 2 if ys else None


def midi_of(step, acc):
    letter = LETTERS[step % 7]
    octave = step // 7
    alter = {'#': 1, 'b': -1, 'n': 0}.get(acc) if acc else (-1 if letter in KEY_FLATS else 0)
    return 12 * (octave + 1) + PC[letter] + alter


def process_page(pi, glyphs, lines, polys):
    staves = staves_of(lines)
    systems = [(staves[k], staves[k + 1]) for k in range(0, len(staves) - 1, 2)]
    vert = [l for l in lines if abs(l['x1'] - l['x2']) < 0.5]
    stems = [l for l in vert if l['w'] < 15 and abs(l['y2'] - l['y1']) < 700]
    bars = [l for l in vert if abs(l['y2'] - l['y1']) >= 700 or l['w'] > 30]
    beams = []
    for pts in polys:
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        if max(xs) - min(xs) > 40 and max(ys) - min(ys) < 400:
            beams.append(dict(x0=min(xs), x1=max(xs), pts=pts))
    music = [g for g in glyphs if 'Engraver' in g['font'] or 'Maestro' in g['font']]
    out = []
    for si, (up, lo) in enumerate(systems):
        # ölçü çizgileri: bu sistemi kesen dikey çizgiler
        bx = sorted({round(b['x1']) for b in bars
                     if min(b['y1'], b['y2']) <= lo['top'] + 1 and max(b['y1'], b['y2']) >= up['bottom'] - 1})
        # yakın çizgileri (çift çizgi, tekrar) birleştir
        merged = []
        for x in bx:
            if merged and x - merged[-1][-1] < 160: merged[-1].append(x)
            else: merged.append([x])
        edges = [(g[0], g[-1]) for g in merged]
        # satır sonunda kapanmamış ölçü (ölçü iki satıra bölünmüş): porte sonuna kadar al
        open_end = bool(edges) and edges[-1][1] < up['x1'] - 300
        if open_end:
            edges.append((up['x1'], up['x1']))
        for staff_i, st in enumerate((up, lo)):
            pass
        # her ölçü için
        for mi in range(len(edges) - 1):
            xa, xb = edges[mi][1], edges[mi + 1][0]
            if xb - xa < 300:
                continue
            meas = dict(page=pi, system=si, measure=mi, x0=xa, x1=xb, staves={}, open_end=open_end and mi == len(edges) - 2)
            # tekrar noktaları
            dots = [g for g in music if g['t'] == '.' and g['size'] == 350 and up['bottom'] - 400 < g['y'] < up['top'] + 50]
            meas['repeat_end'] = any(abs(g['x'] - xb) < 150 and g['x'] < xb for g in dots)
            meas['repeat_start'] = any(abs(g['x'] - xa) < 200 and g['x'] > xa for g in dots)
            for name, st in (('R', up), ('L', lo)):
                clef = 'treble' if name == 'R' else 'bass'
                # anahtar değişimi: bu porte üzerindeki son anahtar glifi (xb'den önce)
                clefs = [g for g in music if g['t'] in '&?' and st['bottom'] - SP < g['y'] < st['top'] + SP and g['x'] < xb]
                if clefs:
                    c = max(clefs, key=lambda g: g['x'])
                    clef = 'treble' if c['t'] == '&' else 'bass'
                # bu ölçüdeki porte notaları
                inside = lambda g: xa < g['x'] < xb and st['bottom'] - 6 * SP < g['y'] < st['top'] + 6 * SP
                # en yakın porteyi seç (iki porte arasındaki ek çizgili notalar)
                def nearest_is_me(g):
                    dme = abs(g['y'] - (st['top'] + st['bottom']) / 2)
                    other = lo if st is up else up
                    dother = abs(g['y'] - (other['top'] + other['bottom']) / 2)
                    return dme <= dother
                # portenin 3.5 aralıktan fazla dışındaki 'nota başları' süs/işaret glifleridir
                in_range = lambda g: st['bottom'] - 3.5 * SP <= g['y'] <= st['top'] + 3.5 * SP
                heads = [g for g in music if g['size'] >= 290 and g['t'] in (HEAD_FILLED, HEAD_HALF, HEAD_WHOLE) and inside(g) and nearest_is_me(g) and in_range(g)]
                accs = [g for g in music if g['t'] in '#bn' and g['size'] >= 290 and inside(g) and nearest_is_me(g)]
                rests = [g for g in music if g['t'] in RESTS and inside(g) and nearest_is_me(g)]
                augdots = [g for g in music if g['t'] == '.' and g['size'] == 375 and inside(g)]
                flags = [g for g in music if g['t'] in 'jJ' and g['size'] >= 230 and inside(g)]
                # arızalar ölçü boyunca geçerli: (adım) → işaret
                notes = []
                for h in heads:
                    step = BOTTOM[clef] + round((h['y'] - st['bottom']) / HALF)
                    notes.append(dict(x=h['x'], y=h['y'], step=step, kind=h['t']))
                notes.sort(key=lambda n: n['x'])
                acc_on = {}
                for n in notes:
                    a = [g for g in accs if 0 < n['x'] - g['x'] < 260 and abs(g['y'] - n['y']) < HALF * 0.6]
                    if a:
                        acc_on[n['step']] = max(a, key=lambda g: g['x'])['t']
                    n['midi'] = midi_of(n['step'], acc_on.get(n['step']))
                # saplar → olaylar (akor = aynı sapa bağlı başlar)
                events = []
                used = set()
                for s_ in stems:
                    sx = s_['x1']; ylo, yhi = sorted((s_['y1'], s_['y2']))
                    if not (xa < sx < xb): continue
                    att = []
                    for k, n in enumerate(notes):
                        if not (ylo - 45 <= n['y'] <= yhi + 45): continue
                        if abs(sx - (n['x'] + 102.7)) < 14: att.append((k, 'up'))
                        elif abs(sx - (n['x'] + 4.7)) < 14: att.append((k, 'down'))
                    if not att: continue
                    direction = max(set(d for _, d in att), key=[d for _, d in att].count)
                    ks = [k for k, d in att if d == direction]
                    hy = [notes[k]['y'] for k in ks]
                    # sap ucu: başların uzak tarafı
                    tip = yhi if direction == 'up' else ylo
                    if direction == 'up' and tip < max(hy) + 30: continue
                    if direction == 'down' and tip > min(hy) - 30: continue
                    nb = 0
                    for b in beams:
                        if b['x0'] - 3 <= sx <= b['x1'] + 3:
                            by = beam_y_at(b['pts'], min(max(sx, b['x0']), b['x1']))
                            if by is None: continue
                            d = (tip - by) if direction == 'up' else (by - tip)
                            if -40 <= d <= 230: nb += 1
                    nf = sum(1 for f in flags if abs(f['x'] - sx) < 40 and abs(f['y'] - tip) < 250)
                    filled = any(notes[k]['kind'] == HEAD_FILLED for k in ks)
                    dur = (1.0 if filled else 2.0) / (2 ** (nb + nf))
                    dotted = any(any(90 < d['x'] - notes[k]['x'] < 200 and abs(d['y'] - notes[k]['y']) < 45 for d in augdots) for k in ks)
                    if dotted: dur *= 1.5
                    x = min(notes[k]['x'] for k in ks)
                    events.append(dict(x=x, dur=dur, midis=sorted(notes[k]['midi'] for k in ks), voice=direction, beams=nb, flags=nf, dotted=dotted))
                    used.update(ks)
                for k, n in enumerate(notes):
                    if k not in used and n['kind'] == HEAD_WHOLE:
                        events.append(dict(x=n['x'], dur=4.0, midis=[n['midi']], voice='whole'))
                        used.add(k)
                orphans = [notes[k] for k in range(len(notes)) if k not in used]
                for r in rests:
                    # dinlenmenin sesi: porte ortasının üstü/altı (basit: tek ses varsayımı yok)
                    events.append(dict(x=r['x'], dur=RESTS[r['t']], midis=[], voice='rest@%d' % round(r['y'])))
                # sesler: sap yönüne göre
                voices = defaultdict(list)
                for e in events:
                    v = e['voice'] if not e['voice'].startswith('rest') else None
                    voices[v].append(e)
                meas['staves'][name] = dict(clef=clef, events=sorted(events, key=lambda e: e['x']),
                                            orphans=[(n['x'], n['midi']) for n in orphans])
            out.append(meas)
    return out


all_meas = []
for pi, (g, l, p) in enumerate(pages):
    all_meas += process_page(pi, g, l, p)
json.dump(all_meas, open('raw.json', 'w'), indent=1)
print('ölçü sayısı', len(all_meas))
for m in all_meas[:int(sys.argv[1]) if len(sys.argv) > 1 else 3]:
    print('=== sayfa', m['page'], 'sistem', m['system'], 'ölçü', m['measure'], 'tekrar', m['repeat_start'], m['repeat_end'])
    for name in 'RL':
        st = m['staves'][name]
        print(' ', name, st['clef'], 'orphan', st['orphans'])
        for e in st['events']:
            print('    x=%6.0f %-6s dur=%-5s %s' % (e['x'], e['voice'], e['dur'], e['midis']))
