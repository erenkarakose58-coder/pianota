"""MusicXML (.mxl) → ölçü ölçü kısa yazım (src/beyer/notation.js biçimine yakın).
Kullanım: python mxl.py dosya.mxl
Her parça/porte için: ölçü no | ses: simgeler (akorlar +, süre w/h/q/e/s, nokta)."""
import sys, zipfile, re
import xml.etree.ElementTree as ET
from fractions import Fraction

def load(path):
    if path.endswith('.mxl'):
        z = zipfile.ZipFile(path)
        name = [n for n in z.namelist() if n.endswith('.xml') and not n.startswith('META')][0]
        return ET.fromstring(z.read(name))
    return ET.parse(path).getroot()

DUR = {Fraction(4): 'w', Fraction(2): 'h', Fraction(1): 'q', Fraction(1, 2): 'e', Fraction(1, 4): 's', Fraction(1, 8): 't'}

def dur_code(beats):
    for base, c in DUR.items():
        if beats == base: return c
        if beats == base * Fraction(3, 2): return c + '.'
    return f'[{beats}]'

def pitch_str(n):
    p = n.find('pitch')
    step = p.find('step').text.lower(); octv = p.find('octave').text
    alt = p.find('alter'); a = int(float(alt.text)) if alt is not None else 0
    return step + ('#' * a if a > 0 else 'b' * (-a)) + octv

def main(path):
    root = load(path)
    for part in root.findall('part'):
        print(f'== parça {part.get("id")}')
        divs = 1
        for meas in part.findall('measure'):
            at = meas.find('attributes')
            info = ''
            if at is not None:
                d = at.find('divisions')
                if d is not None: divs = int(d.text)
                t = at.find('time')
                if t is not None: info += f' [{t.find("beats").text}/{t.find("beat-type").text}]'
                for c in at.findall('clef'):
                    info += f' [anahtar{c.get("number") or ""}:{c.find("sign").text}]'
            # porte (staff) ve ses (voice) bazında topla
            voices = {}
            last = None
            for n in meas.findall('note'):
                staff = n.findtext('staff', '1'); voice = n.findtext('voice', '1')
                key = (staff, voice)
                beats = Fraction(int(n.findtext('duration', '0')), divs)
                if n.find('grace') is not None: continue
                if n.find('chord') is not None and last is not None:
                    last[0].append(pitch_str(n)); continue
                tok = [[] if n.find('rest') is not None else [pitch_str(n)], beats, n.find('rest') is not None,
                       any(t.get('type') == 'start' for t in n.findall('tie'))]
                voices.setdefault(key, []).append(tok)
                last = tok
            parts = []
            for (st, vo), toks in sorted(voices.items()):
                s = ' '.join(('r' if t[2] else '+'.join(t[0])) + dur_code(t[1]) + ('~' if t[3] else '') for t in toks)
                tot = sum(t[1] for t in toks)
                parts.append(f'p{st}v{vo}({tot}): {s}')
            rep = ''.join(f'{b.find("repeat").get("direction")}' for b in meas.findall('barline') if b.find('repeat') is not None)
            print(f'  m{meas.get("number")}{info} {rep} | ' + ' || '.join(parts))

main(sys.argv[1])
