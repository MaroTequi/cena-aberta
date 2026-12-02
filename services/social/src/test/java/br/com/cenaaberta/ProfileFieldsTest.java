package br.com.cenaaberta;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import org.springframework.web.server.ResponseStatusException;
class ProfileFieldsTest {
 @Test void normalizesHandlesAndResolvesLegacyNames(){
  assertEquals("maro96",ProfileFields.username("Maro96"));
  assertEquals("maro fã / anime #1!",ProfileFields.lookupUsername("  Maro  Fã / Anime #1!  "));
 }
 @Test void rejectsInvalidHandles(){
  for(String s:new String[]{null,"ab","a".repeat(33),"maro fã","maro_user","@maro","josé","maro "," mar","a-b"})
   assertThrows(ResponseStatusException.class,()->ProfileFields.username(s));
 }
}
