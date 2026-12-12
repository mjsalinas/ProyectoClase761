import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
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
  //true mientras se elimina: bloquea los botones para no tocarlos dos veces
  const [deleting, setDeleting] = useState(false);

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

  //navega a la pantalla de edicion enviando el id del entrenamiento
  const handleOnPressEdit = () => {
    navigation.navigate("EditWorkoutScreen", { id });
  };

  //DELETE: 1. pedir confirmacion mostrando el titulo del entrenamiento
  const handleOnPressDelete = () => {
    if (!workout) return;
    const message = i18n.t("deleteConfirmMessage", { title: workout.title });

    //en web, Alert.alert no muestra botones: se usa la confirmacion del navegador
    if (Platform.OS === "web") {
      if (window.confirm(message)) deleteWorkout();
      return;
    }
    Alert.alert(i18n.t("deleteConfirmTitle"), message, [
      { text: i18n.t("cancel"), style: "cancel" },
      { text: i18n.t("delete"), style: "destructive", onPress: deleteWorkout },
    ]);
  };

  const deleteWorkout = async () => {
    setDeleting(true);

    //2. eliminar solo el registro con ese id: DELETE FROM public.workouts WHERE id = '...'
    //   .select() devuelve las filas eliminadas para confirmar que si se borro
    const { data, error } = await supabase
      .from("workouts")
      .delete()
      .eq("id", id)
      .select();

    //3. si hay error, mostrarlo y permanecer en el detalle
    if (error || !data || data.length === 0) {
      console.log("Error al eliminar workout: ", error?.message);
      setDeleting(false);
      showError(error?.message ?? i18n.t("deleteError"));
      return;
    }
    //4. si se elimino, regresar a Workouts (su useFocusEffect vuelve a consultar la lista)
    navigation.goBack();
  };

  //muestra un error tanto en movil (Alert) como en web (alert del navegador)
  const showError = (message: string) => {
    if (Platform.OS === "web") window.alert(`${i18n.t("error")}: ${message}`);
    else Alert.alert(i18n.t("error"), message);
  };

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
        <CustomButton title={i18n.t("editWorkout")} onPressButton={handleOnPressEdit} disabled={deleting} />
        <CustomButton title={i18n.t("deleteWorkout")} onPressButton={handleOnPressDelete} variant="secondary" disabled={deleting} />
        <CustomButton title={i18n.t("backToWorkouts")} onPressButton={handleOnPressBack} variant="tertiary" disabled={deleting} />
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
