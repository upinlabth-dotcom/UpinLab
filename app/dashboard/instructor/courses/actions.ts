'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createInstructorCourse(formData: FormData) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Unauthorized' }
    }

    // Get instructor profile
    const { data: instructorProfile } = await supabase
        .from('instructor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!instructorProfile) {
        return { error: 'Instructor profile not found' }
    }

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const cover_image = formData.get('cover_image') as string
    const is_free = formData.get('is_free') === 'on'
    const price_thb = parseFloat(formData.get('price_thb') as string) || 0

    // Insert course
    const { data: course, error } = await supabase
        .from('courses')
        .insert({
            title,
            description,
            cover_image: cover_image || null,
            is_free,
            required_role: is_free ? 'guest' : 'member',
            instructor_id: instructorProfile.id,
        })
        .select()
        .single()

    if (error) {
        console.error('Create course error:', error)
        return { error: error.message }
    }

    // Create product entry for the course (for pricing)
    if (course && !is_free && price_thb > 0) {
        await supabase.from('products').insert({
            type: 'course',
            title,
            description,
            cover_image: cover_image || null,
            price_thb,
            price_coin: Math.floor(price_thb * 10), // 1 THB = 10 coins
            course_id: course.id,
            owner_id: user.id,
            status: 'draft',
        })
    }

    revalidatePath('/dashboard/instructor/courses')
    redirect('/dashboard/instructor/courses')
}

export async function updateInstructorCourse(courseId: string, formData: FormData) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Unauthorized' }
    }

    // Get instructor profile
    const { data: instructorProfile } = await supabase
        .from('instructor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!instructorProfile) {
        return { error: 'Instructor profile not found' }
    }

    // Verify ownership
    const { data: existingCourse } = await supabase
        .from('courses')
        .select('id')
        .eq('id', courseId)
        .eq('instructor_id', instructorProfile.id)
        .single()

    if (!existingCourse) {
        return { error: 'Course not found or unauthorized' }
    }

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const cover_image = formData.get('cover_image') as string
    const is_free = formData.get('is_free') === 'on'

    const { error } = await supabase
        .from('courses')
        .update({
            title,
            description,
            cover_image: cover_image || null,
            is_free,
            required_role: is_free ? 'guest' : 'member',
        })
        .eq('id', courseId)

    if (error) {
        console.error('Update course error:', error)
        return { error: error.message }
    }

    revalidatePath('/dashboard/instructor/courses')
    revalidatePath(`/dashboard/instructor/courses/${courseId}`)
    redirect('/dashboard/instructor/courses')
}

export async function deleteInstructorCourse(courseId: string) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Unauthorized' }
    }

    // Get instructor profile
    const { data: instructorProfile } = await supabase
        .from('instructor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!instructorProfile) {
        return { error: 'Instructor profile not found' }
    }

    // Verify ownership and delete
    const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', courseId)
        .eq('instructor_id', instructorProfile.id)

    if (error) {
        console.error('Delete course error:', error)
        return { error: error.message }
    }

    revalidatePath('/dashboard/instructor/courses')
}

// ==================== LESSON ACTIONS ====================

export async function createLesson(courseId: string, data: {
    title: string
    video_url: string
    order_index: number
}) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Unauthorized' }
    }

    // Get instructor profile
    const { data: instructorProfile } = await supabase
        .from('instructor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!instructorProfile) {
        return { error: 'Instructor profile not found' }
    }

    // Verify course ownership
    const { data: course } = await supabase
        .from('courses')
        .select('id')
        .eq('id', courseId)
        .eq('instructor_id', instructorProfile.id)
        .single()

    if (!course) {
        return { error: 'Course not found or unauthorized' }
    }

    const { data: lesson, error } = await supabase
        .from('lessons')
        .insert({
            course_id: courseId,
            title: data.title,
            video_url: data.video_url || null,
            order_index: data.order_index
        })
        .select()
        .single()

    if (error) {
        console.error('Create lesson error:', error)
        return { error: error.message }
    }

    revalidatePath(`/dashboard/instructor/courses/${courseId}`)
    return { success: true, lesson }
}

