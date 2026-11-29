package br.ufpr.tads.cyberuf;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import br.ufpr.tads.cyberuf.repository.DashboardRepository;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class DashboardRepositoryTests {

    @Autowired
    private DashboardRepository repository;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private PasswordEncoder encoder;

    @Test
    void deveConsiderarPrimeiraTentativaPorUsuarioEVersao() {

        Long instituicao = jdbc.queryForObject(
            """
            INSERT INTO instituicoes (
                nome,
                sigla,
                categoria,
                uf
            )
            VALUES (?, ?, ?, ?)
            RETURNING id
            """,
            Long.class,
            "Instituicao Teste " + UUID.randomUUID(),
            "TESTE",
            "PUBLICA",
            "PR"
        );

        String hash = encoder.encode(
            UUID.randomUUID().toString()
        );

        UUID usuarioA = criarUsuario(instituicao, hash);
        UUID usuarioB = criarUsuario(instituicao, hash);

        registrar(
            usuarioA,
            instituicao,
            "phishing-v1",
            8,
            "2026-11-29T10:00:00Z"
        );

        registrar(
            usuarioA,
            instituicao,
            "phishing-v1",
            10,
            "2026-11-29T11:00:00Z"
        );

        registrar(
            usuarioB,
            instituicao,
            "phishing-v1",
            6,
            "2026-11-29T10:30:00Z"
        );

        registrar(
            usuarioB,
            instituicao,
            "phishing-v2",
            10,
            "2026-11-28T10:00:00Z"
        );

        var resultado = repository.consultar("phishing-v1")
            .stream()
            .filter(dado ->
                instituicao.equals(dado.id())
            )
            .findFirst()
            .orElseThrow();

        assertEquals(
            2L,
            resultado.participantes()
        );

        assertEquals(
            0,
            new BigDecimal("140").compareTo(
                resultado.somaPercentuais()
            )
        );
    }

    private UUID criarUsuario(
        Long instituicao,
        String hash
    ) {

        UUID id = UUID.randomUUID();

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
            "dashboard-" + id + "@cyberuf.example",
            hash,
            instituicao
        );

        return id;
    }

    private void registrar(
        UUID usuario,
        Long instituicao,
        String versao,
        int acertos,
        String data
    ) {

        jdbc.update(
            """
            INSERT INTO resultados_treinamento (
                id,
                tentativa_id,
                usuario_id,
                instituicao_id,
                versao,
                total_questoes,
                acertos,
                concluido_em
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            UUID.randomUUID(),
            UUID.randomUUID(),
            usuario,
            instituicao,
            versao,
            10,
            acertos,
            OffsetDateTime.parse(data)
        );
    }
}