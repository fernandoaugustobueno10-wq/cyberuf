CREATE TABLE instituicoes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    codigo_emec INTEGER UNIQUE,

    nome VARCHAR(250) NOT NULL,

    sigla VARCHAR(50) NOT NULL,

    categoria VARCHAR(10) NOT NULL,

    uf CHAR(2) NOT NULL,

    ativa BOOLEAN NOT NULL DEFAULT TRUE,

    criada_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT instituicao_nome_valido
        CHECK (char_length(trim(nome)) > 0),

    CONSTRAINT instituicao_sigla_valida
        CHECK (char_length(trim(sigla)) > 0),

    CONSTRAINT instituicao_categoria_valida
        CHECK (categoria IN ('PUBLICA', 'PRIVADA')),

    CONSTRAINT instituicao_codigo_valido
        CHECK (codigo_emec IS NULL OR codigo_emec > 0),

    CONSTRAINT instituicao_uf_valida
        CHECK (
            uf IN (
                'AC', 'AL', 'AP', 'AM', 'BA',
                'CE', 'DF', 'ES', 'GO', 'MA',
                'MT', 'MS', 'MG', 'PA', 'PB',
                'PR', 'PE', 'PI', 'RJ', 'RN',
                'RS', 'RO', 'RR', 'SC', 'SP',
                'SE', 'TO'
            )
        ),

    CONSTRAINT instituicao_identificacao_unica
        UNIQUE (nome, uf)
);

CREATE INDEX idx_instituicoes_sigla
    ON instituicoes(sigla);

CREATE INDEX idx_instituicoes_uf
    ON instituicoes(uf);

CREATE INDEX idx_instituicoes_categoria
    ON instituicoes(categoria);