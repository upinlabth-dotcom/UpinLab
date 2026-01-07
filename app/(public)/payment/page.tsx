import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Zap, ArrowLeft, Shield, Clock, CheckCircle2 } from 'lucide-react'
import { PaymentDetails } from './payment-details'

// ราคาแพ็คเกจ
const PACKAGES = {
    member: { name: 'Member', price: 990, color: 'from-amber-500 to-orange-500' },
    diamond: { name: 'Diamond', price: 2990, color: 'from-cyan-500 to-blue-500' },
}

export default async function PaymentPage({
    searchParams,
}: {
    searchParams: Promise<{ package?: string; order_id?: string; coupon?: string }>
}) {
    const params = await searchParams
    const supabase = await createClient()

    // Check auth
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect('/login')
    }

    // Get user profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('role, full_name')
        .eq('id', user.id)
        .single()

    const packageType = params.package as 'member' | 'diamond'
    const orderId = params.order_id

    // If order_id provided, fetch that order
    let order = null
    if (orderId) {
        const { data } = await supabase
            .from('orders')
            .select('*')
            .eq('id', orderId)
            .eq('user_id', user.id)
            .single()
        order = data
    }

    // Validate package
    if (!order && (!packageType || !PACKAGES[packageType])) {
        redirect('/pricing')
    }

    // Check if user already has this or higher role
    const roleHierarchy: Record<string, number> = {
        'guest': 0,
        'member': 1,
        'diamond': 2,
        'admin': 3,
        'super_admin': 4,
    }

    const currentLevel = roleHierarchy[profile?.role || 'guest'] || 0
    const targetLevel = roleHierarchy[packageType] || 0

    if (!order && currentLevel >= targetLevel) {
        redirect('/dashboard')
    }

    const selectedPackage = order
        ? PACKAGES[order.package_type as 'member' | 'diamond']
        : PACKAGES[packageType]

    const amount = order?.amount || selectedPackage.price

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
                        <Link href="/pricing">
                            <ArrowLeft className="w-4 h-4" />
                            กลับ
                        </Link>
                    </Button>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8 max-w-4xl">
                {/* Order Status Banner */}
                {order?.status === 'paid' && (
                    <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
                        <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                        <div>
                            <p className="font-semibold text-emerald-700">ชำระเงินสำเร็จ!</p>
                            <p className="text-sm text-emerald-600">คุณได้รับสิทธิ์ {selectedPackage.name} แล้ว</p>
                        </div>
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Left: Payment Info */}
                    <div className="space-y-6">
                        <Card className="glass-card border-0 rounded-2xl overflow-hidden">
                            <CardHeader className={`bg-gradient-to-r ${selectedPackage.color} text-white`}>
                                <CardTitle className="flex items-center gap-2">
                                    <Shield className="w-5 h-5" />
                                    สรุปคำสั่งซื้อ
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6 space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-600">แพ็คเกจ</span>
                                    <span className={`font-bold bg-gradient-to-r ${selectedPackage.color} bg-clip-text text-transparent`}>
                                        {selectedPackage.name}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-600">ระยะเวลา</span>
                                    <span className="font-medium text-slate-800">ตลอดชีพ</span>
                                </div>
                                <hr className="border-slate-200" />
                                <div className="flex justify-between items-center">
                                    <span className="text-lg font-semibold text-slate-800">ยอดชำระ</span>
                                    <span className="text-2xl font-bold text-slate-800">
                                        {amount.toLocaleString()} <span className="text-base">บาท</span>
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Benefits */}
                        <Card className="glass-card border-0 rounded-2xl">
                            <CardContent className="p-6">
                                <h3 className="font-semibold text-slate-800 mb-4">สิทธิประโยชน์ที่ได้รับ</h3>
                                <ul className="space-y-3">
                                    {packageType === 'diamond' || order?.package_type === 'diamond' ? (
                                        <>
                                            <li className="flex items-center gap-2 text-sm text-slate-600">
                                                <CheckCircle2 className="w-4 h-4 text-cyan-500" />
                                                เข้าถึงคอร์สทั้งหมด (รวม Diamond)
                                            </li>
                                            <li className="flex items-center gap-2 text-sm text-slate-600">
                                                <CheckCircle2 className="w-4 h-4 text-cyan-500" />
                                                ดาวน์โหลดโปรแกรมทั้งหมด
                                            </li>
                                            <li className="flex items-center gap-2 text-sm text-slate-600">
                                                <CheckCircle2 className="w-4 h-4 text-cyan-500" />
                                                Priority Support
                                            </li>
                                            <li className="flex items-center gap-2 text-sm text-slate-600">
                                                <CheckCircle2 className="w-4 h-4 text-cyan-500" />
                                                เข้าถึง Community พิเศษ
                                            </li>
                                        </>
                                    ) : (
                                        <>
                                            <li className="flex items-center gap-2 text-sm text-slate-600">
                                                <CheckCircle2 className="w-4 h-4 text-amber-500" />
                                                เข้าถึงคอร์ส Member ทั้งหมด
                                            </li>
                                            <li className="flex items-center gap-2 text-sm text-slate-600">
                                                <CheckCircle2 className="w-4 h-4 text-amber-500" />
                                                ดาวน์โหลดโปรแกรม Member
                                            </li>
                                            <li className="flex items-center gap-2 text-sm text-slate-600">
                                                <CheckCircle2 className="w-4 h-4 text-amber-500" />
                                                อัพเดทตลอดชีพ
                                            </li>
                                        </>
                                    )}
                                </ul>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right: Payment Details */}
                    <PaymentDetails
                        userId={user.id}
                        packageType={order?.package_type || packageType}
                        amount={amount}
                        existingOrder={order}
                        initialCouponCode={params.coupon}
                    />
                </div>

                {/* Trust badges */}
                <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4" />
                        <span>ชำระเงินปลอดภัย</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>เปิดใช้งานทันทีหลังยืนยัน</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>ใช้งานได้ตลอดชีพ</span>
                    </div>
                </div>
            </main>
        </div>
    )
}
