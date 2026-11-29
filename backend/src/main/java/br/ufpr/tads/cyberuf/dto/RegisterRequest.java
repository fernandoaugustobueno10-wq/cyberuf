package br.ufpr.tads.cyberuf.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record RegisterRequest(

    @NotBlank
    @Email
    @Size(max = 254)
    @Pattern(regexp = "\\A[\\x21-\\x7E]+\\z")
    String email,

    @NotBlank
    @Size(min = 12, max = 72)
    String password,

    @NotNull
    @Positive
    Long institutionId

) {

    @Override
    public String toString() {
        return "RegisterRequest[REDACTED]";
    }
}