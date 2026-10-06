"""Zamanlanmış ölçüleri uygulamanın şarkı biçimine çevirir → passacaille.json

Her adım: aynı anda başlayan notalar { r:[...], l:[...], d, hr, hl }
  d   = bir sonraki başlangıca kadar geçen süre (vuruş)
  hr/hl = o adımda başlayan notaların sağ/sol elde en uzun süresi
"""
import json
from timing import merge_split, time_measure

M = merge_split(json.load(open('raw.json')))

# Elle düzeltme: 48. ölçünün son sağ el notası küçük bayraklı on altılık
for e in M[47]['staves']['R']['events']:
    if abs(e['x'] - 6066) < 5:
        e['dur'] = 0.25

measures = []
problems = []
for i, m in enumerate(M):
    evs, total, mis, note = time_measure(m)
    if abs(total - 4) > 1e-6 or mis:
        problems.append(i + 1)
    measures.append(dict(no=i + 1, evs=evs, repeat_start=m['repeat_start'], repeat_end=m['repeat_end'], tuplet=note))

print('tekrar işaretleri:', [(x['no'], 'başla' if x['repeat_start'] else '', 'bitir' if x['repeat_end'] else '') for x in measures if x['repeat_start'] or x['repeat_end']])
print('sorunlu ölçüler:', problems)

def steps_of(meas):
    by = {}
    for e in meas['evs']:
        if not e['midis']:
            continue
        b = round(e['beat'], 6)
        s = by.setdefault(b, dict(r=set(), l=set(), hr=0, hl=0))
        if e['staff'] == 'R':
            s['r'].update(e['midis']); s['hr'] = max(s['hr'], e['dur'])
        else:
            s['l'].update(e['midis']); s['hl'] = max(s['hl'], e['dur'])
    beats = sorted(by)
    out = []
    if not beats or beats[0] > 1e-6:
        out.append(dict(rest=True, d=beats[0] if beats else 4))
    for k, b in enumerate(beats):
        nxt = beats[k + 1] if k + 1 < len(beats) else 4.0
        s = by[b]
        step = dict(d=round(nxt - b, 6))
        if s['r']: step['r'] = sorted(s['r']); step['hr'] = round(s['hr'], 6)
        if s['l']: step['l'] = sorted(s['l']); step['hl'] = round(s['hl'], 6)
        out.append(step)
    return out

result = [dict(no=m['no'], repeat_start=m['repeat_start'], repeat_end=m['repeat_end'], steps=steps_of(m)) for m in measures]
json.dump(result, open('passacaille.json', 'w'), indent=0)
n = sum(len(m['steps']) for m in result)
print('ölçü', len(result), 'adım', n)
for m in result[:2]:
    print(m['no'], m['steps'][:6])
