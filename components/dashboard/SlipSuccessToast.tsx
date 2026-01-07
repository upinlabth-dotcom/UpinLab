'use client'

import { useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { toast } from 'sonner'

export default function SlipSuccessToast() {
    const searchParams = useSearchParams()
    const router = useRouter()

    useEffect(() => {
        if (searchParams.get('slip_submitted') === 'true') {
            toast.success('ส่งสลิปสำเร็จ!', {
                description: 'รอแอดมินตรวจสอบ (ปกติไม่เกิน 24 ชม.)',
                duration: 5000,
            })

            // Remove the query parameter from URL
            router.replace('/dashboard', { scroll: false })
        }
    }, [searchParams, router])

    return null
}
