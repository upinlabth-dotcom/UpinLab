'use client'

import { updateCourse } from '../actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { useState } from 'react'
import Link from 'next/link'

export default function EditCourseForm({ course }: { course: any }) {
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (formData: FormData) => {
        setIsLoading(true)
        await updateCourse(course.id, formData)
    }

    return (
        <form action={handleSubmit} className="space-y-6 bg-card p-6 rounded-lg border shadow-sm">
            <div className="space-y-2">
                <Label htmlFor="title">ชื่อคอร์ส</Label>
                <Input id="title" name="title" defaultValue={course.title} required />
            </div>

            <div className="space-y-2">
                <Label htmlFor="description">รายละเอียด</Label>
                <Textarea id="description" name="description" defaultValue={course.description} rows={4} />
            </div>

            <div className="space-y-2">
                <Label htmlFor="instructor">ผู้สอน</Label>
                <Input id="instructor" name="instructor" defaultValue={course.instructor} />
            </div>

            <div className="space-y-2">
                <Label htmlFor="cover_image">URL รูปภาพปก</Label>
                <Input id="cover_image" name="cover_image" defaultValue={course.cover_image} />
                <p className="text-xs text-muted-foreground">ใส่ลิงก์รูปภาพโดยตรง (สำหรับเวอร์ชัน Demo)</p>
            </div>

            <div className="flex items-center space-x-2">
                <Switch id="is_free" name="is_free" defaultChecked={course.is_free} />
                <Label htmlFor="is_free">คอร์สฟรี?</Label>
            </div>

            <div className="flex gap-4">
                <Button type="submit" className="flex-1 bg-brand-gradient text-white" disabled={isLoading}>
                    {isLoading ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
                </Button>
                <Link href="/admin/courses" className="flex-1">
                    <Button variant="outline" type="button" className="w-full">ยกเลิก</Button>
                </Link>
            </div>
        </form>
    )
}
