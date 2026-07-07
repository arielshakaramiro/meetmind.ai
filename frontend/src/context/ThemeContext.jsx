import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(
    () =>localStorage.getItem("aes_theme") || "light"
  );

  useEffect(() =>{
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    localStorage.setItem("aes_theme", theme);
  }, [theme]);

  const toggle = () =>setTheme((t) =>(t === "dark"? "light": "dark"));

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () =>useContext(ThemeContext);
