CREATE TABLE covenant_rooms (code TEXT PRIMARY KEY, rev INTEGER NOT NULL, data TEXT NOT NULL, created INTEGER NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX covenant_rooms_expires ON covenant_rooms(expires);
--> statement-breakpoint
CREATE TABLE covenant_relay (code TEXT NOT NULL, player TEXT NOT NULL, mid TEXT NOT NULL, seq INTEGER NOT NULL, data TEXT NOT NULL, seen INTEGER NOT NULL, PRIMARY KEY (code, player));
