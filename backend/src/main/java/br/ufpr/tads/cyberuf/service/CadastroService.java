package br.ufpr.tads.cyberuf.service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.ufpr.tads.cyberuf.dto.RegisterRequest;
import br.ufpr.tads.cyberuf.repository.InstituicaoRepository;
import br.ufpr.tads.cyberuf.repository.UsuarioRepository;

@Service
public class CadastroService {

    public enum Resultado {
        CRIADO,
        EMAIL_DUPLICADO,
        INSTITUICAO_INVALIDA,
        SENHA_INVALIDA
    }

    private final UsuarioRepository usuarios;
    private final InstituicaoRepository instituicoes;
    private final PasswordEncoder passwordEncoder;

    public CadastroService(
        UsuarioRepository usuarios,
        InstituicaoRepository instituicoes,
        PasswordEncoder passwordEncoder
    ) {
        this.usuarios = usuarios;
        this.instituicoes = instituicoes;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public Resultado cadastrar(RegisterRequest request) {

        String email = request.email()
            .strip()
            .toLowerCase(Locale.ROOT);

        String senha = request.password();

        int tamanho = senha
            .getBytes(StandardCharsets.UTF_8)
            .length;

        if (
            tamanho > 72 ||
            senha.length() < 12 ||
            senha.isBlank() ||
            senha.indexOf('\0') >= 0
        ) {
            return Resultado.SENHA_INVALIDA;
        }

        var instituicao = instituicoes
            .findByIdAndAtivaTrue(request.institutionId());

        if (instituicao.isEmpty()) {
            return Resultado.INSTITUICAO_INVALIDA;
        }

        String senhaHash = passwordEncoder.encode(senha);

        int inseridos = usuarios.cadastrar(
            UUID.randomUUID(),
            email,
            senhaHash,
            instituicao.get().getId()
        );

        return inseridos == 1
            ? Resultado.CRIADO
            : Resultado.EMAIL_DUPLICADO;
    }
}