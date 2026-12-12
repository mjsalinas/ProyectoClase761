
//ejercicio guardado dentro de la columna exercises de un workout
export type Exercise = {
    name: string;
    sets: number;
    reps: number;
}

//tipo de objeto que se registra en public.workouts 
//  nota: el nombre de las propiedades del tipo deben ser exactamente iguales a 
// las propiedades de la base de datos

export type Workout = {
    id: string;
    title: string;
    category: string;
    notes: string;
    workout_date: string;
    created_at: string;
    duration_minutes: number;
    exercises: Exercise[];
}

export type NewWorkoutInput = Pick<Workout, "title"| "category"| "duration_minutes" | "notes" >

//columnas que se pueden editar en EditWorkout (id, created_at y exercises quedan fuera)
export type EditWorkoutInput = Pick<Workout, "title" | "category" | "workout_date" | "duration_minutes" | "notes">

export const WORKOUT_CATEGORIES = ["Fuerza", "Cardio", "Flexibilidad"];