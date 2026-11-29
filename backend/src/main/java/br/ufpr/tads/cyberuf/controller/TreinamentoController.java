package br.ufpr.tads.cyberuf.controller;

import java.security.Principal;
import java.util.UUID;

import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import br.ufpr.tads.cyberuf.dto.TreinamentoRequest;
import br.ufpr.tads.cyberuf.dto.TreinamentoResponse;
import br.ufpr.tads.cyberuf.service.TreinamentoService;

@RestController
@RequestMapping("/api/treinamentos")
public class TreinamentoController {

    private final TreinamentoService service;

    public TreinamentoController(
        TreinamentoService service
    ) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<TreinamentoResponse> registrar(
        Principal principal,
        @RequestHeader("X-CyberUF-User") UUID usuarioEsperado,
        @Valid @RequestBody TreinamentoRequest request
    ) {

        if (principal == null) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED
            );
        }

        return ResponseEntity.ok()
            .cacheControl(CacheControl.noStore())
            .body(
                service.registrar(
                    principal.getName(),
                    usuarioEsperado,
                    request
                )
            );
    }
}