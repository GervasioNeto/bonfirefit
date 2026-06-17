import { View, Text, StyleSheet } from 'react-native';
import { WorkoutDayExercise } from '../lib/workouts';
import { colors } from '../constants/colors';

interface ExerciseRowProps {
  item: WorkoutDayExercise;
  index: number;
}

export function ExerciseRow({ item, index }: ExerciseRowProps) {
  const displayName = item.exercise.name_pt ?? item.exercise.name;

  return (
    <View style={styles.row}>
      <View style={styles.indexBadge}>
        <Text style={styles.indexText}>{index + 1}</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.name}>{displayName}</Text>

        <View style={styles.chips}>
          <View style={styles.chip}>
            <Text style={styles.chipText}>{item.sets}x{item.reps}</Text>
          </View>
          {item.rest_seconds ? (
            <View style={styles.chip}>
              <Text style={styles.chipText}>{item.rest_seconds}s</Text>
            </View>
          ) : null}
          {item.exercise.equipment ? (
            <View style={[styles.chip, styles.chipMuted]}>
              <Text style={[styles.chipText, styles.chipTextMuted]}>{item.exercise.equipment}</Text>
            </View>
          ) : null}
        </View>

        {item.tip ? (
          <Text style={styles.tip}>{item.tip}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  indexBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  indexText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    gap: 6,
  },
  name: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '500',
  },
  chips: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  chip: {
    backgroundColor: colors.primary + '22',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  chipText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  chipMuted: {
    backgroundColor: colors.border,
  },
  chipTextMuted: {
    color: colors.textSecondary,
  },
  tip: {
    color: colors.textSecondary,
    fontSize: 12,
    fontStyle: 'italic',
    lineHeight: 16,
  },
});
