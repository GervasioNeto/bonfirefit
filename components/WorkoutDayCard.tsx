import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ChevronRight, Dumbbell } from 'lucide-react-native';
import { WorkoutDay, WEEKDAY_LABELS } from '../lib/workouts';
import { colors } from '../constants/colors';

interface WorkoutDayCardProps {
  day: WorkoutDay;
  exerciseCount: number;
  onPress: () => void;
}

export function WorkoutDayCard({ day, exerciseCount, onPress }: WorkoutDayCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{WEEKDAY_LABELS[day.weekday] ?? 'Dia'}</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.name}>{day.name}</Text>
        {day.subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>{day.subtitle}</Text>
        ) : null}
        <View style={styles.meta}>
          <Dumbbell size={12} color={colors.textSecondary} />
          <Text style={styles.metaText}>
            {exerciseCount} {exerciseCount === 1 ? 'exercício' : 'exercícios'}
          </Text>
        </View>
      </View>

      <ChevronRight size={18} color={colors.textSecondary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 10,
    gap: 14,
  },
  badge: {
    backgroundColor: colors.primary + '22',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minWidth: 70,
    alignItems: 'center',
  },
  badgeText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  content: {
    flex: 1,
    gap: 3,
  },
  name: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  metaText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
});
