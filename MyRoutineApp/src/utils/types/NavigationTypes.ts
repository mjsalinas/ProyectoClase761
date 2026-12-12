import {
  CompositeScreenProps,
  NavigatorScreenParams,
} from "@react-navigation/native";

import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

export type TabsParamList = {
  Home: undefined;
  Workouts: undefined;
};

export type RootStackParamList = {
  LoginScreen: undefined;
  RegisterScreen: undefined;
  WorkoutDetailScreen: { id: string };
  NewWorkoutScreen: undefined;
  EditWorkoutScreen: { id: string };
  MainTabs: NavigatorScreenParams<TabsParamList>;
};

export type MainTabsScreenProps<T extends keyof TabsParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<RootStackParamList>,
    BottomTabScreenProps<TabsParamList, T>
  >;