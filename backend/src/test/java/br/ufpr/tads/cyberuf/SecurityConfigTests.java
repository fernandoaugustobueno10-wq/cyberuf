package br.ufpr.tads.cyberuf;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT
)
class SecurityConfigTests {

    @Value("${local.server.port}")
    private int port;

    private final HttpClient client =
        HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    @Test
    void devePermitirEndpointDeSaude() throws Exception {
        assertEquals(200, get("/api/health").statusCode());
    }

    @Test
    void devePermitirConsultaDeInstituicoes() throws Exception {
        assertEquals(
            200,
            get("/api/instituicoes").statusCode()
        );
    }

    @Test
    void deveBloquearRotaPrivadaSemAutenticacao()
            throws Exception {

        assertEquals(
            401,
            get("/api/usuarios/me").statusCode()
        );
    }

    @Test
    void deveBloquearPostSemTokenCsrf() throws Exception {

        var request = HttpRequest.newBuilder()
            .uri(URI.create(
                "http://127.0.0.1:" + port + "/api/instituicoes"
            ))
            .timeout(Duration.ofSeconds(5))
            .POST(HttpRequest.BodyPublishers.noBody())
            .build();

        var response = client.send(
            request,
            HttpResponse.BodyHandlers.ofString()
        );

        assertEquals(403, response.statusCode());
    }

    private HttpResponse<String> get(String caminho)
            throws Exception {

        var request = HttpRequest.newBuilder()
            .uri(URI.create(
                "http://127.0.0.1:" + port + caminho
            ))
            .timeout(Duration.ofSeconds(5))
            .GET()
            .build();

        return client.send(
            request,
            HttpResponse.BodyHandlers.ofString()
        );
    }
}