package br.ufpr.tads.cyberuf;

import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Locale;
import java.util.UUID;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT
)
class AutenticacaoTests {

    @Value("${local.server.port}")
    private int port;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private final UUID id = UUID.randomUUID();

    private final String email =
        "auth-" + id + "@cyberuf.example";

    private final String senha =
        UUID.randomUUID().toString();

    private final CookieManager cookies =
        new CookieManager(
            null,
            CookiePolicy.ACCEPT_ORIGINAL_SERVER
        );

    private final HttpClient client =
        HttpClient.newBuilder()
            .cookieHandler(cookies)
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    @BeforeEach
    void prepararUsuario() {

        Long instituicaoId = jdbc.queryForObject(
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
            id,
            email,
            passwordEncoder.encode(senha),
            instituicaoId
        );
    }

    @AfterEach
    void limparUsuario() {

        jdbc.update(
            "DELETE FROM usuarios WHERE id = ?",
            id
        );
    }

    @Test
    void deveAutenticarEConsultarPerfil()
            throws Exception {

        assertEquals(
            204,
            login(
                email.toUpperCase(Locale.ROOT),
                senha,
                true
            ).statusCode()
        );

        var response = get("/api/usuarios/me");

        assertEquals(200, response.statusCode());
        assertTrue(response.body().contains(email));
        assertTrue(response.body().contains(id.toString()));

        assertFalse(response.body().contains("senhaHash"));
        assertFalse(response.body().contains("password"));
        assertFalse(response.body().contains(senha));
    }

    @Test
    void deveRejeitarSenhaIncorreta() throws Exception {

        assertEquals(
            401,
            login(
                email,
                UUID.randomUUID().toString(),
                true
            ).statusCode()
        );

        assertEquals(
            401,
            get("/api/usuarios/me").statusCode()
        );
    }

    @Test
    void deveRejeitarUsuarioInexistente()
            throws Exception {

        assertEquals(
            401,
            login(
                UUID.randomUUID() + "@cyberuf.example",
                senha,
                true
            ).statusCode()
        );
    }

    @Test
    void deveBloquearLoginSemCsrf() throws Exception {

        assertEquals(
            403,
            login(email, senha, false).statusCode()
        );
    }

    @Test
    void deveRejeitarSenhaMuitoLonga()
            throws Exception {

        assertEquals(
            401,
            login(
                email,
                "a".repeat(100),
                true
            ).statusCode()
        );
    }

    @Test
    void deveRenovarSessaoERealizarLogout()
            throws Exception {

        obterCsrf();

        String sessaoAnterior = sessaoAtual();

        assertEquals(
            204,
            login(email, senha, true).statusCode()
        );

        assertNotEquals(
            sessaoAnterior,
            sessaoAtual()
        );

        assertEquals(
            200,
            get("/api/usuarios/me").statusCode()
        );

        assertEquals(
            204,
            logout(true).statusCode()
        );

        assertEquals(
            401,
            get("/api/usuarios/me").statusCode()
        );
    }

    @Test
    void deveBloquearLogoutSemCsrf()
            throws Exception {

        assertEquals(
            204,
            login(email, senha, true).statusCode()
        );

        assertEquals(
            403,
            logout(false).statusCode()
        );

        assertEquals(
            200,
            get("/api/usuarios/me").statusCode()
        );
    }

    private HttpResponse<String> login(
        String emailTeste,
        String senhaTeste,
        boolean csrf
    ) throws Exception {

        String formulario =
            "email=" + codificar(emailTeste) +
            "&password=" + codificar(senhaTeste);

        var builder = HttpRequest.newBuilder()
            .uri(uri("/api/auth/login"))
            .timeout(Duration.ofSeconds(10))
            .header(
                "Content-Type",
                "application/x-www-form-urlencoded"
            )
            .POST(
                HttpRequest.BodyPublishers.ofString(
                    formulario
                )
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

    private HttpResponse<String> logout(
        boolean csrf
    ) throws Exception {

        var builder = HttpRequest.newBuilder()
            .uri(uri("/api/auth/logout"))
            .timeout(Duration.ofSeconds(5))
            .POST(HttpRequest.BodyPublishers.noBody());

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

        var response = get("/api/auth/csrf");

        assertEquals(204, response.statusCode());

        return response.headers()
            .firstValue("X-CSRF-TOKEN")
            .orElseThrow();
    }

    private String sessaoAtual() {

        return cookies.getCookieStore()
            .getCookies()
            .stream()
            .filter(cookie ->
                cookie.getName().equals("JSESSIONID")
            )
            .findFirst()
            .orElseThrow()
            .getValue();
    }

    private HttpResponse<String> get(
        String caminho
    ) throws Exception {

        var request = HttpRequest.newBuilder()
            .uri(uri(caminho))
            .timeout(Duration.ofSeconds(5))
            .GET()
            .build();

        return client.send(
            request,
            HttpResponse.BodyHandlers.ofString()
        );
    }

    private String codificar(String valor) {
        return URLEncoder.encode(
            valor,
            StandardCharsets.UTF_8
        );
    }

    private URI uri(String caminho) {
        return URI.create(
            "http://127.0.0.1:" + port + caminho
        );
    }
}