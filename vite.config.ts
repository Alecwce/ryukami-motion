import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: {
    port: 4175,
    host: "127.0.0.1",
  },
  preview: {
    port: 4175,
    host: "127.0.0.1",
  },
  build: {
    target: "es2022",
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "three", test: /node_modules\/three\// },
            { name: "motion", test: /node_modules\/(motion|lenis)\// },
          ],
        },
      },
    },
  },
});
