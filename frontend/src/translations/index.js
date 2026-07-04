import en from "./en.json";
import hi from "./hi.json";
import te from "./te.json";

const translations = { English: en, Hindi: hi, Telugu: te };

export function t(language, key) {
  return translations[language]?.[key] || translations.English[key] || key;
}
