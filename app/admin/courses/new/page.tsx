
'use client'

import { createCourse } from '../actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { useState } from 'react'
import Link from 'next/link'

export default function NewCoursePage() {
    const [isLoading, setIsLoading] = useState(false)

    // A simple client-wrapper to handle loading state
    const handleSubmit = async (formData: FormData) => {
        setIsLoading(true)
        await createCourse(formData)
        // Redirect happens in server action
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">สร้างคอร์สใหม่</h2>
                <Link href="/admin/courses">
                    <Button variant="ghost">ยกเลิก</Button>
                </Link>
            </div>

            <form action={handleSubmit} className="space-y-6 bg-card p-6 rounded-lg border shadow-sm">
                <div className="space-y-2">
                    <Label htmlFor="title">ชื่อคอร์ส</Label>
                    <Input id="title" name="title" placeholder="เช่น AI Fundamentals" required />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="description">รายละเอียด</Label>
                    <Textarea id="description" name="description" placeholder="คอร์สนี้สอนเกี่ยวกับอะไร?" rows={4} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="instructor">ผู้สอน</Label>
                    <Input id="instructor" name="instructor" placeholder="เช่น อาจารย์สมชาย" />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="cover_image">URL รูปภาพปก</Label>
                    <Input id="cover_image" name="cover_image" placeholder="https://..." />
                    <p className="text-xs text-muted-foreground">ใส่ลิงก์รูปภาพโดยตรง</p>
                </div>

                <div className="flex items-center space-x-2">
                    <Switch id="is_free" name="is_free" />
                    <Label htmlFor="is_free">คอร์สฟรี?</Label>
                </div>

                <Button type="submit" className="w-full bg-brand-gradient text-white" disabled={isLoading}>
                    {isLoading ? 'กำลังสร้าง...' : 'สร้างคอร์ส'}
                </Button>
            </form>
        </div>
    )
}
