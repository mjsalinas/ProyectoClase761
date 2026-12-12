import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import CustomButton from "../../components/CustomButton";
import CustomInput from "../../components/CustomInput";
import { Card } from "../../components/Card";
import { fontSize, spacing } from "../../theme";
import { ThemeColors, useTheme } from "../../contexts/ThemeContext";
import { i18n, useLanguage } from "../../contexts/LanguageContext";
import { RootStackParamList } from "../../utils/types/NavigationTypes";
import { UpdateWorkoutInput, Workout, WORKOUT_CATEGORIES } from "../../utils/types/Workout";
import { supabase } from "../../lib/supabase";

type Props = NativeStackScreenProps<RootStackParamList,"EditWorkoutScreen">;

type FormErrors = {
    title?: string;
    duration?: string;
    date?: string;
    notes?: string;
};

export default function EditWorkout({ navigation, route }: Props) {
    const { colors } = useTheme();
    useLanguage();
    const styles = getStyles(colors);
    const { id } = route.params;
    const [workout, setWorkout] = useState<Workout | null>(null);
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState<string>(WORKOUT_CATEGORIES[0]);
    const [date, setDate] = useState("");
    const [duration, setDuration] = useState("");
    const [notes, setNotes] = useState("");
    const [errors, setErrors] = useState<FormErrors>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const handleOnChangeTitle = (text: string) => {
        setTitle(text);
    };

    const handleOnChangeDuration = (text: string) => {
        setDuration(text);
    };

    const handleOnChangeDate = (text: string) => {
        setDate(text);
    };

    const handleOnChangeNotes = (text: string) => {
        setNotes(text);
    };
    const handleOnPressCancel = () => {
        navigation.goBack();
    };

    const handleOnPressSave = async () => {
        if (!validateForm()) {
            return;
        }
        if (!workout) {
            return;
        }

        const updatedWorkout: UpdateWorkoutInput = {
            title: title.trim(),
            category,
            workout_date: date.trim(),
            duration_minutes: Number(duration.trim()),
            notes: notes.trim(),
        };

        setSaving(true);

        try {
            const { error } = await supabase.from("workouts").update(updatedWorkout).eq("id", id);

            if (error) {
                console.log("Error al actualizar workout: ", error.message);
                Alert.alert(
                    "Error",
                    "No se pudo actualizar el entrenamiento."
                );
                return;
            }
            navigation.goBack();

        } catch (error) {
            Alert.alert(
            "Error",
            "Ocurrió un problema al actualizar el entrenamiento."
            );

        } finally {
            setSaving(false);
        }
    };

    const getWorkout = async () => {
        setLoading(true);

        const { data, error } = await supabase.from("workouts").select("*").eq("id", id).single();

        if (error) {
            console.log("Error al obtener workout: ", error.message);
            Alert.alert(
            "Error",
            "No se pudo obtener la información del entrenamiento."
            );

            setWorkout(null);
        } else {
            setWorkout(data as Workout);

            setTitle(data.title);
            setCategory(data.category);
            setDate(data.workout_date.slice(0, 10));
            setDuration(String(data.duration_minutes));
            setNotes(data.notes);
        }

        setLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            getWorkout();
        }, [id])
    );

    const isValidDate = (value: string): boolean => {
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

        if (!dateRegex.test(value)) {
            return false;
        }

        const [year, month, day] = value.split("-").map(Number);
        const dateObject = new Date(Date.UTC(year, month - 1, day));

        return (
            dateObject.getUTCFullYear() === year &&
            dateObject.getUTCMonth() === month - 1 &&
            dateObject.getUTCDate() === day
        );
    };

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};
        const durationMinutes = Number(duration.trim());

        if (title.trim() === "") {
            newErrors.title = "El título es obligatorio.";
        }

        if ( duration.trim() === "" || !Number.isInteger(durationMinutes) || durationMinutes <= 0) {
            newErrors.duration = "La duración debe ser un número entero mayor que 0.";
        }

        if (!isValidDate(date.trim())) {
            newErrors.date = "Ingresa una fecha válida con formato AAAA-MM-DD.";
        }

        if (notes.trim() === "") {
            newErrors.notes = "Las notas son obligatorias.";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    return (
        <ScrollView
            style={styles.screen} contentContainerStyle={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Editar entrenamiento</Text>
                <Text style={styles.subtitle}> Modifica la información de tu entrenamiento.</Text>
            </View>

            {loading ? (
            <ActivityIndicator size="large" color={colors.primary} />
            ) : workout ? (
            <>
                <Card>
                <Text style={styles.label}>{i18n.t("name")}</Text>
                <CustomInput placeholder="Ej. Pierna y glúteo" value={title} onChangeText={handleOnChangeTitle}/>
                {errors.title && (<Text style={styles.errorText}>{errors.title}</Text>)}

                <Text style={styles.label}>Categoría</Text>

                <View style={styles.categories}>
                    {WORKOUT_CATEGORIES.map((item) => (
                    <Pressable key={item} style={[ styles.categoryButton, category === item && styles.selectedCategory ]}
                    onPress={() => setCategory(item)} disabled={saving}>
                        <Text style={[ styles.categoryText, category === item && styles.selectedCategoryText]} >{item}</Text>
                    </Pressable>
                    ))}
                </View>

                <Text style={styles.label}>Fecha</Text>
                <CustomInput placeholder="AAAA-MM-DD" value={date} onChangeText={handleOnChangeDate}/>
                {errors.date && (<Text style={styles.errorText}>{errors.date}</Text>)}

                <Text style={styles.label}>{i18n.t("duration")}</Text>
                <CustomInput placeholder="Ej. 45" type="number" value={duration} onChangeText={handleOnChangeDuration} />
                {errors.duration && ( <Text style={styles.errorText}>{errors.duration}</Text>)}

                <Text style={styles.label}>{i18n.t("notes")}</Text>
                <CustomInput placeholder="Ej. Aumentar peso" value={notes} onChangeText={handleOnChangeNotes} />
                {errors.notes && ( <Text style={styles.errorText}>{errors.notes}</Text>)}

                </Card>

                <View style={styles.buttons}>
                <CustomButton title={saving ? "Guardando..." : "Guardar cambios"} onPressButton={handleOnPressSave} disabled={saving}/>
                <CustomButton title={i18n.t("cancel")} onPressButton={handleOnPressCancel} variant="tertiary" disabled={saving}/>
                </View>
            </>
            ) : (
                <Text style={styles.errorText}> No se pudo cargar el entrenamiento.</Text>
            )}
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
    categories: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: spacing.sm,
    marginTop: spacing.sm,
    },

    categoryButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 20,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    },

    selectedCategory: {
    backgroundColor: colors.primary,
    },

    categoryText: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: "600",
    },

    selectedCategoryText: {
    color: colors.background,
    },
});
