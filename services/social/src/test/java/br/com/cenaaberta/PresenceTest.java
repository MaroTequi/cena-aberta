package br.com.cenaaberta;

import java.time.OffsetDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PresenceTest {
    @Test void restrictsOnlinePeopleToFriendsAndCurrentRoomAndExpiresIdleSessions() {
        var db=TestDatabase.migrated();
        var presence=new Presence(db,new ActiveActors(db));
        String ana="ana-12345678", bia="bia-12345678", caio="caio-12345678", outsider="fora-12345678";
        for(String actor:List.of(ana,bia,caio,outsider)) TestDatabase.profile(db,actor);
        TestDatabase.friends(db,ana,bia);
        db.update("insert into movie_room(id,owner,name,expires) values('room',?,'Sala',?)",ana,OffsetDateTime.now().plusHours(1));
        for(String actor:List.of(ana,caio)) db.update("insert into movie_room_member(room,actor) values('room',?)",actor);
        assertTrue(presence.online(ana,"").isEmpty());
        presence.heartbeat(bia);
        presence.heartbeat(caio);
        assertEquals(List.of("bia"),presence.online(ana,"").stream().map(p->p.get("username")).toList());
        assertEquals(List.of("bia","caio"),presence.online(ana,"room").stream().map(p->p.get("username")).toList());
        assertTrue(presence.online(outsider,"room").isEmpty());
        db.update("update profile set last_seen_at=? where actor=?",OffsetDateTime.now().minusMinutes(3),bia);
        assertTrue(presence.online(ana,"").isEmpty());
        db.update("update profile set active=false where actor=?",caio);
        assertTrue(presence.online(ana,"room").isEmpty());
    }
}
