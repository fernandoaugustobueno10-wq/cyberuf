CREATE TABLE usuarios (
    id UUID PRIMARY KEY,
    email VARCHAR(254) NOT NULL,
    senha_hash VARCHAR(100) NOT NULL,
    id_instituicao BIGINT NOT NULL,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT usuario_email_unico
        UNIQUE (email),

    CONSTRAINT usuario_email_normalizado
        CHECK (email = lower(trim(email))),

    CONSTRAINT usuario_instituicao_fk
        FOREIGN KEY (id_instituicao)
        REFERENCES instituicoes(id)
        ON DELETE RESTRICT
);

CREATE INDEX idx_usuarios_instituicao
    ON usuarios(id_instituicao);