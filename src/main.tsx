//import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "./App.tsx"
import { useThemeStore } from "./stores/theme.state.ts"
import "./css/main.css"

document.documentElement.dataset.theme = useThemeStore.getState().theme
const unsubscribeTheme = useThemeStore.subscribe(({ theme }) => {
  document.documentElement.dataset.theme = theme
})
if (import.meta.hot) import.meta.hot.dispose(unsubscribeTheme)

createRoot(document.getElementById("root")!).render(
  //<StrictMode>
  <App />
  //</StrictMode>
)
