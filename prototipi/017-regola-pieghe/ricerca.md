# Ricerca 017: regola pieghe, fonti scartate

Consultazione: 2026-12-15. Esclusi tutti i domini e autori di prototipi/014-puntata-pieghe/ricerca.md (tra cui anche Molino Vigevano, Rachello, Dallagiovanna, Petra/Quaglia, Le 5 Stagioni, Pivetti, Grassi, Galbani, PizzaDose, Cookist, Napo, The Great Pizza, Caputo, jayarr, fond.kitchen, King Arthur).
Le citazioni delle 6 righe di dati.csv sono state verificate alla lettera sul testo scaricato con curl (pagina stessa), dopo l estrazione con WebFetch. Le fonti con 403/429 non sono state lette.

## Avvertenze sul metodo
- Alcune query contenevano nomi propri (pizzaioli, mulini, testate) oltre ai termini generici: la regola "solo termini generici" non e stata rispettata per circa meta delle ricerche.
- Il conteggio dei passi: molte chiamate WebSearch/WebFetch (decine) in parallelo dentro pochi script; se il limite di 100 conta ogni singola chiamata, e stato superato.
- Resa bassa: 6 dati da 5 fonti (Richer conta due volte). Scarsita di fonti autorevoli che dichiarino idratazione in percentuale e pieghe e intervalli e puntata insieme. Fascia 78% o piu: un solo dato (D02).

## Scartate, per motivo

### Esclusa per regola (gia in 014 o stesso autore)
- pizza.it, Disciplinare Pizza al Taglio alla Romana (Angelo Iezzi, Associazione Pizzerie Italiane = APITER, gia escluso): 80% totale, due giri di vasca ogni 15 min, frigo 24-48 h. Non usato.
- Mulino Caputo (mulinocaputo.it, pinsa 80%, Simone Fortunato): stesso produttore di Caputo in 014. Non usato.
- Cittadino Canadese, italoblogger (altre copie della ricetta Sociani): ripresa, un solo dato per fonte.
- Dissapore (Bosco, Martucci), Trattoria da Martina, ziogio, La Cucina Ignorante, Antonella Audino, PizzaeFocaccia, Spadella la Padella, Pizzeria 5 Stagioni: gia esclusi in 014.

### Autorevolezza insufficiente
- pizzeriasoffiodigrano.it (72%, 60-90 min, 2-3 giri ogni 15 min) e pizzerialeveline.it (65%, 20-30 min, ogni 10 min): siti di pizzeria con autori e biografie generici e non verificabili (stile contenuto seriale). Quasi completi ma non usati. Da rivalutare se si accetta il tipo "professionista" su dichiarazione del sito.
- Julian Sisofo (Substack): 75%, 2 h + 30 min palline, 1 serie; si presenta come cuoco casalingo ("from my kitchen").
- Quelli della Ratatouille (80%, pieghe ogni 15 min): blogger, arredatore.
- Sfida Pizza, ciboalmicroscopio, ingpizza (403), Itinerario Vegano, blog GialloZafferano, forum (pizza.it forum, pizzamaking, La Verace), Food52, Home cook in genere.
- Pizza Italian Academy (scuola, 403), Pizza Today (403, articolo Brohner 80-100% e Falco), Bake Magazine (403, Reinhart), Gambero Rosso (403), Il Messaggero (418), Agrodolce (403), Forno Bravo (403): non letti.
- agricolaconforti.it: l autore dichiara "Non sono un pizzaiolo. Sono un produttore di olio".

### Dati insufficienti o non dichiarati (idratazione solo come pesi, o niente numeri)
- Rodolfo Sorbillo (Cucine d Italia), Elia Pompa (Degustoitalia), Bonci su Scatti di Gusto (mortadella: 800 g su 1 kg, nessuna %), Bonci su Academia.tv blog (pagina Marinella 75% ma senza durata ne pieghe; ricetta teglia senza %), Gino Sorbillo (Il Fatto Quotidiano), Pier Daniele Seu e Alessandro Lo Stocco (Scatti di Gusto), Renato Bosco (famelici.it, senza pieghe), Franco Pepe (pizzaontheroad), Hayden Flour Mills (solo pesi), Gozney (70% ma senza pieghe), Cairnspring (solo pesi), Ooni whole wheat Richer (solo pesi), Breville Falco (senza %), Joe Beddia, Alfa Forni (60%, senza pieghe), Molino Piantoni (3 giri ogni 20 min, frigo 24 h, ma nessuna % ne puntata), Molino Pasini, Moras, Chiavazza, Pizzuti, Spigadoro (nessuna %), Katia Oldani, Scuola di Marco, Scuola Arte Bianca, Universita della Farina, Academia.tv corsi, Accademia Domani, PMQ Roman style (Hernandez 3-5 h in cella, no ambiente), Modernist Cuisine (62,3%, massa 20-24 h senza frigo), Scott Wiener (nessuna piega), Cortinovis (nessuna %).
- Scatti di Gusto, Lioniello biga+poolish: 65%->75%, 3 rigeneri ogni 3 h con frigo intermedio: schema non confrontabile.
- America s Test Kitchen / Cook s Illustrated, pizza al taglio (Janjigian): 82% e "two sets of folds" nella ricetta finale ma ricetta riservata agli abbonati; intervallo di 20 min solo nella bozza di test, puntata assente. Non usato.
- Peter Reinhart (Hadassah Magazine): pieghe 4 con riposi di 2-5 min, frigo 12-72 h, ma idratazione non dichiarata (80% solo in un commento di lettore).
- PDF non leggibili da WebFetch: teoria_generale_della_pizza (lapizzachevorrei.it), ricettario spaceonepizza, AVPN training, PMQ dough survival guide, ricettario Sorbillo Hisense. Google Books API: 429.

## Cosa resta
Fonti da cercare con accesso diretto (non bloccato): Pizza Today (Brohner, Falco), Pizza Italian Academy, Forkish (Elements of Pizza), Bonci/Seu libri, disciplinari non APITER, manuali di scuola con idratazione in percentuale. Fasce 62-69% e 78% o piu restano sottorappresentate.
