"use client";
import "./fonts.css";
import "./App.css";
import { Route, Routes, useLocation } from "react-router-dom";
import Home from "./screens/Home";
import React, { useEffect } from "react";
import Layout from "./components/Layout";
import ScrollToTop from "./components/ScrollToTop";
import i18n from "i18next";
import { useTranslation, initReactI18next } from "react-i18next";
import tEn from "./locales/en/translation.json";
import tAm from "./locales/am/translation.json";
import ProjectDataForIndividualWork from "./components/ProjectDataForIndividualWork";
import ArchieveData from "./components/ArchieveData";
import Navbar from "./components/NavigationBar/Navbar";

i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: tEn,
    },
    am: {
      translation: tAm,
    },
  },
  lng: "en",
  fallbackLng: "en",

  interpolation: {
    escapeValue: false,
  },
});

const changeLang = (l) => {
  return () => {
    i18n.changeLanguage(l);

    localStorage.setItem("lang", l);
  };
};

export const TranslationContext = React.createContext();
export const ThemeContext = React.createContext();

function App() {
  const { t } = useTranslation();
  const location = useLocation();
  const [theme, setTheme] = React.useState(localStorage.getItem("theme") || "light");

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    console.log("Switching theme to:", newTheme);
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
  };

  useEffect(() => {
    let currentLang = localStorage.getItem("lang");
    i18n.changeLanguage(currentLang);
    
    // Theme application
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
      document.body.classList.add("dark");
      console.log("Applied .dark class");
    } else {
      document.documentElement.classList.remove("dark");
      document.body.classList.remove("dark");
      console.log("Removed .dark class");
    }
  }, [theme]);

  const themeValue = { theme, toggleTheme };

  return (
    <>
    <ThemeContext.Provider value={themeValue}>
      <Layout>
        <TranslationContext.Provider value={t}>
          <Navbar 
            changeLang={changeLang} 
            location={location} 
            theme={theme} 
            toggleTheme={toggleTheme} 
          />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/projects/:id"
              element={<ProjectDataForIndividualWork />}
            />

            <Route path="/archieve" element={<ArchieveData />} />
          </Routes>
        </TranslationContext.Provider>
      </Layout>
    </ThemeContext.Provider>
      <ScrollToTop />
    </>
  );
}

export default App;
