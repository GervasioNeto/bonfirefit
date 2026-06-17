import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Dumbbell, Plus } from 'lucide-react-native';
import { useAuth } from '../../../hooks/useAuth';
import {
  getActivePlan,
  getPlanDays,
  getDayExercises,
  WorkoutPlan,
  WorkoutDay,
} from '../../../lib/workouts';
import { WorkoutDayCard } from '../../../components/WorkoutDayCard';
import { colors } from '../../../constants/colors';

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

    if (!activePlan) {
      setDays([]);
      return;
    }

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

  useFocusEffect(
    useCallback(() => {
      if (!loading) loadPlan();
    }, [loading, loadPlan])
  );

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
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Treinos</Text>
          {plan ? (
            <Text style={styles.headerSubtitle}>{plan.name}</Text>
          ) : null}
        </View>
        {plan ? (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() =>
              router.push({
                pathname: '/(app)/workouts/add-day',
                params: { planId: plan.id },
              })
            }
            activeOpacity={0.7}
          >
            <Plus size={20} color={colors.primary} />
          </TouchableOpacity>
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
                  pathname: '/(app)/workouts/[dayId]',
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
              <Text style={styles.emptySubtitle}>
                Toque em + para adicionar o primeiro dia
              </Text>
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
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => router.push('/(app)/workouts/create-plan')}
            activeOpacity={0.8}
          >
            <Text style={styles.createButtonText}>Criar plano</Text>
          </TouchableOpacity>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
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
  addButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.primary + '22',
    borderWidth: 1,
    borderColor: colors.primary + '44',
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
  createButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 28,
    marginTop: 8,
  },
  createButtonText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '700',
  },
});
