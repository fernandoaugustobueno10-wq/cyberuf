package br.ufpr.tads.cyberuf;

import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Locale;
import java.util.UUID;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT
)
class CadastroTests {

    @Value("${local.server.port}")
    private int port;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private final String email =
        "teste-" + UUID.randomUUID() + "@cyberuf.example";

    private final String senha =
        UUID.randomUUID().toString();

    private final HttpClient client =
        HttpClient.newBuilder()
            .cookieHandler(
                new CookieManager(null, CookiePolicy.ACCEPT_ALL)
            )
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    @AfterEach
    void limparUsuarioDeTeste() {
        jdbc.update(
            "DELETE FROM usuarios WHERE email = ?",
            email
        );
    }

    @Test
    void deveCadastrarUsuarioComSenhaProtegida()
            throws Exception {

        var response = cadastrar(
            email.toUpperCase(Locale.ROOT),
            senha,
            instituicaoValida(),
            true
        );

        assertEquals(201, response.statusCode());

        String hash = jdbc.queryForObject(
            "SELECT senha_hash FROM usuarios WHERE email = ?",
            String.class,
            email
        );

        assertNotEquals(senha, hash);
        assertTrue(passwordEncoder.matches(senha, hash));
    }

    @Test
    void deveBloquearEmailDuplicado() throws Exception {

        Long id = instituicaoValida();

        assertEquals(
            201,
            cadastrar(email, senha, id, true).statusCode()
        );

        assertEquals(
            409,
            cadastrar(email, senha, id, true).statusCode()
        );

        assertEquals(
            1L,
            jdbc.queryForObject(
                "SELECT COUNT(*) FROM usuarios WHERE email = ?",
                Long.class,
                email
            )
        );
    }

    @Test
    void deveRejeitarInstituicaoInexistente()
            throws Exception {

        assertEquals(
            400,
            cadastrar(
                email, senha, Long.MAX_VALUE, true
            ).statusCode()
        );
    }

    @Test
    void deveRejeitarSenhaCurta() throws Exception {

        assertEquals(
            400,
            cadastrar(
                email, "123", instituicaoValida(), true
            ).statusCode()
        );
    }

    @Test
    void deveRejeitarSenhaAcimaDoLimiteEmBytes()
            throws Exception {

        assertEquals(
            400,
            cadastrar(
                email,
                "\u00E9".repeat(40),
                instituicaoValida(),
                true
            ).statusCode()
        );
    }

    @Test
    void deveRejeitarEmailInvalido() throws Exception {

        assertEquals(
            400,
            cadastrar(
                "email-invalido",
                senha,
                instituicaoValida(),
                true
            ).statusCode()
        );
    }

    @Test
    void deveBloquearCadastroSemCsrf() throws Exception {

        assertEquals(
            403,
            cadastrar(
                email, senha, instituicaoValida(), false
            ).statusCode()
        );
    }

    private Long instituicaoValida() {

        return jdbc.queryForObject(
            """
            SELECT id FROM instituicoes
            WHERE ativa = TRUE
            ORDER BY id
            LIMIT 1
            """,
            Long.class
        );
    }

    private HttpResponse<String> cadastrar(
        String emailTeste,
        String senhaTeste,
        Long instituicaoId,
        boolean csrf
    ) throws Exception {

        String json = """
            {
                "email": "%s",
                "password": "%s",
                "institutionId": %d
            }
            """.formatted(
                emailTeste,
                senhaTeste,
                instituicaoId
            );

        var builder = HttpRequest.newBuilder()
            .uri(uri("/api/auth/register"))
            .timeout(Duration.ofSeconds(10))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(json));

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