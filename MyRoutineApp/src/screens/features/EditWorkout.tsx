import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import CustomButton from "../../components/CustomButton";
import CustomInput from "../../components/CustomInput";
import { Card } from "../../components/Card";
import { fontSize, radius, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { RootStackParamList } from "../../utils/types/NavigationTypes";
import { EditWorkoutInput, WORKOUT_CATEGORIES, Workout } from "../../utils/types/Workout";
import { supabase } from "../../lib/supabase";

type Props = NativeStackScreenProps<RootStackParamList, "EditWorkoutScreen">;

type FormErrors = {
  title?: string;
  duration?: string;
  date?: string;
  notes?: string;
};

const isValidDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !isNaN(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;

export default function EditWorkout({ navigation, route }: Props) {
  const { id } = route.params;
  const { colors } = useTheme();
  useLanguage();
  const styles = getStyles(colors);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(WORKOUT_CATEGORIES[0]);
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    const getWorkout = async () => {
      const { data, error } = await supabase.from("workouts").select("*").eq("id", id).single();

      if (error) {
        Alert.alert(i18n.t("error"), error.message);
        navigation.goBack();
        return;
      }
      const workout = data as Workout;
      setTitle(workout.title);
      setCategory(workout.category);
      setDate(workout.workout_date?.slice(0, 10) ?? "");
      setDuration(String(workout.duration_minutes));
      setNotes(workout.notes ?? "");
      setIsLoading(false);
    };
    getWorkout();
  }, [id, navigation]);

  const handleOnPressSave = async () => {
    const newErrors: FormErrors = {};
    const durationMinutes = Number(duration.trim());

    if (title.trim() === "") newErrors.title = i18n.t("nameRequired");
    if (!/^\d+$/.test(duration.trim()) || durationMinutes <= 0) newErrors.duration = i18n.t("durationInvalid");
    if (!isValidDate(date.trim())) newErrors.date = i18n.t("dateInvalid");
    if (notes.trim() === "") newErrors.notes = i18n.t("notesRequired");

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const updatedWorkout: EditWorkoutInput = {
      title: title.trim(),
      category,
      workout_date: date.trim(),
      duration_minutes: durationMinutes,
      notes: notes.trim(),
    };

    setIsSaving(true);
    const { data, error } = await supabase
      .from("workouts")
      .update(updatedWorkout)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      setIsSaving(false);
      Alert.alert(i18n.t("error"), error.message);
      return;
    }
    navigation.popTo("WorkoutDetailScreen", { workout: data as Workout });
  };

  const handleOnPressCancel = () => {
    navigation.goBack();
  };

  if (isLoading) {
    return (
      <View style={[styles.screen, styles.loading]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t("editWorkoutTitle")}</Text>
        <Text style={styles.subtitle}>{i18n.t("editWorkoutSubtitle")}</Text>
      </View>

      <Card>
        <Text style={styles.label}>{i18n.t("name")}</Text>
        <CustomInput placeholder="Ej. Pierna y glúteo" value={title} onChangeText={setTitle} />
        {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}

        <Text style={styles.label}>{i18n.t("category")}</Text>
        <View style={styles.categories}>
          {WORKOUT_CATEGORIES.map((option) => {
            const isSelected = option === category;
            return (
              <Pressable
                key={option}
                onPress={() => setCategory(option)}
                style={[styles.chip, isSelected && styles.chipSelected]}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
              >
                <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{option}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>{i18n.t("date")}</Text>
        <CustomInput placeholder="AAAA-MM-DD" value={date} onChangeText={setDate} />
        {errors.date && <Text style={styles.errorText}>{errors.date}</Text>}

        <Text style={styles.label}>{i18n.t("duration")}</Text>
        <CustomInput placeholder="Ej. 45" type="number" value={duration} onChangeText={setDuration} />
        {errors.duration && <Text style={styles.errorText}>{errors.duration}</Text>}

        <Text style={styles.label}>{i18n.t("notes")}</Text>
        <CustomInput placeholder="Ej. Aumentar peso" value={notes} onChangeText={setNotes} />
        {errors.notes && <Text style={styles.errorText}>{errors.notes}</Text>}
      </Card>

      <View style={styles.buttons}>
        <CustomButton title={i18n.t("saveWorkout")} onPressButton={handleOnPressSave} disabled={isSaving} />
        <CustomButton title={i18n.t("cancel")} onPressButton={handleOnPressCancel} variant="tertiary" disabled={isSaving} />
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
  loading: {
    justifyContent: "center",
    alignItems: "center",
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
  label: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: "600",
    marginTop: spacing.sm,
    alignSelf: "center",
  },
  categories: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  chip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  chipTextSelected: {
    color: colors.background,
    fontWeight: "700",
  },
  errorText: {
    color: colors.error,
    fontSize: fontSize.sm,
    alignSelf: "center",
  },
  buttons: {
    alignItems: "center",
  },
});
