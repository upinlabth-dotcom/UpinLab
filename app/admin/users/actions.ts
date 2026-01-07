'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateUserRole(userId: string, newRole: string) {
    const supabase = await createClient()

    // Check if current user is super_admin
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profile?.role !== 'super_admin') {
        return { error: 'Only Super Admin can change roles' }
    }

    // Update the target user's role
    const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/admin/users')
    return { success: true }
}

export async function updateUserProfile(
    userId: string,
    data: {
        role?: string
        membership_expires_at?: string | null
    }
) {
    const supabase = await createClient()

    // Check if current user is super_admin
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profile?.role !== 'super_admin') {
        return { error: 'Only Super Admin can edit users' }
    }

    // Prevent editing super_admin
    const { data: targetUser } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single()

    if (targetUser?.role === 'super_admin') {
        return { error: 'Cannot edit Super Admin' }
    }

    // Update the user profile
    const { error } = await supabase
        .from('profiles')
        .update(data)
        .eq('id', userId)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/admin/users')
    return { success: true }
}
