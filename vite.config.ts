import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import path from "path"
import { defineConfig } from "vite"
import dts from "vite-plugin-dts"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), dts({ include: ["lib"], tsconfigPath: "./tsconfig.app.json" })],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./lib"),
    },
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, "lib/index.ts"),
      name: "SenamUI",
      fileName: (format) => `senam-ui.${format}.js`,
    },
    rollupOptions: {
      external: ["react", "react-dom"],
    },
  },
})
