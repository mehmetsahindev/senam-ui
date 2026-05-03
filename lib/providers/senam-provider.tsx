import * as React from "react"

type SenamProviderProps = {
  children: React.ReactNode
}

type SenamProviderState = {}

const SenamProviderContext = React.createContext<SenamProviderState | undefined>(undefined)

export function SenamProvider({ children, ...props }: SenamProviderProps) {
  const value = React.useMemo(() => ({}), [])

  return (
    <SenamProviderContext.Provider {...props} value={value}>
      {children}
    </SenamProviderContext.Provider>
  )
}

export const useSenam = () => {
  const context = React.useContext(SenamProviderContext)

  if (context === undefined) {
    throw new Error("useSenam must be used within a SenamProvider")
  }

  return context
}
