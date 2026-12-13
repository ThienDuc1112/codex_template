package vn.dinofitness;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

import static org.assertj.core.api.Assertions.assertThat;

@Testcontainers
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = "app.bootstrap-staff.enabled=false")
class BootstrapIntegrationTests {
    @Container
    static final PostgreSQLContainer DATABASE = new PostgreSQLContainer(
        DockerImageName.parse("postgres:17-alpine@sha256:69bacad2d537e24ac7f3e54cf875c3f0c2e8a985a40db3f63d27ab777748cd67")
            .asCompatibleSubstituteFor("postgres"));

    @DynamicPropertySource
    static void databaseProperties(DynamicPropertyRegistry properties) {
        properties.add("spring.datasource.url", DATABASE::getJdbcUrl);
        properties.add("spring.datasource.username", DATABASE::getUsername);
        properties.add("spring.datasource.password", DATABASE::getPassword);
    }

    @LocalServerPort
    int port;

    private HttpResponse<String> get(String path) throws Exception {
        return HttpClient.newHttpClient().send(
            HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).GET().build(),
            HttpResponse.BodyHandlers.ofString());
    }

    @Test
    void healthyDatabaseReturnsOnlyPublicStatus() throws Exception {
        var response = get("/api/v1/system/health");
        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body()).isEqualTo("{\"status\":\"UP\"}");
    }

    @Test
    void anonymousVisitorCannotReadStaffData() throws Exception {
        var response = get("/api/v1/staff/members");
        assertThat(response.statusCode()).isEqualTo(401);
        assertThat(response.body()).doesNotContain("password", "jdbc", "memberCode");
    }

    @Test
    void managementConfigurationIsNotExposed() throws Exception {
        assertThat(get("/api/v1/system/env").statusCode()).isEqualTo(401);
        assertThat(get("/api/v1/system/health/db").statusCode()).isEqualTo(401);
    }
}
