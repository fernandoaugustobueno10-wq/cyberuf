package br.ufpr.tads.cyberuf.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardResponse(
    String versao,
    int minimoParticipantes,
    Indicador geral,
    Indicador publicas,
    Indicador privadas,
    List<InstituicaoIndicador> instituicoes
) {

    public record Indicador(
        long participantes,
        BigDecimal mediaPercentual
    ) {
    }

    public record InstituicaoIndicador(
        Long id,
        String nome,
        String sigla,
        String uf,
        String categoria,
        long participantes,
        BigDecimal mediaPercentual
    ) {
    }
}