export async function updateLesson(lessonId: string, courseId: string, data: {
    title: string
    video_url: string
}) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Unauthorized' }
    }

    // Get instructor profile
    const { data: instructorProfile } = await supabase
        .from('instructor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!instructorProfile) {
        return { error: 'Instructor profile not found' }
    }

    // Verify course ownership
    const { data: course } = await supabase
        .from('courses')
        .select('id')
        .eq('id', courseId)
        .eq('instructor_id', instructorProfile.id)
        .single()

    if (!course) {
        return { error: 'Course not found or unauthorized' }
    }

    const { error } = await supabase
        .from('lessons')
        .update({
            title: data.title,
            video_url: data.video_url || null,
        })
        .eq('id', lessonId)
        .eq('course_id', courseId)

    if (error) {
        console.error('Update lesson error:', error)
        return { error: error.message }
    }

    revalidatePath(`/dashboard/instructor/courses/${courseId}`)
    return { success: true }
}

export async function deleteLesson(lessonId: string, courseId: string) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Unauthorized' }
    }

    // Get instructor profile
    const { data: instructorProfile } = await supabase
        .from('instructor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!instructorProfile) {
        return { error: 'Instructor profile not found' }
    }

    // Verify course ownership
    const { data: course } = await supabase
        .from('courses')
        .select('id')
        .eq('id', courseId)
        .eq('instructor_id', instructorProfile.id)
        .single()

    if (!course) {
        return { error: 'Course not found or unauthorized' }
    }

    const { error } = await supabase
        .from('lessons')
        .delete()
        .eq('id', lessonId)
        .eq('course_id', courseId)

    if (error) {
        console.error('Delete lesson error:', error)
        return { error: error.message }
    }

    revalidatePath(`/dashboard/instructor/courses/${courseId}`)
    return { success: true }
}

export async function reorderLessons(courseId: string, lessonOrders: { id: string, order_index: number }[]) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Unauthorized' }
    }

    // Get instructor profile
    const { data: instructorProfile } = await supabase
        .from('instructor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!instructorProfile) {
        return { error: 'Instructor profile not found' }
    }

    // Verify course ownership
    const { data: course } = await supabase
        .from('courses')
        .select('id')
        .eq('id', courseId)
        .eq('instructor_id', instructorProfile.id)
        .single()

    if (!course) {
        return { error: 'Course not found or unauthorized' }
    }

    // Update each lesson's order
    for (const item of lessonOrders) {
        await supabase
            .from('lessons')
            .update({ order_index: item.order_index })
            .eq('id', item.id)
            .eq('course_id', courseId)
    }

    revalidatePath(`/dashboard/instructor/courses/${courseId}`)
    return { success: true }
}

// ==================== PUBLISH TOGGLE ====================

export async function toggleCourseStatus(courseId: string) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { success: false, error: 'กรุณาเข้าสู่ระบบ' }
    }

    // Get instructor profile
    const { data: instructorProfile } = await supabase
        .from('instructor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!instructorProfile) {
        return { success: false, error: 'ไม่พบข้อมูล Instructor' }
    }

    // Get current course status
    const { data: course, error: fetchError } = await supabase
        .from('courses')
        .select('id, status, instructor_id')
        .eq('id', courseId)
        .single()

    if (fetchError || !course) {
        return { success: false, error: 'ไม่พบคอร์สนี้' }
    }

    // Verify ownership
    if (course.instructor_id !== instructorProfile.id) {
        return { success: false, error: 'คุณไม่มีสิทธิ์แก้ไขคอร์สนี้' }
    }

    // Toggle status
    const newStatus = course.status === 'published' ? 'draft' : 'published'

    const { error: updateError } = await supabase
        .from('courses')
        .update({
            status: newStatus,
            updated_at: new Date().toISOString()
        })
        .eq('id', courseId)

    if (updateError) {
        console.error('Update error:', updateError)
        return { success: false, error: 'ไม่สามารถอัปเดตสถานะได้' }
    }

    revalidatePath('/dashboard/instructor/courses')
    revalidatePath(`/dashboard/instructor/courses/${courseId}`)
    revalidatePath('/courses')
    revalidatePath(`/courses/${courseId}`)

    return {
        success: true,
        newStatus,
        message: newStatus === 'published' ? 'เผยแพร่คอร์สแล้ว' : 'เปลี่ยนเป็นส่วนตัวแล้ว'
    }
}
