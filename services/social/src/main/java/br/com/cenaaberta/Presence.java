package br.com.cenaaberta;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
public class Presence {
    private final JdbcTemplate db;
    private final ActiveActors actors;

    Presence(JdbcTemplate db, ActiveActors actors) {
        this.db = db;
        this.actors = actors;
    }

    @PutMapping("/presence")
    void heartbeat(@RequestHeader("X-Actor") String actor) {
        actors.requireActive(actor);
        db.update("update profile set last_seen_at=CURRENT_TIMESTAMP where actor=? and active=true", actor);
    }

    @GetMapping("/presence")
    List<Map<String,Object>> online(@RequestHeader("X-Actor") String actor,
                                   @RequestParam(defaultValue="") String room) {
        actors.requireActive(actor);
        return db.queryForList("""
            select p.username,p.name from profile p
            where p.active=true and p.last_seen_at >= ? and (
                p.actor in (""" + Friendships.FRIENDS_OF + """
                ) or exists (
                    select 1 from movie_room_member me
                    join movie_room_member peer on peer.room=me.room
                    join movie_room r on r.id=me.room
                    where me.actor=? and me.room=? and peer.actor=p.actor and r.expires>CURRENT_TIMESTAMP
                )
            ) order by p.name,p.username
            """, OffsetDateTime.now().minusMinutes(2), actor,actor,actor,actor,room);
    }
}
