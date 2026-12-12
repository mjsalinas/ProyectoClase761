import { ActivityIndicator, ScrollView, StyleSheet, Text, View, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import CustomButton from "../../components/CustomButton";
import { Card } from "../../components/Card";
import { ContentCard } from "../../components/ContentCard";
import { fontSize, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { RootStackParamList } from "../../utils/types/NavigationTypes";
import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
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

  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const { id } = route.params;

  // Consultar entrenamiento cada vez que la pantalla recibe el foco
  useFocusEffect(
    useCallback(() => {
      let active = true;

      const getWorkout = async () => {
        setLoading(true);
        setError("");

        const { data, error } = await supabase
          .from("workouts")
          .select("*")
          .eq("id", id)
          .maybeSingle();

        if (!active) return;

        if (error) {
          setError(error.message);
        } else if (!data) {
          setError(i18n.t("workoutNotFound"));
        } else {
          setWorkout(data as Workout);
        }

        setLoading(false);
      };

      getWorkout();

      return () => {
        active = false;
      };
    }, [id])
  );

  const formatDate = (date: string) => {
    const [year, month, day] = date.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("es-HN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleOnPressEdit = () => { navigation.navigate("EditWorkoutScreen", { id });};

  const handleOnPressDelete = () => {
    if (deleting || !workout) return;

    const selectedWorkout = workout;

    Alert.alert(
      i18n.t("deleteWorkout"),
      `¿Estás seguro de eliminar "${selectedWorkout.title}"?`,
      [
        {
          text: i18n.t("cancel"),
          style: "cancel",
        },
        {
          text: i18n.t("deleteWorkout"),
          style: "destructive",
          onPress: async () => {
            setDeleting(true);

            const { error } = await supabase
              .from("workouts")
              .delete()
              .eq("id", id);

            setDeleting(false);

            if (error) {
              Alert.alert(i18n.t("error"), error.message);
            } else {
              navigation.goBack();
            }
          },
        },
      ]
    );
  };

  const handleOnPressBack = () => navigation.goBack();

  if (loading) {
    return (
      <View style={[styles.screen, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error || !workout) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Text style={styles.bodyText}>
          {error || i18n.t("workoutNotFound")}
        </Text>
        <CustomButton
          title={i18n.t("backToWorkouts")}
          onPressButton={handleOnPressBack}
          variant="tertiary"

        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <ContentCard
        title={workout.title}
        subtitle={`${workout.category} · ${formatDate(workout.workout_date)}`}
        meta={`${workout.duration_minutes} min`}
        iconName="fitness-center"
      />

      <Card variant="outlined">
        <Text style={styles.sectionTitle}>{i18n.t("notes")}</Text>
        <Text style={styles.bodyText}>{workout.notes}</Text>
      </Card>

      <Text style={styles.sectionTitle}>{i18n.t("exercises")}</Text>

      {workout.exercises.length > 0 ? (
        workout.exercises.map((exercise, index) => (
          <ContentCard
            key={index}
            title={exercise.name}
            subtitle={`${exercise.sets} series · ${exercise.reps} repeticiones`}
            iconName="check-circle-outline"
          />
        ))
      ) : (
        <Text style={styles.bodyText}>{i18n.t("noExercises")}</Text>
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
    center: {
      justifyContent: "center",
      alignItems: "center",
      padding: spacing.lg,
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
      gap: spacing.sm,
    },
  });
