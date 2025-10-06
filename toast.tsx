import React, { createContext, useContext, useState, useCallback } from 'react'

type Toast = { id: string, type: 'success'|'error'|'info', message: string }

const ToastContext = createContext<any>(null)

export const ToastProvider: React.FC<{children:React.ReactNode}> = ({children})=>{
  const [toasts, setToasts] = useState<Toast[]>([])

  const push = useCallback((t: Omit<Toast,'id'>)=>{
    const id = Math.random().toString(36).slice(2,9)
    const toast = { id, ...t }
    setToasts(s=>[...s, toast])
    setTimeout(()=> setToasts(s=>s.filter(x=>x.id!==id)), 4000)
  },[])

  const remove = useCallback((id:string)=> setToasts(s=>s.filter(t=>t.id!==id)),[])

  return (
    <ToastContext.Provider value={{push, remove}}>
      {children}
      <div className="fixed right-4 top-4 flex flex-col gap-2 z-50">
        {toasts.map(t=> (
          <div key={t.id} className={`p-3 rounded shadow text-white ${t.type==='success'?'bg-emerald-500': t.type==='error'?'bg-red-500':'bg-slate-600'}`}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = ()=>{
  const ctx = useContext(ToastContext)
  if(!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
