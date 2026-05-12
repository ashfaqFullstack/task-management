import { supabase } from './client'
import type { User } from '@supabase/supabase-js'

export async function registerWithEmail(email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
    })

    if (error) {
        throw error
    }

    return data
}

export async function loginWithEmail(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        throw error
    }

    return data.user
}

export async function logout() {
    const { error } = await supabase.auth.signOut()
    if (error) {
        throw error
    }
}

export async function sendPasswordReset(email: string) {
    const resetRedirectUrl = process.env.NEXT_PUBLIC_SITE_URL
        ? `${process.env.NEXT_PUBLIC_SITE_URL}/reset-password`
        : `${window.location.origin}/reset-password`

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: resetRedirectUrl,
    })

    if (error) {
        throw error
    }
}

export function subscribeAuthState(callback: (user: User | null) => void) {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        callback(session?.user ?? null)
    })

    return subscription
}