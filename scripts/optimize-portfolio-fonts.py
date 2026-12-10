from pathlib import Path
from fontTools.ttLib import TTFont
import json
report=[]
for src in Path('assets').rglob('*'):
    if src.suffix.lower() not in ('.ttf','.otf','.woff'): continue
    target=src.with_suffix('.woff2')
    if target.exists(): continue
    font=TTFont(src)
    expected=(font.getGlyphOrder(),font.getBestCmap(),font['hmtx'].metrics.copy(),font['head'].unitsPerEm)
    font.flavor='woff2';font.save(target)
    restored=TTFont(target)
    actual=(restored.getGlyphOrder(),restored.getBestCmap(),restored['hmtx'].metrics.copy(),restored['head'].unitsPerEm)
    assert expected==actual, f'Font metrics changed: {src}'
    if target.stat().st_size>=src.stat().st_size:
        target.unlink();continue
    report.append({'from':str(src),'to':str(target),'before':src.stat().st_size,'after':target.stat().st_size,'glyphs':len(expected[0])})
Path('font-optimization.json').write_text(json.dumps(report))
print('FONT_OPTIMIZATION',sum(x['before']-x['after'] for x in report),len(report))