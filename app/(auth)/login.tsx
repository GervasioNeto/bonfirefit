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
import { Link } from 'expo-router';
import { Flame } from 'lucide-react-native';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { colors } from '../../constants/colors';

export default function Login() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erroEmail, setErroEmail] = useState('');
  const [erroSenha, setErroSenha] = useState('');

  function validar() {
    let valido = true;
    setErroEmail('');
    setErroSenha('');

    if (!email.trim()) {
      setErroEmail('Informe seu email');
      valido = false;
    }
    if (!senha) {
      setErroSenha('Informe sua senha');
      valido = false;
    }
    return valido;
  }

  async function handleLogin() {
    if (!validar()) return;

    setCarregando(true);
    const { error } = await signIn(email.trim(), senha);
    setCarregando(false);

    if (error) {
      Alert.alert('You Skipped Leg Day', 'Email ou senha incorretos. Tente novamente.');
    }
    // Redirecionamento automático pelo _layout.tsx ao detectar user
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
          <Text style={styles.logoTitulo}>BonfireFit</Text>
          <Text style={styles.logoSubtitulo}>Light the bonfire. Track the gains.</Text>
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
            erro={erroEmail}
          />
          <Input
            rotulo="Senha"
            valor={senha}
            aoMudar={setSenha}
            placeholder="Sua senha"
            senha
            autoComplete="password"
            erro={erroSenha}
          />

          <Button
            titulo="Entrar"
            onPress={handleLogin}
            carregando={carregando}
            style={styles.botao}
          />
        </View>

        {/* Link para cadastro */}
        <View style={styles.rodape}>
          <Text style={styles.rodapeTexto}>Ainda não tem conta? </Text>
          <Link href="/(auth)/cadastro" style={styles.link}>
            Criar conta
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
