package com.campushelper.tracepulse;

import io.tracepulse.starter.ExceptionSnapshot;
import io.tracepulse.starter.LatestSnapshot;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.Import;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(
        classes = TracePulseEndToEndTest.TestApp.class,
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
                "tracepulse.mode=memory",
                "spring.cache.type=none",
                "spring.data.redis.repositories.enabled=false"
        })
class TracePulseEndToEndTest {

    @SpringBootConfiguration
    @EnableAutoConfiguration(exclude = DataSourceAutoConfiguration.class)
    @Import(BoomController.class)
    static class TestApp {
    }

    @RestController
    static class BoomController {
        @GetMapping("/tracepulse-smoke/boom")
        String boom() {
            throw new IllegalStateException("secret-message");
        }
    }

    @Autowired
    ConfigurableApplicationContext context;

    @Value("${local.server.port}")
    int port;

    @Test
    void capturesExceptionFromRealDispatcherServlet() throws Exception {
        HttpRequest request = HttpRequest.newBuilder(
                        URI.create("http://localhost:" + port + "/tracepulse-smoke/boom"))
                .GET()
                .build();
        HttpResponse<String> response = HttpClient.newHttpClient()
                .send(request, HttpResponse.BodyHandlers.ofString());
        assertThat(response.statusCode()).isEqualTo(500);

        LatestSnapshot snapshot = context.getBean(LatestSnapshot.class);
        assertThat(snapshot.current()).isPresent();
        ExceptionSnapshot event = snapshot.current().orElseThrow();
        assertThat(event.projectId()).isEqualTo("campus-helper");
        assertThat(event.requestMethod()).isEqualTo("GET");
        assertThat(event.requestPath()).isEqualTo("/tracepulse-smoke/boom");
        assertThat(event.exception().exceptionClass()).isEqualTo(IllegalStateException.class.getName());
        assertThat(event.exception().exceptionMessage()).isEqualTo("[redacted]");
        assertThat(event.toString()).doesNotContain("secret-message");
    }
}
