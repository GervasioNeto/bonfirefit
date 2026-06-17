import { View, Text, TextInput, StyleSheet, KeyboardTypeOptions } from 'react-native';
import { colors } from '../../constants/colors';

interface InputProps {
  rotulo?: string;
  valor: string;
  aoMudar: (texto: string) => void;
  placeholder?: string;
  senha?: boolean;
  teclado?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoComplete?: 'email' | 'password' | 'off';
  erro?: string;
}

export function Input({
  rotulo,
  valor,
  aoMudar,
  placeholder,
  senha,
  teclado = 'default',
  autoCapitalize = 'none',
  autoComplete = 'off',
  erro,
}: InputProps) {
  return (
    <View style={styles.container}>
      {rotulo ? <Text style={styles.rotulo}>{rotulo}</Text> : null}
      <TextInput
        style={[styles.input, erro ? styles.inputErro : null]}
        value={valor}
        onChangeText={aoMudar}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        secureTextEntry={senha}
        keyboardType={teclado}
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete}
        selectionColor={colors.primary}
      />
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  rotulo: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    paddingHorizontal: 16,
    color: colors.textPrimary,
    fontSize: 16,
  },
  inputErro: {
    borderColor: '#e84038',
  },
  erro: {
    color: '#e84038',
    fontSize: 12,
    marginTop: 6,
  },
});
