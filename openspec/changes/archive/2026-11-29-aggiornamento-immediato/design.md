# Design: aggiornamento-immediato

Rete prima con `cache: 'no-cache'` (rivalida con il server), timeout di 4 s
e ripiego sulla copia locale; la copia si aggiorna a ogni risposta valida.
Costo: con la rete ogni apertura fa le richieste (pochi KB, risposte 304).
