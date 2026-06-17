const JSON_URL =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
const IMAGE_BASE =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

interface RawExercise {
  id: string;
  name: string;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: string | null;
  category: string;
  images: string[];
  instructions: string[];
}

export interface ExerciseDBSearchResult {
  exerciseId: string;
  name: string;
  gifUrl: string | null;
}

export interface ExerciseDBItem {
  exerciseId: string;
  name: string;
  gifUrl: string | null;
  bodyParts: string[];
  equipments: string[];
  targetMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
}

let cache: RawExercise[] | null = null;

async function loadExercises(): Promise<RawExercise[]> {
  if (cache) return cache;
  const res = await fetch(JSON_URL);
  if (!res.ok) throw new Error('Failed to load exercise database');
  cache = await res.json();
  return cache!;
}

function toItem(raw: RawExercise): ExerciseDBItem {
  return {
    exerciseId: raw.id,
    name: raw.name,
    gifUrl: raw.images[0] ? `${IMAGE_BASE}${raw.images[0]}` : null,
    bodyParts: raw.primaryMuscles,
    equipments: raw.equipment ? [raw.equipment] : [],
    targetMuscles: raw.primaryMuscles,
    secondaryMuscles: raw.secondaryMuscles,
    instructions: raw.instructions,
  };
}

function toSearchResult(raw: RawExercise): ExerciseDBSearchResult {
  return {
    exerciseId: raw.id,
    name: raw.name,
    gifUrl: raw.images[0] ? `${IMAGE_BASE}${raw.images[0]}` : null,
  };
}

export async function searchExercises(
  query: string,
  bodyPart?: string | null
): Promise<ExerciseDBSearchResult[]> {
  const exercises = await loadExercises();
  if (!query.trim() && !bodyPart) return [];

  const q = query.toLowerCase().trim();
  return exercises
    .filter((e) => {
      const matchesQuery =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.primaryMuscles.some((m) => m.toLowerCase().includes(q));
      const matchesBodyPart =
        !bodyPart ||
        e.primaryMuscles.some((m) => m.toLowerCase() === bodyPart.toLowerCase());
      return matchesQuery && matchesBodyPart;
    })
    .slice(0, 50)
    .map(toSearchResult);
}

export async function getExerciseById(exerciseId: string): Promise<ExerciseDBItem | null> {
  const exercises = await loadExercises();
  const found = exercises.find((e) => e.id === exerciseId);
  return found ? toItem(found) : null;
}

export async function getBodyParts(): Promise<string[]> {
  const exercises = await loadExercises();
  const all = exercises.flatMap((e) => e.primaryMuscles);
  return [...new Set(all)].sort();
}
