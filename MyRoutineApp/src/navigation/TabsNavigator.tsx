import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Home from "../screens/Home";
import Workouts from "../screens/features/Workouts";
import { MaterialIcons } from "@expo/vector-icons";
import { TabsParamList } from "../utils/types/NavigationTypes";
import WorkoutDetail from "../screens/features/WorkoutDetail";

//1. declarar tipado: pantallas junto con sus parametros en NavigationTypes.ts

//2. crear el componente TabsNavigator, que se encarga de manejar la navegacion por pestañas en la aplicacion
const Tabs = createBottomTabNavigator<TabsParamList>();

//3. utilizar el componente TabsNavigator
export function TabsNavigator() {
  return (  
  <Tabs.Navigator>
    <Tabs.Screen
      name="Home"
      component={Home}
      options={{
        tabBarIcon: () => {
          <MaterialIcons name="search" color={"black"} size={20}/>;
        },
      }}
    />
    <Tabs.Screen
      name="Workouts"
      component={Workouts}
      options={{
        tabBarIcon: () => {
          <MaterialIcons name="fitness-center" color={"black"} size={20} />;
        },
      }}
    />
     
  </Tabs.Navigator>)
}
