import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";
import { useAuth } from "../contexts/AuthContext";
import { ThemeColors, useTheme } from "../contexts/ThemeContext";
import { i18n } from "../contexts/LanguageContext";

export default function Login({ navigation }: any) {
  //hooks de react: useState, useEffect, useMemo, etc.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { colors } = useTheme();

  const { login } = useAuth();
  
  const styles = getStyles(colors);

  const handleOnPressLogIn = async () => {
    try {
      await login(email, password);
      navigation.navigate("MainTabs", { email });
    } catch (error) {
      console.log(error);
    }
  };

  const handleOnPressSignUp = () => {
    navigation.navigate("RegisterScreen");
  };
  const handleOnPressForgotPwd = () => {
    console.log("Imprimiendo desde boton 3");
  };
  return (
    <View style={styles.container}>
      <Text> {i18n.t("welcomeLogin")} </Text>
      <CustomInput
        onChangeText={setEmail}
        value={email}
        placeholder="email"
        type="email"
      />
      <CustomInput
        onChangeText={setPassword}
        value={password}
        placeholder="Contraseña"
        type="password"
      />
      <View style={styles.buttonsContainer}>
        <CustomButton title="Log In" onPressButton={handleOnPressLogIn} />
        <CustomButton
          title="Sign Up"
          onPressButton={handleOnPressSignUp}
          variant="secondary"
        />
        <CustomButton
          title="Forgot your password?"
          onPressButton={handleOnPressForgotPwd}
          variant="tertiary"
          disabled
        />
      </View>
    </View>
  );
}

const getStyles = (colors: ThemeColors) => 
  StyleSheet.create({
    container: {
      backgroundColor: colors.surface,
      marginTop: 50,
      alignItems: "center",
    },
    buttonsContainer: {
      padding: 15,
    },
  });
