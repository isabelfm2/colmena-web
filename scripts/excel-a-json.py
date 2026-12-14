"""
Convierte Latente/casos_activaciones.xlsx a los JSON de src/data/excel/.

Uso (desde la carpeta web):  python scripts/excel-a-json.py
Si el Excel cambia, se vuelve a correr y listo. No usa librerías: solo Python.

NO se exportan la hoja "Usuarios" ni las columnas de observaciones y fuentes:
el repo es público y la web no las necesita.
"""
import json, pathlib, re, unicodedata, zipfile
from xml.etree import ElementTree as E

AQUI = pathlib.Path(__file__).resolve().parent
EXCEL = AQUI.parent.parent / 'casos_activaciones.xlsx'
SALIDA = AQUI.parent / 'src' / 'data' / 'excel'

N='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
R='{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id'
def _col(ref):
    n=0
    for ch in re.match(r'[A-Z]+',ref).group(): n=n*26+ord(ch)-64
    return n-1
def hojas(ruta):
    z=zipfile.ZipFile(ruta)
    ss=[''.join(t.text or '' for t in si.iter(N+'t')) for si in E.fromstring(z.read('xl/sharedStrings.xml')).findall(N+'si')] if 'xl/sharedStrings.xml' in z.namelist() else []
    rels={r.get('Id'):r.get('Target') for r in E.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
    d={}
    for s in E.fromstring(z.read('xl/workbook.xml')).find(N+'sheets'):
        t=rels[s.get(R)].lstrip('/'); t=t if t.startswith('xl/') else 'xl/'+t
        filas=[]
        for row in E.fromstring(z.read(t)).iter(N+'row'):
            v={}
            for c in row.findall(N+'c'):
                x=c.find(N+'v')
                val=ss[int(x.text)] if c.get('t')=='s' and x is not None else (x.text if x is not None else ''.join(q.text or '' for q in c.iter(N+'t')))
                if val.strip(): v[_col(c.get('r'))]=val.strip()
            if v: filas.append([v.get(i,'') for i in range(max(v)+1)])
        ancho=max(map(len,filas),default=0)
        d[s.get('name')]=[f+['']*(ancho-len(f)) for f in filas]
    return list(d),d


def lista(texto):
    """'madera clara + papel' -> ['madera clara', 'papel']"""
    return [p.strip() for p in texto.split('+') if p.strip()]


def guardar(nombre, datos):
    SALIDA.mkdir(parents=True, exist_ok=True)
    (SALIDA / nombre).write_text(json.dumps(datos, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(nombre, len(datos))


_, hoja = hojas(EXCEL)

# ── Casos: solo los que tienen uno de los tres tipos de la web ──
filas = hoja['Casos']
cab = filas[0]
FAMILIAS = {'Cívico-política': 'civica', 'Migratoria': 'migratoria', 'Artística': 'artistica'}
casos = []
for f in filas[1:]:
    c = dict(zip(cab, f))
    if c['Memoria (nueva)'] not in FAMILIAS:
        continue
    casos.append({
        'id': c['ID'],
        'familia': FAMILIAS[c['Memoria (nueva)']],
        'espacio': c['Espacio donde se realiza'],
        'sala': c['Sala'],
        'duracion': c['Duración'],
        'personas': c['Personas por día'],
        'tema': c['Tema (corto)'],
        'concepto': c['Concepto'],
        'propuesta': c['Propuesta 1'],
        'paleta': lista(c['Paleta P1']),
        'materiales': lista(c['Materiales P1']),
        'recursos': lista(c['Recursos P1']),
        # La columna "(nuevo)" manda cuando esté completa.
        'kitBase': c.get('Kit base P1 (nuevo)') or c['Kit base P1'],
        'dimensiones': lista(c['Dimensiones sensoriales']),
    })
guardar('casos.json', casos)

# ── Biblioteca: colores y materiales por nombre ──
colores, materiales = {}, {}
for f in hoja['Biblioteca']:
    f = f + [''] * 9
    if re.fullmatch(r'P\d+', f[0]):
        colores[f[1]] = f[2]
    if re.fullmatch(r'M\d+', f[4]):
        materiales[f[5]] = f[6]
guardar('biblioteca.json', {'colores': colores, 'materiales': materiales})

# ── Kit: piezas y configuraciones (CF01…) ──
filas = hoja['Kit']
inicio = next(i for i, f in enumerate(filas) if f[0] == 'Código' and f[1] == 'Grupo')
cab = [t.split('\n') for t in filas[inicio]]
configuraciones = {}
for f in filas[inicio + 1:]:
    if not re.fullmatch(r'CF\d+', f[0]):
        continue
    piezas = [
        {'pieza': cab[i][1], 'cantidad': int(f[i])}
        for i in range(3, len(f))
        if re.match(r'K\d+', cab[i][0]) and len(cab[i]) > 1 and f[i].isdigit() and int(f[i]) > 0
    ]
    configuraciones[f[0]] = {'grupo': f[1], 'nombre': f[2], 'piezas': piezas}
guardar('configuraciones.json', configuraciones)
