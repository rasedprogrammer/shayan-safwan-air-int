import { Toaster as Sonner } from "sonner"
import { useTheme } from "@/context/ThemeContext"

export function Toaster(props) {
  const { theme } = useTheme()
  return <Sonner theme={theme} richColors position="top-right" {...props} />
}
