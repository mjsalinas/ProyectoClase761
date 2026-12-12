import { useState } from "react";
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import CustomButton from "../../components/CustomButton";
import CustomInput from "../../components/CustomInput";
import { Card } from "../../components/Card";
import { fontSize, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { RootStackParamList } from "../../utils/types/NavigationTypes";
import { NewWorkoutInput, WORKOUT_CATEGORIES } from "../../utils/types/Workout";
import { supabase } from "../../lib/supabase";

type Props = NativeStackScreenProps<RootStackParamList, "NewWorkoutScreen">;

type FormErrors = {
  name?: string;
  duration?: string;
  notes?: string;
};

export default function NewWorkout({ navigation, route }: Props) {
  const { colors } = useTheme();
  useLanguage(); // suscribe la pantalla a los cambios de idioma
  const styles = getStyles(colors);
  //PUT (paso 2): si se recibe un workout por parametro, la pantalla funciona en modo edicion
  const workoutToEdit = route.params?.workout;
  const isEditing = workoutToEdit !== undefined;
  //los estados inician con los datos del workout a editar (o vacios si es nuevo)
  const [name, setName] = useState(workoutToEdit?.title ?? "");
  const [duration, setDuration] = useState(workoutToEdit ? String(workoutToEdit.duration_minutes) : "");
  const [notes, setNotes] = useState(workoutToEdit?.notes ?? "");
  const [errors, setErrors] = useState<FormErrors>({});
  //segun la base de datos, la categoria es obligatoria. Entonces asignamos una por defecto 
  const [category, setCategory] = useState<string> (workoutToEdit?.category ?? WORKOUT_CATEGORIES[0]);

  const handleOnChangeName = (text: string) => {
    setName(text);
  };

  const handleOnChangeDuration = (text: string) => {
    setDuration(text);
  };

  const handleOnChangeNotes = (text: string) => {
    setNotes(text);
  };

  const handleOnPressSave = async () => {
    // Validacion del formulario: cada campo vacio muestra un mensaje de error
    const newErrors: FormErrors = {};
    const durationMinutes = Number(duration.trim());

    if (name.trim() === "") newErrors.name = i18n.t("nameRequired");
    if (duration.trim() === "") newErrors.duration = i18n.t("durationRequired");
    if (notes.trim() === "") newErrors.notes = i18n.t("notesRequired");

    setErrors(newErrors);
    //si hay errores, no se envia nada a Supabase
    if (Object.keys(newErrors).length > 0) return;

    //POST y PUT: 1. armar objeto de Workout con los nombres del tipado Workout(que coincide con la base de datos).
    const newWorkout: NewWorkoutInput= {
        title: name.trim(),
        notes: notes.trim(),
        category, 
        duration_minutes: durationMinutes,
    };

    //2. Guardar en Supabase
    if (isEditing) {
      //PUT (paso 3): equivalente a UPDATE public.workouts SET (...) WHERE id = '...'
      const { data, error } = await supabase
        .from("workouts")
        .update(newWorkout)
        .eq("id", workoutToEdit.id)
        .select();

      //en caso de error (o si no se actualizo ninguna fila), mostrarlo y permanecer en la pantalla
      if (error || !data || data.length === 0) {
        console.log("Error al actualizar workout: ", error?.message);
        const message = error?.message ?? i18n.t("saveError");
        //en web, Alert.alert no funciona: se usa el alert del navegador
        if (Platform.OS === "web") window.alert(`${i18n.t("error")}: ${message}`);
        else Alert.alert(i18n.t("error"), message);
        return;
      }
      //regresar a la lista de Workouts (el detalle anterior tendria datos viejos)
      navigation.navigate("MainTabs", { screen: "Workouts" });
      return;
    }

    //POST: equivalente a un INSERT INTO public.workouts (...) VALUES (...)
    const {error} = await supabase.from("workouts")
    .insert(newWorkout);

    //3. en caso de error, mostrarlo y permanecer en la pantalla de NewWorkout
    if (error){
        console.log("Error al guardar workout: ", error.message);
        return;
    }
    //4. en caso de guardar el registro, regresar a Workouts.
    navigation.goBack();
  };

  const handleOnPressCancel = () => {
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t(isEditing ? "editWorkoutTitle" : "newWorkout")}</Text>
        <Text style={styles.subtitle}>{i18n.t(isEditing ? "editWorkoutSubtitle" : "newWorkoutSubtitle")}</Text>
      </View>

      <Card>
        <Text style={styles.label}>{i18n.t("name")}</Text>
        <CustomInput placeholder="Ej. Pierna y glúteo" value={name} onChangeText={handleOnChangeName} />
        {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

        <Text style={styles.label}>{i18n.t("duration")}</Text>
        <CustomInput
          placeholder="Ej. 45"
          type="number"
          value={duration}
          onChangeText={handleOnChangeDuration}
        />
        {errors.duration && <Text style={styles.errorText}>{errors.duration}</Text>}

        <Text style={styles.label}>{i18n.t("notes")}</Text>
        <CustomInput placeholder="Ej. Aumentar peso" value={notes} onChangeText={handleOnChangeNotes} />
        {errors.notes && <Text style={styles.errorText}>{errors.notes}</Text>}
      </Card>

      <View style={styles.buttons}>
        <CustomButton title={i18n.t("saveWorkout")} onPressButton={handleOnPressSave} />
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
  errorText: {
    color: colors.error,
    fontSize: fontSize.sm,
    alignSelf: "center",
  },
  buttons: {
    alignItems: "center",
  },
});
