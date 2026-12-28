# P-018 — Ricerca delle serie nel tempo del volume

Data di accesso di tutte le fonti: 2026-12-26. Nessun confronto col modello in questo file. PDF e immagini scaricati nella scratchpad di sessione (non versionati).

Dose in fresco: secco attivo/0,4, istantaneo/0,33. In `serie.csv` V = valore / valore iniziale; `errore_V` = 0 nel punto di origine e nelle righe da equazione.

## Serie in serie.csv

| Serie | Fonte e posizione | Dose fresco | Sale / zucchero | T | Origine del tempo | Durata, passo | Note sulla qualità |
|---|---|---|---|---|---|---|---|
| covino-2023 | Foods 12:1407, Fig. 1A, https://pmc.ncbi.nlm.nih.gov/articles/PMC10093465/ | 0,066% fresco (0,04% su 60,35% di farina) | 3,12 / 0 | 22 °C cella, 80% UR | panetti formati dopo 20 min di riposo | 0–48 h, 1 h | la migliore: V da analisi d'immagine del panetto (semisferoide), pixel ±0,02; acqua 62,5% |
| dalvi-fresco | Dalvi et al. 2016, Fig. 2, https://repositorio.ufmg.br/bitstreams/ffda642f-8e56-46f7-b3c7-d9f1b51e3d92/download | 4,5% | 2,5 / 6,5 (+6% margarina) | 28 °C ambiente | dopo l'impasto, provette riempite | 0–70 min, 5 min | cilindro 100 mL, 20 cm³ iniziali; media di 4 repliche; lievito attivato 15 min a 35 °C |
| dalvi-secco | stessa, Fig. 3 | 4,55% se istantaneo (3,75 se attivo): 1,5% secco, tipo non detto | idem | 28 °C | idem | 0–95 min, 5 min | idem; repliche disperse (FSeco1 più lenta) |
| ucd-fig11 | tesi UC Davis, Fig. 11B (p. 51), https://escholarship.org/content/qt9g79p4q4/qt9g79p4q4.pdf | 6,06% (2% Saf Instant) | 2 / 2 | 32 °C cella | inizio appretto, 7 min dopo fine impasto | 0–90 min, 10 min | altezza al centro di un filoncino in stampo (non recipiente a pareti dritte); farina non detta |
| ucd-fig17A, ucd-fig17B | stessa, Fig. 17 (p. 76), farina T114 | 6,06% | 2 / 2 | 32 °C cella (stanza 26 e 20 °C) | idem | idem | punti dati (blu), non la curva |
| ucd-tab11-* (15) | stessa, Tab. 11 (p. 77), eq. 6 (p. 50) | 6,06% | 2 / 2 | 32 °C | idem | 0–90 min calcolati ogni 10 | equazione con coefficienti medi (n=9 per farina); V = (1+Δh/h0(t))/(1+Δh/h0(0)). NON indipendenti fra loro né dalle Fig. 11 e 17; l'autore segnala α poco affidabile (molte prove senza plateau) |
| gally-35 | tesi Oniris 2017, Fig. 81B p. 132 (pag. PDF 140), curva nera, https://theses.fr/2017ONIR102F.pdf | 4,13% se istantaneo (3,41 se attivo): 0,8 g/100 g impasto, farina 58,7 g | 1,87 / 4,94 (+olio 4,1%, latte 1,5%) | 35 °C cella, impasto in salita da circa 20 °C | dopo impasto e 15 min di riposo | 0–145 min, campionata ogni 5 | 850 g in stampo; pixel ±0,04; fuori da 18–30 °C |

Conteggio: 22 serie in tutto; 7 da dati misurati (1 + 2 medie + 3 + 1), 15 da equazione. Da 4 fonti.

Temperatura: entro 18–30 °C solo covino-2023 e le due dalvi.

### Repliche Dalvi (cm³ ogni 5 min, lettura a occhio ±1)

- F1: 20,29,35,43,50,56,64,70,73,76,79,80,81,81,81 (a 5 min F1 è coperto da F2: assunto 29)
- F2: 20,29,30,44,51,59,66,71,75,78,80,81,83,83,83
- F3: 20,24,38,47,54,62,70,74,78,80,82,83,84,85,85
- F4: 20,30,40,48,56,64,73,80,83,84,85,87,88,89,89
- S1: 20,22,23,27,28,30,30,36,40,43,45,48,52,54,59,62,65,67,68,68
- S2: 20,21,28,31,35,37,40,43,44,48,54,58,60,64,68,71,74,75,75,75
- S3: 20,22,25,29,31,35,39,42,47,50,54,58,62,66,70,72,75,76,76,76
- S4: 20,28,30,34,37,39,44,48,50,54,57,59,61,64,68,73,77,79,79,79

## Tempi al raddoppio (interpolazione lineare)

| Fonte | Dose fresco | T | t al raddoppio |
|---|---|---|---|
| covino-2023 | 0,066% | 22 °C | 15,2 h (il testo dice «16 h»; V=3 circa 24–25 h) |
| dalvi-fresco | 4,5% | 28 °C | 12 min (passo 5 min: rado rispetto al raddoppio) |
| dalvi-secco | 4,55% (ist.) | 28 °C | 32 min |
| gally-35 | 4,13% (ist.) | 35 °C | 81 min (V=3 a circa 122 min) |
| ucd-fig17B | 6,06% | 32 °C | circa 71 min |
| ucd-fig17A, fig11 | 6,06% | 32 °C | non raggiunto in 90 min (1,99 e 1,92) |
| ucd-tab11 | 6,06% | 32 °C | solo Zen 81, Ing 83, Bio 90 min; le altre sotto 2 a 90 min |

