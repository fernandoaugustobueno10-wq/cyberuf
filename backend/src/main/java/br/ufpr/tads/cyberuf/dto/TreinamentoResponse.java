package br.ufpr.tads.cyberuf.dto;

import java.time.Instant;
import java.util.UUID;

public record TreinamentoResponse(
    UUID id,
    UUID tentativaId,
    String versao,
    int total,
    int acertos,
    int erros,
    int percentual,
    Instant concluidoEm
) {
}