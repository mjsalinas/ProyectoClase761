import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { Card } from "../components/Card";
import { ThemeColors, useTheme } from "../contexts/ThemeContext";
import { i18n, useLanguage } from "../contexts/LanguageContext";
import { fontSize, radius, spacing } from "../theme";

const LANGUAGES: { code: "es" | "en" | "fr" | "de"; label: string }[] = [
  { code: "es", label: "Español" },
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
];

export default function Home() {
  const { isDark, colors, toggleTheme } = useTheme();
  const { language, changeLanguage } = useLanguage();
  const styles = getStyles(colors);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t("homeTitle")}</Text>
        <Text style={styles.subtitle}>{i18n.t("homeSubtitle")}</Text>
      </View>

      <Text style={styles.sectionTitle}>{i18n.t("preferences")}</Text>
      <Card>
        <View style={styles.row}>
          <Text style={styles.label}>{i18n.t("darkTheme")}</Text>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.cardBackground}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.languageSection}>
          <Text style={styles.label}>{i18n.t("language")}</Text>
          <View style={styles.chips}>
            {LANGUAGES.map((item) => {
              const selected = item.code === language;
              return (
                <Pressable
                  key={item.code}
                  onPress={() => changeLanguage(item.code)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[styles.chip, selected && styles.chipSelected]}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Card>

    </ScrollView>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      padding: spacing.md,
      paddingTop: spacing.xl * 2,
      gap: spacing.md,
    },
    header: {
      gap: spacing.xs,
    },
    title: {
      color: colors.text,
      fontSize: fontSize.xl,
      fontWeight: "700",
    },
    subtitle: {
      color: colors.textMuted,
      fontSize: fontSize.sm,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: fontSize.lg,
      fontWeight: "700",
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    label: {
      color: colors.text,
      fontSize: fontSize.md,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: spacing.md,
    },
    languageSection: {
      gap: spacing.sm,
    },
    chips: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
    chip: {
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    chipSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    chipText: {
      color: colors.textMuted,
      fontSize: fontSize.sm,
      fontWeight: "600",
    },
    chipTextSelected: {
      color: colors.background,
    },
  });
