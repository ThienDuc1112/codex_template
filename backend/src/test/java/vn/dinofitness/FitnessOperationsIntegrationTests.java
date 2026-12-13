package vn.dinofitness;

import java.net.CookieManager;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.assertThat;

@Testcontainers
@Import(FitnessOperationsIntegrationTests.FixedClock.class)
@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT, properties="app.bootstrap-staff.enabled=false")
class FitnessOperationsIntegrationTests {
    @Container static final PostgreSQLContainer DATABASE=new PostgreSQLContainer(DockerImageName.parse("postgres:17-alpine@sha256:69bacad2d537e24ac7f3e54cf875c3f0c2e8a985a40db3f63d27ab777748cd67").asCompatibleSubstituteFor("postgres"));
    @DynamicPropertySource static void database(DynamicPropertyRegistry properties) {
        properties.add("spring.datasource.url",DATABASE::getJdbcUrl);properties.add("spring.datasource.username",DATABASE::getUsername);properties.add("spring.datasource.password",DATABASE::getPassword);
    }
    @TestConfiguration static class FixedClock {
        @Bean @Primary Clock clock() {return Clock.fixed(Instant.parse("2026-12-12T03:00:00Z"),ZoneId.of("Asia/Ho_Chi_Minh"));}
    }
    @LocalServerPort int port;
    @Autowired JdbcTemplate db;
    @Autowired PasswordEncoder passwords;
    @Autowired ObjectMapper json;
    HttpClient visitor() {return HttpClient.newBuilder().cookieHandler(new CookieManager()).build();}
    HttpResponse<String> send(HttpClient client,String method,String path,String payload,boolean csrf) throws Exception {
        var request=HttpRequest.newBuilder(URI.create("http://localhost:"+port+"/api/v1"+path));
        if(csrf) {var token=body(send(client,"GET","/auth/csrf",null,false));request.header(token.get("headerName").asText(),token.get("token").asText());}
        request.header("Content-Type","application/json");
        return client.send(request.method(method,payload==null?HttpRequest.BodyPublishers.noBody():HttpRequest.BodyPublishers.ofString(payload)).build(),HttpResponse.BodyHandlers.ofString());
    }
    JsonNode body(HttpResponse<String> response) {return json.readTree(response.body());}
    HttpClient staff() throws Exception {
        String username="staff-"+UUID.randomUUID();
        db.update("INSERT INTO staff_accounts(id,username,display_name,password_hash) VALUES (?,?,?,?)",UUID.randomUUID(),username,"Nhân viên thử nghiệm",passwords.encode("integration-password-only"));
        HttpClient client=visitor(); var token=body(send(client,"GET","/auth/csrf",null,false));
        var response=client.send(HttpRequest.newBuilder(URI.create("http://localhost:"+port+"/api/v1/auth/login"))
            .header("Content-Type","application/x-www-form-urlencoded").header(token.get("headerName").asText(),token.get("token").asText())
            .POST(HttpRequest.BodyPublishers.ofString("username="+username+"&password=integration-password-only")).build(),HttpResponse.BodyHandlers.ofString());
        assertThat(response.statusCode()).isEqualTo(200);return client;
    }
    JsonNode create(HttpClient client,String path,Object payload) throws Exception {
        var response=send(client,"POST",path,json.writeValueAsString(payload),true);
        assertThat(response.statusCode()).withFailMessage(response.body()).isEqualTo(201);return body(response);
    }
    JsonNode member(HttpClient client) throws Exception {return create(client,"/staff/members",Map.of("fullName","Hội viên thử nghiệm","phone","0901234567"));}
    JsonNode plan(HttpClient client,int days) throws Exception {return create(client,"/staff/plans",Map.of("code","P"+UUID.randomUUID().toString().substring(0,8),"name","Gói thử nghiệm","durationDays",days));}

    @Test void consultationRequiresConsentAndReplaysWithoutLeakingContactInformation() throws Exception {
        var client=visitor();String requestId=UUID.randomUUID().toString();
        var payload=Map.of("fullName","Khách thử nghiệm","phone","090 123 4567","message","Tư vấn tập luyện","consent",true,"consentVersion","contact-v1","requestId",requestId);
        var first=create(client,"/public/consultations",payload);var replay=create(client,"/public/consultations",payload);
        assertThat(replay.get("id")).isEqualTo(first.get("id"));assertThat(first.toString()).doesNotContain("090", "fullName");
        var invalid=new java.util.HashMap<String,Object>(payload);invalid.put("consent",false);
        assertThat(send(client,"POST","/public/consultations",json.writeValueAsString(invalid),true).statusCode()).isEqualTo(400);
        invalid.put("consent",true);invalid.put("message","Nội dung khác");
        assertThat(send(client,"POST","/public/consultations",json.writeValueAsString(invalid),true).statusCode()).isEqualTo(409);
        assertThat(send(client,"GET","/staff/consultations",null,false).statusCode()).isEqualTo(401);
    }

