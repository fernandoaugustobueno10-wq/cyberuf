package br.ufpr.tads.cyberuf.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.ufpr.tads.cyberuf.dto.InstituicaoResponse;
import br.ufpr.tads.cyberuf.service.InstituicaoService;

@RestController
@RequestMapping("/api/instituicoes")
public class InstituicaoController {

    private final InstituicaoService service;

    public InstituicaoController(
            InstituicaoService service
    ) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<?> listar(
            @RequestParam(
                    name = "busca",
                    defaultValue = ""
            ) String busca
    ) {

        if (busca.length() > 120) {
            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "mensagem",
                            "O termo de busca deve possuir ate 120 caracteres."
                    ));
        }

        List<InstituicaoResponse> instituicoes =
                service.listar(busca);

        return ResponseEntity.ok(instituicoes);
    }

    @GetMapping("/{id}")
    public ResponseEntity<InstituicaoResponse> buscarPorId(
            @PathVariable("id") Long id
    ) {

        if (id <= 0) {
            return ResponseEntity.badRequest().build();
        }

        return service.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElseGet(() ->
                        ResponseEntity.notFound().build()
                );
    }
}