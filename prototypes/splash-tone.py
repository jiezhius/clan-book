# 把 splash-gen.js 出的图压深暗部、缩小、存成 JPG。要装 Pillow
#   python3 splash-tone.py 输入.ppm 输出.jpg。进入页和四套背景用同一套处理，色调在 splash-gen.js 里定
import sys
from PIL import Image, ImageFilter

im = Image.open(sys.argv[1]).convert('RGB').resize((860, 1864), Image.LANCZOS)
im = Image.merge('RGB', [ch.point([round(255 * (lo + (hi - lo) * ((i / 255) ** g))) for i in range(256)])
                         for ch, lo, hi, g in zip(im.split(), (-.07, -.045, -.03), (1.0, .985, .955), (1.18, 1.15, 1.13))])
im.filter(ImageFilter.UnsharpMask(1.2, 60, 2)).save(sys.argv[2], quality=74, optimize=True, progressive=True)
