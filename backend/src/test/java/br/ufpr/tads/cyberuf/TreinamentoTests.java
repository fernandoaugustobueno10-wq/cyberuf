package br.ufpr.tads.cyberuf;

import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT
)
class TreinamentoTests {

    @Value("${local.server.port}")
    private int port;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private PasswordEncoder encoder;

    private final UUID usuarioId = UUID.randomUUID();
    private final UUID tentativaId = UUID.randomUUID();

    private final String email =
        "treino-" + usuarioId + "@cyberuf.example";

    private final String senha =
        UUID.randomUUID().toString();

    private Long instituicaoId;

    private final HttpClient client =
        HttpClient.newBuilder()
            .cookieHandler(
                new CookieManager(
                    null,
                    CookiePolicy.ACCEPT_ORIGINAL_SERVER
                )
            )
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    @BeforeEach
    void prepararUsuario() {

        instituicaoId = jdbc.queryForObject(
            """
            SELECT id FROM instituicoes
            WHERE ativa = TRUE
            ORDER BY id
            LIMIT 1
            """,
            Long.class
        );

        jdbc.update(
            """
            INSERT INTO usuarios (
                id,
                email,
                senha_hash,
                id_instituicao
            )
            VALUES (?, ?, ?, ?)
            """,
            usuarioId,
            email,
            encoder.encode(senha),
            instituicaoId
        );
    }

    @AfterEach
    void limparDados() {

        jdbc.update(
            "DELETE FROM usuarios WHERE id = ?",
            usuarioId
        );
    }

    @Test
    void deveSalvarResultadoCalculadoPeloServidor()
            throws Exception {

        autenticar();

        var response = enviar(
            criarJson(10, false),
            true
        );

        assertEquals(200, response.statusCode());

        assertEquals(
            5,
            jdbc.queryForObject(
                """
                SELECT acertos
                FROM resultados_treinamento
                WHERE usuario_id = ?
                  AND tentativa_id = ?
                """,
                Integer.class,
                usuarioId,
                tentativaId
            )
        );

        assertEquals(
            instituicaoId,
            jdbc.queryForObject(
                """
                SELECT instituicao_id
                FROM resultados_treinamento
                WHERE usuario_id = ?
                  AND tentativa_id = ?
                """,
                Long.class,
                usuarioId,
                tentativaId
            )
        );
    }

    @Test
    void deveImpedirResultadoDuplicado()
            throws Exception {

        autenticar();

        assertEquals(
            200,
            enviar(
                criarJson(10, false),
                true
            ).statusCode()
        );

        assertEquals(
            200,
            enviar(
                criarJson(10, false),
                true
            ).statusCode()
        );

        assertEquals(1L, contarResultados());
    }

    @Test
    void deveBloquearVisitante()
            throws Exception {

        assertEquals(
            401,
            enviar(
                criarJson(10, false),
                true
            ).statusCode()
        );

        assertEquals(0L, contarResultados());
    }

    @Test
    void deveBloquearRequisicaoSemCsrf()
            throws Exception {

        autenticar();

        assertEquals(
            403,
            enviar(
                criarJson(10, false),
                false
            ).statusCode()
        );

        assertEquals(0L, contarResultados());
    }

    @Test
    void deveRejeitarTreinamentoIncompleto()
            throws Exception {

        autenticar();

        assertEquals(
            400,
            enviar(
                criarJson(9, false),
                true
            ).statusCode()
        );

        assertEquals(0L, contarResultados());
    }

    @Test
    void deveRejeitarRespostasDuplicadas()
            throws Exception {

        autenticar();

        assertEquals(
            400,
            enviar(
                criarJson(10, true),
                true
            ).statusCode()
        );

        assertEquals(0L, contarResultados());
    }

    @Test
    void deveBloquearContaDiferente() throws Exception {

        autenticar();

        var request = HttpRequest.newBuilder()
            .uri(uri("/api/treinamentos"))
            .timeout(Duration.ofSeconds(10))
            .header("Content-Type", "application/json")
            .header("X-CSRF-TOKEN", obterCsrf())
            .header(
                "X-CyberUF-User",
                UUID.randomUUID().toString()
            )
            .POST(
                HttpRequest.BodyPublishers.ofString(
                    criarJson(10, false)
                )
            )
            .build();

        var response = client.send(
            request,
            HttpResponse.BodyHandlers.ofString()
        );

        assertEquals(409, response.statusCode());
        assertEquals(0L, contarResultados());
    }

