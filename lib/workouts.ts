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
  return data as unknown as WorkoutDayExercise[];
}

export interface Exercise {
  id: string;
  name: string;
  name_pt: string | null;
  body_part: string | null;
  target_muscle: string | null;
  equipment: string | null;
  gif_url: string | null;
}

export async function createPlan(
  userId: string,
  name: string,
  description?: string
): Promise<WorkoutPlan> {
  // deactivate any existing active plan
  await supabase
    .from('workout_plans')
    .update({ is_active: false })
    .eq('user_id', userId)
    .eq('is_active', true);

  const { data, error } = await supabase
    .from('workout_plans')
    .insert({ user_id: userId, name, description: description ?? null, is_active: true })
    .select()
    .single();

  if (error || !data) throw new Error(error?.message ?? 'Failed to create plan');
  return data;
}

export async function addDay(
  planId: string,
  weekday: number,
  name: string,
  subtitle?: string
): Promise<WorkoutDay> {
  const { data: existing } = await supabase
    .from('workout_days')
    .select('order_index')
    .eq('plan_id', planId)
    .order('order_index', { ascending: false })
    .limit(1)
    .single();

  const nextIndex = existing ? existing.order_index + 1 : 0;

  const { data, error } = await supabase
    .from('workout_days')
    .insert({
      plan_id: planId,
      weekday,
      name,
      subtitle: subtitle ?? null,
      order_index: nextIndex,
    })
    .select()
    .single();

  if (error || !data) throw new Error(error?.message ?? 'Failed to add day');
  return data;
}

export async function addExerciseToDay(
  dayId: string,
  exerciseId: string,
  sets: number,
  reps: string,
  restSeconds?: number,
  tip?: string
): Promise<void> {
  const { data: existing } = await supabase
    .from('workout_day_exercises')
    .select('order_index')
    .eq('day_id', dayId)
    .order('order_index', { ascending: false })
    .limit(1)
    .single();

  const nextIndex = existing ? existing.order_index + 1 : 0;

  const { error } = await supabase
    .from('workout_day_exercises')
    .insert({
      day_id: dayId,
      exercise_id: exerciseId,
      sets,
      reps,
      rest_seconds: restSeconds ?? null,
      tip: tip ?? null,
      order_index: nextIndex,
    });

  if (error) throw new Error(error.message);
}

export async function upsertExercise(exercise: {
  external_id: string;
  name: string;
  body_part: string | null;
  target_muscle: string | null;
  secondary_muscles: string[];
  equipment: string | null;
  gif_url: string | null;
  instructions: string[];
}): Promise<string> {
  const { data, error } = await supabase
    .from('exercises')
    .upsert(
      { ...exercise, user_id: null },
      { onConflict: 'external_id', ignoreDuplicates: false }
    )
    .select('id')
    .single();

  if (error || !data) throw new Error(error?.message ?? 'Failed to upsert exercise');
  return data.id;
}
