import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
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
import { isValidDate } from "../../utils/date";

type Props = NativeStackScreenProps<RootStackParamList, "EditWorkoutScreen">;

type FormErrors = {
  title?: string;
  workoutDate?: string;
  duration?: string;
  notes?: string;
};

export default function EditWorkout({ navigation, route }: Props) {
  const { colors } = useTheme();
  useLanguage(); // suscribe la pantalla a los cambios de idioma
  const styles = getStyles(colors);
  //id del entrenamiento a editar, recibido por parametro de ruta
  const { id } = route.params;

  //estados del formulario
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(WORKOUT_CATEGORIES[0]);
  const [workoutDate, setWorkoutDate] = useState("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  //estados de la consulta
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  //true mientras se guarda: bloquea el boton para no enviar dos veces
  const [saving, setSaving] = useState(false);

  //al abrir la pantalla: consultar el entrenamiento y precargar el formulario
  useEffect(() => {
    const loadWorkout = async () => {
      const { data, error } = await supabase
        .from("workouts")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) {
        console.log("Error al obtener workout: ", error.message);
        setLoadError(error.message);
      } else if (!data) {
        setLoadError(i18n.t("workoutNotFound"));
      } else {
        const workout = data as Workout;
        setTitle(workout.title);
        setCategory(workout.category);
        setWorkoutDate(workout.workout_date);
        setDuration(String(workout.duration_minutes));
        setNotes(workout.notes);
      }
      setLoading(false);
    };
    loadWorkout();
  }, [id]);

  //validaciones: cada error se muestra debajo de su campo
  const validateForm = () => {
    const newErrors: FormErrors = {};
    const durationText = duration.trim();

    if (title.trim() === "") newErrors.title = i18n.t("titleRequired");
    if (!/^\d+$/.test(durationText) || Number(durationText) <= 0) newErrors.duration = i18n.t("durationInvalid");
    if (!isValidDate(workoutDate.trim())) newErrors.workoutDate = i18n.t("dateInvalid");
    if (notes.trim() === "") newErrors.notes = i18n.t("notesRequired");

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOnPressSave = async () => {
    //mientras haya un error, no se envia nada a Supabase
    if (!validateForm()) return;

    //PUT: 1. armar el objeto solo con las columnas editables (id, created_at y exercises no se envian)
    const changes: EditWorkoutInput = {
      title: title.trim(),
      category,
      workout_date: workoutDate.trim(),
      duration_minutes: Number(duration.trim()),
      notes: notes.trim(),
    };

    setSaving(true);

    //2. actualizar solo el registro con ese id: UPDATE public.workouts SET ... WHERE id = '...'
    const { data, error } = await supabase
      .from("workouts")
      .update(changes)
      .eq("id", id)
      .select();

    //3. si hay error, mostrarlo y permanecer en el formulario sin perder lo escrito
    if (error || !data || data.length === 0) {
      console.log("Error al actualizar workout: ", error?.message);
      setSaving(false);
      const message = error?.message ?? i18n.t("saveError");
      if (Platform.OS === "web") window.alert(`${i18n.t("error")}: ${message}`);
      else Alert.alert(i18n.t("error"), message);
      return;
    }
    //4. si se guardo, regresar al detalle (su useFocusEffect consulta los valores nuevos)
    navigation.goBack();
  };

  //Cancelar: regresa al detalle sin guardar nada
  const handleOnPressCancel = () => {
    navigation.goBack();
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>{loadError}</Text>
        <CustomButton title={i18n.t("cancel")} onPressButton={handleOnPressCancel} variant="tertiary" />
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
        <Text style={styles.label}>{i18n.t("title")}</Text>
        <CustomInput placeholder="Ej. Pierna y glúteo" value={title} onChangeText={setTitle} />
        {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}

        {/* categorias generadas a partir de WORKOUT_CATEGORIES; la elegida se resalta */}
        <Text style={styles.label}>{i18n.t("category")}</Text>
        <View style={styles.categories}>
          {WORKOUT_CATEGORIES.map((option) => (
            <Pressable
              key={option}
              style={[styles.chip, option === category && styles.chipSelected]}
              onPress={() => setCategory(option)}
            >
              <Text style={[styles.chipText, option === category && styles.chipTextSelected]}>{option}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>{i18n.t("workoutDate")}</Text>
        <CustomInput placeholder="2026-12-05" value={workoutDate} onChangeText={setWorkoutDate} />
        {errors.workoutDate && <Text style={styles.errorText}>{errors.workoutDate}</Text>}

        <Text style={styles.label}>{i18n.t("duration")}</Text>
        <CustomInput placeholder="Ej. 45" type="number" value={duration} onChangeText={setDuration} />
        {errors.duration && <Text style={styles.errorText}>{errors.duration}</Text>}

        <Text style={styles.label}>{i18n.t("notes")}</Text>
        <CustomInput placeholder="Ej. Aumentar peso" value={notes} onChangeText={setNotes} />
        {errors.notes && <Text style={styles.errorText}>{errors.notes}</Text>}
      </Card>

      <View style={styles.buttons}>
        <CustomButton title={i18n.t("saveWorkout")} onPressButton={handleOnPressSave} disabled={saving} />
        <CustomButton title={i18n.t("cancel")} onPressButton={handleOnPressCancel} variant="tertiary" />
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
  message: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    textAlign: "center",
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
    marginTop: spacing.xs,
  },
  chip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardBackground,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: "600",
  },
  chipTextSelected: {
    color: colors.cardBackground,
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
