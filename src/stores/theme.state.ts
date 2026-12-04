import { create } from "zustand"
import { persist } from "zustand/middleware"

interface ThemeState {
  theme: "light" | "dark"
  toggleTheme: () => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: "light",
      toggleTheme: () => set(({ theme }) => ({ theme: theme === "dark" ? "light" : "dark" })),
    }),
    {
      name: "theme",
      partialize: ({ theme }) => ({ theme }),
    }
  )
)
