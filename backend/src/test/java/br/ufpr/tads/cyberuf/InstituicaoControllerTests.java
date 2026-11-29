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
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(
        webEnvironment =
                SpringBootTest.WebEnvironment.RANDOM_PORT
)
class InstituicaoControllerTests {

    @Value("${local.server.port}")
    private int port;

    private final HttpClient client =
            HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(5))
                    .build();

    @Test
    void deveListarInstituicoes() throws Exception {

        var response = get("/api/instituicoes");

        assertEquals(200, response.statusCode());
        assertTrue(response.body().contains("\"UFPR\""));
        assertTrue(response.body().contains("\"USP\""));
        assertTrue(response.body().contains("\"PUCPR\""));
    }

    @Test
    void devePesquisarPorSigla() throws Exception {

        var response = get(
                "/api/instituicoes?busca=UFPR"
        );

        assertEquals(200, response.statusCode());
        assertTrue(response.body().contains("\"UFPR\""));
    }

    @Test
    void devePesquisarSemAcentos() throws Exception {

        var response = get(
                "/api/instituicoes?busca=PARANA"
        );

        assertEquals(200, response.statusCode());
        assertTrue(response.body().contains("\"UFPR\""));
    }

    @Test
    void deveRetornarListaVazia() throws Exception {

        var response = get(
                "/api/instituicoes?busca=zzzzzz999999"
        );

        assertEquals(200, response.statusCode());
        assertEquals("[]", response.body().trim());
    }

    @Test
    void deveRejeitarBuscaMuitoLonga() throws Exception {

        var response = get(
                "/api/instituicoes?busca=" + "a".repeat(121)
        );

        assertEquals(400, response.statusCode());
    }

    @Test
    void deveRetornar404ParaIdInexistente()
            throws Exception {

        var response = get(
                "/api/instituicoes/9223372036854775807"
        );

        assertEquals(404, response.statusCode());
    }

    @Test
    void deveRejeitarIdInvalido() throws Exception {

        var response = get(
                "/api/instituicoes/-1"
        );

        assertEquals(400, response.statusCode());
    }

    private HttpResponse<String> get(String caminho)
            throws Exception {

        HttpRequest request =
                HttpRequest.newBuilder()
                        .uri(URI.create(
                                "http://127.0.0.1:" +
                                port + caminho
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