    @Test void staffSessionsEnforceCsrfLogoutAndDisabledAccounts() throws Exception {
        var client=staff();var profile=body(send(client,"GET","/auth/me",null,false));
        assertThat(send(client,"POST","/staff/members","{}",false).statusCode()).isEqualTo(403);
        assertThat(send(client,"POST","/auth/logout",null,true).statusCode()).isEqualTo(204);
        assertThat(send(client,"GET","/auth/me",null,false).statusCode()).isEqualTo(401);
        var second=staff();var secondProfile=body(send(second,"GET","/auth/me",null,false));
        db.update("UPDATE staff_accounts SET enabled=false WHERE id=?",UUID.fromString(secondProfile.get("id").asText()));
        assertThat(send(second,"GET","/staff/members",null,false).statusCode()).isEqualTo(401);
    }

    @Test void memberValidationSearchOptimisticUpdatesAndArchivingPreserveHistory() throws Exception {
        var client=staff();var member=member(client);String id=member.get("id").asText();
        assertThat(send(client,"POST","/staff/members","{\"fullName\":\"\",\"phone\":\"x\"}",true).statusCode()).isEqualTo(400);
        var search=body(send(client,"GET","/staff/members?q="+URLEncoder.encode(member.get("memberCode").asText(),StandardCharsets.UTF_8),null,false));
        assertThat(search.get("totalElements").asInt()).isEqualTo(1);
        String update="{\"fullName\":\"Tên đã sửa\",\"phone\":\"0901234567\",\"version\":0}";
        assertThat(send(client,"PATCH","/staff/members/"+id,update,true).statusCode()).isEqualTo(200);
        assertThat(send(client,"PATCH","/staff/members/"+id,update,true).statusCode()).isEqualTo(409);
        assertThat(send(client,"POST","/staff/members/"+id+"/archive","{\"reason\":\"Ngừng sử dụng\",\"version\":1}",true).statusCode()).isEqualTo(200);
        var plan=plan(client,30);
        assertThat(send(client,"POST","/staff/members/"+id+"/memberships",json.writeValueAsString(Map.of("planId",plan.get("id").asText(),"startDate","2026-12-12","requestId",UUID.randomUUID())),true).statusCode()).isEqualTo(409);
    }

    @Test void membershipsUseInclusiveDatesSnapshotsRenewalsCancellationAndReplay() throws Exception {
        var client=staff();var member=member(client);var plan=plan(client,30);String id=member.get("id").asText();String path="/staff/members/"+id+"/memberships";
        var request=Map.of("planId",plan.get("id").asText(),"startDate","2026-12-12","requestId",UUID.randomUUID());
        var first=create(client,path,request);assertThat(first.get("endDate").asText()).isEqualTo("2027-01-10");assertThat(first.get("status").asText()).isEqualTo("ACTIVE");
        assertThat(create(client,path,request).get("id")).isEqualTo(first.get("id"));
        var overlapping=new java.util.HashMap<String,Object>(request);overlapping.put("requestId",UUID.randomUUID());
        assertThat(send(client,"POST",path,json.writeValueAsString(overlapping),true).statusCode()).isEqualTo(409);
        assertThat(send(client,"PATCH","/staff/plans/"+plan.get("id").asText(),"{\"name\":\"Tên gói mới\",\"durationDays\":10,\"active\":true,\"version\":0}",true).statusCode()).isEqualTo(200);
        var renewal=create(client,"/staff/members/"+id+"/renewals",Map.of("planId",plan.get("id").asText(),"requestId",UUID.randomUUID()));
        assertThat(renewal.get("startDate").asText()).isEqualTo("2027-01-11");assertThat(renewal.get("status").asText()).isEqualTo("UPCOMING");
        var history=body(send(client,"GET",path,null,false));assertThat(history.toString()).contains("Gói thử nghiệm","Tên gói mới");
        assertThat(send(client,"POST","/staff/memberships/"+first.get("id").asText()+"/cancel","{\"reason\":\"Điều chỉnh\",\"version\":0}",true).statusCode()).isEqualTo(200);
        assertThat(body(send(client,"GET",path,null,false)).toString()).contains("CANCELLED");
        assertThat(db.queryForObject("SELECT count(*) FROM audit_events WHERE entity_id=?",Long.class,UUID.fromString(first.get("id").asText()))).isEqualTo(2L);
    }

