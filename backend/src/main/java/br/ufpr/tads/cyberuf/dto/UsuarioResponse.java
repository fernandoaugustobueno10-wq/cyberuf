package br.ufpr.tads.cyberuf.dto;

import java.time.Instant;
import java.util.UUID;

import br.ufpr.tads.cyberuf.model.Usuario;

public record UsuarioResponse(
    UUID id,
    String email,
    InstituicaoResponse instituicao,
    Instant criadoEm
) {

    public static UsuarioResponse from(Usuario usuario) {

        return new UsuarioResponse(
            usuario.getId(),
            usuario.getEmail(),
            InstituicaoResponse.from(
                usuario.getInstituicao()
            ),
            usuario.getCriadoEm()
        );
    }
}