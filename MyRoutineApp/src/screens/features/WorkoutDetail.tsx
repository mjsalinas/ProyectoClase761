import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import CustomButton from "../../components/CustomButton";
import { Card } from "../../components/Card";
import { ContentCard } from "../../components/ContentCard";
import { fontSize, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { RootStackParamList } from "../../utils/types/NavigationTypes";
import { useCallback, useState } from "react";
import { Workout } from "../../utils/types/Workout";
import { supabase } from "../../lib/supabase";
import { useFocusEffect } from "@react-navigation/native";

type Props = NativeStackScreenProps<RootStackParamList, "WorkoutDetailScreen">;



export default function WorkoutDetail({ navigation, route }: Props) {
  const { id } = route.params;
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [deleting, setDeleting] = useState(false);
  const { colors } = useTheme();
  useLanguage(); // suscribe la pantalla a los cambios de idioma
  const styles = getStyles(colors);
  
  const handleOnPressEdit = () => {
    navigation.navigate("EditWorkoutScreen", { id });
  };

  const handleOnPressDelete = () => {
    Alert.alert(
      "Eliminar entrenamiento",
      `¿Estás seguro de que deseas eliminar "${workout?.title}"?`,
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: deleteWorkout,
        },
      ]
    );
  };

  const deleteWorkout = async () => {
    setDeleting(true);

    try {
      const { error } = await supabase.from("workouts").delete().eq("id", id);

      if (error) {
        Alert.alert("Error", error.message);
        return;
      }

      navigation.goBack();

    } catch (error) {
      Alert.alert(
        "Error",
        "Ocurrió un problema al eliminar el entrenamiento."
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleOnPressBack = () => {
    navigation.goBack();
  };

  const getWorkout = async () => {
    setLoading(true);
    setErrorMessage("");

    const { data, error } = await supabase.from("workouts").select("*").eq("id", id).single();

    if (error) {
      console.log("Error al obtener workout: ", error.message);
      setWorkout(null);
      setErrorMessage("No se pudo encontrar el entrenamiento.");
    } else {
      setWorkout(data as Workout);
    }

    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      getWorkout();
    }, [id])
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : errorMessage ? (
        <Text style={styles.bodyText}>{errorMessage}</Text>
      ) : workout ? (
        <>
          <ContentCard
            title={workout.title}
            subtitle={`${workout.category} · ${
              new Date(workout.workout_date).toLocaleDateString("es-ES", {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })
            }`}
            meta={`${workout.duration_minutes} min`}
            iconName="fitness-center"
          />

          <Card variant="outlined">
            <Text style={styles.sectionTitle}>{i18n.t("notes")}</Text>
            <Text style={styles.bodyText}>{workout.notes}</Text>
          </Card>

          <Text style={styles.sectionTitle}>{i18n.t("exercises")}</Text>

          {workout.exercises && workout.exercises.length > 0 ? (
            workout.exercises.map((exercise, index) => (
              <ContentCard
                key={index}
                title={exercise.name}
                subtitle={`${exercise.sets} series · ${exercise.reps} repeticiones`}
                iconName="check-circle-outline"
              />
            ))
          ) : (
            <Text style={styles.bodyText}>
              Este entrenamiento todavía no tiene ejercicios.
            </Text>
          )}
        </>
      ) : null}

      <View style={styles.buttons}>
        <CustomButton title={i18n.t("editWorkout")} onPressButton={handleOnPressEdit} disabled={deleting}/>
        <CustomButton title={i18n.t("deleteWorkout")} onPressButton={handleOnPressDelete} variant="secondary" disabled={deleting}/>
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
