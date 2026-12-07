import { NavigationContainer, ThemeContext } from "@react-navigation/native";
import StackNavigator from "./src/navigation/StackNavigator";
import { AuthProvider } from "./src/contexts/AuthContext";
import { useTheme, ThemeProvider } from "./src/contexts/ThemeContext";
import { StatusBar } from "react-native";


function AppNavigation(){
  const {isDark} = useTheme();

  return(
    <>
      <StatusBar animated={true} barStyle={isDark ? "dark-content": "light-content"} />
        <NavigationContainer>
          <StackNavigator />
        </NavigationContainer>
    </>
  );
}


export default function App() {
  return (
  <ThemeProvider>
    <AuthProvider>
        <AppNavigation />
    </AuthProvider>
    </ThemeProvider>

  );
}
