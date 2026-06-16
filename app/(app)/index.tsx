import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RefreshCw, Flame, LogOut } from 'lucide-react-native';
import { useAuth } from '../../hooks/useAuth';
import { supabase, Treino } from '../../lib/supabase';
import { sincronizarTreinos } from '../../lib/healthConnect';
import { TreinoCard } from '../../components/TreinoCard';
import { colors } from '../../constants/colors';

export default function Home() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [treinos, setTreinos] = useState<Treino[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [sincronizando, setSincronizando] = useState(false);
  const [atualizando, setAtualizando] = useState(false);

  const carregarTreinos = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('treinos')
      .select('*')
      .eq('user_id', user.id)
      .order('inicio', { ascending: false });

    if (!error && data) {
      setTreinos(data);
    }
  }, [user]);

  useEffect(() => {
    carregarTreinos().finally(() => setCarregando(false));
  }, [carregarTreinos]);

  async function handleSync() {
    if (!user) return;

    setSincronizando(true);
    try {
      const resultado = await sincronizarTreinos(user.id);
      await carregarTreinos();

      if (resultado.sincronizados > 0) {
        Alert.alert('Gains kindled', `${resultado.sincronizados} treino(s) sincronizado(s).`);
      } else {
        Alert.alert('Sync', 'Nenhum treino novo encontrado.');
      }
    } catch {
      Alert.alert('You Skipped Leg Day', 'Erro ao sincronizar treinos.');
    } finally {
      setSincronizando(false);
    }
  }

  async function handleLogout() {
    Alert.alert(
      'Sair',
      "Don't go hollow. Come back tomorrow.",
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () => signOut(),
        },
      ]
    );
  }

  async function handleRefresh() {
    setAtualizando(true);
    await carregarTreinos();
    setAtualizando(false);
  }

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
        <View style={styles.headerEsquerda}>
          <Flame size={22} color={colors.primary} />
          <Text style={styles.headerTitulo}>BonfireFit</Text>
        </View>
        <View style={styles.headerDireita}>
          <TouchableOpacity
            style={styles.headerBotao}
            onPress={handleSync}
            disabled={sincronizando}
          >
            {sincronizando ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <RefreshCw size={20} color={colors.primary} />
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBotao} onPress={handleLogout}>
            <LogOut size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Lista de treinos */}
      <FlatList
        data={treinos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TreinoCard
            treino={item}
            onPress={() => router.push({ pathname: '/(app)/treino/[id]', params: { id: item.id } })}
          />
        )}
        contentContainerStyle={[
          styles.lista,
          treinos.length === 0 && styles.listaVazia,
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <Text style={styles.secaoTitulo}>Seus treinos</Text>
        }
        ListEmptyComponent={
          <View style={styles.estadoVazio}>
            <Flame size={48} color={colors.border} />
            <Text style={styles.estadoVazioTitulo}>No ember, no gains</Text>
            <Text style={styles.estadoVazioSubtitulo}>
              Toque em sync para importar seus treinos do Health Connect
            </Text>
          </View>
        }
      />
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerEsquerda: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitulo: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  headerDireita: {
    flexDirection: 'row',
    gap: 4,
  },
  headerBotao: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  lista: {
    padding: 16,
  },
  listaVazia: {
    flex: 1,
  },
  secaoTitulo: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  estadoVazio: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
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
