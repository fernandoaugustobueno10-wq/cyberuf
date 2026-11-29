package br.ufpr.tads.cyberuf.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import br.ufpr.tads.cyberuf.model.Instituicao;

public interface InstituicaoRepository
        extends JpaRepository<Instituicao, Long> {

    List<Instituicao>
        findAllByAtivaTrueOrderByNomeAscIdAsc();

    Optional<Instituicao>
        findByIdAndAtivaTrue(Long id);
}