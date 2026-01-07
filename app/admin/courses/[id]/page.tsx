import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import EditCourseForm from './form'

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createClient()

    const { data: course } = await supabase
        .from('courses')
        .select('*')
        .eq('id', id)
        .single()

    if (!course) {
        redirect('/admin/courses')
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="text-2xl font-bold">แก้ไขคอร์ส</h2>
            <EditCourseForm course={course} />
        </div>
    )
}
