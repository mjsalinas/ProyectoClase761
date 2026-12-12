import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import CustomButton from "../../components/CustomButton";
import { Card } from "../../components/Card";
import { ContentCard } from "../../components/ContentCard";
import { fontSize, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { RootStackParamList } from "../../utils/types/NavigationTypes";
import { Workout } from "../../utils/types/Workout";
import { supabase } from "../../lib/supabase";
import { formatDate } from "../../utils/date";

type Props = NativeStackScreenProps<RootStackParamList, "WorkoutDetailScreen">;

export default function WorkoutDetail({ navigation, route }: Props) {
  const { colors } = useTheme();
  const { language } = useLanguage(); // suscribe la pantalla a los cambios de idioma
  const styles = getStyles(colors);
  //id del entrenamiento recibido por parametro de ruta
  const { id } = route.params;

  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  //GET de un solo registro: equivalente a SELECT * FROM public.workouts WHERE id = '...'
  const getWorkout = async () => {
    setLoading(true);
    setErrorMessage(null);

    //maybeSingle: devuelve un objeto (o null si no existe) en lugar de un arreglo
    const { data, error } = await supabase
      .from("workouts")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.log("Error al obtener workout: ", error.message);
      setErrorMessage(error.message);
      setWorkout(null);
    } else if (!data) {
      setErrorMessage(i18n.t("workoutNotFound"));
      setWorkout(null);
    } else {
      setWorkout(data as Workout);
    }
    setLoading(false);
  };

  //useFocusEffect: vuelve a consultar cada vez que la pantalla recibe el foco (ej. al regresar de editar)
  useFocusEffect(
    useCallback(() => {
      getWorkout();
    }, [id])
  );

  const handleOnPressEdit = () => {};

  const handleOnPressDelete = () => {};

  const handleOnPressBack = () => {
    navigation.goBack();
  };

  //mientras se consulta: indicador de carga
  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  //si hubo un error o el entrenamiento ya no existe: mensaje y boton para regresar
  if (errorMessage || !workout) {
    return (
      <View style={styles.centered}>
        <Text style={styles.bodyText}>{errorMessage ?? i18n.t("workoutNotFound")}</Text>
        <CustomButton title={i18n.t("backToWorkouts")} onPressButton={handleOnPressBack} variant="tertiary" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <ContentCard
        title={workout.title}
        subtitle={`${workout.category} · ${formatDate(workout.workout_date, language)}`}
        meta={`${workout.duration_minutes} min`}
        iconName="fitness-center"
      />

      <Card variant="outlined">
        <Text style={styles.sectionTitle}>{i18n.t("notes")}</Text>
        <Text style={styles.bodyText}>{workout.notes}</Text>
      </Card>

      {/* ejercicios generados a partir de la columna exercises */}
      <Text style={styles.sectionTitle}>{i18n.t("exercises")}</Text>
      {workout.exercises.length === 0 ? (
        <Text style={styles.bodyText}>{i18n.t("noExercises")}</Text>
      ) : (
        workout.exercises.map((exercise, index) => (
          <ContentCard
            key={`${exercise.name}-${index}`}
            title={exercise.name}
            subtitle={`${exercise.sets} ${i18n.t("sets")} · ${exercise.reps} ${i18n.t("reps")}`}
            iconName="check-circle-outline"
          />
        ))
      )}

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
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.md,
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
