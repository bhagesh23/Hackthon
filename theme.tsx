import React, { createContext, useContext, useEffect, useState } from 'react'

type Theme = 'light'|'dark'|'impact'

const ThemeContext = createContext<{theme:Theme,setTheme:(t:Theme)=>void} | undefined>(undefined)

export const ThemeProvider: React.FC<{children:React.ReactNode}> = ({children})=>{
  const [theme, setTheme] = useState<Theme>(()=> (localStorage.getItem('theme') as Theme) || 'light')
  useEffect(()=>{
    localStorage.setItem('theme', theme)
    document.documentElement.setAttribute('data-theme', theme)
  },[theme])
  return <ThemeContext.Provider value={{theme, setTheme}}>{children}</ThemeContext.Provider>
}

export const useTheme = ()=>{
  const ctx = useContext(ThemeContext)
  if(!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}
