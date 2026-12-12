
import { useState, useEffect } from "react";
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
import CustomInput from "../../components/CustomInput";
import { Card } from "../../components/Card";
import { fontSize, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { RootStackParamList } from "../../utils/types/NavigationTypes";
import { supabase } from "../../lib/supabase";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "EditWorkoutScreen"
>;

type FormErrors = {
  name?: string;
  duration?: string;
  notes?: string;
};

export default function EditWorkout({ navigation, route }: Props) {
  const { colors } = useTheme();
  useLanguage();
  const styles = getStyles(colors);

  const { id } = route.params;

  const [name, setName] = useState("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [saving, setSaving] = useState(false);

  // Consultar los datos actuales del entrenamiento
  useEffect(() => {
    const getWorkout = async () => {
      try {
        const { data, error } = await supabase
          .from("workouts")
          .select("*")
          .eq("id", id)
          .single();

        if (error) {
          throw error;
        }

        setName(data.title);
        setDuration(String(data.duration_minutes));
        setNotes(data.notes);
      } catch (error) {
        console.log("Error al obtener entrenamiento:", error);
        setHasError(true);
      } finally {
        setLoading(false);
      }
    };

    getWorkout();
  }, [id]);

  // Validar los campos del formulario
  const validateForm = () => {
    const newErrors: FormErrors = {};
    const durationMinutes = Number(duration.trim());

    if (name.trim() === "") {
      newErrors.name = i18n.t("nameRequired");
    }

    if (duration.trim() === "") {
      newErrors.duration = i18n.t("durationRequired");
    } else if (
      !Number.isInteger(durationMinutes) ||
      durationMinutes <= 0
    ) {
      newErrors.duration = i18n.t("invalidDuration");
    }

    if (notes.trim() === "") {
      newErrors.notes = i18n.t("notesRequired");
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Actualizar entrenamiento en Supabase
  const handleOnPressSave = async () => {
    if (saving || !validateForm()) return;

    setSaving(true);

    try {
      const { data, error } = await supabase
        .from("workouts")
        .update({
          title: name.trim(),
          duration_minutes: Number(duration.trim()),
          notes: notes.trim(),
        })
        .eq("id", id)
        .select("id")
        .single();

      if (error || !data) {
        throw error || new Error("Workout not found");
      }

      // Mostrar mensaje de éxito
      if (Platform.OS === "web") {
        window.alert(i18n.t("updateSuccess"));
      } else {
        Alert.alert(i18n.t("updateSuccess"));
      }

      // Regresar al detalle del entrenamiento
      navigation.goBack();

    } catch (error) {
      console.log("Error al actualizar:", error);

      if (Platform.OS === "web") {
        window.alert(i18n.t("updateError"));
      } else {
        Alert.alert(i18n.t("updateError"));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleOnPressCancel = () => {
    if (saving) return;

    navigation.goBack();
  };

  // Estado de carga
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />

        <Text style={styles.subtitle}>
          {i18n.t("loadingWorkout")}
        </Text>
      </View>
    );
  }

  // Estado de error
  if (hasError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>
          {i18n.t("workoutError")}
        </Text>

        <CustomButton
          title={i18n.t("cancel")}
          onPressButton={handleOnPressCancel}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.title}>
          {i18n.t("editWorkout")}
        </Text>

        <Text style={styles.subtitle}>
          {i18n.t("editWorkoutSubtitle")}
        </Text>
      </View>

      <Card>
        <Text style={styles.label}>
          {i18n.t("name")}
        </Text>

        <CustomInput
          placeholder={i18n.t("name")}
          value={name}
          onChangeText={setName}
        />

        {errors.name && (
          <Text style={styles.errorText}>
            {errors.name}
          </Text>
        )}

        <Text style={styles.label}>
          {i18n.t("duration")}
        </Text>

        <CustomInput
          placeholder="45"
          type="number"
          value={duration}
          onChangeText={setDuration}
        />

        {errors.duration && (
          <Text style={styles.errorText}>
            {errors.duration}
          </Text>
        )}

        <Text style={styles.label}>
          {i18n.t("notes")}
        </Text>

        <CustomInput
          placeholder={i18n.t("notes")}
          value={notes}
          onChangeText={setNotes}
        />

        {errors.notes && (
          <Text style={styles.errorText}>
            {errors.notes}
          </Text>
        )}
      </Card>

      <View style={styles.buttons}>
        <CustomButton
          title={
            saving
              ? i18n.t("savingChanges")
              : i18n.t("saveChanges")
          }
          onPressButton={handleOnPressSave}
          disabled={saving}
        />

        <CustomButton
          title={i18n.t("cancel")}
          onPressButton={handleOnPressCancel}
          variant="tertiary"
          disabled={saving}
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
    center: {
      flex: 1,
      backgroundColor: colors.background,
      justifyContent: "center",
      alignItems: "center",
      padding: spacing.md,
      gap: spacing.md,
    },
  });
