package br.ufpr.tads.cyberuf.service;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import br.ufpr.tads.cyberuf.dto.TreinamentoRequest;
import br.ufpr.tads.cyberuf.dto.TreinamentoResponse;
import br.ufpr.tads.cyberuf.repository.TreinamentoRepository;
import br.ufpr.tads.cyberuf.repository.UsuarioRepository;

@Service
public class TreinamentoService {

    private final TreinamentoRepository treinamentos;
    private final UsuarioRepository usuarios;
    private final PontuacaoService pontuacao;

    public TreinamentoService(
        TreinamentoRepository treinamentos,
        UsuarioRepository usuarios,
        PontuacaoService pontuacao
    ) {
        this.treinamentos = treinamentos;
        this.usuarios = usuarios;
        this.pontuacao = pontuacao;
    }

    @Transactional
    public TreinamentoResponse registrar(
        String email,
        UUID usuarioEsperado,
        TreinamentoRequest request
    ) {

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

        if (!"phishing-v1".equals(request.versao())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST
            );
        }

        int acertos = pontuacao.calcular(
            request.respostas()
        );

        treinamentos.salvar(
            UUID.randomUUID(),
            request.tentativaId(),
            usuario.getId(),
            usuario.getInstituicao().getId(),
            request.versao(),
            request.respostas().size(),
            acertos
        );

        return treinamentos.buscar(
            usuario.getId(),
            request.tentativaId()
        ).orElseThrow(() ->
            new IllegalStateException(
                "Resultado nao encontrado."
            )
        );
    }
}