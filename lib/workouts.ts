import { supabase } from './supabase';

export interface WorkoutDay {
  id: string;
  plan_id: string;
  weekday: number;
  name: string;
  subtitle: string | null;
  order_index: number;
}

export interface WorkoutDayExercise {
  id: string;
  day_id: string;
  order_index: number;
  sets: number;
  reps: string;
  rest_seconds: number | null;
  tip: string | null;
  exercise: {
    id: string;
    name: string;
    name_pt: string | null;
    body_part: string | null;
    target_muscle: string | null;
    gif_url: string | null;
    equipment: string | null;
  };
}

export interface WorkoutPlan {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  is_active: boolean;
}

export const WEEKDAY_LABELS: Record<number, string> = {
  1: 'Segunda',
  2: 'Terça',
  3: 'Quarta',
  4: 'Quinta',
  5: 'Sexta',
  6: 'Sábado',
  7: 'Domingo',
  0: 'Sem dia fixo',
};

export async function getActivePlan(userId: string): Promise<WorkoutPlan | null> {
  const { data, error } = await supabase
    .from('workout_plans')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .single();

  if (error || !data) return null;
  return data;
}

export async function getPlanDays(planId: string): Promise<WorkoutDay[]> {
  const { data, error } = await supabase
    .from('workout_days')
    .select('*')
    .eq('plan_id', planId)
    .order('order_index');

  if (error || !data) return [];
  return data;
}

export async function getDayExercises(dayId: string): Promise<WorkoutDayExercise[]> {
  const { data, error } = await supabase
    .from('workout_day_exercises')
    .select(`
      id,
      day_id,
      order_index,
      sets,
      reps,
      rest_seconds,
      tip,
      exercise:exercises (
        id,
        name,
        name_pt,
        body_part,
        target_muscle,
        gif_url,
        equipment
      )
    `)
    .eq('day_id', dayId)
    .order('order_index');

  if (error || !data) return [];
  return data as WorkoutDayExercise[];
}
