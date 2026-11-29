package br.ufpr.tads.cyberuf.dto;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record TreinamentoRequest(

    @NotNull
    UUID tentativaId,

    @NotNull
    @Pattern(regexp = "phishing-v1")
    String versao,

    @NotNull
    @Size(min = 10, max = 10)
    List<@NotNull @Valid Resposta> respostas

) {

    public record Resposta(

        @NotNull
        @Positive
        Integer scenarioId,

        @NotNull
        @Pattern(regexp = "legitimate|suspicious")
        String classification

    ) {
    }
}