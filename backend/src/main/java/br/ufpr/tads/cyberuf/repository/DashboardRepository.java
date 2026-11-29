package br.ufpr.tads.cyberuf.repository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class DashboardRepository {

    private final JdbcTemplate jdbc;

    public DashboardRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record EstatisticaInstituicao(
        Long id,
        String nome,
        String sigla,
        String uf,
        String categoria,
        long participantes,
        BigDecimal somaPercentuais
    ) {
    }

    public List<EstatisticaInstituicao> consultar(
        String versao
    ) {

        return jdbc.query(
            """
            WITH primeiras_tentativas AS (
                SELECT DISTINCT ON (usuario_id)
                    usuario_id,
                    instituicao_id,
                    acertos,
                    total_questoes
                FROM resultados_treinamento
                WHERE versao = ?
                ORDER BY
                    usuario_id,
                    concluido_em ASC,
                    id ASC
            )
            SELECT
                i.id,
                i.nome,
                i.sigla,
                i.uf,
                i.categoria,
                COUNT(*) AS participantes,
                SUM(
                    100.0 * t.acertos /
                    t.total_questoes
                ) AS soma_percentuais
            FROM primeiras_tentativas t
            JOIN instituicoes i
                ON i.id = t.instituicao_id
            GROUP BY
                i.id,
                i.nome,
                i.sigla,
                i.uf,
                i.categoria
            ORDER BY i.nome, i.id
            """,
            (rs, rowNum) ->
                new EstatisticaInstituicao(
                    rs.getLong("id"),
                    rs.getString("nome"),
                    rs.getString("sigla"),
                    rs.getString("uf"),
                    rs.getString("categoria"),
                    rs.getLong("participantes"),
                    rs.getBigDecimal("soma_percentuais")
                ),
            versao
        );
    }
}