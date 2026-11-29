package br.ufpr.tads.cyberuf.controller;

import java.security.Principal;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.ufpr.tads.cyberuf.dto.UsuarioResponse;
import br.ufpr.tads.cyberuf.service.UsuarioService;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService service;

    public UsuarioController(UsuarioService service) {
        this.service = service;
    }

    @GetMapping("/me")
    public ResponseEntity<UsuarioResponse> me(
        Principal principal
    ) {

        if (principal == null) {
            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .build();
        }

        return service.buscarPerfil(principal.getName())
            .map(usuario ->
                ResponseEntity.ok()
                    .cacheControl(CacheControl.noStore())
                    .body(usuario)
            )
            .orElseGet(() ->
                ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build()
            );
    }
}