
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createCourse(formData: FormData) {
    const supabase = await createClient()

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const instructor = formData.get('instructor') as string
    const cover_image = formData.get('cover_image') as string
    const is_free = formData.get('is_free') === 'on'

    const { error } = await supabase.from('courses').insert({
        title,
        description,
        instructor,
        cover_image,
        is_free,
        required_role: is_free ? 'guest' : 'member'
    })

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/admin/courses')
    revalidatePath('/courses')
    redirect('/admin/courses')
}

export async function updateCourse(id: string, formData: FormData) {
    const supabase = await createClient()

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const instructor = formData.get('instructor') as string
    const cover_image = formData.get('cover_image') as string
    const is_free = formData.get('is_free') === 'on'

    const { error } = await supabase
        .from('courses')
        .update({
            title,
            description,
            instructor,
            cover_image,
            is_free,
            required_role: is_free ? 'guest' : 'member'
        })
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/admin/courses')
    revalidatePath(`/admin/courses/${id}`)
    revalidatePath('/courses')
    redirect('/admin/courses')
}

export async function deleteCourse(id: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', id)

    if (error) {
        console.error("Delete course error:", error)
        // return { error: error.message } // Removed to satisfy void return type for form action
    }

    revalidatePath('/admin/courses')
    revalidatePath('/courses')
}
