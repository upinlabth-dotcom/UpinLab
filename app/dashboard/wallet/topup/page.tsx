'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Star, CreditCard, QrCode, Building2, Loader2, CheckCircle2, Sparkles, BookOpen, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import CoinPackCard from '@/components/wallet/CoinPackCard'
import { CoinBadge } from '@/components/wallet/CoinDisplay'

interface CoinPack {
    id: string
    name: string
    description: string | null
    coin_amount: number
    bonus_coin: number
    price_thb: number
    is_popular: boolean
}

const BANK_INFO = {
    bank: 'ธนาคารกสิกรไทย',
    accountNumber: '123-4-56789-0',
    accountName: 'บริษัท อัพอิน แล็บ จำกัด',
    promptpayId: '0123456789'
}

export default function TopupPage() {
    const [coinPacks, setCoinPacks] = useState<CoinPack[]>([])
    const [selectedPack, setSelectedPack] = useState<CoinPack | null>(null)
    const [paymentMethod, setPaymentMethod] = useState<'promptpay' | 'bank'>('promptpay')
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [currentBalance, setCurrentBalance] = useState(0)
    const router = useRouter()
    const supabase = createClient()

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            // Get coin packs
            const { data: packs } = await supabase
                .from('coin_packs')
                .select('*')
                .eq('is_active', true)
                .order('sort_order')

            if (packs) {
                setCoinPacks(packs)
                // Auto-select popular pack
                const popular = packs.find(p => p.is_popular)
                if (popular) setSelectedPack(popular)
            }

            // Get current balance
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                const { data: wallet } = await supabase
                    .from('wallets')
                    .select('balance')
                    .eq('user_id', user.id)
                    .single()

                if (wallet) setCurrentBalance(wallet.balance)
            }
        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }

    async function handleSubmit() {
        if (!selectedPack) return

        setSubmitting(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                router.push('/login')
                return
            }

            // Create order for coin pack
            const { data: order, error } = await supabase
                .from('orders')
                .insert({
                    user_id: user.id,
                    package_type: 'coin_topup',
                    coin_pack_id: selectedPack.id,
                    amount: selectedPack.price_thb,
                    original_amount: selectedPack.price_thb,
                    payment_type: 'cash',
                    cash_amount: selectedPack.price_thb,
                    status: 'pending',
                    payment_method: paymentMethod === 'promptpay' ? 'promptpay' : 'bank_transfer'
                })
                .select()
                .single()

            if (error) throw error

            // Navigate to coin topup payment page
            router.push(`/payment/topup?order_id=${order.id}`)
        } catch (error) {
            console.error('Error creating order:', error)
            alert('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง')
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <Button asChild variant="ghost" size="icon" className="rounded-xl">
                    <Link href="/dashboard/wallet">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Sparkles className="w-7 h-7 text-amber-500" />
                        เติมแต้มเพิ่ม
                    </h1>
                    <p className="text-slate-500 mt-1">ปลดล็อกคอนเทนต์พิเศษมากขึ้น</p>
                </div>
                <div className="ml-auto">
                    <p className="text-sm text-slate-500">แต้มปัจจุบัน</p>
                    <CoinBadge amount={currentBalance} />
                </div>
            </div>

            {/* What can you unlock? */}
            <Card className="mb-8 border-0 bg-gradient-to-r from-amber-50/50 to-yellow-50/50">
                <CardContent className="p-4">
                    <div className="flex items-center gap-6 text-sm">
                        <span className="text-slate-500">ใช้แต้มปลดล็อก:</span>
                        <div className="flex items-center gap-2 text-slate-600">
                            <BookOpen className="w-4 h-4 text-amber-500" />
                            บทความพรีเมียม
                        </div>
                        <div className="flex items-center gap-2 text-slate-600">
                            <Zap className="w-4 h-4 text-violet-500" />
                            นิยายตอนพิเศษ
                        </div>
                        <div className="flex items-center gap-2 text-slate-600">
                            <Star className="w-4 h-4 text-emerald-500" />
                            คูปองส่วนลด
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Coin Packs Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {coinPacks.map((pack) => (
                    <CoinPackCard
                        key={pack.id}
                        pack={pack}
                        selected={selectedPack?.id === pack.id}
                        onSelect={setSelectedPack}
                    />
                ))}
            </div>

            {/* Payment Method */}
            {selectedPack && (
                <Card className="glass-card border-0 rounded-2xl mb-6">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <CreditCard className="w-5 h-5 text-slate-500" />
                            วิธีชำระเงิน
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <RadioGroup
                            value={paymentMethod}
                            onValueChange={(v) => setPaymentMethod(v as 'promptpay' | 'bank')}
                            className="grid sm:grid-cols-2 gap-4"
                        >
                            <div>
                                <RadioGroupItem value="promptpay" id="promptpay" className="peer sr-only" />
                                <Label
                                    htmlFor="promptpay"
                                    className="flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all peer-data-[state=checked]:border-amber-500 peer-data-[state=checked]:bg-amber-50 hover:border-amber-300"
                                >
                                    <QrCode className="w-8 h-8 text-blue-600" />
                                    <div>
                                        <p className="font-medium">PromptPay QR</p>
                                        <p className="text-sm text-slate-500">สแกนจ่ายทันที</p>
                                    </div>
                                </Label>
                            </div>
                            <div>
                                <RadioGroupItem value="bank" id="bank" className="peer sr-only" />
                                <Label
                                    htmlFor="bank"
                                    className="flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all peer-data-[state=checked]:border-amber-500 peer-data-[state=checked]:bg-amber-50 hover:border-amber-300"
                                >
                                    <Building2 className="w-8 h-8 text-emerald-600" />
                                    <div>
                                        <p className="font-medium">โอนผ่านธนาคาร</p>
                                        <p className="text-sm text-slate-500">{BANK_INFO.bank}</p>
                                    </div>
                                </Label>
                            </div>
                        </RadioGroup>
                    </CardContent>
                </Card>
            )}

            {/* Summary & Submit */}
            {selectedPack && (
                <Card className="glass-card border-0 rounded-2xl bg-gradient-to-br from-amber-50 to-yellow-50">
                    <CardContent className="p-6">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div>
                                <p className="text-sm text-slate-500 mb-1">คุณจะได้รับ</p>
                                <div className="flex items-center gap-2">
                                    <Star className="w-6 h-6 text-amber-500" />
                                    <span className="text-2xl font-bold text-amber-600">
                                        {(selectedPack.coin_amount + selectedPack.bonus_coin).toLocaleString('th-TH')}
                                    </span>
                                    <span className="text-slate-500">แต้ม</span>
                                </div>
                                {selectedPack.bonus_coin > 0 && (
                                    <p className="text-sm text-emerald-600 mt-1">
                                        รวมโบนัส +{selectedPack.bonus_coin.toLocaleString('th-TH')} แต้ม
                                    </p>
                                )}
                            </div>
                            <div className="text-center sm:text-right">
                                <p className="text-sm text-slate-500">ยอดชำระ</p>
                                <p className="text-3xl font-bold text-slate-800">
                                    ฿{selectedPack.price_thb.toLocaleString('th-TH')}
                                </p>
                            </div>
                        </div>

                        <Button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="w-full mt-6 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white rounded-xl py-6 text-lg"
                        >
                            {submitting ? (
                                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                            ) : (
                                <CheckCircle2 className="w-5 h-5 mr-2" />
                            )}
                            เติมแต้ม
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
