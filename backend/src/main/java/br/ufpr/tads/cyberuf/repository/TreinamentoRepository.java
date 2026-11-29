package br.ufpr.tads.cyberuf.repository;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import br.ufpr.tads.cyberuf.dto.TreinamentoResponse;

@Repository
public class TreinamentoRepository {

    private final JdbcTemplate jdbc;

    public TreinamentoRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public int salvar(
        UUID id,
        UUID tentativaId,
        UUID usuarioId,
        Long instituicaoId,
        String versao,
        int total,
        int acertos
    ) {

        return jdbc.update(
            """
            INSERT INTO resultados_treinamento (
                id,
                tentativa_id,
                usuario_id,
                instituicao_id,
                versao,
                total_questoes,
                acertos
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT (usuario_id, tentativa_id)
            DO NOTHING
            """,
            id,
            tentativaId,
            usuarioId,
            instituicaoId,
            versao,
            total,
            acertos
        );
    }

    public Optional<TreinamentoResponse> buscar(
        UUID usuarioId,
        UUID tentativaId
    ) {

        return jdbc.query(
            """
            SELECT
                id,
                tentativa_id,
                versao,
                total_questoes,
                acertos,
                concluido_em
            FROM resultados_treinamento
            WHERE usuario_id = ?
              AND tentativa_id = ?
            """,
            (rs, rowNum) -> {

                int total = rs.getInt("total_questoes");
                int acertos = rs.getInt("acertos");

                return new TreinamentoResponse(
                    rs.getObject("id", UUID.class),
                    rs.getObject(
                        "tentativa_id", UUID.class
                    ),
                    rs.getString("versao"),
                    total,
                    acertos,
                    total - acertos,
                    (int) Math.round(
                        acertos * 100.0 / total
                    ),
                    rs.getObject(
                        "concluido_em",
                        OffsetDateTime.class
                    ).toInstant()
                );
            },
            usuarioId,
            tentativaId
        ).stream().findFirst();
    }
}