import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ProgramEditForm } from './form'

export default async function EditProgramPage({ params }: { params: { id: string } }) {
    const { id } = await params
    const supabase = await createClient()

    const { data: program, error } = await supabase
        .from('programs')
        .select('*')
        .eq('id', id)
        .single()

    if (error || !program) {
        notFound()
    }

    return (
        <div className="max-w-2xl mx-auto">
            <ProgramEditForm program={program} />
        </div>
    )
}
