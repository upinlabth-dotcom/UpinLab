'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createProgram(formData: FormData) {
    const supabase = await createClient()

    const name = formData.get('name') as string
    const description = formData.get('description') as string
    const version = formData.get('version') as string
    const download_url = formData.get('download_url') as string
    const required_role = formData.get('required_role') as string || 'diamond'

    const { error } = await supabase.from('programs').insert({
        name,
        description,
        version,
        download_url,
        required_role,
    })

    if (error) {
        console.error('Error creating program:', error)
        return { error: error.message }
    }

    revalidatePath('/admin/programs')
    redirect('/admin/programs')
}

export async function updateProgram(id: string, formData: FormData) {
    const supabase = await createClient()

    const name = formData.get('name') as string
    const description = formData.get('description') as string
    const version = formData.get('version') as string
    const download_url = formData.get('download_url') as string
    const required_role = formData.get('required_role') as string || 'diamond'

    const { error } = await supabase
        .from('programs')
        .update({
            name,
            description,
            version,
            download_url,
            required_role,
        })
        .eq('id', id)

    if (error) {
        console.error('Error updating program:', error)
        return { error: error.message }
    }

    revalidatePath('/admin/programs')
    redirect('/admin/programs')
}

export async function deleteProgram(id: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('programs')
        .delete()
        .eq('id', id)

    if (error) {
        console.error('Error deleting program:', error)
    }

    revalidatePath('/admin/programs')
}
