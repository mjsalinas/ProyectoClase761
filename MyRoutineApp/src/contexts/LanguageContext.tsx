import {I18n} from "i18n-js";
import { translations } from "../utils/translations";
import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from 'expo-localization';
//1. definicion del diccionario de traducciones 
//2. creacion de instancia del objeto de traducciones
const i18n = new I18n(translations);

//3. definicion de propiedades: idioma por defecto, fallback
i18n.defaultLocale = "es";
i18n.enableFallback = true;

//Tipado del objeto principal del contexto
type Language = "es" | "en" | "fr" | "de";

type LanguageContextType = {
    language: Language;
    changeLanguage: (lng: Language)=>void;
    clearLanguage: ()=>void; 
}
//Creacion del contexto
const LanguageContext = createContext<LanguageContextType | null> (null);

//Creacion del Provider: medio por el cual manejamos el estado global
export function LanguageProvider({ children }: { children: React.ReactNode }){
    const [language, setLanguage] = useState<Language>("es");
    
    useEffect(()=>{
        const loadLanguage = async () => {
            //1. obtener el idioma almacenado en el dipositivo
            const storedLanguage = await AsyncStorage.getItem("language");
            //2. obtener el idioma del dispositivo [sistema operativo]
            const deviceLanguage = getLocales()?.[0]?.languageCode;

            if (storedLanguage){
                //actualizar propiedad del contexto [language]
                setLanguage(storedLanguage as Language)
                //actualizar idioma activo [locale] 
                i18n.locale = storedLanguage;
            }else{
                //actualizar propiedad del contexto [language]
                setLanguage(deviceLanguage as Language)
                //actualizar idioma activo [locale] 
                i18n.locale = deviceLanguage as string;
            } 
        };
        loadLanguage();
    },[])


    const changeLanguage = async (lng: Language) => {
        //a. actualizar estado del contexto
        setLanguage(lng);
        //b. actualziar el idioma activo del objeto de traduccion
        i18n.locale = lng;
        //c. guardar el idioma en el almacenamiento del dispositivo
        await AsyncStorage.setItem("language", lng);
    }
    const clearLanguage = async () => {
        await AsyncStorage.removeItem("language");
    }

    return(
        <LanguageContext.Provider value={{language, changeLanguage, clearLanguage }}>
        {children}
        </LanguageContext.Provider>
    );
}

//Creacion de un hook personalizado: exposicion de contexto a los componentes de la aplicacion
export const useLanguage = () =>{
    const context = useContext(LanguageContext);
    if (!context) throw new Error("useLanguage debe usarse dentro de LanguageProvider");
    return context;
}

export {i18n};