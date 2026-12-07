import { View, Text,StyleSheet } from "react-native";
import CustomButton from "../components/CustomButton";
import CustomInput from "../components/CustomInput";
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

export default function Register({navigation}: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const {register} = useAuth();

  const handleRegister = async () => {
     try {
        await register(email, password);
        navigation.navigate("LoginScreen");
     }catch (error: any){
        console.log("error al registrarse: ", error.message )
     }   
  };

  return (
    <View style={styles.container}>
      <Text>Want to join?</Text>
      <Text>Correo:</Text>
      <CustomInput
        onChangeText={setEmail}
        value={email}
        placeholder={"Ingrese su correo"}
      />
      <Text>Contraseña:</Text>
      <CustomInput
        onChangeText={setPassword}
        value={password}
        placeholder={"Ingrese su contraseña"}
        type="password"
      />
      <CustomButton title="Registrarme" onPressButton={handleRegister} />
    </View>
  );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center"
    }
})