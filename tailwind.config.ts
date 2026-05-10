import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#f4f7fb",
        "void": "#030509",
        panel: "#080c13",
        muted: "#9aa8b8",
        sea: "#5fc7ff",
        ember: "#ffbd5a",
        bloom: "#ca8dff",
        zoan: "#4fd489",
      },
    },
  },
  plugins: [],
};

export default config;
