import i18 from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./Translation/en.json";
import es from "./Translation/es.json";
import fr from "./Translation/fr.json";
import hi from "./Translation/hi.json";
import pt from "./Translation/pt.json";
import zh from "./Translation/zh.json";

// All language resources
const resources = {
    en: {
        translation: en
    },
    es: {
        translation: es
    },
    fr: {
        translation: fr
    },
    hi: {
        translation: hi
    },
    pt: {
        translation: pt
    },
    zh: {
        translation: zh
    }
};

// Initialize i18next
i18
    .use(initReactI18next)
    .init({
        resources,
        lng: "en",
        fallbackLng: "en",
        interpolation: {
            escapeValue: false
        }
    });

export default i18;
