import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

type Role = 'student' | 'hod' | 'admin' | null

type AuthContextType = {
  role: Role
  userEmail: string | null
  loading: boolean
  signIn: (email:string, password:string, intendedRole?: Role)=>Promise<{error?:any}>
  signOut: ()=>Promise<void>
}

const HOD_DOMAIN = '@impact.ac.in'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{children:React.ReactNode}> = ({children})=>{
  const [role, setRole] = useState<Role>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    // check active session
    const session = supabase.auth.getSession().then(res => {
      const s = (res as any).data?.session
      if(s?.user?.email){
        const email:string = s.user.email
        setUserEmail(email)
        // determine role by email metadata or domain
        if(email.endsWith(HOD_DOMAIN)) setRole('hod')
        else setRole('student')
      }
      setLoading(false)
    }).catch(()=> setLoading(false))

    const { data: listener } = supabase.auth.onAuthStateChange((event, session)=>{
      if(session?.user?.email){
        const email = session.user.email
        setUserEmail(email)
        if(email.endsWith(HOD_DOMAIN)) setRole('hod')
        else setRole('student')
      } else {
        setUserEmail(null)
        setRole(null)
      }
      setLoading(false)
    })

    return ()=>{
      listener?.subscription?.unsubscribe?.()
    }
  },[])

  const signIn = async (email:string, password:string, intendedRole?: Role)=>{
    setLoading(true)
    const { data, error } = await supabase.auth.signInWithPassword({email, password})
    if(error){ setLoading(false); return { error } }
    const userEmail = data.user?.email || null
    setUserEmail(userEmail)
    // role resolution: HOD domain override, otherwise use intendedRole or student
    if(userEmail?.endsWith(HOD_DOMAIN)) setRole('hod')
    else if(intendedRole) setRole(intendedRole)
    else setRole('student')
    setLoading(false)
    return { }
  }

  const signOut = async ()=>{
    await supabase.auth.signOut()
    setRole(null)
    setUserEmail(null)
  }

  return <AuthContext.Provider value={{role, userEmail, loading, signIn, signOut}}>{children}</AuthContext.Provider>
}

export const useAuth = ()=>{
  const ctx = useContext(AuthContext)
  if(!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
