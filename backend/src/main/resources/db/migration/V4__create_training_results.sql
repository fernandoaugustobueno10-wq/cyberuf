CREATE TABLE resultados_treinamento (
    id UUID PRIMARY KEY,
    tentativa_id UUID NOT NULL,
    usuario_id UUID NOT NULL,
    instituicao_id BIGINT NOT NULL,
    versao VARCHAR(30) NOT NULL,
    total_questoes INTEGER NOT NULL,
    acertos INTEGER NOT NULL,
    concluido_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT resultado_usuario_fk
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE,

    CONSTRAINT resultado_instituicao_fk
        FOREIGN KEY (instituicao_id)
        REFERENCES instituicoes(id)
        ON DELETE RESTRICT,

    CONSTRAINT resultado_tentativa_unica
        UNIQUE (usuario_id, tentativa_id),

    CONSTRAINT resultado_total_valido
        CHECK (total_questoes > 0),

    CONSTRAINT resultado_acertos_validos
        CHECK (
            acertos >= 0
            AND acertos <= total_questoes
        )
);

CREATE INDEX idx_resultados_usuario_data
    ON resultados_treinamento(
        usuario_id,
        concluido_em DESC
    );

CREATE INDEX idx_resultados_instituicao_versao
    ON resultados_treinamento(
        instituicao_id,
        versao
    );