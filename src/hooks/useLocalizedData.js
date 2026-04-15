import { useContext } from "react";
import i18next from "i18next";

/**
 * Hook to handle extraction of localized strings from our portfolioData objects.
 * It automatically detects the current i18next language and returns the correct string.
 */
export const useLocalizedData = () => {
  const currentLang = i18next.language || "en";

  const getLocalized = (dataObject) => {
    if (!dataObject) return "";
    // If it's a simple string, return it
    if (typeof dataObject === "string") return dataObject;
    // If it's a language object, return the current language or fallback to English
    return dataObject[currentLang] || dataObject["en"] || "";
  };

  return { getLocalized, currentLang };
};
