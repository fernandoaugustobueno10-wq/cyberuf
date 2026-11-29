package br.ufpr.tads.cyberuf.service;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import br.ufpr.tads.cyberuf.dto.TreinamentoRequest;

@Service
public class PontuacaoService {

    private static final Map<Integer, String> GABARITO =
        Map.of(
            1, "suspicious",
            2, "legitimate",
            3, "suspicious",
            4, "legitimate",
            5, "suspicious",
            6, "legitimate",
            7, "suspicious",
            8, "legitimate",
            9, "suspicious",
            10, "legitimate"
        );

    public int calcular(
        List<TreinamentoRequest.Resposta> respostas
    ) {

        if (
            respostas == null ||
            respostas.size() != GABARITO.size()
        ) {
            throw respostasInvalidas();
        }

        Set<Integer> respondidos = new HashSet<>();

        int acertos = 0;

        for (var resposta : respostas) {

            if (
                resposta == null ||
                resposta.scenarioId() == null
            ) {
                throw respostasInvalidas();
            }

            Integer id = resposta.scenarioId();

            String classificacao =
                resposta.classification();

            if (
                !GABARITO.containsKey(id) ||
                !respondidos.add(id) ||
                !(
                    "legitimate".equals(classificacao) ||
                    "suspicious".equals(classificacao)
                )
            ) {
                throw respostasInvalidas();
            }

            if (
                GABARITO.get(id).equals(classificacao)
            ) {
                acertos++;
            }
        }

        return acertos;
    }

    private ResponseStatusException respostasInvalidas() {

        return new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Respostas invalidas."
        );
    }
}