package br.ufpr.tads.cyberuf.dto;

import br.ufpr.tads.cyberuf.model.CategoriaInstituicao;
import br.ufpr.tads.cyberuf.model.Instituicao;

public record InstituicaoResponse(
        Long id,
        Integer codigoEmec,
        String nome,
        String sigla,
        CategoriaInstituicao categoria,
        String uf
) {

    public static InstituicaoResponse from(
            Instituicao instituicao
    ) {
        return new InstituicaoResponse(
                instituicao.getId(),
                instituicao.getCodigoEmec(),
                instituicao.getNome(),
                instituicao.getSigla(),
                instituicao.getCategoria(),
                instituicao.getUf()
        );
    }
}