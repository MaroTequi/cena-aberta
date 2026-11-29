CREATE TABLE room_filter_proposal (
 id varchar(36) PRIMARY KEY,
 room varchar(36) NOT NULL UNIQUE REFERENCES movie_room(id) ON DELETE CASCADE,
 proposer varchar(160) NOT NULL REFERENCES profile(actor),
 genres varchar(120) NOT NULL,
 media_type varchar(8) NOT NULL,
 subscribed_only boolean NOT NULL,
 status varchar(12) NOT NULL DEFAULT 'pending'
   CHECK(status IN ('pending','approved','declined','cancelled'))
);
CREATE TABLE room_filter_approval (
 proposal varchar(36) NOT NULL REFERENCES room_filter_proposal(id) ON DELETE CASCADE,
 actor varchar(160) NOT NULL REFERENCES profile(actor),
 PRIMARY KEY(proposal,actor)
);
