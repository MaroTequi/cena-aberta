CREATE TABLE friend_response_notice (
 request_id varchar(36) PRIMARY KEY,
 recipient varchar(160) NOT NULL REFERENCES profile(actor) ON DELETE CASCADE,
 responder varchar(160) NOT NULL REFERENCES profile(actor) ON DELETE CASCADE,
 kind varchar(16) NOT NULL CHECK (kind IN ('friendAccepted','friendDeclined')),
 created timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX friend_response_recipient ON friend_response_notice(recipient,created);
