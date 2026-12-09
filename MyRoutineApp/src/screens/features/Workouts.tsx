import { FlatList, StyleSheet, Text, View } from "react-native";
import CustomButton from "../../components/CustomButton";
import { ContentCard } from "../../components/ContentCard";
import { fontSize, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { MainTabsScreenProps } from "../../utils/types/NavigationTypes";

// Datos de ejemplo solo para visualizar la pantalla (sin lógica).
const SAMPLE_WORKOUTS = [
  { id: "1", title: "Pierna y glúteo", subtitle: "Fuerza · Lunes", meta: "45 min" },
  { id: "2", title: "Carrera suave", subtitle: "Cardio · Miércoles", meta: "30 min" },
  { id: "3", title: "Yoga y movilidad", subtitle: "Flexibilidad · Viernes", meta: "60 min" },
];

export default function Workouts({ navigation }: MainTabsScreenProps<"Workouts">) {
  const { colors } = useTheme();
  useLanguage(); // suscribe la pantalla a los cambios de idioma
  const styles = getStyles(colors);
  const handleOnPressNewWorkout = () => {
    navigation.navigate("NewWorkoutScreen");
  };

  const handleOnPressWorkout = () => {
    navigation.navigate("WorkoutDetailScreen");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t("workouts")}</Text>
        <Text style={styles.subtitle}>{i18n.t("workoutsSubtitle")}</Text>
      </View>

      <FlatList
        data={SAMPLE_WORKOUTS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ContentCard
            title={item.title}
            subtitle={item.subtitle}
            meta={item.meta}
            iconName="fitness-center"
            onPress={handleOnPressWorkout}
          />
        )}
      />

      <View style={styles.footer}>
        <CustomButton title={i18n.t("createWorkout")} onPressButton={handleOnPressNewWorkout} />
      </View>
    </View>
  );
}

const getStyles = (colors: ThemeColors) =>
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.md,
    paddingTop: spacing.xl * 2,
  },
  header: {
    marginBottom: spacing.md,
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
  list: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  footer: {
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
});
