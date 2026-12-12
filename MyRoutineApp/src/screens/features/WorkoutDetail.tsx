
import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Alert,
  Platform,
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

  const { id } = route.params;

  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Consultar entrenamiento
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

  // Eliminar entrenamiento de Supabase
  const deleteWorkout = async () => {
    if (deleting) return;

    setDeleting(true);

    try {
      const { data, error } = await supabase
        .from("workouts")
        .delete()
        .eq("id", id)
        .select("id")
        .single();

      if (error || !data) {
        throw error || new Error("Workout not found");
      }

      if (Platform.OS === "web") {
        window.alert(i18n.t("deleteSuccess"));
      } else {
        Alert.alert(i18n.t("deleteSuccess"));
      }

      navigation.goBack();
    } catch (error) {
      console.log("Error al eliminar:", error);

      if (Platform.OS === "web") {
        window.alert(i18n.t("deleteError"));
      } else {
        Alert.alert(i18n.t("deleteError"));
      }
    } finally {
      setDeleting(false);
    }
  };

  // Confirmar antes de eliminar
  const handleOnPressDelete = () => {
    if (deleting) return;

    if (Platform.OS === "web") {
      if (window.confirm(i18n.t("confirmDelete"))) {
        deleteWorkout();
      }
    } else {
      Alert.alert(
        i18n.t("deleteWorkout"),
        i18n.t("confirmDelete"),
        [
          {
            text: i18n.t("cancel"),
            style: "cancel",
          },
          {
            text: i18n.t("deleteWorkout"),
            style: "destructive",
            onPress: deleteWorkout,
          },
        ]
      );
    }
  };

  const handleOnPressEdit = () => {
  if (deleting) return;

  navigation.navigate("EditWorkoutScreen", { id });
};

  const handleOnPressBack = () => {
    if (deleting) return;
    navigation.goBack();
  };

  // Estado de carga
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

  // Estado de error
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

  // Formatear fecha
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

      {workout.exercises.length === 0 && (
        <Text style={styles.bodyText}>
          {i18n.t("noExercises")}
        </Text>
      )}

      {workout.exercises.map((exercise, index) => (
        <ContentCard
          key={index}
          title={exercise.name}
          subtitle={`${exercise.sets} ${i18n.t("sets")} · ${exercise.reps} ${i18n.t("reps")}`}
          iconName="check-circle-outline"
        />
      ))}

      <View
        style={styles.buttons}
        pointerEvents={deleting ? "none" : "auto"}
      >
        <CustomButton
          title={i18n.t("editWorkout")}
          onPressButton={handleOnPressEdit}
        />

        <CustomButton
          title={
            deleting
              ? i18n.t("deletingWorkout")
              : i18n.t("deleteWorkout")
          }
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
