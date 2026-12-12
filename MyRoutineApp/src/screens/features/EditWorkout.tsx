import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import CustomButton from "../../components/CustomButton";
import CustomInput from "../../components/CustomInput";
import { fontSize, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { RootStackParamList } from "../../utils/types/NavigationTypes";
import { Workout, WORKOUT_CATEGORIES } from "../../utils/types/Workout";
import { supabase } from "../../lib/supabase";

type Props = NativeStackScreenProps<RootStackParamList, "EditWorkoutScreen">;

type FormErrors = {
  title?: string;
  duration?: string;
  date?: string;
  notes?: string;
};

// Valida que sea AAAA-MM-DD y una fecha real ("2026-13-40" no pasa)
const isValidDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

export default function EditWorkout({ navigation, route }: Props) {
  const { id } = route.params;
  const { colors } = useTheme();
  useLanguage(); // suscribe la pantalla a los cambios de idioma
  const styles = getStyles(colors);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(WORKOUT_CATEGORIES[0]);
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    const loadWorkout = async () => {
      const { data, error } = await supabase
        .from("workouts")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) {
        console.log("Error al obtener el workout: ", error.message);
        setLoadError(i18n.t("workoutLoadError"));
      } else if (!data) {
        setLoadError(i18n.t("workoutNotFound"));
      } else {
        const workout = data as Workout;
        setTitle(workout.title);
        setCategory(workout.category);
        setDate(workout.workout_date);
        setDuration(String(workout.duration_minutes));
        setNotes(workout.notes);
      }
      setLoading(false);
    };

    loadWorkout();
  }, [id]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (title.trim() === "") newErrors.title = i18n.t("titleRequired");

    const durationNumber = Number(duration);
    if (!/^\d+$/.test(duration.trim()) || durationNumber <= 0) {
      newErrors.duration = i18n.t("durationInvalid");
    }

    if (!isValidDate(date.trim())) newErrors.date = i18n.t("dateInvalid");

    if (notes.trim() === "") newErrors.notes = i18n.t("notesRequired");

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOnPressSave = () => {
    if (!validate()) return; // con errores no se envía nada a Supabase
    // El PUT a Supabase se agrega en la Fase 4
  };

  const handleOnPressCancel = () => {
    navigation.goBack();
  };

  if (loading) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <ActivityIndicator size="large" color={colors.text} />
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <Text style={styles.bodyText}>{loadError}</Text>
        <CustomButton
          title={i18n.t("cancel")}
          onPressButton={handleOnPressCancel}
          variant="tertiary"
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t("editWorkoutTitle")}</Text>
        <Text style={styles.subtitle}>{i18n.t("editWorkoutSubtitle")}</Text>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{i18n.t("title")}</Text>
        <CustomInput value={title} onChangeText={setTitle} placeholder={i18n.t("title")} />
        {errors.title && <Text style={styles.error}>{errors.title}</Text>}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{i18n.t("category")}</Text>
        <View style={styles.chips}>
          {WORKOUT_CATEGORIES.map((item) => {
            const selected = item === category;
            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[styles.chip, selected && styles.chipSelected]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{i18n.t("date")}</Text>
        <CustomInput value={date} onChangeText={setDate} placeholder={i18n.t("date")} />
        {errors.date && <Text style={styles.error}>{errors.date}</Text>}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{i18n.t("duration")}</Text>
        <CustomInput value={duration} onChangeText={setDuration} placeholder={i18n.t("duration")} type="number" />
        {errors.duration && <Text style={styles.error}>{errors.duration}</Text>}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>{i18n.t("notes")}</Text>
        <CustomInput value={notes} onChangeText={setNotes} placeholder={i18n.t("notes")} />
        {errors.notes && <Text style={styles.error}>{errors.notes}</Text>}
      </View>

      <View style={styles.buttons}>
        <CustomButton title={i18n.t("saveWorkout")} onPressButton={handleOnPressSave} />
        <CustomButton
          title={i18n.t("cancel")}
          onPressButton={handleOnPressCancel}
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
    header: {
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
    field: {
      gap: spacing.xs,
    },
    label: {
      color: colors.text,
      fontSize: fontSize.md,
      fontWeight: "600",
    },
    bodyText: {
      color: colors.textMuted,
      fontSize: fontSize.md,
    },
    error: {
      color: "#D32F2F",
      fontSize: fontSize.sm,
    },
    chips: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
    chip: {
      borderWidth: 1,
      borderColor: colors.textMuted,
      borderRadius: 20,
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.md,
    },
    chipSelected: {
      backgroundColor: colors.text,
      borderColor: colors.text,
    },
    chipText: {
      color: colors.text,
      fontSize: fontSize.md,
    },
    chipTextSelected: {
      color: colors.background,
      fontWeight: "700",
    },
    buttons: {
      alignItems: "center",
    },
  });