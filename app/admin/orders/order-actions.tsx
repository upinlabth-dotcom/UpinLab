'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface OrderActionsProps {
    orderId: string
    userId: string
    packageType: string
    couponId?: string
}

export function OrderActions({ orderId, userId, packageType, couponId }: OrderActionsProps) {
    const [loading, setLoading] = useState<'approve' | 'reject' | null>(null)
    const router = useRouter()
    const supabase = createClient()

    const handleApprove = async () => {
        if (!confirm('ยืนยันการอนุมัติคำสั่งซื้อนี้?')) return

        setLoading('approve')
        try {
            // Update order status
            const { error: orderError } = await supabase
                .from('orders')
                .update({
                    status: 'paid',
                    verified_at: new Date().toISOString(),
                })
                .eq('id', orderId)

            if (orderError) throw orderError

            // Update user role
            const { error: profileError } = await supabase
                .from('profiles')
                .update({ role: packageType })
                .eq('id', userId)

            if (profileError) throw profileError

            // Create notification for user
            const packageName = packageType === 'diamond' ? 'Diamond' : 'Member'
            await supabase.from('notifications').insert({
                user_id: userId,
                type: 'system',
                title: `ยินดีด้วย! คุณได้เป็นสมาชิก ${packageName} แล้ว`,
                message: `การชำระเงินของคุณได้รับการยืนยันแล้ว คุณสามารถเข้าถึงเนื้อหา ${packageName} ได้ทันที!`,
                data: { package_type: packageType, order_id: orderId }
            })

            // Record coupon usage if coupon was used
            if (couponId) {
                await supabase.from('coupon_usages').insert({
                    coupon_id: couponId,
                    user_id: userId,
                })

                // Increment coupon uses
                await supabase.rpc('increment_coupon_uses', { coupon_id: couponId })
            }

            router.refresh()
        } catch (error) {
            console.error('Error approving order:', error)
            alert('เกิดข้อผิดพลาดในการอนุมัติ')
        } finally {
            setLoading(null)
        }
    }

    const handleReject = async () => {
        const reason = prompt('ระบุเหตุผลในการยกเลิก (ถ้ามี):')
        if (reason === null) return // User cancelled

        setLoading('reject')
        try {
            const { error } = await supabase
                .from('orders')
                .update({
                    status: 'cancelled',
                    admin_note: reason || 'ยกเลิกโดยแอดมิน',
                })
                .eq('id', orderId)

            if (error) throw error

            // Create notification for user
            await supabase.from('notifications').insert({
                user_id: userId,
                type: 'system',
                title: 'คำสั่งซื้อถูกยกเลิก',
                message: reason || 'คำสั่งซื้อของคุณถูกยกเลิกโดยแอดมิน กรุณาติดต่อทีมงานหากมีข้อสงสัย',
                data: { order_id: orderId, reason }
            })

            router.refresh()
        } catch (error) {
            console.error('Error rejecting order:', error)
            alert('เกิดข้อผิดพลาดในการยกเลิก')
        } finally {
            setLoading(null)
        }
    }

    return (
        <div className="flex items-center gap-2">
            <Button
                size="sm"
                onClick={handleApprove}
                disabled={loading !== null}
                className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg"
            >
                {loading === 'approve' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                    <>
                        <CheckCircle2 className="w-4 h-4 mr-1" />
                        อนุมัติ
                    </>
                )}
            </Button>
            <Button
                size="sm"
                variant="outline"
                onClick={handleReject}
                disabled={loading !== null}
                className="border-red-200 text-red-600 hover:bg-red-50 rounded-lg"
            >
                {loading === 'reject' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                    <>
                        <XCircle className="w-4 h-4 mr-1" />
                        ยกเลิก
                    </>
                )}
            </Button>
        </div>
    )
}
