"""Map floating images in the client workbook export to product rows.
Usage: python -I map_sheet_images.py <unzipped xlsx dir> <out json>"""
import sys, re, json, os
from xml.etree import ElementTree as ET
d, out = sys.argv[1], sys.argv[2]
NS = {'xdr':'http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing',
      'a':'http://schemas.openxmlformats.org/drawingml/2006/main',
      'r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
wb = open(os.path.join(d,'xl/workbook.xml'),encoding='utf8').read()
names = re.findall(r'<sheet [^>]*name="([^"]+)"', wb)
res = []
for i, name in enumerate(names, 1):
    rels = open(os.path.join(d,f'xl/drawings/_rels/drawing{i}.xml.rels'),encoding='utf8').read()
    rmap = dict(re.findall(r'Id="([^"]+)"[^>]*Target="([^"]+)"', rels)) or {}
    rmap.update({b:a for a,b in re.findall(r'Target="([^"]+)"[^>]*Id="([^"]+)"', rels)})
    root = ET.parse(os.path.join(d,f'xl/drawings/drawing{i}.xml')).getroot()
    for anc in root:
        frm = anc.find('xdr:from', NS)
        if frm is None: continue
        row = int(frm.find('xdr:row',NS).text); col = int(frm.find('xdr:col',NS).text)
        blip = anc.find('.//a:blip', NS)
        if blip is None: continue
        rid = blip.get('{%s}embed' % NS['r'])
        res.append({'sheet':name,'row0':row,'col0':col,'image':os.path.basename(rmap.get(rid,'?'))})
json.dump(res, open(out,'w'), indent=1)
print(len(res))
