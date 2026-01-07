'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
    Coins
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useRouter } from 'next/navigation'

interface CoinTopupPaymentDetailsProps {
    userId: string
    order: any
    coinPack: any
}

// ข้อมูลบัญชีธนาคาร
const BANK_INFO = {
    bankName: 'ธนาคารกสิกรไทย',
    bankLogo: '🏦',
    accountName: 'บริษัท อัพอิน แล็บ จำกัด',
    accountNumber: '123-4-56789-0',
    promptPayId: '0123456789',
    promptPayName: 'UPIN LAB CO., LTD.',
}

export function CoinTopupPaymentDetails({ userId, order: initialOrder, coinPack }: CoinTopupPaymentDetailsProps) {
    const [copied, setCopied] = useState<string | null>(null)
    const [order, setOrder] = useState(initialOrder)
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [timeLeft, setTimeLeft] = useState<string>('')

    const router = useRouter()
    const supabase = createClient()

    const totalCoins = coinPack ? coinPack.coin_amount + coinPack.bonus_coin : 0
    const amount = order?.amount || 0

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

    const handleSubmitForReview = async () => {
        try {
            await supabase
                .from('orders')
                .update({ submitted_at: new Date().toISOString() })
                .eq('id', order.id)

            alert('ส่งสลิปให้แอดมินตรวจสอบแล้ว! เมื่อยืนยันเสร็จ Coin จะเข้ากระเป๋าทันที')
            router.push('/dashboard/wallet')
        } catch (err) {
            console.error('Error submitting:', err)
        }
    }

    if (order?.status === 'paid') {
        return (
            <Card className="glass-card border-0 rounded-2xl">
                <CardContent className="p-8 text-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                        <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">เติม Coin สำเร็จ!</h3>
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <Coins className="w-6 h-6 text-amber-500" />
                        <span className="text-2xl font-bold text-amber-600">+{totalCoins.toLocaleString()}</span>
                        <span className="text-slate-500">Coin</span>
                    </div>
                    <p className="text-slate-500 mb-6">Coin ได้เข้ากระเป๋าของคุณแล้ว</p>
                    <Button
                        onClick={() => router.push('/dashboard/wallet')}
                        className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white rounded-xl"
                    >
                        ไปหน้ากระเป๋าเงิน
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
                        <QrCode className="w-5 h-5 text-amber-500" />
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
                {error && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                    </div>
                )}

                {/* QR Code */}
                <div className="text-center">
                    <div className="inline-block p-4 bg-white rounded-2xl shadow-lg border border-slate-100">
                        <div className="w-48 h-48 bg-gradient-to-br from-amber-100 to-yellow-100 rounded-xl flex items-center justify-center relative overflow-hidden">
                            <div className="absolute inset-4 border-2 border-dashed border-amber-300 rounded-lg" />
                            <div className="text-center z-10">
                                <QrCode className="w-16 h-16 text-amber-500 mx-auto mb-2" />
                                <p className="text-xs text-amber-600">PromptPay QR</p>
                                <p className="text-lg font-bold text-slate-600 mt-1">{amount.toLocaleString()} บาท</p>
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
                <div className="p-4 rounded-xl bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-amber-700">ยอดที่ต้องชำระ</span>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-slate-800">
                                {amount.toLocaleString()} บาท
                            </span>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyToClipboard(amount.toString(), 'amount')}
                                className="h-8 w-8 p-0 rounded-lg hover:bg-amber-100"
                            >
                                {copied === 'amount' ? (
                                    <Check className="w-4 h-4 text-emerald-500" />
                                ) : (
                                    <Copy className="w-4 h-4 text-amber-600" />
                                )}
                            </Button>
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
                                onClick={handleSubmitForReview}
                                className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white rounded-xl"
                            >
                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                ส่งให้แอดมินตรวจสอบ
                            </Button>
                        </div>
                    ) : (
                        <label className="block">
                            <div className="border-2 border-dashed border-amber-200 rounded-xl p-6 text-center cursor-pointer hover:border-amber-400 hover:bg-amber-50/50 transition-colors">
                                {uploading ? (
                                    <Loader2 className="w-8 h-8 animate-spin text-amber-500 mx-auto" />
                                ) : (
                                    <>
                                        <Upload className="w-8 h-8 text-amber-400 mx-auto mb-2" />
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
