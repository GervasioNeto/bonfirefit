import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Dumbbell } from 'lucide-react-native';
import { useAuth } from '../../hooks/useAuth';
import {
  getActivePlan,
  getPlanDays,
  getDayExercises,
  WorkoutPlan,
  WorkoutDay,
} from '../../lib/workouts';
import { WorkoutDayCard } from '../../components/WorkoutDayCard';
import { colors } from '../../constants/colors';

interface DayWithCount extends WorkoutDay {
  exerciseCount: number;
}

export default function WorkoutsScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [days, setDays] = useState<DayWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadPlan = useCallback(async () => {
    if (!user) return;

    const activePlan = await getActivePlan(user.id);
    setPlan(activePlan);

    if (!activePlan) return;

    const planDays = await getPlanDays(activePlan.id);

    const daysWithCounts = await Promise.all(
      planDays.map(async (day) => {
        const exercises = await getDayExercises(day.id);
        return { ...day, exerciseCount: exercises.length };
      })
    );

    setDays(daysWithCounts);
  }, [user]);

  useEffect(() => {
    loadPlan().finally(() => setLoading(false));
  }, [loadPlan]);

  async function handleRefresh() {
    setRefreshing(true);
    await loadPlan();
    setRefreshing(false);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Treinos</Text>
        {plan ? (
          <Text style={styles.headerSubtitle}>{plan.name}</Text>
        ) : null}
      </View>

      {plan ? (
        <FlatList
          data={days}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <WorkoutDayCard
              day={item}
              exerciseCount={item.exerciseCount}
              onPress={() =>
                router.push({
                  pathname: '/(app)/workout/[dayId]',
                  params: { dayId: item.id, dayName: item.name },
                })
              }
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Dumbbell size={40} color={colors.border} />
              <Text style={styles.emptyTitle}>Nenhum dia configurado</Text>
              <Text style={styles.emptySubtitle}>Adicione dias ao seu plano</Text>
            </View>
          }
        />
      ) : (
        <View style={styles.emptyState}>
          <Dumbbell size={48} color={colors.border} />
          <Text style={styles.emptyTitle}>Nenhum plano ativo</Text>
          <Text style={styles.emptySubtitle}>
            Crie seu plano de treino para começar
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 2,
  },
  headerTitle: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  list: {
    padding: 16,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingTop: 80,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '600',
    marginTop: 8,
  },
  emptySubtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 220,
  },
});
