package br.ufpr.tads.cyberuf.controller;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.ufpr.tads.cyberuf.dto.DashboardResponse;
import br.ufpr.tads.cyberuf.service.DashboardService;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService service;

    public DashboardController(
        DashboardService service
    ) {
        this.service = service;
    }

    @GetMapping("/treinamentos")
    public ResponseEntity<DashboardResponse> consultar() {

        return ResponseEntity.ok()
            .cacheControl(CacheControl.noStore())
            .body(service.consultar());
    }
}