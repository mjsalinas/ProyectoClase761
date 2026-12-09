import { ScrollView, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import CustomButton from "../../components/CustomButton";
import { Card } from "../../components/Card";
import { ContentCard } from "../../components/ContentCard";
import { fontSize, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { RootStackParamList } from "../../utils/types/NavigationTypes";

type Props = NativeStackScreenProps<RootStackParamList, "WorkoutDetailScreen">;

// Datos de ejemplo solo para visualizar la pantalla (sin lógica).
const SAMPLE_EXERCISES = [
  { id: "1", title: "Sentadilla", subtitle: "4 series · 10 repeticiones" },
  { id: "2", title: "Peso muerto rumano", subtitle: "3 series · 12 repeticiones" },
  { id: "3", title: "Zancadas", subtitle: "3 series · 10 por pierna" },
];

export default function WorkoutDetail({ navigation }: Props) {
  const { colors } = useTheme();
  useLanguage(); // suscribe la pantalla a los cambios de idioma
  const styles = getStyles(colors);
  const handleOnPressEdit = () => {};

  const handleOnPressDelete = () => {};

  const handleOnPressBack = () => {
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <ContentCard
        title="Pierna y glúteo"
        subtitle="Fuerza · Lunes 7 de diciembre"
        meta="45 min"
        iconName="fitness-center"
      />

      <Card variant="outlined">
        <Text style={styles.sectionTitle}>{i18n.t("notes")}</Text>
        <Text style={styles.bodyText}>Aumentar peso en sentadilla la próxima sesión.</Text>
      </Card>

      <Text style={styles.sectionTitle}>{i18n.t("exercises")}</Text>
      {SAMPLE_EXERCISES.map((exercise) => (
        <ContentCard
          key={exercise.id}
          title={exercise.title}
          subtitle={exercise.subtitle}
          iconName="check-circle-outline"
        />
      ))}

      <View style={styles.buttons}>
        <CustomButton title={i18n.t("editWorkout")} onPressButton={handleOnPressEdit} />
        <CustomButton title={i18n.t("deleteWorkout")} onPressButton={handleOnPressDelete} variant="secondary" />
        <CustomButton title={i18n.t("backToWorkouts")} onPressButton={handleOnPressBack} variant="tertiary" />
      </View>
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
  sectionTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: "700",
    marginBottom: spacing.xs,
  },
  bodyText: {
    color: colors.textMuted,
    fontSize: fontSize.md,
  },
  buttons: {
    alignItems: "center",
  },
});
