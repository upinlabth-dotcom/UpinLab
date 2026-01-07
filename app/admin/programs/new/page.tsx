'use client'

import { createProgram } from '../actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useState } from 'react'
import Link from 'next/link'

export default function NewProgramPage() {
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (formData: FormData) => {
        setIsLoading(true)
        await createProgram(formData)
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">สร้าง Program ใหม่</h2>
                <Link href="/admin/programs">
                    <Button variant="ghost">ยกเลิก</Button>
                </Link>
            </div>

            <form action={handleSubmit} className="space-y-6 bg-card p-6 rounded-lg border shadow-sm">
                <div className="space-y-2">
                    <Label htmlFor="name">ชื่อ Program</Label>
                    <Input id="name" name="name" placeholder="เช่น AI Assistant Tool" required />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="description">รายละเอียด</Label>
                    <Textarea id="description" name="description" placeholder="Program นี้ใช้ทำอะไร?" rows={4} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="version">Version</Label>
                        <Input id="version" name="version" placeholder="1.0.0" defaultValue="1.0.0" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="required_role">สิทธิ์เข้าถึง</Label>
                        <select
                            id="required_role"
                            name="required_role"
                            className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                            defaultValue="diamond"
                        >
                            <option value="member">Member</option>
                            <option value="diamond">Diamond</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="download_url">Download URL</Label>
                    <Input id="download_url" name="download_url" placeholder="https://..." />
                    <p className="text-xs text-muted-foreground">ลิงก์สำหรับดาวน์โหลด (เช่น GitHub Releases, Google Drive)</p>
                </div>

                <Button type="submit" className="w-full bg-brand-gradient text-white" disabled={isLoading}>
                    {isLoading ? 'กำลังสร้าง...' : 'สร้าง Program'}
                </Button>
            </form>
        </div>
    )
}
