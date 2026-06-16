import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Clock, Flame, Heart, Calendar, Dumbbell } from 'lucide-react-native';
import { supabase, Treino, FrequenciaCardiaca } from '../../../lib/supabase';
import { TIPO_LABELS } from '../../../lib/healthConnect';
import { colors } from '../../../constants/colors';

interface DetalhesTreino extends Treino {
  frequencia_cardiaca: FrequenciaCardiaca | null;
}

export default function DetalheTreino() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [treino, setTreino] = useState<DetalhesTreino | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    async function carregarDetalhe() {
      const { data: dadosTreino, error: erroTreino } = await supabase
        .from('treinos')
        .select('*')
        .eq('id', id)
        .single();

      if (erroTreino || !dadosTreino) {
        setErro(true);
        setCarregando(false);
        return;
      }

      const { data: fc } = await supabase
        .from('frequencia_cardiaca')
        .select('*')
        .eq('treino_id', id)
        .single();

      setTreino({ ...dadosTreino, frequencia_cardiaca: fc ?? null });
      setCarregando(false);
    }

    carregarDetalhe();
  }, [id]);

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.carregandoTexto}>Summoning your gains...</Text>
      </View>
    );
  }

  if (erro || !treino) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <TouchableOpacity style={styles.voltar} onPress={() => router.back()}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.centro}>
          <Dumbbell size={48} color={colors.border} />
          <Text style={styles.erroTitulo}>You Skipped Leg Day</Text>
          <Text style={styles.erroSubtitulo}>Treino não encontrado</Text>
        </View>
      </SafeAreaView>
    );
  }

  const dataInicio = new Date(treino.inicio);
  const dataFim = new Date(treino.fim);
  const tipoLabel = TIPO_LABELS[treino.tipo as keyof typeof TIPO_LABELS] ?? treino.tipo;

  const dataFormatada = dataInicio.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const horaInicio = dataInicio.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const horaFim = dataFim.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.voltarBotao} onPress={() => router.back()}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitulo}>Detalhe do treino</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Tipo e data */}
        <View style={styles.topo}>
          <Text style={styles.tipo}>{tipoLabel}</Text>
          <View style={styles.dataRow}>
            <Calendar size={14} color={colors.textSecondary} />
            <Text style={styles.data}>{dataFormatada}</Text>
          </View>
          <Text style={styles.horario}>
            {horaInicio} — {horaFim}
          </Text>
        </View>

        {/* Grid de métricas */}
        <View style={styles.grid}>
          <MetricaCard
            icone={<Clock size={20} color={colors.primary} />}
            titulo="Duração"
            valor={`${treino.duracao_minutos}`}
            unidade="min"
          />

          {treino.calorias != null && (
            <MetricaCard
              icone={<Flame size={20} color={colors.primary} />}
              titulo="Calorias"
              valor={`${treino.calorias}`}
              unidade="kcal"
            />
          )}

          {treino.frequencia_cardiaca?.bpm_medio != null && (
            <MetricaCard
              icone={<Heart size={20} color={colors.primary} />}
              titulo="FC média"
              valor={`${treino.frequencia_cardiaca.bpm_medio}`}
              unidade="bpm"
            />
          )}

          {treino.frequencia_cardiaca?.bpm_maximo != null && (
            <MetricaCard
              icone={<Heart size={20} color="#e84038" />}
              titulo="FC máxima"
              valor={`${treino.frequencia_cardiaca.bpm_maximo}`}
              unidade="bpm"
            />
          )}
        </View>

        {/* Intensidade */}
        {treino.frequencia_cardiaca?.bpm_medio != null && (
          <View style={styles.intensidadeCard}>
            <Text style={styles.intensidadeRotulo}>Zona de treino</Text>
            <Text style={styles.intensidadeValor}>
              {zonaFc(treino.frequencia_cardiaca.bpm_medio)}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function MetricaCard({
  icone,
  titulo,
  valor,
  unidade,
}: {
  icone: React.ReactNode;
  titulo: string;
  valor: string;
  unidade: string;
}) {
  return (
    <View style={metricaStyles.card}>
      <View style={metricaStyles.iconeArea}>{icone}</View>
      <Text style={metricaStyles.valor}>
        {valor}
        <Text style={metricaStyles.unidade}> {unidade}</Text>
      </Text>
      <Text style={metricaStyles.titulo}>{titulo}</Text>
    </View>
  );
}

function zonaFc(bpm: number): string {
  if (bpm < 100) return 'Recuperação';
  if (bpm < 120) return 'Aeróbico leve';
  if (bpm < 140) return 'Aeróbico moderado';
  if (bpm < 160) return 'Anaeróbico leve';
  if (bpm < 175) return 'Anaeróbico intenso';
  return 'VO2 Max';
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
  voltar: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  voltarBotao: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  headerTitulo: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  scroll: {
    padding: 20,
    gap: 20,
  },
  topo: {
    gap: 6,
  },
  tipo: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  data: {
    color: colors.textSecondary,
    fontSize: 14,
    textTransform: 'capitalize',
  },
  horario: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  intensidadeCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 4,
  },
  intensidadeRotulo: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  intensidadeValor: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  erroTitulo: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
  },
  erroSubtitulo: {
    color: colors.textSecondary,
    fontSize: 14,
  },
});

const metricaStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 6,
    width: '47%',
  },
  iconeArea: {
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
    fontSize: 24,
    fontWeight: '700',
  },
  unidade: {
    color: colors.textSecondary,
    fontSize: 13,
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
