import { CompositeScreenProps, NavigatorScreenParams } from "@react-navigation/native";
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Workout } from "./Workout";

export type TabsParamList = {
  Home: undefined;
  Workouts: undefined;
};

export type RootStackParamList ={
    LoginScreen: undefined;
    RegisterScreen: undefined; 
    WorkoutDetailScreen: { workout: Workout };
    NewWorkoutScreen:undefined;
    EditWorkoutScreen: { id: string };
    MainTabs: NavigatorScreenParams<TabsParamList>;
}

//1. Implementacion de CompositeScreenProps: funcion que unifica <propiedades de pantalla> 
// para la navegacion desde pestañas hacia pantallas en el stack

//NativeStackScreenProps: 
//BottomTabScreenProps: 
export type MainTabsScreenProps<T extends keyof TabsParamList> = CompositeScreenProps<
   NativeStackScreenProps <RootStackParamList>,
   BottomTabScreenProps <TabsParamList, T>
>;