import json
from collections import defaultdict
M=json.load(open('raw.json'))
bad=0
for i,m in enumerate(M):
    probs=[]
    for name in 'RL':
        st=m['staves'][name]
        v=defaultdict(float)
        for e in st['events']: v[e['voice']]+=e['dur']
        for k,t in v.items():
            if k.startswith('rest'): continue
            if abs(t-4)>1e-6: probs.append(f"{name}:{k}={t}")
        if st['orphans']: probs.append(f"{name}:orphans{len(st['orphans'])}")
        rests=[e for e in st['events'] if e['voice'].startswith('rest')]
        if rests: probs.append(f"{name}:rests{[e['dur'] for e in rests]}")
    flag = ' R:|' if m['repeat_end'] else ''
    flag += ' |:R' if m['repeat_start'] else ''
    if probs: bad+=1
    print(f"{i+1:2d} p{m['page']} s{m['system']} m{m['measure']}{flag}  {' '.join(probs) if probs else 'ok'}")
print('sorunlu ölçü', bad, '/', len(M))
