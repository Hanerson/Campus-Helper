package com.campushelper.tracepulse;

import com.sun.net.httpserver.HttpServer;
import io.tracepulse.starter.TracePulseResolver;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(
        classes = TracePulseEndToEndTest.TestApp.class,
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
                "spring.cache.type=none",
                "spring.data.redis.repositories.enabled=false"
        })
class TracePulseHttpReportingTest {

    private static final BlockingQueue<String> RECEIVED = new LinkedBlockingQueue<>();
    private static final HttpServer INGEST = startIngestStub();

    private static HttpServer startIngestStub() {
        try {
            HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
            server.createContext("/api/ingest/v1/events", exchange -> {
                try (exchange) {
                    RECEIVED.add(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
                    exchange.sendResponseHeaders(202, -1);
                }
            });
            server.start();
            return server;
        } catch (IOException failure) {
            throw new IllegalStateException(failure);
        }
    }

    @DynamicPropertySource
    static void tracePulseServerUrl(DynamicPropertyRegistry registry) {
        registry.add("tracepulse.server-url", () -> "http://127.0.0.1:" + INGEST.getAddress().getPort());
    }

    @Autowired
    ConfigurableApplicationContext context;

    @Value("${local.server.port}")
    int port;

    @Test
    void reportsCapturedExceptionOverHttp() throws Exception {
        HttpRequest request = HttpRequest.newBuilder(
                        URI.create("http://localhost:" + port + "/tracepulse-smoke/boom"))
                .GET()
                .build();
        HttpResponse<String> response = HttpClient.newHttpClient()
                .send(request, HttpResponse.BodyHandlers.ofString());
        assertThat(response.statusCode()).isEqualTo(500);

        String payload = RECEIVED.poll(5, TimeUnit.SECONDS);
        assertThat(payload).isNotNull();
        assertThat(payload)
                .contains("\"projectId\":\"campus-helper\"")
                .contains("\"requestMethod\":\"GET\"")
                .contains("\"requestPath\":\"/tracepulse-smoke/boom\"")
                .contains("\"exceptionClass\":\"java.lang.IllegalStateException\"")
                .doesNotContain("secret-message");
        assertThat(context.getBean(TracePulseResolver.class).captureFailures()).isZero();
    }
}
