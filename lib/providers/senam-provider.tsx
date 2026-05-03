import * as React from "react"

type Theme = "dark" | "light" | "system"
type ResolvedTheme = "dark" | "light"

type SenamProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  themeStorageKey?: string
  disableTransitionOnThemeChange?: boolean
}

type SenamProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const COLOR_SCHEME_QUERY = "(prefers-color-scheme: dark)"
const THEME_VALUES: Theme[] = ["dark", "light", "system"]

const SenamProviderContext = React.createContext<SenamProviderState | undefined>(undefined)

function isTheme(value: string | null): value is Theme {
  if (value === null) return false
  return THEME_VALUES.includes(value as Theme)
}

function getSystemTheme(): ResolvedTheme {
  return window.matchMedia(COLOR_SCHEME_QUERY).matches ? "dark" : "light"
}

function disableTransitionsTemporarily() {
  const style = document.createElement("style")
  style.appendChild(document.createTextNode("*,*::before,*::after{-webkit-transition:none!important;transition:none!important}"))
  document.head.appendChild(style)

  return () => {
    window.getComputedStyle(document.body)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        style.remove()
      })
    })
  }
}

export function SenamProvider({
  children,
  defaultTheme = "system",
  themeStorageKey = "senam-ui-theme",
  disableTransitionOnThemeChange = true,
  ...props
}: SenamProviderProps) {
  const [theme, setThemeState] = React.useState<Theme>(() => {
    const stored = localStorage.getItem(themeStorageKey)
    return isTheme(stored) ? stored : defaultTheme
  })

  const setTheme = React.useCallback(
    (nextTheme: Theme) => {
      localStorage.setItem(themeStorageKey, nextTheme)
      setThemeState(nextTheme)
    },
    [themeStorageKey]
  )

  const applyTheme = React.useCallback(
    (nextTheme: Theme) => {
      const root = document.documentElement
      const resolved = nextTheme === "system" ? getSystemTheme() : nextTheme

      const restore = disableTransitionOnThemeChange ? disableTransitionsTemporarily() : null

      root.classList.remove("light", "dark")
      root.classList.add(resolved)

      restore?.()
    },
    [disableTransitionOnThemeChange]
  )

  React.useEffect(() => {
    applyTheme(theme)

    if (theme !== "system") return

    const media = window.matchMedia(COLOR_SCHEME_QUERY)
    const handler = () => applyTheme("system")

    media.addEventListener("change", handler)
    return () => media.removeEventListener("change", handler)
  }, [theme, applyTheme])

  React.useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key !== themeStorageKey) return
      if (isTheme(e.newValue)) {
        setThemeState(e.newValue)
      } else {
        setThemeState(defaultTheme)
      }
    }

    window.addEventListener("storage", handler)
    return () => window.removeEventListener("storage", handler)
  }, [themeStorageKey, defaultTheme])

  const value = React.useMemo(() => ({ theme, setTheme }), [theme, setTheme])

  return (
    <SenamProviderContext.Provider value={value} {...props}>
      {children}
    </SenamProviderContext.Provider>
  )
}

export const useSenam = () => {
  const context = React.useContext(SenamProviderContext)

  if (!context) {
    throw new Error("useSenam must be used within SenamProvider")
  }

  return context
}
