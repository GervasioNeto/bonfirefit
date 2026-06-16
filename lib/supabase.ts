import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Tipos das tabelas do banco
export interface Treino {
  id: string;
  user_id: string;
  tipo: string;
  inicio: string;
  fim: string;
  duracao_minutos: number;
  calorias: number | null;
  created_at: string;
}

export interface FrequenciaCardiaca {
  id: string;
  treino_id: string;
  bpm_medio: number | null;
  bpm_maximo: number | null;
  created_at: string;
}
