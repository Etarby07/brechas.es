"""Regenera los WOFF2 locales a partir de los paquetes de Fontsource."""
from pathlib import Path
from string import printable

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

root = Path(__file__).resolve().parents[1]
packages = root / 'node_modules/@fontsource-variable'
dest = root / 'src/fonts'
latin = printable + 'áéíóúÁÉÍÓÚüÜñÑçÇàèìòùÀÈÌÒÙïÏ·¿¡ºª«»€–—…“”‘’\xa0'


def export(package, variant, name, axes, chars=latin):
    font = TTFont(packages / package / 'files' / f'{package}-latin-{variant}.woff2')
    font.recalcTimestamp = False
    options = subset.Options()
    options.layout_features.append('tnum')
    options.hinting = False
    options.name_IDs.append(14)
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(text=chars)
    subsetter.subset(font)
    instantiateVariableFont(font, axes, inplace=True)
    # Las variantes modificadas deben tener su propio nombre de familia.
    for record in font['name'].names:
        if record.nameID in (1, 3, 4, 6):
            record.string = name.encode(record.getEncoding())
    font.save(dest / f'{name}.woff2')


export('inter', 'wght-normal', 'RegistroSans', {'wght': (400, 700)})
export('source-serif-4', 'standard-normal', 'RegistroSerif', {'wght': (400, 700), 'opsz': (14, 60)})
# Solo se usa cursiva en los textos de ayuda de los campos.
export('source-serif-4', 'standard-italic', 'RegistroItalic', {'wght': 400, 'opsz': (14, 18)},
       'Buscar empresa o dato… Escribe aquí lo que ha ocurrido…')
