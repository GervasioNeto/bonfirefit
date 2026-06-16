import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Flame } from 'lucide-react-native';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { colors } from '../../constants/colors';

export default function Cadastro() {
  const { signUp } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmaSenha, setConfirmaSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erros, setErros] = useState({ email: '', senha: '', confirma: '' });

  function validar() {
    const novosErros = { email: '', senha: '', confirma: '' };
    let valido = true;

    if (!email.trim()) {
      novosErros.email = 'Informe seu email';
      valido = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      novosErros.email = 'Email inválido';
      valido = false;
    }

    if (senha.length < 6) {
      novosErros.senha = 'Mínimo 6 caracteres';
      valido = false;
    }

    if (senha !== confirmaSenha) {
      novosErros.confirma = 'Senhas não coincidem';
      valido = false;
    }

    setErros(novosErros);
    return valido;
  }

  async function handleCadastro() {
    if (!validar()) return;

    setCarregando(true);
    const { error } = await signUp(email.trim(), senha);
    setCarregando(false);

    if (error) {
      Alert.alert('You Skipped Leg Day', error.message ?? 'Erro ao criar conta.');
      return;
    }

    Alert.alert(
      'Bonfire lit. Estus refilled.',
      'Conta criada! Verifique seu email para confirmar e depois faça login.',
      [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={styles.logoArea}>
          <View style={styles.logoIcone}>
            <Flame size={36} color={colors.primary} />
          </View>
          <Text style={styles.logoTitulo}>Criar conta</Text>
          <Text style={styles.logoSubtitulo}>Junte-se à fogueira</Text>
        </View>

        {/* Formulário */}
        <View style={styles.form}>
          <Input
            rotulo="Email"
            valor={email}
            aoMudar={setEmail}
            placeholder="seu@email.com"
            teclado="email-address"
            autoComplete="email"
            erro={erros.email}
          />
          <Input
            rotulo="Senha"
            valor={senha}
            aoMudar={setSenha}
            placeholder="Mínimo 6 caracteres"
            senha
            erro={erros.senha}
          />
          <Input
            rotulo="Confirmar senha"
            valor={confirmaSenha}
            aoMudar={setConfirmaSenha}
            placeholder="Repita a senha"
            senha
            erro={erros.confirma}
          />

          <Button
            titulo="Criar conta"
            onPress={handleCadastro}
            carregando={carregando}
            style={styles.botao}
          />
        </View>

        {/* Link para login */}
        <View style={styles.rodape}>
          <Text style={styles.rodapeTexto}>Já tem conta? </Text>
          <Link href="/(auth)/login" style={styles.link}>
            Entrar
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
    justifyContent: 'center',
    minHeight: '100%',
  },
  logoArea: {
    alignItems: 'center',
    marginBottom: 48,
    gap: 12,
  },
  logoIcone: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoTitulo: {
    color: colors.textPrimary,
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  logoSubtitulo: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  form: {
    gap: 0,
  },
  botao: {
    marginTop: 8,
  },
  rodape: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 32,
  },
  rodapeTexto: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  link: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});
