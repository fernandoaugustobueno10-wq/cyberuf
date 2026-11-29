package br.ufpr.tads.cyberuf.config;

import java.io.IOException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.MediaType;
import org.springframework.http.InvalidMediaTypeException;
import org.springframework.web.filter.OncePerRequestFilter;

public final class LoginRequestFilter
        extends OncePerRequestFilter {

    @Override
    protected boolean shouldNotFilter(
        HttpServletRequest request
    ) {

        return !(
            "POST".equals(request.getMethod()) &&
            "/api/auth/login".equals(
                request.getServletPath()
            )
        );
    }

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {

        response.setHeader(
            "Cache-Control",
            "no-store"
        );

        if (
            request.getQueryString() != null &&
            !request.getQueryString().isEmpty()
        ) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            return;
        }

        if (!possuiFormatoValido(request)) {

            response.setStatus(
                HttpServletResponse.SC_UNSUPPORTED_MEDIA_TYPE
            );

            return;
        }

        if (
            possuiParametroDuplicado(request, "email") ||
            possuiParametroDuplicado(request, "password")
        ) {

            response.setStatus(
                HttpServletResponse.SC_BAD_REQUEST
            );

            return;
        }

        filterChain.doFilter(request, response);
    }

    private boolean possuiFormatoValido(
        HttpServletRequest request
    ) {

        String contentType = request.getContentType();

        if (contentType == null) {
            return false;
        }

        try {

            MediaType mediaType =
                MediaType.parseMediaType(contentType);

            return MediaType.APPLICATION_FORM_URLENCODED
                .equalsTypeAndSubtype(mediaType);

        } catch (InvalidMediaTypeException exception) {

            return false;
        }
    }

    private boolean possuiParametroDuplicado(
        HttpServletRequest request,
        String nome
    ) {

        String[] valores =
            request.getParameterValues(nome);

        return valores != null && valores.length > 1;
    }
}