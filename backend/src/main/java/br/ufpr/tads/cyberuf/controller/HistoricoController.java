package br.ufpr.tads.cyberuf.controller;

import java.security.Principal;
import java.util.UUID;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import br.ufpr.tads.cyberuf.dto.HistoricoResponse;
import br.ufpr.tads.cyberuf.service.HistoricoService;

@RestController
@RequestMapping("/api/treinamentos/historico")
public class HistoricoController {

    private final HistoricoService service;

    public HistoricoController(
        HistoricoService service
    ) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<HistoricoResponse> consultar(
        Principal principal,
        @RequestHeader("X-CyberUF-User")
        UUID usuarioEsperado,
        @RequestParam(name = "pagina", defaultValue = "0")
        int pagina
    ) {

        if (principal == null) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED
            );
        }

        return ResponseEntity.ok()
            .cacheControl(CacheControl.noStore())
            .body(
                service.consultar(
                    principal.getName(),
                    usuarioEsperado,
                    pagina
                )
            );
    }
}