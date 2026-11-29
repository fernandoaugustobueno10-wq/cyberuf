package br.ufpr.tads.cyberuf.config;

import java.nio.charset.StandardCharsets;

import jakarta.servlet.DispatcherType;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

import br.ufpr.tads.cyberuf.service.UsuarioService;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
        HttpSecurity http,
        DaoAuthenticationProvider provider
    ) throws Exception {

        http
            .authenticationProvider(provider)

            .authorizeHttpRequests(auth -> auth

                .dispatcherTypeMatchers(
                    DispatcherType.ERROR
                ).permitAll()

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/health",
                    "/api/instituicoes",
                    "/api/instituicoes/**",
                    "/api/auth/csrf"
                ).permitAll()

                .requestMatchers(
                    HttpMethod.POST,
                    "/api/auth/register",
                    "/api/auth/login"
                ).permitAll()

                .requestMatchers(
                    HttpMethod.GET,
                    "/",
                    "/index.html",
                    "/favicon.ico",
                    "/*.js",
                    "/*.css",
                    "/*.svg",
                    "/*.png",
                    "/*.webp",
                    "/*.woff",
                    "/*.woff2",
                    "/assets/**",
                    "/media/**"
                ).permitAll()
                .anyRequest().authenticated()
            )

            .formLogin(login -> login
                .loginPage("/api/auth/login")
                .loginProcessingUrl("/api/auth/login")
                .usernameParameter("email")
                .passwordParameter("password")

                .successHandler(
                    (request, response, authentication) ->
                        response.setStatus(204)
                )

                .failureHandler(
                    (request, response, exception) ->
                        response.setStatus(401)
                )
            )

            .httpBasic(AbstractHttpConfigurer::disable)
            .requestCache(AbstractHttpConfigurer::disable)

            .sessionManagement(session -> session
                .sessionFixation(fixation ->
                    fixation.changeSessionId()
                )
            )

            .logout(logout -> logout
                .logoutUrl("/api/auth/logout")
                .invalidateHttpSession(true)
                .clearAuthentication(true)
                .deleteCookies("JSESSIONID")

                .logoutSuccessHandler(
                    (request, response, authentication) ->
                        response.setStatus(204)
                )
            )

            .exceptionHandling(exceptions -> exceptions
                .authenticationEntryPoint(
                    new HttpStatusEntryPoint(
                        HttpStatus.UNAUTHORIZED
                    )
                )
            );

        http.addFilterBefore(
            new LoginRequestFilter(),
            org.springframework.security.web.csrf.CsrfFilter.class
        );

        return http.build();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider(
        UsuarioService usuarioService,
        PasswordEncoder passwordEncoder
    ) {

        var provider =
            new DaoAuthenticationProvider(usuarioService);

        provider.setPasswordEncoder(passwordEncoder);

        return provider;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {

        var delegate = new BCryptPasswordEncoder(12);

        return new PasswordEncoder() {

            @Override
            public String encode(CharSequence rawPassword) {
                return delegate.encode(rawPassword);
            }

            @Override
            public boolean matches(
                CharSequence rawPassword,
                String encodedPassword
            ) {

                if (
                    rawPassword == null ||
                    rawPassword.length() > 72
                ) {
                    return false;
                }

                String senha = rawPassword.toString();

                if (
                    senha.indexOf('\0') >= 0 ||
                    senha.getBytes(
                        StandardCharsets.UTF_8
                    ).length > 72
                ) {
                    return false;
                }

                return delegate.matches(
                    rawPassword,
                    encodedPassword
                );
            }

            @Override
            public boolean upgradeEncoding(
                String encodedPassword
            ) {
                return delegate.upgradeEncoding(
                    encodedPassword
                );
            }
        };
    }
}