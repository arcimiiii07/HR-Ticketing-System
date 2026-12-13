import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [profileState, setProfileState] = useState({ userId: null, data: null, error: null })
  const suppressSessionRef = useRef(false)

  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setAuthReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, s) => {
      if (suppressSessionRef.current) return
      setSession(s)
      setAuthReady(true)
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  const userId = session?.user?.id ?? null

  useEffect(() => {
    if (!userId) {
      setProfileState({ userId: null, data: null, error: null })
      return
    }
    let active = true
    supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
      .then(
        ({ data, error }) => {
          if (!active) return
          setProfileState({ userId, data: data ?? null, error: error?.message ?? null })
        },
        (err) => {
          if (!active) return
          setProfileState({ userId, data: null, error: err?.message || 'Failed to load profile.' })
        }
      )
    return () => {
      active = false
    }
  }, [userId])

  const profile = profileState.userId === userId ? profileState.data : null
  const profileError = profileState.userId === userId ? profileState.error : null
  const loading = !authReady || (Boolean(userId) && profileState.userId !== userId)

  const signIn = async (email, password) => {
    const res = await supabase.auth.signInWithPassword({ email, password })
    if (res.data?.session) {
      setSession(res.data.session)
      setAuthReady(true)
    }
    return res
  }

  const signUp = async (email, password, fullName, department) => {
    suppressSessionRef.current = true
    try {
      const res = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, department } },
      })
      if (res.data?.session) {
        await supabase.auth.signOut()
      }
      return res
    } finally {
      suppressSessionRef.current = false
    }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setSession(null)
    setProfileState({ userId: null, data: null, error: null })
  }

  return (
    <AuthContext.Provider value={{ session, profile, profileError, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}
