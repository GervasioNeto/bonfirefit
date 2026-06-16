import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Dumbbell, Flame, Clock, TrendingUp } from 'lucide-react-native';
import { useAuth } from '../../hooks/useAuth';
import { supabase, Treino } from '../../lib/supabase';
import { StatCard } from '../../components/StatCard';
import { colors } from '../../constants/colors';

interface Estatisticas {
  totalTreinos: number;
  mediaCalorias: number;
  totalMinutos: number;
  mediaMinutos: number;
}

function calcularEstatisticas(treinos: Treino[]): Estatisticas {
  if (treinos.length === 0) {
    return { totalTreinos: 0, mediaCalorias: 0, totalMinutos: 0, mediaMinutos: 0 };
  }

  const totalTreinos = treinos.length;
  const totalMinutos = treinos.reduce((acc, t) => acc + t.duracao_minutos, 0);

  const treinosComCalorias = treinos.filter((t) => t.calorias != null);
  const totalCalorias = treinosComCalorias.reduce((acc, t) => acc + (t.calorias ?? 0), 0);
  const mediaCalorias =
    treinosComCalorias.length > 0
      ? Math.round(totalCalorias / treinosComCalorias.length)
      : 0;

  const mediaMinutos = Math.round(totalMinutos / totalTreinos);

  return { totalTreinos, mediaCalorias, totalMinutos, mediaMinutos };
}

export default function Estatisticas() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Estatisticas | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregar() {
      if (!user) return;

      const { data } = await supabase
        .from('treinos')
        .select('*')
        .eq('user_id', user.id);

      if (data) {
        setStats(calcularEstatisticas(data));
      }
      setCarregando(false);
    }

    carregar();
  }, [user]);

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.carregandoTexto}>Summoning your gains...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TrendingUp size={22} color={colors.primary} />
        <Text style={styles.headerTitulo}>Estatísticas</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {stats && stats.totalTreinos > 0 ? (
          <>
            <Text style={styles.secaoTitulo}>Visão geral</Text>
            <View style={styles.grid}>
              <StatCard
                titulo="Total de treinos"
                valor={stats.totalTreinos}
                icone={<Dumbbell size={18} color={colors.primary} />}
              />
              <StatCard
                titulo="Média de calorias"
                valor={stats.mediaCalorias}
                unidade="kcal"
                icone={<Flame size={18} color={colors.primary} />}
              />
              <StatCard
                titulo="Minutos treinados"
                valor={stats.totalMinutos}
                unidade="min"
                icone={<Clock size={18} color={colors.primary} />}
              />
              <StatCard
                titulo="Média por treino"
                valor={stats.mediaMinutos}
                unidade="min"
                icone={<TrendingUp size={18} color={colors.primary} />}
              />
            </View>

            {/* Mensagem motivacional */}
            {stats.totalTreinos >= 5 && (
              <View style={styles.banner}>
                <Flame size={20} color={colors.primary} />
                <Text style={styles.bannerTexto}>Praise the gains!</Text>
              </View>
            )}
          </>
        ) : (
          <View style={styles.estadoVazio}>
            <TrendingUp size={48} color={colors.border} />
            <Text style={styles.estadoVazioTitulo}>No ember, no gains</Text>
            <Text style={styles.estadoVazioSubtitulo}>
              Sincronize seus treinos para ver as estatísticas
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centro: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  carregandoTexto: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitulo: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  scroll: {
    padding: 20,
    gap: 16,
  },
  secaoTitulo: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary,
    padding: 16,
    marginTop: 8,
  },
  bannerTexto: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  estadoVazio: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
    gap: 12,
  },
  estadoVazioTitulo: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
  },
  estadoVazioSubtitulo: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 240,
  },
});
