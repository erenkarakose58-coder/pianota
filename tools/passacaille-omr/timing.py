"""Ölçü içi zamanlama: dikey hizaya göre (aynı x = aynı an).

Bir sonraki başlangıç = o ana kadar başlayıp henüz bitmemiş olayların EN ERKEN
bitişi. Böylece ses (katman) ayırmak gerekmez. Tutarlılık: ölçü 4 vuruşta biter
ve her olayın bitişi bir başlangıçla ya da ölçü sonuyla çakışır.
"""
import json

TOL = 100   # ikili aralıkta kaydırılmış nota başları aynı an sayılır


def collect(m):
    evs = []
    for name in 'RL':
        st = m['staves'][name]
        own = [dict(e, staff=name, midis=list(e['midis'])) for e in st['events']]
        # sapına bağlanamayan akor notası: aynı hizadaki olaya eklenir
        for ox, om in st['orphans']:
            near = [e for e in own if abs(e['x'] - ox) < 120 and e['midis']]
            if near:
                tgt = min(near, key=lambda e: abs(e['x'] - ox))
                if om not in tgt['midis']: tgt['midis'].append(om); tgt['midis'].sort()
        evs += own
    return evs


def time_events(evs):
    evs = sorted(evs, key=lambda e: e['x'])
    clusters = []
    for e in evs:
        if clusters and e['x'] - clusters[-1]['x'] <= TOL:
            clusters[-1]['evs'].append(e)
        else:
            clusters.append(dict(x=e['x'], evs=[e]))
    beat = 0.0
    ends = []
    for i, c in enumerate(clusters):
        c['beat'] = beat
        for e in c['evs']:
            e['beat'] = beat
            ends.append(beat + e['dur'])
        if i + 1 < len(clusters):
            later = [t for t in ends if t > beat + 1e-6]
            beat = min(later) if later else beat + min(e['dur'] for e in c['evs'])
    total = max(ends) if ends else 0
    starts = {round(c['beat'], 4) for c in clusters} | {round(total, 4)}
    misaligned = [e for e in evs if round(e['beat'] + e['dur'], 4) not in starts]
    return evs, total, misaligned


def time_measure(m):
    """Ölçüyü zamanla; tutmazsa üçleme varsayımlarını dene (sekizlik/onaltılık × 2/3)."""
    base = collect(m)
    evs, total, mis = time_events([dict(e) for e in base])
    if abs(total - 4) < 1e-6 and not mis:
        return evs, total, mis, None
    for staff in ('R', 'L', 'RL'):
        for d in (0.5, 0.25, 1.0):
            trial = []
            for e in base:
                e2 = dict(e)
                if e2['staff'] in staff and abs(e2['dur'] - d) < 1e-6:
                    e2['dur'] = d * 2 / 3
                trial.append(e2)
            ev2, t2, m2 = time_events(trial)
            if abs(t2 - 4) < 1e-6 and not m2:
                return ev2, t2, m2, f'üçleme {staff} {d}'
    return evs, total, mis, None


def merge_split(M):
    """Satır sonunda açık kalan ölçüyü bir sonraki satırın ilk (yarım) ölçüsüyle birleştir."""
    out = []
    for m in M:
        if out and out[-1].get('open_end'):
            prev = out[-1]
            shift = prev['x1'] - m['x0'] + 10
            for name in 'RL':
                for e in m['staves'][name]['events']:
                    e2 = dict(e)
                    e2['x'] = e['x'] + shift
                    prev['staves'][name]['events'].append(e2)
                prev['staves'][name]['orphans'] += [[x + shift, mm] for x, mm in m['staves'][name]['orphans']]
            prev['open_end'] = False
            prev['repeat_end'] = m['repeat_end']
            continue
        out.append(m)
    return out


if __name__ == '__main__':
    M = merge_split(json.load(open('raw.json')))
    bad = 0
    for i, m in enumerate(M):
        evs, total, mis, note = time_measure(m)
        ok = abs(total - 4) < 1e-6 and not mis
        if not ok:
            bad += 1
        print(f"{i + 1:2d} toplam={round(total, 4):<6} hizasız={len(mis)} {'ok' if ok else 'SORUN'} {note or ''}")
    print('sorunlu', bad, '/', len(M))
