package br.ufpr.tads.cyberuf;

import org.junit.jupiter.api.Test;

import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import br.ufpr.tads.cyberuf.config.LoginRequestFilter;

import static org.junit.jupiter.api.Assertions.*;

class LoginRequestFilterTests {

    private final LoginRequestFilter filter =
        new LoginRequestFilter();

    @Test
    void deveBloquearParametrosNaUrl()
            throws Exception {

        var request = criarRequisicao();

        request.setQueryString("email=teste.example");

        var response =
            new MockHttpServletResponse();

        var chain = new MockFilterChain();

        filter.doFilter(request, response, chain);

        assertEquals(400, response.getStatus());
        assertNull(chain.getRequest());

        assertEquals(
            "no-store",
            response.getHeader("Cache-Control")
        );
    }

    @Test
    void deveBloquearFormatoJson()
            throws Exception {

        var request = criarRequisicao();

        request.setContentType("application/json");

        var response =
            new MockHttpServletResponse();

        var chain = new MockFilterChain();

        filter.doFilter(request, response, chain);

        assertEquals(415, response.getStatus());
        assertNull(chain.getRequest());
    }

    @Test
    void deveBloquearEmailDuplicado()
            throws Exception {

        var request = criarRequisicao();

        request.setParameter(
            "email",
            "a@cyberuf.example",
            "b@cyberuf.example"
        );

        var response =
            new MockHttpServletResponse();

        var chain = new MockFilterChain();

        filter.doFilter(request, response, chain);

        assertEquals(400, response.getStatus());
        assertNull(chain.getRequest());
    }

    @Test
    void deveBloquearSenhaDuplicada()
            throws Exception {

        var request = criarRequisicao();

        request.setParameter(
            "password",
            "senha-ficticia-a",
            "senha-ficticia-b"
        );

        var response =
            new MockHttpServletResponse();

        var chain = new MockFilterChain();

        filter.doFilter(request, response, chain);

        assertEquals(400, response.getStatus());
        assertNull(chain.getRequest());
    }

    @Test
    void devePermitirFormularioValido()
            throws Exception {

        var request = criarRequisicao();

        request.setParameter(
            "email",
            "teste@cyberuf.example"
        );

        request.setParameter(
            "password",
            "senha-ficticia-teste"
        );

        var response =
            new MockHttpServletResponse();

        var chain = new MockFilterChain();

        filter.doFilter(request, response, chain);

        assertNotNull(chain.getRequest());
    }

    @Test
    void naoDeveInterferirNoCadastro()
            throws Exception {

        var request = new MockHttpServletRequest(
            "POST",
            "/api/auth/register"
        );

        request.setServletPath("/api/auth/register");
        request.setContentType("application/json");

        var response =
            new MockHttpServletResponse();

        var chain = new MockFilterChain();

        filter.doFilter(request, response, chain);

        assertNotNull(chain.getRequest());
    }

    private MockHttpServletRequest criarRequisicao() {

        var request = new MockHttpServletRequest(
            "POST",
            "/api/auth/login"
        );

        request.setServletPath("/api/auth/login");

        request.setContentType(
            "application/x-www-form-urlencoded"
        );

        return request;
    }
}