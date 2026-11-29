package br.ufpr.tads.cyberuf.model;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "instituicoes")
public class Instituicao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "codigo_emec", unique = true)
    private Integer codigoEmec;

    @Column(nullable = false, length = 250)
    private String nome;

    @Column(nullable = false, length = 50)
    private String sigla;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private CategoriaInstituicao categoria;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(nullable = false, length = 2)
    private String uf;

    @Column(nullable = false)
    private boolean ativa;

    @Column(
        name = "criada_em",
        nullable = false,
        insertable = false,
        updatable = false
    )
    private Instant criadaEm;

    protected Instituicao() {
    }

    public Long getId() {
        return id;
    }

    public Integer getCodigoEmec() {
        return codigoEmec;
    }

    public String getNome() {
        return nome;
    }

    public String getSigla() {
        return sigla;
    }

    public CategoriaInstituicao getCategoria() {
        return categoria;
    }

    public String getUf() {
        return uf;
    }

    public boolean isAtiva() {
        return ativa;
    }

    public Instant getCriadaEm() {
        return criadaEm;
    }
}