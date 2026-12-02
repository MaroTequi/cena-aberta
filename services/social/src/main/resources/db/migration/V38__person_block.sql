CREATE TABLE person_block (
 blocker varchar(160) NOT NULL REFERENCES profile(actor) ON DELETE CASCADE,
 blocked varchar(160) NOT NULL REFERENCES profile(actor) ON DELETE CASCADE,
 PRIMARY KEY(blocker,blocked), CHECK(blocker <> blocked)
);
