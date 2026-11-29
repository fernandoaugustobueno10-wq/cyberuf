package br.ufpr.tads.cyberuf.service;

import java.util.Locale;
import java.util.Optional;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.ufpr.tads.cyberuf.dto.UsuarioResponse;
import br.ufpr.tads.cyberuf.repository.UsuarioRepository;

@Service
@Transactional(readOnly = true)
public class UsuarioService implements UserDetailsService {

    private final UsuarioRepository repository;

    public UsuarioService(UsuarioRepository repository) {
        this.repository = repository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {

        String email = username.strip()
            .toLowerCase(Locale.ROOT);

        if (
            email.length() > 254 ||
            !email.matches("[\\x21-\\x7E]+")
        ) {
            throw new UsernameNotFoundException(
                "Credenciais invalidas."
            );
        }

        var usuario = repository.findByEmail(email)
            .orElseThrow(() ->
                new UsernameNotFoundException(
                    "Credenciais invalidas."
                )
            );

        return User.withUsername(usuario.getEmail())
            .password(usuario.getSenhaHash())
            .roles("USER")
            .build();
    }

    public Optional<UsuarioResponse> buscarPerfil(
        String email
    ) {
        return repository.findByEmail(email)
            .map(UsuarioResponse::from);
    }
}