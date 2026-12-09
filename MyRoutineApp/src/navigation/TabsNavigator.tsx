import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Home from "../screens/Home";
import Workouts from "../screens/features/Workouts";
import { MaterialIcons } from "@expo/vector-icons";
import { TabsParamList } from "../utils/types/NavigationTypes";
import WorkoutDetail from "../screens/features/WorkoutDetail";
import { useTheme } from "../contexts/ThemeContext";
import { i18n, useLanguage } from "../contexts/LanguageContext";
import { fontSize } from "../theme";

//1. declarar tipado: pantallas junto con sus parametros en NavigationTypes.ts

//2. crear el componente TabsNavigator, que se encarga de manejar la navegacion por pestañas en la aplicacion
const Tabs = createBottomTabNavigator<TabsParamList>();

//3. utilizar el componente TabsNavigator
export function TabsNavigator() {
    const { colors } = useTheme();
  useLanguage(); // suscribe la pantalla a los cambios de idioma
  
  return (  
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.cardBackground,
          borderTopColor: colors.cardBorder,
          borderTopWidth: 1,
          height: 64,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: fontSize.sm,
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="Home"
        component={Home}
        options={{
          title: i18n.t("home"),
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="home" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="Workouts"
        component={Workouts}
        options={{
          title: i18n.t("workouts"),
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="fitness-center" color={color} size={size} />
          ),
        }}
      />
     
  </Tabs.Navigator>)
}
