-- Account facoltativo (I2, C9): utenti Telegram, sessioni, accessi in corso, ricette (D16–D18)
CREATE TABLE utenti (
  sub TEXT PRIMARY KEY,
  nome TEXT,
  username TEXT,
  creato INTEGER NOT NULL,
  versione INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE sessioni (
  hash TEXT PRIMARY KEY,
  sub TEXT NOT NULL REFERENCES utenti(sub) ON DELETE CASCADE,
  scade INTEGER NOT NULL
);
CREATE TABLE accessi_in_corso (
  state TEXT PRIMARY KEY,
  verifier TEXT NOT NULL,
  creato INTEGER NOT NULL
);
CREATE TABLE ricette (
  sub TEXT NOT NULL REFERENCES utenti(sub) ON DELETE CASCADE,
  id TEXT NOT NULL,
  dati TEXT NOT NULL,
  versione INTEGER NOT NULL,
  PRIMARY KEY (sub, id)
);
CREATE INDEX ricette_versione ON ricette (sub, versione);
CREATE TABLE meta (chiave TEXT PRIMARY KEY, valore TEXT NOT NULL);
