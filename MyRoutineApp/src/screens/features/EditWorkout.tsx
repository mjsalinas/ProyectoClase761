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
import { Workout, WORKOUT_CATEGORIES } from "../../utils/types/Workout";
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

    const handleOnPressSave = async () => {
        if (!validateForm()) {
            return;
        }
        if (!workout) {
            return;
        }

        const updatedWorkout = {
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

    return(
        <View>
            
        </View>
    );
    }