## Massimi, plateau e cali

| Fonte | Massimo | Dopo |
|---|---|---|
| covino-2023 (22 °C) | 3,30 a 32 h | calo a circa 3,15 e plateau fino a 48 h |
| dalvi-fresco (28 °C) | 4,23 (repliche 4,05–4,45) a 65 min | piatto fino a 70 min (finestra breve) |
| dalvi-secco (28 °C) | 3,73 (3,40–3,95) a 90 min | piatto fino a 95 min |
| ucd-fig17B (32 °C) | 2,12 a 80 min | un solo punto più basso (2,04): calo non accertato |
| gally-35 | nessuno (3,70 a 145 min, ancora in salita) | — |

Plateau o calo da due fonti: Covino e Dalvi.

## Serie lette ed escluse

- AISTEC 2022 (Napoli), Fig. 1B, https://www.iris.unina.it/retrieve/fdd719af-5d43-4550-969e-772a088beb4d/AISTEC%202022%20(1).pdf : doppione di covino-2023 (stessa ricetta, stessi valori a 2, 4, 8, 16, 24 h).
- Limongi 2012, https://www.redalyc.org/pdf/3959/395940114010.pdf : impasto pizza, solo altezze massime Hm in mm al reofermentometro (27–33 °C, 30–42 min, sotto 2 kg), senza altezza iniziale: V non calcolabile. Lievito circa 2%, tipo non detto. La Fig. 1 (reofermentogrammi) non è stata letta.
- Voica e Codina 2009, https://journal-of-agroalimentary.ro/admin/articole/29220L5_Codina_Gerogiana_211-215.pdf : altezza al reofermentometro sotto pistone, niente V relativo (controllata solo sul testo).
- E3S 180:03012 (2020), letto via web.archive.org: CO2 e volume del pane cotto, nessuna serie del volume dell'impasto.
- IJFS 35(4) 2328, https://www.itjfs.com/index.php/ijfs/en/article/download/2328/1025/14482 : panetti per pizza, volumi solo a pochi tempi (8 e 16 h, da estratto di ricerca; figure non lette): meno di 4 punti.
- Hohenheim, Processes 8:1669: stima di CO2 nelle bolle, nessuna serie di volume utilizzabile. CAIM 16(1) 2025 (Padova): simulazione, non misure. AESR 12(2) 2025 e PMC11722544: lieviti non di birra o lievito in impasto madre. Unavarra: lievito madre. Timmermans (pasta sfoglia lievitata, 8% lievito, 14% saccarosio): non pertinente. Albasir (Huddersfield, sfogliatura con crusca) e tesi univpm (compilativa su lievito madre): controllati solo su titoli e didascalie. Oniris 2019 (https://theses.fr/2019ONIR122F.pdf): controllato solo l'elenco delle figure e per parole chiave, nessuna serie trovata.
- Gally, Fig. 85 (rampe di riscaldamento 0,2–10 °C/min): temperatura non costante, non letta.

## Non raggiunte o solo in parte

- Romano et al. 2007, J. Food Eng. 83:142 (doi 10.1016/j.jfoodeng.2007.02.014): a pagamento (OpenAlex: closed), academia.edu 403. Visti solo estratti di ricerca: massimo 2–3 volte secondo la dose.
- Chevallier, Zúñiga, Le-Bail 2012, Food Bioprocess Technol. 5:609 (doi 10.1007/s11947-009-0319-3): a pagamento, academia.edu 403. Estratto non verificato: 25/30/35 °C, finali 200/275/375 cm³/100 g.
- Chiotellis e Campbell 2003, I e II (doi 10.1205/096030803322437965): a pagamento, solo abstract/estratti.
- «Expansion profiles of wheat doughs fermented by seven commercial baker's yeasts» (ScienceDirect S0733521013000933): solo abstract (3 dosi, 5–35 °C). Sarebbe la fonte più utile per dose e temperatura.
- Shehzad et al. 2010 (doi 10.1016/j.foodres.2010.05.019): a pagamento.
- pizzamaking.com (discussioni 7225, 16597): 403. Solo estratti non verificati (0,012% IDY, 80 °F, raddoppio circa 18 h): non usare.
- ovenlytic.com (1% istantaneo, 63 °F, 2 h 52): pagina scaricata ma di affidabilità dubbia (firma «virtual voice»), non usata.
- Massey (mro.massey.ac.nz) e tesi Godenzi (repositorio.uns.edu.pe): tempo scaduto. Tandfonline (Cogent 2026; IJFP 2016): 403.

## Che cosa manca

- Coppie per la dose (stessa fonte e temperatura, dose almeno doppia): nessuna.
- Coppie per la temperatura (stessa fonte e dose, almeno 10 °C): nessuna.
- Serie a 18–30 °C con dose bassa (0,1–1%): solo covino-2023.
