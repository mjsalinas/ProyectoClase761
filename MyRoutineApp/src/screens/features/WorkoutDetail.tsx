import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from "react-native";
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

type Props = NativeStackScreenProps<RootStackParamList, "WorkoutDetailScreen">;



// Convierte "2026-12-05" en "5 de diciembre de 2026" (o su equivalente en inglés).
// Se arma con año, mes y día por separado para evitar el desfase de zona horaria.
const formatDate = (isoDate: string): string => {
  const [year, month, day] = isoDate.split("-").map(Number);
  const locale = i18n.locale.startsWith("en") ? "en-US" : "es-ES";
  return new Date(year, month - 1, day).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export default function WorkoutDetail({ navigation, route }: Props) {
  const { id } = route.params;
  const { colors } = useTheme();
  useLanguage(); // suscribe la pantalla a los cambios de idioma
  const styles = getStyles(colors);

  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const getWorkout = useCallback(async () => {
    const { data, error } = await supabase
      .from("workouts")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.log("Error al obtener el workout: ", error.message);
      setWorkout(null);
      setErrorMessage(i18n.t("workoutLoadError"));
    } else if (!data) {
      setWorkout(null);
      setErrorMessage(i18n.t("workoutNotFound"));
    } else {
      setWorkout(data as Workout);
      setErrorMessage(null);
    }
    setLoading(false);
  }, [id]);

  // Se vuelve a consultar cada vez que la pantalla recibe el foco
  useFocusEffect(
    useCallback(() => {
      getWorkout();
    }, [getWorkout])
  );

const handleOnPressEdit = () => {
  if (deleting) return;
  navigation.navigate("EditWorkoutScreen", { id });
};



  const deleteWorkout = async () => {
  setDeleting(true);

  const { data, error } = await supabase
    .from("workouts")
    .delete()
    .eq("id", id)
    .select("id");

  if (error || !data || data.length === 0) {
    Alert.alert(i18n.t("deleteError"), error?.message ?? i18n.t("workoutNotFound"));
    setDeleting(false);
    return;
  }


  navigation.goBack();
};



const handleOnPressDelete = () => {
  if (deleting || !workout) return;

  Alert.alert(
    i18n.t("deleteWorkout"),
    `${i18n.t("deleteConfirm")} "${workout.title}"?`,
    [
      { text: i18n.t("cancel"), style: "cancel" },
      { text: i18n.t("delete"), style: "destructive", onPress: deleteWorkout },
    ]
  );
};

  const handleOnPressBack = () => {
  if (deleting) return;
  navigation.goBack();
};

  const backButton = (
    <CustomButton
      title={i18n.t("backToWorkouts")}
      onPressButton={handleOnPressBack}
      variant="tertiary"
      disabled={deleting}
    />
  );

  if (loading) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <ActivityIndicator size="large" color={colors.text} />
      </View>
    );
  }

  if (errorMessage || !workout) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <Text style={styles.bodyText}>{errorMessage}</Text>
        <View style={styles.buttons}>{backButton}</View>
      </View>
    );
  }

const exercises = workout.exercises ?? [];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <ContentCard
        title={workout.title}
        subtitle={`${workout.category} · ${formatDate(workout.workout_date)}`}
        meta={`${workout.duration_minutes} ${i18n.t("minutes")}`}
        iconName="fitness-center"
      />

      <Card variant="outlined">
        <Text style={styles.sectionTitle}>{i18n.t("notes")}</Text>
        <Text style={styles.bodyText}>{workout.notes}</Text>
      </Card>

      <Text style={styles.sectionTitle}>{i18n.t("exercises")}</Text>
      {exercises.length === 0 ? (
        <Text style={styles.bodyText}>{i18n.t("noExercises")}</Text>
      ) : (
        exercises.map((exercise, index) => (
          <ContentCard
            key={`${exercise.name}-${index}`}
            title={exercise.name}
            subtitle={`${exercise.sets} ${i18n.t("sets")} · ${exercise.reps} ${i18n.t("reps")}`}
            iconName="check-circle-outline"
          />
        ))
      )}

      <View style={styles.buttons}>
        <CustomButton title={i18n.t("editWorkout")} 
        onPressButton={handleOnPressEdit} 
        disabled={deleting}/>
        <CustomButton
          title={i18n.t("deleteWorkout")}
          onPressButton={handleOnPressDelete}
          variant="secondary"
          disabled={deleting}
        />
        {backButton}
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
    centered: {
      justifyContent: "center",
      alignItems: "center",
      padding: spacing.md,
      gap: spacing.md,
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