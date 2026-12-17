# /// script
# requires-python = ">=3.11"
# dependencies = ["icalendar==6.3.1"]
# ///
"""C18 punto 3: controlla un .ics della guida. Uso: uv run controlla_ics.py file.ics attesi.json → JSON {ok, difetti}."""
import json, sys, datetime as dt
import icalendar

def controlla(dati: bytes, att: dict) -> list[str]:
    d = []
    righe = dati.split(b'\r\n')
    if righe[-1] != b'':
        d.append('il file non finisce con CRLF')
    for r in righe[:-1]:
        if b'\n' in r or b'\r' in r:
            d.append('riga senza CRLF: %r' % r[:40])
        if len(r) > 75:
            d.append('riga oltre 75 ottetti: %d' % len(r))
    try:
        cal = icalendar.Calendar.from_ical(dati)
    except Exception as e:
        return d + ['non leggibile: %s' % e]
    ev = cal.walk('VEVENT')
    if len(ev) != len(att['dtstart']):
        d.append('%d VEVENT invece di %d' % (len(ev), len(att['dtstart'])))
    for k, e in enumerate(ev):
        s = e.decoded('DTSTART')
        if not isinstance(s, dt.datetime) or s.utcoffset() != dt.timedelta(0):
            d.append('VEVENT %d: DTSTART non in UTC' % k)
        elif k < len(att['dtstart']) and s.isoformat().replace('+00:00', 'Z') != att['dtstart'][k]:
            d.append('VEVENT %d: DTSTART %s invece di %s' % (k, s.isoformat(), att['dtstart'][k]))
        if k < len(att['summary']) and str(e.get('SUMMARY')) != att['summary'][k]:
            d.append('VEVENT %d: SUMMARY diverso' % k)
        for campo in ('UID', 'DTSTAMP'):
            if e.get(campo) is None:
                d.append('VEVENT %d: manca %s' % (k, campo))
        al = e.walk('VALARM')
        if len(al) != 1:
            d.append('VEVENT %d: %d VALARM' % (k, len(al)))
            continue
        a = al[0]
        if str(a.get('ACTION')) != 'DISPLAY':
            d.append('VEVENT %d: ACTION %s' % (k, a.get('ACTION')))
        if a.get('TRIGGER') is None or a.decoded('TRIGGER') != dt.timedelta(0):
            d.append('VEVENT %d: TRIGGER non 0' % k)
        if not str(a.get('DESCRIPTION') or ''):
            d.append('VEVENT %d: VALARM senza DESCRIPTION' % k)
    return d

if __name__ == '__main__':
    att = json.load(open(sys.argv[2]))
    difetti = controlla(open(sys.argv[1], 'rb').read(), att)
    print(json.dumps({'icalendar': icalendar.__version__, 'ok': not difetti, 'difetti': difetti[:8]}, ensure_ascii=False))
