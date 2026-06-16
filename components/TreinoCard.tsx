import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Dumbbell, Clock, Flame, ChevronRight, PersonStanding, Bike, Waves } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { Treino } from '../lib/supabase';
import { TIPO_LABELS } from '../lib/healthConnect';

interface TreinoCardProps {
  treino: Treino;
  onPress: () => void;
}

function IconeTreino({ tipo }: { tipo: string }) {
  const props = { size: 22, color: colors.primary };
  switch (tipo) {
    case 'RUNNING':
    case 'WALKING':
      return <PersonStanding {...props} />;
    case 'CYCLING':
      return <Bike {...props} />;
    case 'SWIMMING':
      return <Waves {...props} />;
    default:
      return <Dumbbell {...props} />;
  }
}

export function TreinoCard({ treino, onPress }: TreinoCardProps) {
  const dataFormatada = new Date(treino.inicio).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });

  const tipoLabel = TIPO_LABELS[treino.tipo as keyof typeof TIPO_LABELS] ?? treino.tipo;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.iconeContainer}>
        <IconeTreino tipo={treino.tipo} />
      </View>

      <View style={styles.conteudo}>
        <Text style={styles.tipo}>{tipoLabel}</Text>
        <Text style={styles.data}>{dataFormatada}</Text>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Clock size={13} color={colors.textSecondary} />
            <Text style={styles.statTexto}>{treino.duracao_minutos} min</Text>
          </View>

          {treino.calorias != null && (
            <View style={styles.stat}>
              <Flame size={13} color={colors.textSecondary} />
              <Text style={styles.statTexto}>{treino.calorias} kcal</Text>
            </View>
          )}
        </View>
      </View>

      <ChevronRight size={18} color={colors.border} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 10,
    gap: 14,
  },
  iconeContainer: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  conteudo: {
    flex: 1,
    gap: 4,
  },
  tipo: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  data: {
    color: colors.textSecondary,
    fontSize: 12,
    textTransform: 'capitalize',
  },
  stats: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statTexto: {
    color: colors.textSecondary,
    fontSize: 12,
  },
});
