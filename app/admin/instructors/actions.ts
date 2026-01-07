'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateApplicationStatus(
    applicationId: string,
    status: 'approved' | 'rejected' | 'under_review' | 'pending' | 'request_edit',
    adminNote?: string
) {
    const supabase = await createClient()

    // Verify admin
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { success: false, error: 'ไม่ได้เข้าสู่ระบบ' }
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (!profile || !['admin', 'super_admin'].includes(profile.role)) {
        return { success: false, error: 'ไม่มีสิทธิ์ดำเนินการ' }
    }

    // Get application
    const { data: application } = await supabase
        .from('instructor_applications')
        .select('*, user_id')
        .eq('id', applicationId)
        .single()

    if (!application) {
        return { success: false, error: 'ไม่พบใบสมัคร' }
    }

    // Update application
    const { error: updateError } = await supabase
        .from('instructor_applications')
        .update({
            status,
            admin_note: adminNote || null,
            reviewed_by: user.id,
            reviewed_at: new Date().toISOString()
        })
        .eq('id', applicationId)

    if (updateError) {
        console.error('Error updating application:', updateError)
        return { success: false, error: 'เกิดข้อผิดพลาดในการอัพเดทสถานะ' }
    }

    // Create notification for user
    const notificationData = {
        user_id: application.user_id,
        type: 'system',
        title: status === 'approved'
            ? 'ยินดีด้วย! คุณได้เป็น Instructor แล้ว'
            : status === 'rejected'
            ? 'ใบสมัคร Instructor ไม่ผ่านการพิจารณา'
            : `สถานะใบสมัคร Instructor: ${status}`,
        message: status === 'approved'
            ? 'ใบสมัครของคุณได้รับการอนุมัติแล้ว คุณสามารถเริ่มสร้างคอร์สได้เลย!'
            : status === 'rejected'
            ? adminNote || 'ขออภัย ใบสมัครของคุณไม่ผ่านเกณฑ์ในครั้งนี้ สามารถสมัครใหม่ได้อีกครั้ง'
            : adminNote || `สถานะใบสมัครของคุณถูกอัพเดทเป็น: ${status}`,
        data: { status, admin_note: adminNote }
    }

    await supabase.from('notifications').insert(notificationData)

    // If approved, create instructor profile and assign role
    if (status === 'approved') {
        // Create instructor profile
        const { error: profileError } = await supabase
            .from('instructor_profiles')
            .insert({
                user_id: application.user_id,
                bio: application.bio,
                expertise: application.expertise,
                experience: application.experience,
                social_links: application.social_links || {},
                status: 'active'
            })

        if (profileError) {
            console.error('Error creating instructor profile:', profileError)
            // Rollback application status
            await supabase
                .from('instructor_applications')
                .update({ status: 'pending', admin_note: 'เกิดข้อผิดพลาดในการสร้างโปรไฟล์' })
                .eq('id', applicationId)
            return { success: false, error: 'เกิดข้อผิดพลาดในการสร้างโปรไฟล์ Instructor' }
        }

        // Get instructor role id
        const { data: instructorRole } = await supabase
            .from('roles')
            .select('id')
            .eq('name', 'instructor')
            .single()

        if (instructorRole) {
            // Assign instructor role
            await supabase
                .from('user_roles')
                .insert({
                    user_id: application.user_id,
                    role_id: instructorRole.id,
                    assigned_by: user.id
                })
        }
    }

    revalidatePath('/admin/instructors')
    return { success: true }
}

export async function getInstructorApplications(status?: string) {
    const supabase = await createClient()

    let query = supabase
        .from('instructor_applications')
        .select(`
            *,
            profiles:user_id (
                id,
                email,
                full_name,
                avatar_url,
                role
            )
        `)
        .order('created_at', { ascending: false })

    if (status && status !== 'all') {
        query = query.eq('status', status)
    }

    const { data, error } = await query

    if (error) {
        console.error('Error fetching applications:', error)
        return []
    }

    return data || []
}

export async function getInstructorProfiles() {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('instructor_profiles')
        .select(`
            *,
            profiles:user_id (
                id,
                email,
                full_name,
                avatar_url
            )
        `)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching instructor profiles:', error)
        return []
    }

    return data || []
}

export async function updateInstructorProfile(
    profileId: string,
    data: {
        status?: 'active' | 'inactive' | 'suspended'
        bio?: string
        expertise?: string[]
    }
) {
    const supabase = await createClient()

    // Verify admin
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { success: false, error: 'ไม่ได้เข้าสู่ระบบ' }
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (!profile || !['admin', 'super_admin'].includes(profile.role)) {
        return { success: false, error: 'ไม่มีสิทธิ์ดำเนินการ' }
    }

    const { error } = await supabase
        .from('instructor_profiles')
        .update(data)
        .eq('id', profileId)

    if (error) {
        console.error('Error updating instructor profile:', error)
        return { success: false, error: 'เกิดข้อผิดพลาด' }
    }

    revalidatePath('/admin/instructors')
    return { success: true }
}

export async function deleteInstructorProfile(profileId: string) {
    const supabase = await createClient()

    // Verify admin
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { success: false, error: 'ไม่ได้เข้าสู่ระบบ' }
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (!profile || profile.role !== 'super_admin') {
        return { success: false, error: 'เฉพาะ Super Admin เท่านั้น' }
    }

    // Get instructor profile to get user_id
    const { data: instructorProfile } = await supabase
        .from('instructor_profiles')
        .select('user_id')
        .eq('id', profileId)
        .single()

    if (!instructorProfile) {
        return { success: false, error: 'ไม่พบโปรไฟล์' }
    }

    // Delete instructor profile
    const { error } = await supabase
        .from('instructor_profiles')
        .delete()
        .eq('id', profileId)

    if (error) {
        console.error('Error deleting instructor profile:', error)
        return { success: false, error: 'เกิดข้อผิดพลาด' }
    }

    // Remove instructor role from user_roles
    const { data: instructorRole } = await supabase
        .from('roles')
        .select('id')
        .eq('name', 'instructor')
        .single()

    if (instructorRole) {
        await supabase
            .from('user_roles')
            .delete()
            .eq('user_id', instructorProfile.user_id)
            .eq('role_id', instructorRole.id)
    }

    revalidatePath('/admin/instructors')
    return { success: true }
}
