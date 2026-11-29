package br.ufpr.tads.cyberuf.service;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import br.ufpr.tads.cyberuf.dto.HistoricoResponse;
import br.ufpr.tads.cyberuf.repository.HistoricoRepository;
import br.ufpr.tads.cyberuf.repository.UsuarioRepository;

@Service
public class HistoricoService {

    private static final int TAMANHO_PAGINA = 20;
    private static final int MAXIMO_PAGINA = 1000;

    private final HistoricoRepository historico;
    private final UsuarioRepository usuarios;

    public HistoricoService(
        HistoricoRepository historico,
        UsuarioRepository usuarios
    ) {
        this.historico = historico;
        this.usuarios = usuarios;
    }

    @Transactional(readOnly = true)
    public HistoricoResponse consultar(
        String email,
        UUID usuarioEsperado,
        int pagina
    ) {

        if (pagina < 0 || pagina > MAXIMO_PAGINA) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST
            );
        }

        var usuario = usuarios.findByEmail(email)
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED
                )
            );

        if (!usuario.getId().equals(usuarioEsperado)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT
            );
        }

        var resultados = historico.consultar(
            usuario.getId(),
            TAMANHO_PAGINA + 1,
            pagina * TAMANHO_PAGINA
        );

        boolean temProxima =
            resultados.size() > TAMANHO_PAGINA &&
            pagina < MAXIMO_PAGINA;

        return new HistoricoResponse(
            pagina,
            TAMANHO_PAGINA,
            temProxima,
            List.copyOf(
                resultados.stream()
                    .limit(TAMANHO_PAGINA)
                    .toList()
            )
        );
    }
}