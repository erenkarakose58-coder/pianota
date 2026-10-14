import sys, subprocess
from PIL import Image
page, dpi, ks, out = sys.argv[1], sys.argv[2], [int(k) for k in sys.argv[3].split(',')], sys.argv[4]
subprocess.run([sys.executable, 'staves.py', page, dpi, '1'], capture_output=True)
ims = [Image.open(f'beyer/s{page}_{k}_0.png') for k in ks]
w = max(i.size[0] for i in ims); h = sum(i.size[1] for i in ims)
S = Image.new('L', (w, h), 255); y = 0
for i in ims: S.paste(i, (0, y)); y += i.size[1]
S.save(out)
