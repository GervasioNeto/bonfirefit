import { Stack } from 'expo-router';
import { colors } from '../../../constants/colors';

export default function WorkoutsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[dayId]" />
      <Stack.Screen name="create-plan" />
      <Stack.Screen name="add-day" />
      <Stack.Screen name="exercise-search" />
    </Stack>
  );
}
