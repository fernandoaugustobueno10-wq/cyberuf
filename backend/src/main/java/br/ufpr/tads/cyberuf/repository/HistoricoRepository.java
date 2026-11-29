package br.ufpr.tads.cyberuf.repository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import br.ufpr.tads.cyberuf.dto.TreinamentoResponse;

@Repository
public class HistoricoRepository {

    private final JdbcTemplate jdbc;

    public HistoricoRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<TreinamentoResponse> consultar(
        UUID usuarioId,
        int limite,
        int offset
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
            ORDER BY concluido_em DESC, id DESC
            LIMIT ?
            OFFSET ?
            """,
            (rs, rowNum) -> {

                int total = rs.getInt("total_questoes");
                int acertos = rs.getInt("acertos");

                return new TreinamentoResponse(
                    rs.getObject("id", UUID.class),
                    rs.getObject("tentativa_id", UUID.class),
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
            limite,
            offset
        );
    }
}