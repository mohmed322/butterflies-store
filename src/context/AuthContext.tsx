import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Profile } from '../types'

interface AuthContextValue {
  session: Session | null
  user: User | null
  profile: Profile | null
  isAdmin: boolean
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: string | null; profile: Profile | null }>
  signUp: (params: {
    email: string
    password: string
    fullName: string
    phone: string
  }) => Promise<{ error: string | null; needsEmailConfirmation: boolean }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<Profile | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchProfile = useCallback(async (userId: string): Promise<Profile | null> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, phone, email, role, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle()

    if (error) {
      console.error('Failed to fetch profile:', error.message)
      return null
    }
    return (data as Profile) ?? null
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!user) return null
    const p = await fetchProfile(user.id)
    setProfile(p)
    return p
  }, [user, fetchProfile])

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return
      const currentSession = data.session
      setSession(currentSession)
      setUser(currentSession?.user ?? null)
      if (currentSession?.user) {
        const p = await fetchProfile(currentSession.user.id)
        if (active) setProfile(p)
      } else {
        setProfile(null)
      }
      if (active) setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!active) return
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      if (nextSession?.user) {
        const p = await fetchProfile(nextSession.user.id)
        if (active) setProfile(p)
      } else {
        setProfile(null)
      }
      if (active) setLoading(false)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [fetchProfile])

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (error) {
        const msg =
          error.message.includes('Invalid login credentials')
            ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
            : error.message.includes('Email not confirmed')
              ? 'يرجى تأكيد بريدك الإلكتروني أولاً من الرسالة المرسلة لك'
              : 'تعذر تسجيل الدخول، حاول مرة أخرى'
        return { error: msg, profile: null }
      }

      let loadedProfile: Profile | null = null
      if (data.user) {
        loadedProfile = await fetchProfile(data.user.id)
        setProfile(loadedProfile)
      }
      return { error: null, profile: loadedProfile }
    },
    [fetchProfile]
  )

  const signUp = useCallback(
    async ({
      email,
      password,
      fullName,
      phone,
    }: {
      email: string
      password: string
      fullName: string
      phone: string
    }) => {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
          },
        },
      })
      if (error) {
        const msg =
          error.message.includes('already registered')
            ? 'هذا البريد الإلكتروني مسجل بالفعل، يمكنك تسجيل الدخول'
            : error.message.includes('Password')
              ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'
              : error.message
        return { error: msg, needsEmailConfirmation: false }
      }
      const needsEmailConfirmation = !data.session
      return { error: null, needsEmailConfirmation }
    },
    []
  )

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setSession(null)
    setUser(null)
    setProfile(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        isAdmin: profile?.role === 'admin',
        loading,
        signIn,
        signUp,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
