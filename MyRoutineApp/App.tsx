import { NavigationContainer, ThemeContext } from "@react-navigation/native";
import StackNavigator from "./src/navigation/StackNavigator";
import { AuthProvider } from "./src/contexts/AuthContext";
import { useTheme, ThemeProvider } from "./src/contexts/ThemeContext";
import { StatusBar } from "expo-status-bar";
import { LanguageProvider } from "./src/contexts/LanguageContext";

function AppNavigation() {
  const { isDark } = useTheme();

  return (
    <>
      <StatusBar
        style={isDark ? "light" : "dark"}
      />
      <NavigationContainer>
        <StackNavigator />
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppNavigation />
        </AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
