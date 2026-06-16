import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../constants/colors';

interface StatCardProps {
  titulo: string;
  valor: string | number;
  unidade?: string;
  icone: React.ReactNode;
}

export function StatCard({ titulo, valor, unidade, icone }: StatCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconeContainer}>{icone}</View>
      <Text style={styles.valor}>
        {valor}
        {unidade && <Text style={styles.unidade}> {unidade}</Text>}
      </Text>
      <Text style={styles.titulo}>{titulo}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 8,
    minWidth: '45%',
  },
  iconeContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  valor: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: '700',
  },
  unidade: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '400',
  },
  titulo: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
