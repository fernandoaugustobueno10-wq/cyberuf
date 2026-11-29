package br.ufpr.tads.cyberuf.dto;

import java.util.List;

public record HistoricoResponse(
    int pagina,
    int tamanho,
    boolean temProxima,
    List<TreinamentoResponse> resultados
) {
}