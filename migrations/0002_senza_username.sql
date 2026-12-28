-- Lo username Telegram non si salva più (P2, Q50, C22). Da applicare DOPO la pubblicazione del codice che non lo usa
-- (versione 15): il codice precedente legge la colonna a ogni richiesta e senza di essa l'account non funziona.
ALTER TABLE utenti DROP COLUMN username;
