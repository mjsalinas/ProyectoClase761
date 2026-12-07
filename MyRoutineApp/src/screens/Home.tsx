import { View,Text, Switch } from "react-native"
import { useTheme } from "../contexts/ThemeContext"


export default function Home(){
const {colors, toggleTheme, isDark} = useTheme();

    return(
        <View style={{backgroundColor: colors.background}}>
            <Text style={{color: colors.primary}}>Welcome home</Text>
            <Text style={{color: colors.primary}}>Tema actual: {isDark? "Oscuro":"Claro"}</Text>
            <Switch 
                value={isDark} 
                onValueChange={toggleTheme} 
                thumbColor={isDark ? colors.primary : colors.surface} 
                trackColor={{false: "#cccc", true: colors.primaryLight}}
            />
        </View>
    )
}