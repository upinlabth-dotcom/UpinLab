'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export interface ApplicationData {
    bio: string
    expertise: string[]
    experience: string
    motivation: string
    portfolio_url?: string
    social_links?: {
        facebook?: string
        youtube?: string
        twitter?: string
        website?: string
    }
}

export async function submitInstructorApplication(data: ApplicationData) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { success: false, error: 'กรุณาเข้าสู่ระบบ' }
    }

    // Check if user already has a pending or approved application
    const { data: existingApp } = await supabase
        .from('instructor_applications')
        .select('id, status')
        .eq('user_id', user.id)
        .in('status', ['pending', 'approved', 'under_review'])
        .single()

    if (existingApp) {
        if (existingApp.status === 'approved') {
            return { success: false, error: 'คุณเป็น Instructor แล้ว' }
        }
        return { success: false, error: 'คุณมีใบสมัครที่รอพิจารณาอยู่แล้ว' }
    }

    // Check if user is already an instructor
    const { data: instructorProfile } = await supabase
        .from('instructor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (instructorProfile) {
        return { success: false, error: 'คุณเป็น Instructor แล้ว' }
    }

    // Create application
    const { error } = await supabase
        .from('instructor_applications')
        .insert({
            user_id: user.id,
            bio: data.bio,
            expertise: data.expertise,
            experience: data.experience,
            motivation: data.motivation,
            portfolio_url: data.portfolio_url || null,
            social_links: data.social_links || {},
            status: 'pending'
        })

    if (error) {
        console.error('Error submitting application:', error)
        return { success: false, error: 'เกิดข้อผิดพลาดในการส่งใบสมัคร' }
    }

    revalidatePath('/dashboard/become-instructor')
    return { success: true }
}

export async function getMyApplication() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data } = await supabase
        .from('instructor_applications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

    return data
}

export async function getMyInstructorProfile() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data } = await supabase
        .from('instructor_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()

    return data
}
