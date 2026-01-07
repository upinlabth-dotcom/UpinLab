'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function login(formData: FormData) {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/', 'layout')
    redirect('/dashboard')
}

export async function signup(formData: FormData) {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            emailRedirectTo: `${siteUrl}/api/auth/callback`,
        },
    })

    if (error) {
        // Check for user already exists error
        if (error.message.includes('already registered')) {
            return { error: 'อีเมลนี้ถูกใช้งานแล้ว กรุณาเข้าสู่ระบบแทน' }
        }
        return { error: error.message }
    }

    // If session exists, user is logged in (email confirmation disabled in Supabase)
    if (data.session) {
        revalidatePath('/', 'layout')
        redirect('/dashboard')
    }

    // Check if user exists and identities is empty - this means user already exists
    if (data.user && data.user.identities && data.user.identities.length === 0) {
        return { error: 'อีเมลนี้ถูกใช้งานแล้ว กรุณาเข้าสู่ระบบแทน' }
    }

    // If no session but user was created, try to sign in directly
    // (for cases where email confirmation is disabled but session wasn't returned)
    if (data.user && !data.session) {
        const { data: signInData } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (signInData?.session) {
            revalidatePath('/', 'layout')
            redirect('/dashboard')
        }
    }

    // Email confirmation required - show message to user
    return {
        success: true,
        requiresConfirmation: true,
        message: '✅ สมัครสำเร็จ! กรุณาตรวจสอบอีเมลเพื่อยืนยันตัวตน แล้วคลิกลิงก์ในอีเมล'
    }
}




