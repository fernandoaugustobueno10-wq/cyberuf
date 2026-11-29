package br.ufpr.tads.cyberuf.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.ufpr.tads.cyberuf.model.Usuario;

public interface UsuarioRepository
        extends JpaRepository<Usuario, UUID> {

    Optional<Usuario> findByEmail(String email);

    @Modifying
    @Query(value = """
        INSERT INTO usuarios (
            id,
            email,
            senha_hash,
            id_instituicao
        )
        VALUES (
            :id,
            :email,
            :senhaHash,
            :instituicaoId
        )
        ON CONFLICT (email) DO NOTHING
        """, nativeQuery = true)
    int cadastrar(
        @Param("id") UUID id,
        @Param("email") String email,
        @Param("senhaHash") String senhaHash,
        @Param("instituicaoId") Long instituicaoId
    );
}