import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Login from "../screens/Login";
import Register from "../screens/Register";
import { TabsNavigator } from "./TabsNavigator";
import WorkoutDetail from "../screens/features/WorkoutDetail";
import NewWorkout from "../screens/features/NewWorkout";
import EditWorkout from "../screens/features/EditWorkout";
import { RootStackParamList } from "../utils/types/NavigationTypes";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function StackNavigator() {
  return (
    <Stack.Navigator initialRouteName="LoginScreen">
      <Stack.Screen
        name="LoginScreen"
        component={Login}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="RegisterScreen"
        component={Register}
      />

      <Stack.Screen
        name="MainTabs"
        component={TabsNavigator}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="WorkoutDetailScreen"
        component={WorkoutDetail}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="NewWorkoutScreen"
        component={NewWorkout}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="EditWorkoutScreen"
        component={EditWorkout}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}