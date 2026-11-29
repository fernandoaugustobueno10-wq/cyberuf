package br.ufpr.tads.cyberuf.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.ufpr.tads.cyberuf.dto.DashboardResponse;
import br.ufpr.tads.cyberuf.dto.DashboardResponse.Indicador;
import br.ufpr.tads.cyberuf.dto.DashboardResponse.InstituicaoIndicador;
import br.ufpr.tads.cyberuf.repository.DashboardRepository;
import br.ufpr.tads.cyberuf.repository.DashboardRepository.EstatisticaInstituicao;

@Service
public class DashboardService {

    private static final String VERSAO = "phishing-v1";
    private static final int MINIMO_PARTICIPANTES = 10;

    private final DashboardRepository repository;

    public DashboardService(
        DashboardRepository repository
    ) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse consultar() {

        var dados = repository.consultar(VERSAO);

        var publicas = dados.stream()
            .filter(dado ->
                "PUBLICA".equals(dado.categoria())
            )
            .toList();

        var privadas = dados.stream()
            .filter(dado ->
                "PRIVADA".equals(dado.categoria())
            )
            .toList();

        Indicador geral = calcularIndicador(dados);
        Indicador indicadorPublicas = calcularIndicador(publicas);
        Indicador indicadorPrivadas = calcularIndicador(privadas);

        List<InstituicaoIndicador> instituicoes =
            new ArrayList<>();

        if (
            indicadorPublicas != null &&
            indicadorPrivadas != null
        ) {

            instituicoes.addAll(
                instituicoesPublicaveis(publicas)
            );

            instituicoes.addAll(
                instituicoesPublicaveis(privadas)
            );

        } else {

            indicadorPublicas = null;
            indicadorPrivadas = null;
        }

        return new DashboardResponse(
            VERSAO,
            MINIMO_PARTICIPANTES,
            geral,
            indicadorPublicas,
            indicadorPrivadas,
            List.copyOf(instituicoes)
        );
    }

    private Indicador calcularIndicador(
        List<EstatisticaInstituicao> dados
    ) {

        long participantes = contarParticipantes(dados);

        if (participantes < MINIMO_PARTICIPANTES) {
            return null;
        }

        BigDecimal soma = dados.stream()
            .map(EstatisticaInstituicao::somaPercentuais)
            .reduce(
                BigDecimal.ZERO,
                BigDecimal::add
            );

        return new Indicador(
            participantes,
            calcularMedia(soma, participantes)
        );
    }

    private List<InstituicaoIndicador>
            instituicoesPublicaveis(
                List<EstatisticaInstituicao> dados
            ) {

        var elegiveis = dados.stream()
            .filter(dado ->
                dado.participantes() >= MINIMO_PARTICIPANTES
            )
            .toList();

        long restantes =
            contarParticipantes(dados) -
            contarParticipantes(elegiveis);

        if (
            restantes > 0 &&
            restantes < MINIMO_PARTICIPANTES
        ) {
            return List.of();
        }

        return elegiveis.stream()
            .map(dado ->
                new InstituicaoIndicador(
                    dado.id(),
                    dado.nome(),
                    dado.sigla(),
                    dado.uf(),
                    dado.categoria(),
                    dado.participantes(),
                    calcularMedia(
                        dado.somaPercentuais(),
                        dado.participantes()
                    )
                )
            )
            .toList();
    }

    private long contarParticipantes(
        List<EstatisticaInstituicao> dados
    ) {

        return dados.stream()
            .mapToLong(
                EstatisticaInstituicao::participantes
            )
            .sum();
    }

    private BigDecimal calcularMedia(
        BigDecimal soma,
        long participantes
    ) {

        return soma.divide(
            BigDecimal.valueOf(participantes),
            2,
            RoundingMode.HALF_UP
        );
    }
}