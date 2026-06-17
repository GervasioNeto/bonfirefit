import { useState, useEffect, useRef } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { WorkoutDayExercise } from '../lib/workouts';
import { colors } from '../constants/colors';

interface ExerciseRowProps {
  item: WorkoutDayExercise;
  index: number;
}

export function ExerciseRow({ item, index }: ExerciseRowProps) {
  const [expanded, setExpanded] = useState(false);
  const [frame, setFrame] = useState(0);
  const rotation = useRef(new Animated.Value(0)).current;

  const frame0 = item.exercise.gif_url ?? null;
  const frame1 = frame0 ? frame0.replace('/0.jpg', '/1.jpg') : null;
  const hasImages = !!frame0;

  useEffect(() => {
    Animated.timing(rotation, {
      toValue: expanded ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [expanded]);

  useEffect(() => {
    if (!expanded || !hasImages) return;
    setFrame(0);
    const interval = setInterval(() => setFrame((f) => (f === 0 ? 1 : 0)), 1000);
    return () => clearInterval(interval);
  }, [expanded, hasImages]);

  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const displayName = item.exercise.name_pt ?? item.exercise.name;
  const currentImage = frame === 0 ? frame0 : frame1;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.row}
        onPress={() => setExpanded((v) => !v)}
        activeOpacity={0.7}
      >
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
                <Text style={[styles.chipText, styles.chipTextMuted]}>
                  {item.exercise.equipment}
                </Text>
              </View>
            ) : null}
          </View>

          {item.tip ? (
            <Text style={styles.tip}>{item.tip}</Text>
          ) : null}
        </View>

        {hasImages ? (
          <Animated.View style={{ transform: [{ rotate }] }}>
            <ChevronDown size={18} color={colors.textSecondary} />
          </Animated.View>
        ) : null}
      </TouchableOpacity>

      {expanded && hasImages && currentImage ? (
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: currentImage }}
            style={styles.image}
            resizeMode="contain"
          />
          <View style={styles.frameDots}>
            <View style={[styles.dot, frame === 0 && styles.dotActive]} />
            <View style={[styles.dot, frame === 1 && styles.dotActive]} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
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
  imageContainer: {
    paddingBottom: 16,
    alignItems: 'center',
    gap: 10,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    backgroundColor: colors.card,
  },
  frameDots: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  dotActive: {
    backgroundColor: colors.primary,
  },
});
