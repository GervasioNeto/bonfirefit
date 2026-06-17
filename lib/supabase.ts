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

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExerciseSession {
  id: string;
  user_id: string;
  health_connect_id: string;
  exercise_type: number;
  exercise_type_name: string | null;
  title: string | null;
  notes: string | null;
  start_time: string;
  end_time: string;
  data_origin: string | null;
  synced_at: string;
  created_at: string;
}

export interface HeartRateSample {
  id: string;
  user_id: string;
  session_id: string | null;
  health_connect_id: string;
  sample_time: string;
  bpm: number;
  data_origin: string | null;
  synced_at: string;
}

export interface StepsRecord {
  id: string;
  user_id: string;
  health_connect_id: string;
  start_time: string;
  end_time: string;
  count: number;
  data_origin: string | null;
  synced_at: string;
}

export interface SleepSession {
  id: string;
  user_id: string;
  health_connect_id: string;
  title: string | null;
  notes: string | null;
  start_time: string;
  end_time: string;
  data_origin: string | null;
  synced_at: string;
}

export interface SleepStage {
  id: string;
  sleep_session_id: string;
  stage: number;
  stage_name: string | null;
  start_time: string;
  end_time: string;
}

export interface CaloriesRecord {
  id: string;
  user_id: string;
  health_connect_id: string;
  start_time: string;
  end_time: string;
  energy_kcal: number;
  data_origin: string | null;
  synced_at: string;
}