    @Test
    void deveBloquearDashboardSemAutenticacao()
            throws Exception {

        var request = HttpRequest.newBuilder()
            .uri(uri("/api/dashboard/treinamentos"))
            .timeout(Duration.ofSeconds(10))
            .GET()
            .build();

        var response = client.send(
            request,
            HttpResponse.BodyHandlers.ofString()
        );

        assertEquals(401, response.statusCode());
    }

    @Test
    void devePermitirDashboardAutenticado()
            throws Exception {

        autenticar();

        var request = HttpRequest.newBuilder()
            .uri(uri("/api/dashboard/treinamentos"))
            .timeout(Duration.ofSeconds(10))
            .GET()
            .build();

        var response = client.send(
            request,
            HttpResponse.BodyHandlers.ofString()
        );

        assertEquals(200, response.statusCode());

        org.junit.jupiter.api.Assertions.assertTrue(
            response.body().contains("\"minimoParticipantes\"")
        );

        org.junit.jupiter.api.Assertions.assertFalse(
            response.body().contains(email)
        );

        org.junit.jupiter.api.Assertions.assertTrue(
            response.headers()
                .firstValue("Cache-Control")
                .orElse("")
                .contains("no-store")
        );
    }

    private long contarResultados() {

        return jdbc.queryForObject(
            """
            SELECT COUNT(*)
            FROM resultados_treinamento
            WHERE usuario_id = ?
            """,
            Long.class,
            usuarioId
        );
    }

    private void autenticar() throws Exception {

        var request = HttpRequest.newBuilder()
            .uri(uri("/api/auth/login"))
            .timeout(Duration.ofSeconds(10))
            .header(
                "Content-Type",
                "application/x-www-form-urlencoded"
            )
            .header("X-CSRF-TOKEN", obterCsrf())
            .POST(
                HttpRequest.BodyPublishers.ofString(
                    "email=" + email +
                    "&password=" + senha
                )
            )
            .build();

        var response = client.send(
            request,
            HttpResponse.BodyHandlers.ofString()
        );

        assertEquals(204, response.statusCode());
    }

    private HttpResponse<String> enviar(
        String json,
        boolean csrf
    ) throws Exception {

        var builder = HttpRequest.newBuilder()
            .uri(uri("/api/treinamentos"))
            .header("X-CyberUF-User", usuarioId.toString())
            .timeout(Duration.ofSeconds(10))
            .header(
                "Content-Type",
                "application/json"
            )
            .POST(
                HttpRequest.BodyPublishers.ofString(json)
            );

        if (csrf) {
            builder.header(
                "X-CSRF-TOKEN",
                obterCsrf()
            );
        }

        return client.send(
            builder.build(),
            HttpResponse.BodyHandlers.ofString()
        );
    }

    private String criarJson(
        int quantidade,
        boolean duplicado
    ) {

        String respostas = IntStream
            .rangeClosed(1, quantidade)
            .mapToObj(id ->
                """
                {
                    "scenarioId": %d,
                    "classification": "legitimate"
                }
                """.formatted(
                    duplicado && id == 10 ? 1 : id
                )
            )
            .collect(Collectors.joining(","));

        return """
            {
                "tentativaId": "%s",
                "versao": "phishing-v1",
                "respostas": [%s]
            }
            """.formatted(
                tentativaId,
                respostas
            );
    }

    private String obterCsrf() throws Exception {

        var request = HttpRequest.newBuilder()
            .uri(uri("/api/auth/csrf"))
            .timeout(Duration.ofSeconds(5))
            .GET()
            .build();

        var response = client.send(
            request,
            HttpResponse.BodyHandlers.ofString()
        );

        assertEquals(204, response.statusCode());

        return response.headers()
            .firstValue("X-CSRF-TOKEN")
            .orElseThrow();
    }

    private URI uri(String caminho) {

        return URI.create(
            "http://127.0.0.1:" + port + caminho
        );
    }
}