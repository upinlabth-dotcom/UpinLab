'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Globe, Lock, Loader2 } from 'lucide-react'
import { toggleCourseStatus } from '@/app/dashboard/instructor/courses/actions'
import { toast } from 'sonner'

interface PublishToggleButtonProps {
    courseId: string
    currentStatus: string
}

export default function PublishToggleButton({ courseId, currentStatus }: PublishToggleButtonProps) {
    const [loading, setLoading] = useState(false)
    const [status, setStatus] = useState(currentStatus)

    const isPublished = status === 'published'

    async function handleToggle() {
        setLoading(true)
        try {
            const result = await toggleCourseStatus(courseId)
            if (result.success) {
                setStatus(result.newStatus!)
                toast.success(result.message)
            } else {
                toast.error(result.error || 'เกิดข้อผิดพลาด')
            }
        } catch (error) {
            toast.error('เกิดข้อผิดพลาด')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Button
            size="sm"
            variant="outline"
            onClick={handleToggle}
            disabled={loading}
            className={`rounded-xl gap-2 ${
                isPublished
                    ? 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300'
                    : 'border-amber-500/30 text-amber-400 hover:bg-amber-500/10 hover:text-amber-300'
            }`}
        >
            {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
            ) : isPublished ? (
                <Globe className="w-4 h-4" />
            ) : (
                <Lock className="w-4 h-4" />
            )}
            {isPublished ? 'เผยแพร่' : 'ส่วนตัว'}
        </Button>
    )
}
