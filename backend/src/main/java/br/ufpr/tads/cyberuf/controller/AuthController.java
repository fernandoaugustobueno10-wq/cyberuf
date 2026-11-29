package br.ufpr.tads.cyberuf.controller;

import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.ufpr.tads.cyberuf.dto.RegisterRequest;
import br.ufpr.tads.cyberuf.service.CadastroService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final CadastroService cadastroService;

    public AuthController(CadastroService cadastroService) {
        this.cadastroService = cadastroService;
    }

    @GetMapping("/csrf")
    public ResponseEntity<Void> csrf(CsrfToken token) {

        return ResponseEntity.noContent()
            .cacheControl(CacheControl.noStore())
            .header(token.getHeaderName(), token.getToken())
            .build();
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> cadastrar(
        @Valid @RequestBody RegisterRequest request
    ) {

        var resultado = cadastroService.cadastrar(request);

        return switch (resultado) {

            case CRIADO ->
                resposta(
                    HttpStatus.CREATED,
                    "Conta criada com sucesso."
                );

            case EMAIL_DUPLICADO ->
                resposta(
                    HttpStatus.CONFLICT,
                    "Nao foi possivel realizar o cadastro."
                );

            case INSTITUICAO_INVALIDA ->
                resposta(
                    HttpStatus.BAD_REQUEST,
                    "Instituicao invalida."
                );

            case SENHA_INVALIDA ->
                resposta(
                    HttpStatus.BAD_REQUEST,
                    "Senha fora dos requisitos de seguranca."
                );
        };
    }

    private ResponseEntity<Map<String, String>> resposta(
        HttpStatus status,
        String mensagem
    ) {
        return ResponseEntity.status(status)
            .cacheControl(CacheControl.noStore())
            .body(Map.of("mensagem", mensagem));
    }
}