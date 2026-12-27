from pathlib import Path
import re
ROOT=Path(__file__).parent
words=['site-footer','footer','site-header']
for css in sorted(ROOT.glob('*/*/*.css')):
    if len(css.relative_to(ROOT).parts)!=3:continue
    html=css.parent/'index.html'
    html_text=html.read_text(encoding='utf-8',errors='ignore') if html.exists() else ''
    for i,line in enumerate(css.read_text(encoding='utf-8',errors='ignore').splitlines(),1):
        for w in words:
            if f'.{w}' in line and w not in html_text:
                print(f"{css.relative_to(ROOT)}:{i}: .{w} in CSS but not in index.html")