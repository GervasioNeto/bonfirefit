/**
 * Integração com Health Connect
 *
 * ATENÇÃO: Atualmente usa mock data para funcionar no Expo Go.
 * Para produção com Development Build, substitua as funções marcadas
 * com "TODO: HEALTH CONNECT" pelo SDK real (react-native-health-connect).
 *
 * Instalação para Development Build:
 *   npx expo install react-native-health-connect
 *
 * Documentação: https://matinzd.github.io/react-native-health-connect
 */

import { supabase } from './supabase';

export type TipoExercicio =
  | 'RUNNING'
  | 'WALKING'
  | 'CYCLING'
  | 'STRENGTH_TRAINING'
  | 'YOGA'
  | 'SWIMMING';

export interface SessaoExercicio {
  id: string;
  tipo: TipoExercicio;
  inicio: Date;
  fim: Date;
  duracao_minutos: number;
  calorias: number;
  bpm_medio: number;
  bpm_maximo: number;
}

// Labels legíveis para cada tipo de exercício
export const TIPO_LABELS: Record<TipoExercicio, string> = {
  RUNNING: 'Corrida',
  WALKING: 'Caminhada',
  CYCLING: 'Ciclismo',
  STRENGTH_TRAINING: 'Musculação',
  YOGA: 'Yoga',
  SWIMMING: 'Natação',
};

/**
 * TODO: HEALTH CONNECT — substituir pela leitura real do Health Connect SDK.
 *
 * Exemplo com o SDK real:
 * ```
 * import { initialize, requestPermission, readRecords } from 'react-native-health-connect';
 *
 * await initialize();
 * await requestPermission([
 *   { accessType: 'read', recordType: 'ExerciseSession' },
 *   { accessType: 'read', recordType: 'TotalCaloriesBurned' },
 *   { accessType: 'read', recordType: 'HeartRate' },
 * ]);
 *
 * const { records } = await readRecords('ExerciseSession', {
 *   timeRangeFilter: {
 *     operator: 'between',
 *     startTime: startTime.toISOString(),
 *     endTime: new Date().toISOString(),
 *   },
 * });
 * ```
 */
async function lerSessoesDoHealthConnect(): Promise<SessaoExercicio[]> {
  // Mock data — simula retorno do Health Connect
  const agora = new Date();

  const mock: SessaoExercicio[] = [
    {
      id: 'mock-hc-1',
      tipo: 'RUNNING',
      inicio: new Date(agora.getTime() - 1 * 24 * 60 * 60 * 1000),
      fim: new Date(agora.getTime() - 1 * 24 * 60 * 60 * 1000 + 45 * 60 * 1000),
      duracao_minutos: 45,
      calorias: 420,
      bpm_medio: 148,
      bpm_maximo: 172,
    },
    {
      id: 'mock-hc-2',
      tipo: 'STRENGTH_TRAINING',
      inicio: new Date(agora.getTime() - 3 * 24 * 60 * 60 * 1000),
      fim: new Date(agora.getTime() - 3 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
      duracao_minutos: 60,
      calorias: 310,
      bpm_medio: 135,
      bpm_maximo: 158,
    },
    {
      id: 'mock-hc-3',
      tipo: 'CYCLING',
      inicio: new Date(agora.getTime() - 5 * 24 * 60 * 60 * 1000),
      fim: new Date(agora.getTime() - 5 * 24 * 60 * 60 * 1000 + 90 * 60 * 1000),
      duracao_minutos: 90,
      calorias: 580,
      bpm_medio: 142,
      bpm_maximo: 168,
    },
    {
      id: 'mock-hc-4',
      tipo: 'WALKING',
      inicio: new Date(agora.getTime() - 7 * 24 * 60 * 60 * 1000),
      fim: new Date(agora.getTime() - 7 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000),
      duracao_minutos: 30,
      calorias: 145,
      bpm_medio: 98,
      bpm_maximo: 115,
    },
  ];

  return mock;
}

export interface ResultadoSync {
  sincronizados: number;
  erros: number;
}

/**
 * Sincroniza sessões do Health Connect com o Supabase.
 * Evita duplicatas checando o campo `inicio` do treino.
 */
export async function sincronizarTreinos(userId: string): Promise<ResultadoSync> {
  const sessoes = await lerSessoesDoHealthConnect();

  let sincronizados = 0;
  let erros = 0;

  for (const sessao of sessoes) {
    // Verifica se o treino já existe para evitar duplicatas
    const { data: existente } = await supabase
      .from('treinos')
      .select('id')
      .eq('user_id', userId)
      .eq('inicio', sessao.inicio.toISOString())
      .single();

    if (existente) continue;

    // Insere o treino
    const { data: treino, error: erroTreino } = await supabase
      .from('treinos')
      .insert({
        user_id: userId,
        tipo: sessao.tipo,
        inicio: sessao.inicio.toISOString(),
        fim: sessao.fim.toISOString(),
        duracao_minutos: sessao.duracao_minutos,
        calorias: sessao.calorias,
      })
      .select()
      .single();

    if (erroTreino || !treino) {
      erros++;
      continue;
    }

    // Insere frequência cardíaca vinculada ao treino
    const { error: erroFC } = await supabase.from('frequencia_cardiaca').insert({
      treino_id: treino.id,
      bpm_medio: sessao.bpm_medio,
      bpm_maximo: sessao.bpm_maximo,
    });

    if (erroFC) {
      erros++;
    } else {
      sincronizados++;
    }
  }

  return { sincronizados, erros };
}
