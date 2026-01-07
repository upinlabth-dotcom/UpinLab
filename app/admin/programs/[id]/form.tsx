'use client'

import { updateProgram } from '../actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useState } from 'react'
import Link from 'next/link'

interface Program {
    id: string
    name: string
    description: string | null
    version: string | null
    download_url: string | null
    required_role: string | null
}

export function ProgramEditForm({ program }: { program: Program }) {
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (formData: FormData) => {
        setIsLoading(true)
        await updateProgram(program.id, formData)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">แก้ไข Program</h2>
                <Link href="/admin/programs">
                    <Button variant="ghost">ยกเลิก</Button>
                </Link>
            </div>

            <form action={handleSubmit} className="space-y-6 bg-card p-6 rounded-lg border shadow-sm">
                <div className="space-y-2">
                    <Label htmlFor="name">ชื่อ Program</Label>
                    <Input id="name" name="name" defaultValue={program.name} required />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="description">รายละเอียด</Label>
                    <Textarea id="description" name="description" defaultValue={program.description || ''} rows={4} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="version">Version</Label>
                        <Input id="version" name="version" defaultValue={program.version || '1.0.0'} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="required_role">สิทธิ์เข้าถึง</Label>
                        <select
                            id="required_role"
                            name="required_role"
                            className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                            defaultValue={program.required_role || 'diamond'}
                        >
                            <option value="member">Member</option>
                            <option value="diamond">Diamond</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="download_url">Download URL</Label>
                    <Input id="download_url" name="download_url" defaultValue={program.download_url || ''} />
                </div>

                <Button type="submit" className="w-full bg-brand-gradient text-white" disabled={isLoading}>
                    {isLoading ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
                </Button>
            </form>
        </div>
    )
}
