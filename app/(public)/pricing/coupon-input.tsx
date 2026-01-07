'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Ticket, Loader2, Sparkles, ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface CouponInputProps {
    userId: string
    currentRole: string
}

export function CouponInput({ userId, currentRole }: CouponInputProps) {
    const [code, setCode] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error' | 'redirect', text: string, targetRole?: string } | null>(null)
    const router = useRouter()
    const supabase = createClient()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!code.trim()) return

        setLoading(true)
        setMessage(null)

        try {
            // Find the coupon
            const { data: coupon, error: couponError } = await supabase
                .from('coupons')
                .select('*')
                .eq('code', code.toUpperCase())
                .eq('is_active', true)
                .single()

            if (couponError || !coupon) {
                setMessage({ type: 'error', text: 'ไม่พบคูปองนี้หรือคูปองหมดอายุแล้ว' })
                setLoading(false)
                return
            }

            // Check if coupon is expired
            if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
                setMessage({ type: 'error', text: 'คูปองนี้หมดอายุแล้ว' })
                setLoading(false)
                return
            }

            // Check max uses
            if (coupon.max_uses && coupon.current_uses >= coupon.max_uses) {
                setMessage({ type: 'error', text: 'คูปองนี้ถูกใช้งานครบจำนวนแล้ว' })
                setLoading(false)
                return
            }

            // Check if user already used this coupon
            const { data: existingUsage } = await supabase
                .from('coupon_usages')
                .select('id')
                .eq('coupon_id', coupon.id)
                .eq('user_id', userId)
                .single()

            if (existingUsage) {
                setMessage({ type: 'error', text: 'คุณใช้คูปองนี้ไปแล้ว' })
                setLoading(false)
                return
            }

            // Check if user already has a higher role
            const roleHierarchy: Record<string, number> = {
                'guest': 0,
                'member': 1,
                'diamond': 2,
                'admin': 3,
                'super_admin': 4,
            }

            const currentLevel = roleHierarchy[currentRole] || 0
            const targetLevel = roleHierarchy[coupon.target_role] || 0

            if (currentLevel >= targetLevel) {
                setMessage({ type: 'error', text: `คุณมีสิทธิ์ระดับ ${currentRole} อยู่แล้ว ไม่สามารถใช้คูปองนี้ได้` })
                setLoading(false)
                return
            }

            // Check if it's a 100% discount coupon
            const isFreeUpgrade = coupon.discount_type === 'percentage' && coupon.discount_value >= 100

            if (isFreeUpgrade) {
                // 100% discount - upgrade directly
                const { error: updateError } = await supabase
                    .from('profiles')
                    .update({ role: coupon.target_role })
                    .eq('id', userId)

                if (updateError) {
                    setMessage({ type: 'error', text: 'เกิดข้อผิดพลาดในการใช้คูปอง' })
                    setLoading(false)
                    return
                }

                // Record coupon usage
                await supabase.from('coupon_usages').insert({
                    coupon_id: coupon.id,
                    user_id: userId,
                })

                // Update coupon current_uses
                await supabase.rpc('increment_coupon_uses', { coupon_id: coupon.id })

                setMessage({ type: 'success', text: `ใช้คูปองสำเร็จ! คุณได้รับสิทธิ์ ${coupon.target_role} แล้ว` })
                setCode('')

                // Refresh the page after 2 seconds
                setTimeout(() => {
                    router.refresh()
                }, 2000)
            } else {
                // Partial discount - redirect to payment page
                const discountText = coupon.discount_type === 'percentage'
                    ? `${coupon.discount_value}%`
                    : `${coupon.discount_value} บาท`

                setMessage({
                    type: 'redirect',
                    text: `คูปองนี้ลด ${discountText} สำหรับแพ็คเกจ ${coupon.target_role}`,
                    targetRole: coupon.target_role
                })
            }

        } catch (error) {
            setMessage({ type: 'error', text: 'เกิดข้อผิดพลาดในการใช้คูปอง' })
        }

        setLoading(false)
    }

    const handleGoToPayment = () => {
        if (message?.targetRole) {
            // Redirect to payment page with coupon code in URL
            router.push(`/payment?package=${message.targetRole}&coupon=${code}`)
        }
    }

    return (
        <Card className="glass-card border-0 rounded-2xl">
            <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                        <Ticket className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800">มีคูปองส่วนลด?</h3>
                        <p className="text-xs text-slate-500">ใส่รหัสคูปองเพื่อรับสิทธิพิเศษ</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="flex gap-2">
                    <Input
                        value={code}
                        onChange={(e) => setCode(e.target.value.toUpperCase())}
                        placeholder="ใส่รหัสคูปอง..."
                        className="rounded-xl border-slate-200 focus:border-emerald-400 focus:ring-emerald-400 uppercase"
                        disabled={loading}
                    />
                    <Button
                        type="submit"
                        disabled={loading || !code.trim()}
                        className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl px-6"
                    >
                        {loading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            'ใช้คูปอง'
                        )}
                    </Button>
                </form>

                {message && (
                    <div className={`mt-4 p-3 rounded-xl text-sm ${
                        message.type === 'success'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : message.type === 'redirect'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                        <div className="flex items-center gap-2">
                            {message.type === 'success' && <Sparkles className="w-4 h-4" />}
                            {message.text}
                        </div>

                        {message.type === 'redirect' && (
                            <Button
                                onClick={handleGoToPayment}
                                className="w-full mt-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl"
                            >
                                ไปชำระเงินพร้อมส่วนลด
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
