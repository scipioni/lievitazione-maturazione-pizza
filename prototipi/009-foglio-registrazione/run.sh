#!/bin/sh
cd "$(dirname "$0")"
uv run confronto.py esempi/a-teglia-puntuale.json esempi/b-teglia-anticipo.json esempi/c-tonda-non-pronta.json
