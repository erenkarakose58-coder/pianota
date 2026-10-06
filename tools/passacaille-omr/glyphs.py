import re, pickle, collections

out = pickle.load(open('pages.pkl', 'rb'))
BS = chr(92)
ESC = re.compile(re.escape(BS) + r'([0-7]{1,3}|.)')
SPECIAL = {'n': '\n', 'r': '\r', 't': '\t', '(': '(', ')': ')', BS: BS}


def unesc(t):
    def r(m):
        g = m.group(1)
        if g[0] in '01234567':
            return chr(int(g, 8))
        return SPECIAL.get(g, g)
    return ESC.sub(r, t)


GL = re.compile(r'BT\s+([\d.\-]+) 0 0 ([\d.\-]+) ([\d.\-]+) ([\d.\-]+)\s+Tm\s+/(F[\d.]+) 1 Tf\s+\(((?:' + re.escape(BS) + r'.|[^' + re.escape(BS) + r')])*)\) Tj')


def glyphs(fname, s):
    res = []
    for m in GL.finditer(s):
        f = fname[m.group(5)]
        res.append(dict(font=f, size=float(m.group(1)), x=float(m.group(3)), y=float(m.group(4)), t=unesc(m.group(6))))
    return res


if __name__ == '__main__':
    for pk, fname, s in out:
        cnt = collections.Counter()
        for g in glyphs(fname, s):
            if 'Engraver' in g['font'] or 'Maestro' in g['font']:
                for ch in g['t']:
                    cnt[(g['font'], g['size'], hex(ord(ch)), ch)] += 1
        print('page', pk)
        for k, c in sorted(cnt.items(), key=lambda x: -x[1])[:40]:
            print('  ', c, k)
