"""Remplace les éditeurs create.withcode.uk d'une page SNT par l'éditeur Python intégré (commun/pyed.js).

Usage : python3 outils/convertir_withcode.py snt/python-seance2.html [autres pages…]
Le code de chaque script est lu dans outils/withcode-scripts.json (identifiant withcode -> code).
"""
import html, json, re, sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
codes = json.loads((RACINE / 'outils' / 'withcode-scripts.json').read_text(encoding='utf-8'))
BLOC = re.compile(r'<div class="wc"><iframe data-src="https://create\.withcode\.uk/embed/([A-Za-z0-9]+)"[^>]*></iframe>'
                  r'<a class="wc-link"[^>]*>[^<]*</a></div>')

for nom in sys.argv[1:]:
    p = RACINE / nom
    s = p.read_text(encoding='utf-8')
    manquants = []

    def remplace(m):
        ident = m.group(1)
        if ident not in codes:
            manquants.append(ident)
            return m.group(0)
        return ('<div class="pyed" data-id="' + ident + '" data-fichier="' + ident + '"><textarea class="pyed-src" aria-label="Programme Python">'
                + html.escape(codes[ident], quote=False) + '</textarea></div>')

    s2, n = BLOC.subn(remplace, s)
    if 'commun/pyed.js' not in s2 and n:
        s2 = s2.replace('</head>', '  <script src="../commun/pyed.js" defer></script>\n</head>', 1)
    p.write_text(s2, encoding='utf-8')
    print(f'{nom} : {n - len(manquants)} éditeur(s) remplacé(s)' + (f', manquants : {manquants}' if manquants else ''))
