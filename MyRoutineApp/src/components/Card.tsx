import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '../theme';

export interface CardProps {
  children: ReactNode;
  /** Si se define, toda la tarjeta responde al toque. */
  onPress?: () => void;
  variant?: 'filled' | 'outlined';
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Contenedor base con el fondo, borde y espaciado de las tarjetas. */
export function Card({
  children,
  onPress,
  variant = 'filled',
  accessibilityLabel,
  style,
}: CardProps) {
  const cardStyle = [styles.base, variant === 'outlined' && styles.outlined, style];

  if (!onPress) {
    return <View style={cardStyle}>{children}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surface,
    borderRadius: radius.lg,
  },
  outlined: {
    backgroundColor: 'transparent',
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.75,
  },
});
