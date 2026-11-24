import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fontSize, radius, spacing } from "../theme"
import { Card } from './Card';
import { MaterialIconName } from '../utils/types/icons';

export interface ContentCardProps {
  title: string;
  subtitle?: string;
  iconName?: MaterialIconName;
  /** Dato corto alineado a la derecha, por ejemplo la duración. */
  meta?: string;
  /** Contenido adicional debajo del encabezado. */
  children?: ReactNode;
  /** Si se define, la tarjeta responde al toque y muestra una flecha. */
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/** Tarjeta con encabezado (icono, título, subtítulo, dato) y contenido opcional. */
export function ContentCard({
  title,
  subtitle,
  iconName,
  meta,
  children,
  onPress,
  style,
}: ContentCardProps) {
  return (
    <Card onPress={onPress} accessibilityLabel={title} style={style}>
      <View style={styles.header}>
        {iconName ? (
          <View style={styles.iconBadge}>
            <MaterialIcons name={iconName} size={22} color={colors.primary} />
          </View>
        ) : null}

        <View style={styles.titles}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        {meta ? <Text style={styles.meta}>{meta}</Text> : null}
        {onPress ? (
          <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
        ) : null}
      </View>

      {children ? <View style={styles.body}>{children}</View> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBadge: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderRadius: radius.md,
  },
  titles: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  meta: {
    color: colors.accent,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  body: {
    marginTop: spacing.md,
  },
});
