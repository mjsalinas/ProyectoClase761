
import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from "react-native";

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import CustomButton from "../../components/CustomButton";
import { Card } from "../../components/Card";
import { ContentCard } from "../../components/ContentCard";
import { fontSize, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { RootStackParamList } from "../../utils/types/NavigationTypes";
import { Workout } from "../../utils/types/Workout";
import { supabase } from "../../lib/supabase";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "WorkoutDetailScreen"
>;

export default function WorkoutDetail({ navigation, route }: Props) {
  const { colors } = useTheme();
  useLanguage();
  const styles = getStyles(colors);

  // Recibimos el ID del entrenamiento seleccionado
  const { id } = route.params;

  // Estados locales
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Consultar el entrenamiento al entrar en la pantalla
  useFocusEffect(
    useCallback(() => {
      let active = true;

      const getWorkout = async () => {
        setLoading(true);
        setHasError(false);
        setWorkout(null);

        try {
          const { data, error } = await supabase
            .from("workouts")
            .select("*")
            .eq("id", id)
            .maybeSingle();

          if (error) {
            throw error;
          }

          if (active) {
            setWorkout(data as Workout | null);
          }
        } catch (error) {
          console.log("Error al obtener entrenamiento:", error);

          if (active) {
            setHasError(true);
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      };

      getWorkout();

      return () => {
        active = false;
      };
    }, [id])
  );

  const handleOnPressEdit = () => {};

  const handleOnPressDelete = () => {};

  const handleOnPressBack = () => {
    navigation.goBack();
  };

  // Mostrar indicador de carga
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />

        <Text style={styles.bodyText}>
          {i18n.t("loadingWorkout")}
        </Text>
      </View>
    );
  }

  // Mostrar error o entrenamiento no encontrado
  if (hasError || !workout) {
    return (
      <View style={styles.center}>
        <Text style={styles.bodyText}>
          {hasError
            ? i18n.t("workoutError")
            : i18n.t("workoutNotFound")}
        </Text>

        <CustomButton
          title={i18n.t("backToWorkouts")}
          onPressButton={handleOnPressBack}
        />
      </View>
    );
  }

  // Formatear la fecha según el idioma seleccionado
  const formattedDate = new Date(
    `${workout.workout_date}T00:00:00`
  ).toLocaleDateString(i18n.locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
    >
      <ContentCard
        title={workout.title}
        subtitle={`${workout.category} · ${formattedDate}`}
        meta={`${workout.duration_minutes} min`}
        iconName="fitness-center"
      />

      <Card variant="outlined">
        <Text style={styles.sectionTitle}>
          {i18n.t("notes")}
        </Text>

        <Text style={styles.bodyText}>
          {workout.notes}
        </Text>
      </Card>

      <Text style={styles.sectionTitle}>
        {i18n.t("exercises")}
      </Text>

      {/* Mensaje cuando no hay ejercicios */}
      {workout.exercises.length === 0 && (
        <Text style={styles.bodyText}>
          {i18n.t("noExercises")}
        </Text>
      )}

      {/* Mostrar los ejercicios del entrenamiento */}
      {workout.exercises.map((exercise, index) => (
        <ContentCard
          key={index}
          title={exercise.name}
          subtitle={`${exercise.sets} ${i18n.t("sets")} · ${exercise.reps} ${i18n.t("reps")}`}
          iconName="check-circle-outline"
        />
      ))}

      <View style={styles.buttons}>
        <CustomButton
          title={i18n.t("editWorkout")}
          onPressButton={handleOnPressEdit}
        />

        <CustomButton
          title={i18n.t("deleteWorkout")}
          onPressButton={handleOnPressDelete}
          variant="secondary"
        />

        <CustomButton
          title={i18n.t("backToWorkouts")}
          onPressButton={handleOnPressBack}
          variant="tertiary"
        />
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

    center: {
      flex: 1,
      backgroundColor: colors.background,
      justifyContent: "center",
      alignItems: "center",
      padding: spacing.md,
      gap: spacing.md,
    },
  });
