package br.ufpr.tads.cyberuf.service;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.ufpr.tads.cyberuf.dto.InstituicaoResponse;
import br.ufpr.tads.cyberuf.repository.InstituicaoRepository;

@Service
@Transactional(readOnly = true)
public class InstituicaoService {

    private final InstituicaoRepository repository;

    public InstituicaoService(
            InstituicaoRepository repository
    ) {
        this.repository = repository;
    }

    public List<InstituicaoResponse> listar(String busca) {

        String termo = normalizar(
                busca == null ? "" : busca
        );

        return repository
                .findAllByAtivaTrueOrderByNomeAscIdAsc()
                .stream()
                .filter(instituicao -> {

                    String texto = normalizar(
                            instituicao.getNome() + " " +
                            instituicao.getSigla() + " " +
                            instituicao.getUf() + " " +
                            instituicao.getCategoria().name()
                    );

                    return texto.contains(termo);
                })
                .map(InstituicaoResponse::from)
                .toList();
    }

    public Optional<InstituicaoResponse> buscarPorId(
            Long id
    ) {
        return repository
                .findByIdAndAtivaTrue(id)
                .map(InstituicaoResponse::from);
    }

    private String normalizar(String valor) {

        return Normalizer
                .normalize(valor, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT)
                .strip();
    }
}