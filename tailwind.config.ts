import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontSize: {
        // Tipografía pensada para adulto mayor con disartria.
        body: ["22px", { lineHeight: "1.5" }],
        prompt: ["32px", { lineHeight: "1.4" }],
        word: ["72px", { lineHeight: "1.1", letterSpacing: "0.04em" }],
      },
      colors: {
        // Colores con alto contraste y calmados (sin rojo de error).
        ink: "#0E1116",
        paper: "#FAFAF7",
        primary: "#1F7A3A",      // verde acción positiva
        primarySoft: "#E8F5EC",
        secondary: "#1E5BB8",    // azul alterno
        soft: "#EEF2F7",
        muted: "#5B6470",
        accent: "#F5C451",       // amarillo cálido para celebraciones
      },
      boxShadow: {
        big: "0 8px 24px rgba(14, 17, 22, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
