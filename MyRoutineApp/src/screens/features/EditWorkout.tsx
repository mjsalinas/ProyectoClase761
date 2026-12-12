
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import CustomButton from "../../components/CustomButton";
import CustomInput from "../../components/CustomInput";
import { Card } from "../../components/Card";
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

type EditableWorkoutInput = Pick<Workout, "title" | "category" | "workout_date" | "duration_minutes" | "notes">;

export default function EditWorkout({ navigation, route }: Props) {
  const { colors } = useTheme();
  useLanguage();
  const styles = getStyles(colors);
  const { id } = route.params;

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(WORKOUT_CATEGORIES[0]);
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Cargar entrenamiento
  useEffect(() => {
    const getWorkout = async () => {
      try {
        const { data, error } = await supabase.from("workouts").select("*").eq("id", id).maybeSingle();

        if (error || !data) {
          Alert.alert(i18n.t("error"), error?.message || "Entrenamiento no encontrado");
          navigation.goBack();
          return;
        }

        const workout = data as Workout;
        setTitle(workout.title);
        setCategory(workout.category);
        setDate(workout.workout_date);
        setDuration(String(workout.duration_minutes));
        setNotes(workout.notes || "");
      } catch {
        Alert.alert(i18n.t("error"), i18n.t("unexpectedError"));
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    };

    getWorkout();
  }, [id, navigation]);

  // Validar fecha AAAA-MM-DD
  const validateDate = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const [year, month, day] = value.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));

    return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
  };

  // Guardar cambios
  const handleOnPressSave = async () => {
    if (saving) return;

    const newErrors: FormErrors = {};
    const minutes = Number(duration.trim());

    if (!title.trim()) newErrors.title = i18n.t("nameRequired");
    if (!Number.isInteger(minutes) || minutes <= 0) newErrors.duration = i18n.t("invalidDuration");
    if (!validateDate(date)) newErrors.date = i18n.t("invalidDate");
    if (!notes.trim()) newErrors.notes = i18n.t("notesRequired");

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    const updatedWorkout: EditableWorkoutInput = {
      title: title.trim(),
      category,
      workout_date: date,
      duration_minutes: minutes,
      notes: notes.trim(),
    };

    setSaving(true);

    try {
      const { error } = await supabase.from("workouts").update(updatedWorkout).eq("id", id);

      if (error) {
        Alert.alert(i18n.t("error"), error.message);
      } else {
        navigation.goBack();
      }
    } catch {
      Alert.alert(i18n.t("error"), i18n.t("unexpectedError"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.screen, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.title}>{i18n.t("editWorkout")}</Text>

      <Card>
        <Text style={styles.label}>{i18n.t("name")}</Text>
        <CustomInput placeholder="Nombre del entrenamiento" value={title} onChangeText={setTitle} />
        {errors.title && <Text style={styles.error}>{errors.title}</Text>}

        <Text style={styles.label}>{i18n.t("category")}</Text>
        <View style={styles.categories}>
          {WORKOUT_CATEGORIES.map((item) => (
            <Pressable key={item} onPress={() => setCategory(item)} style={[styles.category, category === item && styles.selectedCategory]}>
              <Text style={styles.categoryText}>{item}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>{i18n.t("date")}</Text>
        <CustomInput placeholder="AAAA-MM-DD" value={date} onChangeText={setDate} />
        {errors.date && <Text style={styles.error}>{errors.date}</Text>}

        <Text style={styles.label}>{i18n.t("duration")}</Text>
        <CustomInput placeholder="Minutos" type="number" value={duration} onChangeText={setDuration} />
        {errors.duration && <Text style={styles.error}>{errors.duration}</Text>}

        <Text style={styles.label}>{i18n.t("notes")}</Text>
        <CustomInput placeholder="Notas del entrenamiento" value={notes} onChangeText={setNotes} />
        {errors.notes && <Text style={styles.error}>{errors.notes}</Text>}
      </Card>

      <View style={styles.buttons}>
        <CustomButton title={i18n.t("saveWorkout")} onPressButton={handleOnPressSave} disabled={saving} />
        <CustomButton title={i18n.t("cancel")} onPressButton={() => navigation.goBack()} variant="tertiary" disabled={saving} />
      </View>
    </ScrollView>
  );
}

const getStyles = (colors: ThemeColors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md, paddingTop: spacing.xl * 2, gap: spacing.md },
  center: { justifyContent: "center", alignItems: "center" },
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: "700" },
  label: { color: colors.text, fontSize: fontSize.sm, fontWeight: "600", marginTop: spacing.sm, alignSelf: "center" },
  error: { color: colors.error, fontSize: fontSize.sm, alignSelf: "center" },
  categories: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: spacing.sm, marginVertical: spacing.sm },
  category: { padding: spacing.sm, borderWidth: 1, borderColor: colors.textMuted, borderRadius: 10 },
  selectedCategory: { backgroundColor: colors.primary, borderColor: colors.primary },
  categoryText: { color: colors.text },
  buttons: { alignItems: "center" },
});
