import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Zap, ArrowLeft, Shield, Clock, CheckCircle2, Coins, Sparkles } from 'lucide-react'
import { CoinTopupPaymentDetails } from './payment-details'

export default async function CoinTopupPaymentPage({
    searchParams,
}: {
    searchParams: Promise<{ order_id?: string }>
}) {
    const params = await searchParams
    const supabase = await createClient()

    // Check auth
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect('/login')
    }

    const orderId = params.order_id

    // Must have order_id
    if (!orderId) {
        redirect('/dashboard/wallet/topup')
    }

    // Fetch order with coin pack info
    const { data: order, error } = await supabase
        .from('orders')
        .select(`
            *,
            coin_pack:coin_packs(*)
        `)
        .eq('id', orderId)
        .eq('user_id', user.id)
        .eq('package_type', 'coin_topup')
        .single()

    if (error || !order) {
        redirect('/dashboard/wallet/topup')
    }

    const coinPack = order.coin_pack
    const totalCoins = coinPack ? coinPack.coin_amount + coinPack.bonus_coin : 0

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
            {/* Header */}
            <header className="sticky top-0 z-50 glass border-b border-white/20">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/" className="group flex items-center gap-2">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-rose-500 to-pink-500 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center shadow-lg">
                                <Zap className="w-5 h-5 text-white" />
                            </div>
                        </div>
                        <span className="font-black text-xl tracking-tight">
                            <span className="bg-gradient-to-r from-rose-500 via-pink-500 to-red-500 bg-clip-text text-transparent">
                                UPIN LAB
                            </span>
                        </span>
                    </Link>
                    <Button asChild variant="ghost" className="gap-2 rounded-xl">
                        <Link href="/dashboard/wallet/topup">
                            <ArrowLeft className="w-4 h-4" />
                            กลับ
                        </Link>
                    </Button>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8 max-w-4xl">
                {/* Order Status Banner */}
                {order.status === 'paid' && (
                    <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
                        <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                        <div>
                            <p className="font-semibold text-emerald-700">เติม Coin สำเร็จ!</p>
                            <p className="text-sm text-emerald-600">คุณได้รับ {totalCoins.toLocaleString()} Coin แล้ว</p>
                        </div>
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Left: Order Info */}
                    <div className="space-y-6">
                        <Card className="glass-card border-0 rounded-2xl overflow-hidden">
                            <CardHeader className="bg-gradient-to-r from-amber-500 to-yellow-500 text-white">
                                <CardTitle className="flex items-center gap-2">
                                    <Coins className="w-5 h-5" />
                                    สรุปคำสั่งซื้อ
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6 space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-600">แพ็คเกจ</span>
                                    <span className="font-bold text-amber-600">
                                        {coinPack?.name || 'Coin Pack'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-600">จำนวน Coin</span>
                                    <span className="font-medium text-slate-800">
                                        {coinPack?.coin_amount?.toLocaleString() || 0}
                                    </span>
                                </div>
                                {coinPack?.bonus_coin > 0 && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-slate-600 flex items-center gap-1">
                                            <Sparkles className="w-4 h-4 text-emerald-500" />
                                            โบนัส
                                        </span>
                                        <span className="font-medium text-emerald-600">
                                            +{coinPack.bonus_coin.toLocaleString()}
                                        </span>
                                    </div>
                                )}
                                <hr className="border-slate-200" />
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-600">รวมได้รับ</span>
                                    <div className="flex items-center gap-2">
                                        <Coins className="w-5 h-5 text-amber-500" />
                                        <span className="text-xl font-bold text-amber-600">
                                            {totalCoins.toLocaleString()} Coin
                                        </span>
                                    </div>
                                </div>
                                <hr className="border-slate-200" />
                                <div className="flex justify-between items-center">
                                    <span className="text-lg font-semibold text-slate-800">ยอดชำระ</span>
                                    <span className="text-2xl font-bold text-slate-800">
                                        {order.amount?.toLocaleString() || 0} <span className="text-base">บาท</span>
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Benefits */}
                        <Card className="glass-card border-0 rounded-2xl">
                            <CardContent className="p-6">
                                <h3 className="font-semibold text-slate-800 mb-4">Coin ใช้ทำอะไรได้?</h3>
                                <ul className="space-y-3">
                                    <li className="flex items-center gap-2 text-sm text-slate-600">
                                        <CheckCircle2 className="w-4 h-4 text-amber-500" />
                                        ซื้อคอร์สเรียนทั้งหมด
                                    </li>
                                    <li className="flex items-center gap-2 text-sm text-slate-600">
                                        <CheckCircle2 className="w-4 h-4 text-amber-500" />
                                        ดาวน์โหลดโปรแกรมและเครื่องมือ
                                    </li>
                                    <li className="flex items-center gap-2 text-sm text-slate-600">
                                        <CheckCircle2 className="w-4 h-4 text-amber-500" />
                                        ซื้อบัญชี Digital (TikTok, Gemini, etc.)
                                    </li>
                                    <li className="flex items-center gap-2 text-sm text-slate-600">
                                        <CheckCircle2 className="w-4 h-4 text-amber-500" />
                                        Coin ไม่มีวันหมดอายุ
                                    </li>
                                </ul>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right: Payment Details */}
                    <CoinTopupPaymentDetails
                        userId={user.id}
                        order={order}
                        coinPack={coinPack}
                    />
                </div>

                {/* Trust badges */}
                <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4" />
                        <span>ปลอดภัย 100%</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>เติม Coin ทันทีหลังยืนยัน</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>10 Coin = 1 บาท</span>
                    </div>
                </div>
            </main>
        </div>
    )
}
