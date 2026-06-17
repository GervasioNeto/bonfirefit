import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Search, Plus, X } from 'lucide-react-native';
import {
  searchExercises,
  getExerciseById,
  getBodyParts,
  ExerciseDBSearchResult,
  ExerciseDBItem,
} from '../../../lib/exercisedb';
import { upsertExercise, addExerciseToDay } from '../../../lib/workouts';
import { colors } from '../../../constants/colors';

interface ConfigModalProps {
  exercise: ExerciseDBItem;
  onConfirm: (sets: number, reps: string, rest?: number, tip?: string) => void;
  onClose: () => void;
}

function ConfigModal({ exercise, onConfirm, onClose }: ConfigModalProps) {
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('12');
  const [rest, setRest] = useState('60');
  const [tip, setTip] = useState('');

  function handleConfirm() {
    const setsNum = parseInt(sets, 10);
    const restNum = rest.trim() ? parseInt(rest, 10) : undefined;
    if (!setsNum || setsNum < 1) {
      Alert.alert('Séries inválidas', 'Informe um número válido de séries.');
      return;
    }
    if (!reps.trim()) {
      Alert.alert('Reps inválidas', 'Informe as repetições.');
      return;
    }
    onConfirm(setsNum, reps.trim(), restNum, tip.trim() || undefined);
  }

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={modal.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={modal.wrapper}
        >
          <View style={modal.sheet}>
            <View style={modal.sheetHeader}>
              <Text style={modal.sheetTitle} numberOfLines={2}>{exercise.name}</Text>
              <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <X size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {exercise.targetMuscles.length > 0 ? (
              <Text style={modal.muscle}>{exercise.targetMuscles.join(', ')}</Text>
            ) : null}

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={modal.fields}>
                <View style={modal.row}>
                  <View style={modal.fieldHalf}>
                    <Text style={modal.label}>Séries</Text>
                    <TextInput
                      style={modal.input}
                      value={sets}
                      onChangeText={setSets}
                      keyboardType="number-pad"
                      selectionColor={colors.primary}
                    />
                  </View>
                  <View style={modal.fieldHalf}>
                    <Text style={modal.label}>Repetições</Text>
                    <TextInput
                      style={modal.input}
                      value={reps}
                      onChangeText={setReps}
                      placeholder="12 ou 8-12"
                      placeholderTextColor={colors.textSecondary}
                      selectionColor={colors.primary}
                    />
                  </View>
                </View>

                <View style={modal.fieldFull}>
                  <Text style={modal.label}>Descanso (segundos)</Text>
                  <TextInput
                    style={modal.input}
                    value={rest}
                    onChangeText={setRest}
                    keyboardType="number-pad"
                    placeholder="60"
                    placeholderTextColor={colors.textSecondary}
                    selectionColor={colors.primary}
                  />
                </View>

                <View style={modal.fieldFull}>
                  <Text style={modal.label}>Dica (opcional)</Text>
                  <TextInput
                    style={[modal.input, modal.inputMultiline]}
                    value={tip}
                    onChangeText={setTip}
                    placeholder="Forma, foco muscular, variação..."
                    placeholderTextColor={colors.textSecondary}
                    selectionColor={colors.primary}
                    multiline
                    numberOfLines={2}
                  />
                </View>
              </View>
            </ScrollView>

            <TouchableOpacity style={modal.button} onPress={handleConfirm} activeOpacity={0.8}>
              <Text style={modal.buttonText}>Adicionar exercício</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

export default function ExerciseSearchScreen() {
  const { dayId } = useLocalSearchParams<{ dayId: string }>();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedBodyPart, setSelectedBodyPart] = useState<string | null>(null);
  const [bodyParts, setBodyParts] = useState<string[]>([]);
  const [results, setResults] = useState<ExerciseDBSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<ExerciseDBItem | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    getBodyParts().then(setBodyParts).catch(() => {});
  }, []);

  const search = useCallback(async () => {
    if (!query.trim() && !selectedBodyPart) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const data = await searchExercises(query, selectedBodyPart);
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [query, selectedBodyPart]);

  useEffect(() => {
    const timeout = setTimeout(search, 400);
    return () => clearTimeout(timeout);
  }, [search]);

  async function handleSelectExercise(item: ExerciseDBSearchResult) {
    setLoadingDetail(true);
    try {
      const detail = await getExerciseById(item.exerciseId);
      if (detail) setSelectedExercise(detail);
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar o exercício.');
    } finally {
      setLoadingDetail(false);
    }
  }

  async function handleAddExercise(sets: number, reps: string, rest?: number, tip?: string) {
    if (!dayId || !selectedExercise) return;
    setSaving(true);
    try {
      const exerciseId = await upsertExercise({
        external_id: selectedExercise.exerciseId,
        name: selectedExercise.name,
        body_part: selectedExercise.bodyParts[0] ?? null,
        target_muscle: selectedExercise.targetMuscles[0] ?? null,
        secondary_muscles: selectedExercise.secondaryMuscles,
        equipment: selectedExercise.equipments[0] ?? null,
        gif_url: selectedExercise.gifUrl,
        instructions: selectedExercise.instructions,
      });

      await addExerciseToDay(dayId, exerciseId, sets, reps, rest, tip);
      setSelectedExercise(null);
      router.back();
    } catch {
      Alert.alert('Erro', 'Não foi possível adicionar o exercício.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.searchBox}>
          <Search size={16} color={colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar exercício..."
            placeholderTextColor={colors.textSecondary}
            selectionColor={colors.primary}
            autoFocus
          />
        </View>
      </View>

      {bodyParts.length > 0 ? (
        <View style={styles.filtersWrapper}>
          <FlatList
            data={bodyParts}
            keyExtractor={(item) => item}
            horizontal
            showsHorizontalScrollIndicator
            indicatorStyle="white"
            contentContainerStyle={styles.filters}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.filterChip, selectedBodyPart === item && styles.filterChipActive]}
                onPress={() => setSelectedBodyPart(selectedBodyPart === item ? null : item)}
                activeOpacity={0.7}
              >
                <Text style={[styles.filterText, selectedBodyPart === item && styles.filterTextActive]}>
                  {item}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      ) : null}

      {loading || loadingDetail ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.exerciseId}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.exerciseItem}
              onPress={() => handleSelectExercise(item)}
              activeOpacity={0.7}
            >
              <Text style={styles.exerciseName}>{item.name}</Text>
              <Plus size={18} color={colors.primary} />
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>
                {query ? 'Nenhum exercício encontrado' : 'Digite para buscar'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {query
                  ? 'Tente outro termo de busca'
                  : 'Ex: bench press, squat, curl...'}
              </Text>
            </View>
          }
        />
      )}

      {selectedExercise ? (
        <ConfigModal
          exercise={selectedExercise}
          onConfirm={handleAddExercise}
          onClose={() => setSelectedExercise(null)}
        />
      ) : null}

      {saving ? (
        <View style={styles.savingOverlay}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 10,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    gap: 8,
    height: 40,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
  },
  filtersWrapper: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filters: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  filterTextActive: {
    color: '#000',
    fontWeight: '700',
  },
  list: { padding: 16 },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  exerciseName: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
    textTransform: 'capitalize',
  },
  emptyState: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyTitle: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  emptySubtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
  savingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const modal = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  wrapper: { justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 36,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  sheetTitle: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
    textTransform: 'capitalize',
  },
  muscle: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
    marginTop: -4,
  },
  fields: { gap: 14 },
  row: { flexDirection: 'row', gap: 12 },
  fieldHalf: { flex: 1, gap: 6 },
  fieldFull: { gap: 6 },
  label: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    paddingHorizontal: 14,
    color: colors.textPrimary,
    fontSize: 15,
  },
  inputMultiline: { height: 64, textAlignVertical: 'top' },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: { color: '#000', fontSize: 16, fontWeight: '700' },
});
