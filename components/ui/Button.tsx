import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../../constants/colors';

interface ButtonProps {
  titulo: string;
  onPress: () => void;
  carregando?: boolean;
  variante?: 'primario' | 'secundario' | 'ghost';
  desabilitado?: boolean;
  style?: ViewStyle;
}

export function Button({
  titulo,
  onPress,
  carregando,
  variante = 'primario',
  desabilitado,
  style,
}: ButtonProps) {
  return (
    <TouchableOpacity
      style={[
        styles.base,
        variante === 'primario' && styles.primario,
        variante === 'secundario' && styles.secundario,
        variante === 'ghost' && styles.ghost,
        (desabilitado || carregando) && styles.desabilitado,
        style,
      ]}
      onPress={onPress}
      disabled={desabilitado || carregando}
      activeOpacity={0.8}
    >
      {carregando ? (
        <ActivityIndicator
          color={variante === 'primario' ? colors.background : colors.primary}
          size="small"
        />
      ) : (
        <Text
          style={[
            styles.texto,
            variante === 'primario' && styles.textoPrimario,
            variante === 'secundario' && styles.textoSecundario,
            variante === 'ghost' && styles.textoGhost,
          ]}
        >
          {titulo}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  primario: {
    backgroundColor: colors.primary,
  },
  secundario: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  desabilitado: {
    opacity: 0.4,
  },
  texto: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  textoPrimario: {
    color: colors.background,
  },
  textoSecundario: {
    color: colors.primary,
  },
  textoGhost: {
    color: colors.textSecondary,
  },
});
