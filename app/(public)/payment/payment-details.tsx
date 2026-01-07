'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
    Copy,
    Check,
    QrCode,
    Building2,
    Clock,
    Upload,
    Loader2,
    AlertCircle,
    CheckCircle2,
    Ticket,
    X,
    Sparkles
} from 'lucide-react'
import { useRouter } from 'next/navigation'

interface PaymentDetailsProps {
    userId: string
    packageType: string
    amount: number
    existingOrder?: any
    initialCouponCode?: string
}

// ข้อมูลบัญชีธนาคาร (แก้ไขตามจริง)
const BANK_INFO = {
    bankName: 'ธนาคารกสิกรไทย',
    bankLogo: '🏦',
    accountName: 'บริษัท อัพอิน แล็บ จำกัด',
    accountNumber: '123-4-56789-0',
    promptPayId: '0123456789',
    promptPayName: 'UPIN LAB CO., LTD.',
}

export function PaymentDetails({ userId, packageType, amount: originalAmount, existingOrder, initialCouponCode }: PaymentDetailsProps) {
    const [copied, setCopied] = useState<string | null>(null)
    const [order, setOrder] = useState(existingOrder)
    const [loading, setLoading] = useState(!existingOrder)
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [timeLeft, setTimeLeft] = useState<string>('')

    // Coupon states
    const [couponCode, setCouponCode] = useState(initialCouponCode || '')
    const [couponLoading, setCouponLoading] = useState(false)
    const [appliedCoupon, setAppliedCoupon] = useState<any>(null)
    const [discountAmount, setDiscountAmount] = useState(0)
    const [finalAmount, setFinalAmount] = useState(originalAmount)
    const [autoApplied, setAutoApplied] = useState(false)

    const router = useRouter()
    const supabase = createClient()

    // Initialize from existing order
    useEffect(() => {
        if (existingOrder) {
            if (existingOrder.coupon_id) {
                // Load coupon info
                loadCouponInfo(existingOrder.coupon_id)
            }
            setDiscountAmount(existingOrder.discount_amount || 0)
            setFinalAmount(existingOrder.amount)
        }
    }, [existingOrder])

    const loadCouponInfo = async (couponId: string) => {
        const { data } = await supabase
            .from('coupons')
            .select('*')
            .eq('id', couponId)
            .single()
        if (data) {
            setAppliedCoupon(data)
        }
    }

    // Create order if not exists
    useEffect(() => {
        if (!existingOrder) {
            createOrder()
        }
    }, [])

    // Auto-apply coupon from URL
    useEffect(() => {
        if (order && initialCouponCode && !autoApplied && !appliedCoupon && !existingOrder?.coupon_id) {
            setAutoApplied(true)
            applyCoupon()
        }
    }, [order, initialCouponCode, autoApplied])

    // Countdown timer
    useEffect(() => {
        if (!order?.expires_at || order?.status !== 'pending') return

        const updateTimer = () => {
            const now = new Date()
            const expires = new Date(order.expires_at)
            const diff = expires.getTime() - now.getTime()

            if (diff <= 0) {
                setTimeLeft('หมดเวลา')
                return
            }

            const hours = Math.floor(diff / (1000 * 60 * 60))
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
            const seconds = Math.floor((diff % (1000 * 60)) / 1000)

            setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`)
        }

        updateTimer()
        const interval = setInterval(updateTimer, 1000)
        return () => clearInterval(interval)
    }, [order])

    const createOrder = async () => {
        try {
            const { data, error } = await supabase
                .from('orders')
                .insert({
                    user_id: userId,
                    package_type: packageType,
                    amount: originalAmount,
                    original_amount: originalAmount,
                    discount_amount: 0,
                    status: 'pending',
                    payment_method: 'bank_transfer',
                })
                .select()
                .single()

            if (error) throw error
            setOrder(data)
            setFinalAmount(originalAmount)

            // Update URL with order_id
            router.replace(`/payment?order_id=${data.id}`)
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const applyCoupon = async () => {
        if (!couponCode.trim() || !order) return

        setCouponLoading(true)
        setError(null)

        try {
            // Find the coupon
            const { data: coupon, error: couponError } = await supabase
                .from('coupons')
                .select('*')
                .eq('code', couponCode.toUpperCase())
                .eq('is_active', true)
                .single()

            if (couponError || !coupon) {
                setError('ไม่พบคูปองนี้หรือคูปองไม่สามารถใช้งานได้')
                setCouponLoading(false)
                return
            }

            // Check if coupon is for the right package
            if (coupon.target_role !== packageType) {
                setError(`คูปองนี้ใช้ได้เฉพาะแพ็คเกจ ${coupon.target_role} เท่านั้น`)
                setCouponLoading(false)
                return
            }

            // Check if coupon is expired
            if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
                setError('คูปองนี้หมดอายุแล้ว')
                setCouponLoading(false)
                return
            }

            // Check max uses
            if (coupon.max_uses && coupon.current_uses >= coupon.max_uses) {
                setError('คูปองนี้ถูกใช้งานครบจำนวนแล้ว')
                setCouponLoading(false)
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
                setError('คุณใช้คูปองนี้ไปแล้ว')
                setCouponLoading(false)
                return
            }

            // Calculate discount
            let discount = 0
            if (coupon.discount_type === 'percentage') {
                discount = Math.round(originalAmount * (coupon.discount_value / 100))
            } else {
                discount = coupon.discount_value
            }

            const newFinalAmount = Math.max(0, originalAmount - discount)

            // Update order with coupon
            const { error: updateError } = await supabase
                .from('orders')
                .update({
                    coupon_id: coupon.id,
                    original_amount: originalAmount,
                    discount_amount: discount,
                    amount: newFinalAmount,
                })
                .eq('id', order.id)

            if (updateError) throw updateError

            setAppliedCoupon(coupon)
            setDiscountAmount(discount)
            setFinalAmount(newFinalAmount)
            setOrder({ ...order, coupon_id: coupon.id, amount: newFinalAmount })

            // If 100% discount, auto complete the order
            if (newFinalAmount === 0) {
                await completeFreePurchase(coupon.id)
            }

        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการใช้คูปอง')
        } finally {
            setCouponLoading(false)
        }
    }

    const completeFreePurchase = async (couponId: string) => {
        try {
            // Update order status to paid (auto-approved for 100% discount)
            await supabase
                .from('orders')
                .update({
                    status: 'paid',
                    submitted_at: new Date().toISOString(),
                    verified_at: new Date().toISOString(),
                })
                .eq('id', order.id)

            // Update user role
            await supabase
                .from('profiles')
                .update({ role: packageType })
                .eq('id', userId)

            // Record coupon usage
            await supabase.from('coupon_usages').insert({
                coupon_id: couponId,
                user_id: userId,
            })

            // Update coupon current_uses
            await supabase.rpc('increment_coupon_uses', { coupon_id: couponId })

            setOrder({ ...order, status: 'paid' })
            router.refresh()
        } catch (err) {
            console.error('Error completing free purchase:', err)
        }
    }

    const removeCoupon = async () => {
        if (!order) return

        try {
            await supabase
                .from('orders')
                .update({
                    coupon_id: null,
                    original_amount: originalAmount,
                    discount_amount: 0,
                    amount: originalAmount,
                })
                .eq('id', order.id)

            setAppliedCoupon(null)
            setDiscountAmount(0)
            setFinalAmount(originalAmount)
            setCouponCode('')
            setOrder({ ...order, coupon_id: null, amount: originalAmount })
        } catch (err) {
            console.error('Error removing coupon:', err)
        }
    }

    const copyToClipboard = async (text: string, type: string) => {
        try {
            await navigator.clipboard.writeText(text)
            setCopied(type)
            setTimeout(() => setCopied(null), 2000)
        } catch (err) {
            console.error('Failed to copy:', err)
        }
    }

    const handleSlipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !order) return

        setUploading(true)
        setError(null)

        try {
            // Upload to Supabase Storage
            const fileExt = file.name.split('.').pop()
            const fileName = `${order.id}-${Date.now()}.${fileExt}`
            const filePath = `slips/${fileName}`

            const { error: uploadError } = await supabase.storage
                .from('payments')
                .upload(filePath, file)

            if (uploadError) {
                console.log('Storage not configured, continuing without slip upload')
            }

            // Get public URL
            const { data: urlData } = supabase.storage
                .from('payments')
                .getPublicUrl(filePath)

            // Update order with slip URL
            const { error: updateError } = await supabase
                .from('orders')
                .update({
                    slip_url: urlData?.publicUrl || 'uploaded',
                    status: 'pending'
                })
                .eq('id', order.id)

            if (updateError) throw updateError

            setOrder({ ...order, slip_url: urlData?.publicUrl || 'uploaded' })
            router.refresh()
        } catch (err: any) {
            setError('อัพโหลดสลิปไม่สำเร็จ กรุณาลองใหม่')
            console.error(err)
        } finally {
            setUploading(false)
        }
    }

    if (loading) {
        return (
            <Card className="glass-card border-0 rounded-2xl">
                <CardContent className="p-12 flex flex-col items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-rose-500 mb-4" />
                    <p className="text-slate-500">กำลังสร้างคำสั่งซื้อ...</p>
                </CardContent>
            </Card>
        )
    }

    if (error && !order) {
        return (
            <Card className="glass-card border-0 rounded-2xl">
                <CardContent className="p-8 text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <p className="text-red-600 mb-4">{error}</p>
                    <Button onClick={() => window.location.reload()} variant="outline" className="rounded-xl">
                        ลองใหม่
                    </Button>
                </CardContent>
            </Card>
        )
    }

    if (order?.status === 'paid') {
        return (
            <Card className="glass-card border-0 rounded-2xl">
                <CardContent className="p-8 text-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                        <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">ชำระเงินสำเร็จ!</h3>
                    <p className="text-slate-500 mb-6">ขอบคุณที่ใช้บริการ UPIN LAB</p>
                    <Button
                        onClick={() => router.push('/dashboard')}
                        className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl"
                    >
                        ไปหน้า Dashboard
                    </Button>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="glass-card border-0 rounded-2xl">
            <CardHeader className="border-b border-slate-100">
                <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                        <QrCode className="w-5 h-5 text-rose-500" />
                        ช่องทางชำระเงิน
                    </span>
                    {timeLeft && order?.status === 'pending' && (
                        <span className="text-sm font-normal flex items-center gap-1 text-amber-600">
                            <Clock className="w-4 h-4" />
                            {timeLeft}
                        </span>
                    )}
                </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
                {/* Coupon Input */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Ticket className="w-4 h-4 text-emerald-500" />
                        <span className="text-sm font-medium text-slate-700">มีคูปองส่วนลด?</span>
                    </div>

                    {appliedCoupon ? (
                        <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-emerald-500" />
                                    <div>
                                        <p className="font-semibold text-emerald-700">{appliedCoupon.code}</p>
                                        <p className="text-xs text-emerald-600">
                                            ลด {appliedCoupon.discount_type === 'percentage'
                                                ? `${appliedCoupon.discount_value}%`
                                                : `${appliedCoupon.discount_value} บาท`}
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={removeCoupon}
                                    className="h-8 w-8 p-0 rounded-lg hover:bg-red-100 text-red-500"
                                >
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex gap-2">
                            <Input
                                value={couponCode}
                                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                placeholder="ใส่รหัสคูปอง..."
                                className="rounded-xl border-slate-200 focus:border-emerald-400 focus:ring-emerald-400 uppercase"
                                disabled={couponLoading}
                            />
                            <Button
                                onClick={applyCoupon}
                                disabled={couponLoading || !couponCode.trim()}
                                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl px-6"
                            >
                                {couponLoading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    'ใช้'
                                )}
                            </Button>
                        </div>
                    )}

                    {error && (
                        <p className="text-sm text-red-500">{error}</p>
                    )}
                </div>

                {/* Price Summary */}
                {discountAmount > 0 && (
                    <div className="p-4 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-600">ราคาปกติ</span>
                            <span className="text-slate-500 line-through">{originalAmount.toLocaleString()} บาท</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-emerald-600">ส่วนลด</span>
                            <span className="text-emerald-600">-{discountAmount.toLocaleString()} บาท</span>
                        </div>
                        <hr className="border-amber-200" />
                        <div className="flex justify-between">
                            <span className="font-semibold text-slate-800">ยอดสุทธิ</span>
                            <span className="text-xl font-bold text-rose-600">{finalAmount.toLocaleString()} บาท</span>
                        </div>
                    </div>
                )}

                {/* If amount is 0, show success */}
                {finalAmount === 0 ? (
                    <div className="p-6 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 text-center">
                        <Sparkles className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                        <p className="font-semibold text-emerald-700 text-lg">ใช้คูปองสำเร็จ!</p>
                        <p className="text-sm text-emerald-600 mt-1">ไม่ต้องชำระเงินเพิ่มเติม</p>
                        <Button
                            onClick={() => router.push('/dashboard')}
                            className="mt-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl"
                        >
                            ไปหน้า Dashboard
                        </Button>
                    </div>
                ) : (
                    <>
                        {/* QR Code */}
                        <div className="text-center">
                            <div className="inline-block p-4 bg-white rounded-2xl shadow-lg border border-slate-100">
                                <div className="w-48 h-48 bg-gradient-to-br from-slate-100 to-slate-50 rounded-xl flex items-center justify-center relative overflow-hidden">
                                    <div className="absolute inset-4 border-2 border-dashed border-slate-300 rounded-lg" />
                                    <div className="text-center z-10">
                                        <QrCode className="w-16 h-16 text-slate-400 mx-auto mb-2" />
                                        <p className="text-xs text-slate-400">PromptPay QR</p>
                                        <p className="text-lg font-bold text-slate-600 mt-1">{finalAmount.toLocaleString()} บาท</p>
                                    </div>
                                </div>
                            </div>
                            <p className="text-sm text-slate-500 mt-3">สแกน QR Code เพื่อชำระเงิน</p>
                        </div>

                        {/* Divider */}
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-slate-200" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white px-4 text-slate-400">หรือโอนเงินผ่านบัญชี</span>
                            </div>
                        </div>

                        {/* Bank Account */}
                        <div className="space-y-3">
                            {/* PromptPay */}
                            <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-blue-700">PromptPay</span>
                                    <span className="text-xs text-blue-500">พร้อมเพย์</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xl font-bold text-slate-800 font-mono tracking-wider">
                                            {BANK_INFO.promptPayId}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-1">{BANK_INFO.promptPayName}</p>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => copyToClipboard(BANK_INFO.promptPayId, 'promptpay')}
                                        className="h-10 px-4 rounded-xl hover:bg-blue-100"
                                    >
                                        {copied === 'promptpay' ? (
                                            <Check className="w-4 h-4 text-emerald-500" />
                                        ) : (
                                            <Copy className="w-4 h-4 text-blue-500" />
                                        )}
                                        <span className="ml-2 text-sm">
                                            {copied === 'promptpay' ? 'คัดลอกแล้ว!' : 'คัดลอก'}
                                        </span>
                                    </Button>
                                </div>
                            </div>

                            {/* Bank Account */}
                            <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-emerald-700 flex items-center gap-2">
                                        <Building2 className="w-4 h-4" />
                                        {BANK_INFO.bankName}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xl font-bold text-slate-800 font-mono tracking-wider">
                                            {BANK_INFO.accountNumber}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-1">{BANK_INFO.accountName}</p>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => copyToClipboard(BANK_INFO.accountNumber.replace(/-/g, ''), 'account')}
                                        className="h-10 px-4 rounded-xl hover:bg-emerald-100"
                                    >
                                        {copied === 'account' ? (
                                            <Check className="w-4 h-4 text-emerald-500" />
                                        ) : (
                                            <Copy className="w-4 h-4 text-emerald-500" />
                                        )}
                                        <span className="ml-2 text-sm">
                                            {copied === 'account' ? 'คัดลอกแล้ว!' : 'คัดลอก'}
                                        </span>
                                    </Button>
                                </div>
                            </div>

                            {/* Amount to pay */}
                            <div className="p-4 rounded-xl bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-100">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-rose-700">ยอดที่ต้องชำระ</span>
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl font-bold text-slate-800">
                                            {finalAmount.toLocaleString()} บาท
                                        </span>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => copyToClipboard(finalAmount.toString(), 'amount')}
                                            className="h-8 w-8 p-0 rounded-lg hover:bg-rose-100"
                                        >
                                            {copied === 'amount' ? (
                                                <Check className="w-4 h-4 text-emerald-500" />
                                            ) : (
                                                <Copy className="w-4 h-4 text-rose-500" />
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Upload Slip */}
                        <div className="space-y-3">
                            <p className="text-sm font-medium text-slate-700">แนบหลักฐานการโอนเงิน</p>

                            {order?.slip_url ? (
                                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-slate-700">อัพโหลดสลิปแล้ว</p>
                                            <p className="text-xs text-slate-500">กดปุ่มด้านล่างเพื่อส่งให้แอดมินตรวจสอบ</p>
                                        </div>
                                    </div>
                                    <Button
                                        onClick={async () => {
                                            // Mark order as submitted for review
                                            await supabase
                                                .from('orders')
                                                .update({ submitted_at: new Date().toISOString() })
                                                .eq('id', order.id)
                                            alert('ส่งสลิปให้แอดมินตรวจสอบแล้ว! กรุณารอการยืนยัน')
                                            router.push('/dashboard')
                                        }}
                                        className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl"
                                    >
                                        <CheckCircle2 className="w-4 h-4 mr-2" />
                                        ส่งให้แอดมินตรวจสอบ
                                    </Button>
                                </div>
                            ) : (
                                <label className="block">
                                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center cursor-pointer hover:border-rose-300 hover:bg-rose-50/50 transition-colors">
                                        {uploading ? (
                                            <Loader2 className="w-8 h-8 animate-spin text-rose-500 mx-auto" />
                                        ) : (
                                            <>
                                                <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                                                <p className="text-sm text-slate-600">คลิกเพื่ออัพโหลดสลิป</p>
                                                <p className="text-xs text-slate-400 mt-1">PNG, JPG ขนาดไม่เกิน 5MB</p>
                                            </>
                                        )}
                                    </div>
                                    <Input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleSlipUpload}
                                        disabled={uploading}
                                    />
                                </label>
                            )}
                        </div>
                    </>
                )}

                {/* Order ID */}
                {order && (
                    <div className="text-center pt-4 border-t border-slate-100">
                        <p className="text-xs text-slate-400">
                            หมายเลขคำสั่งซื้อ: <span className="font-mono">{order.id.slice(0, 8).toUpperCase()}</span>
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
