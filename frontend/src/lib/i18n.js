// Bahasa antarmuka: Inggris sebagai default, Indonesia lewat toggle.
import { useSyncExternalStore } from "react";

const KEY = "meetmind_lang";
const listeners = new Set();

const stored = () => {
  try {
    return localStorage.getItem(KEY) === "id" ? "id" : "en";
  } catch {
    return "en";
  }
};
let language = stored();

const apply = () => {
  if (typeof document !== "undefined") document.documentElement.lang = language;
};
apply();

export const getLang = () => language;
export const tr = (english, indonesian) => (language === "id" ? indonesian : english);
export const locale = () => (language === "id" ? "id-ID" : "en-US");

export function setLang(next) {
  language = next === "id" ? "id" : "en";
  try {
    localStorage.setItem(KEY, language);
  } catch {
    // penyimpanan diblokir: pilihan tetap berlaku sampai halaman ditutup
  }
  apply();
  listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useLang = () => useSyncExternalStore(subscribe, getLang);
