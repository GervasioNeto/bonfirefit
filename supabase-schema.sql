-- Schema BonfireFit
-- Executar no Supabase SQL Editor

-- Tabela de treinos
CREATE TABLE treinos (
  id          uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo        text        NOT NULL,
  inicio      timestamptz NOT NULL,
  fim         timestamptz NOT NULL,
  duracao_minutos integer NOT NULL,
  calorias    integer,
  created_at  timestamptz DEFAULT now()
);

-- Tabela de frequência cardíaca vinculada a um treino
CREATE TABLE frequencia_cardiaca (
  id          uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  treino_id   uuid        NOT NULL REFERENCES treinos(id) ON DELETE CASCADE,
  bpm_medio   integer,
  bpm_maximo  integer,
  created_at  timestamptz DEFAULT now()
);

-- RLS: treinos
ALTER TABLE treinos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuário acessa apenas seus treinos"
  ON treinos FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS: frequencia_cardiaca
ALTER TABLE frequencia_cardiaca ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuário acessa frequência cardíaca dos seus treinos"
  ON frequencia_cardiaca FOR ALL
  USING (
    treino_id IN (
      SELECT id FROM treinos WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    treino_id IN (
      SELECT id FROM treinos WHERE user_id = auth.uid()
    )
  );

-- Índices para performance
CREATE INDEX idx_treinos_user_id ON treinos(user_id);
CREATE INDEX idx_treinos_inicio ON treinos(inicio DESC);
CREATE INDEX idx_frequencia_treino_id ON frequencia_cardiaca(treino_id);
