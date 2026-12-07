import { createContext, useContext, useState } from "react";
import { darkColors, lightColors } from "../utils/colors";

//1. Tipado del objeto principal del contexto
export type ThemeColors = typeof lightColors;

type ThemeContextType = {
    isDark: boolean;
    colors: ThemeColors;
    toggleTheme: () => void;
}

//2. Creacion del contexto
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

//3. Creacion del Provider: medio por el cual manejamos el estado global
export function ThemeProvider({ children }: { children: React.ReactNode }){

    const[isDark, setIsDark] = useState(false);
    const colors = isDark ? darkColors : lightColors;

    const toggleTheme = () => setIsDark((prev)=> !prev);

    return(
        <ThemeContext.Provider value={{ isDark, colors, toggleTheme }}>
        {children}
        </ThemeContext.Provider>
    );
}

//4. Creacion de un hook personalizado: exposicion de contexto a los componentes de la aplicacion
export const useTheme = () =>{
    const context = useContext (ThemeContext);
    if (!context) throw new Error("useTheme debe usarse dentro ThemeProvider");
    return context;
}

