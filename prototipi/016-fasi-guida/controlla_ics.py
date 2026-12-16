# /// script
# requires-python = ">=3.12"
# dependencies = ["icalendar==6.3.1"]
# ///
"""Punto 5 di P-016: legge un .ics con icalendar e controlla formato e istanti."""
import json, sys
from datetime import timezone
from icalendar import Calendar

def controlla(percorso, attesi):
    grezzo = open(percorso, 'rb').read()
    prob = []
    righe = grezzo.split(b'\r\n')
    if righe[-1] != b'': prob.append('il file non finisce con CRLF')
    if any(b'\n' in r or b'\r' in r for r in righe): prob.append('righe non chiuse da CRLF')
    if any(len(r) > 75 for r in righe): prob.append('righe oltre 75 ottetti')
    try:
        cal = Calendar.from_ical(grezzo)
    except Exception as e:
        return [f'non leggibile: {e}']
    ev = [c for c in cal.walk('VEVENT')]
    if len(ev) != len(attesi): prob.append(f'{len(ev)} VEVENT, attesi {len(attesi)}')
    for k, e in enumerate(ev):
        for campo in ('UID', 'DTSTAMP', 'DTSTART', 'SUMMARY'):
            if campo not in e: prob.append(f'VEVENT {k} senza {campo}')
        d = e.get('DTSTART')
        if d is not None:
            dt = d.dt
            if dt.tzinfo is None or dt.utcoffset().total_seconds() != 0: prob.append(f'VEVENT {k}: DTSTART non in UTC')
            elif k < len(attesi) and int(dt.timestamp()) != attesi[k]: prob.append(f'VEVENT {k}: DTSTART {dt.isoformat()}')
        al = [a for a in e.walk('VALARM')]
        if len(al) != 1: prob.append(f'VEVENT {k}: {len(al)} VALARM')
        for a in al:
            if a.get('ACTION') != 'DISPLAY' or 'TRIGGER' not in a or 'DESCRIPTION' not in a: prob.append(f'VEVENT {k}: VALARM incompleto')
    return prob

attesi = json.load(open(sys.argv[3]))
buono, guasto = controlla(sys.argv[1], attesi), controlla(sys.argv[2], attesi)
print(json.dumps({'icalendar': __import__('icalendar').__version__, 'buono': buono or 'nessun problema', 'guasto': guasto,
                  'esito5': not buono and bool(guasto)}, ensure_ascii=False, indent=1))
