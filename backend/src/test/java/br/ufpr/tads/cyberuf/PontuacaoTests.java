package br.ufpr.tads.cyberuf;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.IntStream;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import br.ufpr.tads.cyberuf.dto.TreinamentoRequest;
import br.ufpr.tads.cyberuf.service.PontuacaoService;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PontuacaoTests {

    private final PontuacaoService service =
        new PontuacaoService();

    @Test
    void deveCalcularPontuacaoMaxima() {

        assertEquals(
            10,
            service.calcular(respostasCorretas())
        );
    }

    @Test
    void deveCalcularPontuacaoZero() {

        var respostas = IntStream.rangeClosed(1, 10)
            .mapToObj(id ->
                new TreinamentoRequest.Resposta(
                    id,
                    id % 2 == 0
                        ? "suspicious"
                        : "legitimate"
                )
            )
            .toList();

        assertEquals(
            0,
            service.calcular(respostas)
        );
    }

    @Test
    void deveCalcularPontuacaoParcial() {

        var respostas = IntStream.rangeClosed(1, 10)
            .mapToObj(id ->
                new TreinamentoRequest.Resposta(
                    id,
                    "legitimate"
                )
            )
            .toList();

        assertEquals(
            5,
            service.calcular(respostas)
        );
    }

    @Test
    void deveRejeitarRespostasDuplicadas() {

        var respostas =
            new ArrayList<>(respostasCorretas());

        respostas.set(9, respostas.get(0));

        assertThrows(
            ResponseStatusException.class,
            () -> service.calcular(respostas)
        );
    }

    @Test
    void deveRejeitarCenarioInexistente() {

        var respostas =
            new ArrayList<>(respostasCorretas());

        respostas.set(
            0,
            new TreinamentoRequest.Resposta(
                999,
                "legitimate"
            )
        );

        assertThrows(
            ResponseStatusException.class,
            () -> service.calcular(respostas)
        );
    }

    @Test
    void deveRejeitarClassificacaoInvalida() {

        var respostas =
            new ArrayList<>(respostasCorretas());

        respostas.set(
            0,
            new TreinamentoRequest.Resposta(
                1,
                "invalid"
            )
        );

        assertThrows(
            ResponseStatusException.class,
            () -> service.calcular(respostas)
        );
    }

    @Test
    void deveRejeitarTreinamentoIncompleto() {

        assertThrows(
            ResponseStatusException.class,
            () -> service.calcular(
                respostasCorretas().subList(0, 9)
            )
        );
    }

    private List<TreinamentoRequest.Resposta>
            respostasCorretas() {

        return IntStream.rangeClosed(1, 10)
            .mapToObj(id ->
                new TreinamentoRequest.Resposta(
                    id,
                    id % 2 == 0
                        ? "legitimate"
                        : "suspicious"
                )
            )
            .toList();
    }
}