    @Test void concurrentRegistrationsCannotCreateOverlappingPeriods() throws Exception {
        var client=staff();var member=member(client);var plan=plan(client,30);String path="/staff/members/"+member.get("id").asText()+"/memberships";
        var token=body(send(client,"GET","/auth/csrf",null,false));
        try(var executor=Executors.newFixedThreadPool(2)) {
            var requests=java.util.stream.IntStream.range(0,2).mapToObj(index->CompletableFuture.supplyAsync(()->{
                try {
                    String payload=json.writeValueAsString(Map.of("planId",plan.get("id").asText(),"startDate","2026-12-12","requestId",UUID.randomUUID()));
                    return client.send(HttpRequest.newBuilder(URI.create("http://localhost:"+port+"/api/v1"+path)).header("Content-Type","application/json").header(token.get("headerName").asText(),token.get("token").asText()).POST(HttpRequest.BodyPublishers.ofString(payload)).build(),HttpResponse.BodyHandlers.ofString()).statusCode();
                } catch(Exception error) {throw new RuntimeException(error);}
            },executor)).toList();
            assertThat(requests.stream().map(CompletableFuture::join).toList()).containsExactlyInAnyOrder(201,409);
        }
    }

    @Test void consultationStaffUpdatesKeepOriginalMessageAndRejectStaleVersion() throws Exception {
        var client=staff();var submitted=create(client,"/public/consultations",Map.of("fullName","Khách thử nghiệm","phone","0901234567","message","Nội dung gốc","consent",true,"consentVersion","contact-v1","requestId",UUID.randomUUID()));
        String path="/staff/consultations/"+submitted.get("id").asText();
        assertThat(send(client,"PATCH",path,"{\"status\":\"CONTACTED\",\"version\":0}",true).statusCode()).isEqualTo(200);
        assertThat(send(client,"PATCH",path,"{\"status\":\"CLOSED\",\"version\":0}",true).statusCode()).isEqualTo(409);
        assertThat(body(send(client,"GET",path,null,false)).get("message").asText()).isEqualTo("Nội dung gốc");
    }

    @Test void invalidLoginDoesNotCreateAnAuthenticatedSession() throws Exception {
        var client=visitor();var token=body(send(client,"GET","/auth/csrf",null,false));
        var response=client.send(HttpRequest.newBuilder(URI.create("http://localhost:"+port+"/api/v1/auth/login"))
            .header("Content-Type","application/x-www-form-urlencoded").header(token.get("headerName").asText(),token.get("token").asText())
            .POST(HttpRequest.BodyPublishers.ofString("username=nonexistent&password=invalid-password")).build(),HttpResponse.BodyHandlers.ofString());
        assertThat(response.statusCode()).isEqualTo(401);
        assertThat(response.body()).doesNotContain("invalid-password","passwordHash");
        assertThat(send(client,"GET","/auth/me",null,false).statusCode()).isEqualTo(401);
    }

    @Test void lastDayIsInclusiveAndEndedPeriodsAreExpired() throws Exception {
        var client=staff();var plan=plan(client,30);
        var first=member(client);var second=member(client);
        var lastDay=create(client,"/staff/members/"+first.get("id").asText()+"/memberships",Map.of("planId",plan.get("id").asText(),"startDate","2026-11-13","requestId",UUID.randomUUID()));
        assertThat(lastDay.get("endDate").asText()).isEqualTo("2026-12-12");assertThat(lastDay.get("status").asText()).isEqualTo("ACTIVE");
        var expired=create(client,"/staff/members/"+second.get("id").asText()+"/memberships",Map.of("planId",plan.get("id").asText(),"startDate","2026-11-12","requestId",UUID.randomUUID()));
        assertThat(expired.get("status").asText()).isEqualTo("EXPIRED");
        assertThat(send(client,"PATCH","/staff/plans/"+plan.get("id").asText(),"{\"name\":\"Ngừng dùng\",\"durationDays\":30,\"active\":false,\"version\":0}",true).statusCode()).isEqualTo(200);
        assertThat(send(client,"POST","/staff/members/"+second.get("id").asText()+"/renewals",json.writeValueAsString(Map.of("planId",plan.get("id").asText(),"requestId",UUID.randomUUID())),true).statusCode()).isEqualTo(409);
    }

    @Test void unknownFieldsCannotAssignProtectedMemberProperties() throws Exception {
        var client=staff();
        assertThat(send(client,"POST","/staff/members","{\"fullName\":\"Thử nghiệm\",\"phone\":\"0000000000\",\"archivedAt\":\"2026-12-12\"}",true).statusCode()).isEqualTo(400);
        assertThat(send(client,"POST","/staff/plans","{\"code\":\"FRACTIONAL\",\"name\":\"Gói sai\",\"durationDays\":1.5}",true).statusCode()).isEqualTo(400);
    }
}
