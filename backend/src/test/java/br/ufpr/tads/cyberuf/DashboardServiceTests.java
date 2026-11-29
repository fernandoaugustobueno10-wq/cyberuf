package br.ufpr.tads.cyberuf;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.Test;

import br.ufpr.tads.cyberuf.repository.DashboardRepository;
import br.ufpr.tads.cyberuf.repository.DashboardRepository.EstatisticaInstituicao;
import br.ufpr.tads.cyberuf.service.DashboardService;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class DashboardServiceTests {

    private final DashboardRepository repository =
        mock(DashboardRepository.class);

    private final DashboardService service =
        new DashboardService(repository);

    @Test
    void deveRetornarIndicadoresNulosSemDados() {

        when(repository.consultar("phishing-v1"))
            .thenReturn(List.of());

        var resultado = service.consultar();

        assertNull(resultado.geral());
        assertNull(resultado.publicas());
        assertNull(resultado.privadas());
        assertTrue(resultado.instituicoes().isEmpty());
    }

    @Test
    void deveOcultarAmostraInferiorAoMinimo() {

        configurar(
            instituicao(1, "PUBLICA", 9, "720")
        );

        var resultado = service.consultar();

        assertNull(resultado.geral());
        assertTrue(resultado.instituicoes().isEmpty());
    }

    @Test
    void deveExibirMediaGeralAoAtingirMinimo() {

        configurar(
            instituicao(1, "PUBLICA", 10, "800")
        );

        var resultado = service.consultar();

        assertNotNull(resultado.geral());

        assertEquals(
            10L,
            resultado.geral().participantes()
        );

        assertEquals(
            new BigDecimal("80.00"),
            resultado.geral().mediaPercentual()
        );
    }

    @Test
    void deveCalcularMediaPonderadaPorParticipantes() {

        configurar(
            instituicao(1, "PUBLICA", 10, "800"),
            instituicao(2, "PUBLICA", 20, "1000"),
            instituicao(3, "PRIVADA", 10, "900")
        );

        var resultado = service.consultar();

        assertEquals(
            40L,
            resultado.geral().participantes()
        );

        assertEquals(
            new BigDecimal("67.50"),
            resultado.geral().mediaPercentual()
        );

        assertEquals(
            new BigDecimal("60.00"),
            resultado.publicas().mediaPercentual()
        );

        assertEquals(
            new BigDecimal("90.00"),
            resultado.privadas().mediaPercentual()
        );

        assertEquals(
            3,
            resultado.instituicoes().size()
        );
    }

    @Test
    void deveOcultarComparacaoComCategoriaInsuficiente() {

        configurar(
            instituicao(1, "PUBLICA", 20, "1400"),
            instituicao(2, "PRIVADA", 3, "210")
        );

        var resultado = service.consultar();

        assertNotNull(resultado.geral());
        assertNull(resultado.publicas());
        assertNull(resultado.privadas());
        assertTrue(resultado.instituicoes().isEmpty());
    }

    @Test
    void deveProtegerGrupoResidualPequeno() {

        configurar(
            instituicao(1, "PUBLICA", 20, "1600"),
            instituicao(2, "PUBLICA", 3, "210"),
            instituicao(3, "PRIVADA", 15, "1050")
        );

        var resultado = service.consultar();

        assertNotNull(resultado.publicas());
        assertNotNull(resultado.privadas());

        assertEquals(
            1,
            resultado.instituicoes().size()
        );

        assertEquals(
            "PRIVADA",
            resultado.instituicoes().get(0).categoria()
        );
    }

    private void configurar(
        EstatisticaInstituicao... dados
    ) {

        when(repository.consultar("phishing-v1"))
            .thenReturn(List.of(dados));
    }

    private EstatisticaInstituicao instituicao(
        long id,
        String categoria,
        long participantes,
        String soma
    ) {

        return new EstatisticaInstituicao(
            id,
            "Instituicao Teste " + id,
            "TESTE" + id,
            "PR",
            categoria,
            participantes,
            new BigDecimal(soma)
        );
    }
}