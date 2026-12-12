import { Alert, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import CustomButton from "../../components/CustomButton";
import { Card } from "../../components/Card";
import { ContentCard } from "../../components/ContentCard";
import { fontSize, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { RootStackParamList } from "../../utils/types/NavigationTypes";
import { supabase } from "../../lib/supabase";

type Props = NativeStackScreenProps<RootStackParamList, "WorkoutDetailScreen">;

export default function WorkoutDetail({ navigation, route }: Props) {
  const { colors } = useTheme();
  useLanguage(); // suscribe la pantalla a los cambios de idioma
  const styles = getStyles(colors);
  //workout seleccionado en la lista, recibido por parametro de ruta
  const { workout } = route.params;

  //PUT (paso 1): ir al formulario enviando el workout para precargar sus datos
  const handleOnPressEdit = () => {
    navigation.navigate("NewWorkoutScreen", { workout });
  };

  //DELETE: 1. pedir confirmacion antes de eliminar
  const handleOnPressDelete = () => {
    //en web, Alert.alert no muestra botones: se usa la confirmacion del navegador
    if (Platform.OS === "web") {
      if (window.confirm(i18n.t("deleteConfirmMessage"))) deleteWorkout();
      return;
    }
    Alert.alert(i18n.t("deleteConfirmTitle"), i18n.t("deleteConfirmMessage"), [
      { text: i18n.t("cancel"), style: "cancel" },
      { text: i18n.t("delete"), style: "destructive", onPress: deleteWorkout },
    ]);
  };

  const deleteWorkout = async () => {
    //2. eliminar en Supabase: equivalente a DELETE FROM public.workouts WHERE id = '...'
    //   .select() devuelve las filas eliminadas para confirmar que si se borro el registro
    const { data, error } = await supabase
      .from("workouts")
      .delete()
      .eq("id", workout.id)
      .select();

    //3. en caso de error (o si no se elimino ninguna fila), mostrarlo y permanecer en la pantalla
    if (error || !data || data.length === 0) {
      console.log("Error al eliminar workout: ", error?.message);
      showError(error?.message ?? i18n.t("deleteError"));
      return;
    }
    //4. en caso de eliminarlo, regresar a Workouts (useFocusEffect vuelve a consultar la lista)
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

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <ContentCard
        title={workout.title}
        subtitle={workout.workout_date ? `${workout.category} · ${workout.workout_date}` : workout.category}
        meta={`${workout.duration_minutes} min`}
        iconName="fitness-center"
      />

      <Card variant="outlined">
        <Text style={styles.sectionTitle}>{i18n.t("notes")}</Text>
        <Text style={styles.bodyText}>{workout.notes || i18n.t("noNotes")}</Text>
      </Card>

      <Text style={styles.sectionTitle}>{i18n.t("exercises")}</Text>
      {workout.exercises && workout.exercises.length > 0 ? (
        workout.exercises.map((exercise, index) => (
          <ContentCard
            key={`${exercise.name}-${index}`}
            title={exercise.name}
            subtitle={`${exercise.sets} series · ${exercise.reps} repeticiones`}
            iconName="check-circle-outline"
          />
        ))
      ) : (
        <Text style={styles.bodyText}>{i18n.t("noExercises")}</Text>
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
