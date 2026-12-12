import { CompositeScreenProps, NavigatorScreenParams } from "@react-navigation/native";
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type TabsParamList = {
  Home: undefined;
  Workouts: undefined;
};

export type RootStackParamList ={
    LoginScreen: undefined;
    RegisterScreen: undefined; 
    //el detalle recibe el id del entrenamiento tocado en la lista
    WorkoutDetailScreen: { id: string };
    //la edicion recibe el id del entrenamiento a editar
    EditWorkoutScreen: { id: string };
    NewWorkoutScreen:undefined;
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