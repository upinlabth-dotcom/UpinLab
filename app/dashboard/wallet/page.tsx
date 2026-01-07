import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Trophy, History, Gift, ArrowRight, Coins, Star, BookOpen, Users, Sparkles, Wallet, ChevronRight, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import WalletBalance from '@/components/wallet/WalletBalance'
import TransactionHistory from '@/components/wallet/TransactionHistory'

export default async function WalletPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    // Get or create wallet
    const { data: wallet } = await supabase
        .rpc('get_or_create_wallet', { p_user_id: user.id })

    // Get recent transactions
    const { data: transactions } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5)

    // Get user profile for referral code
    const { data: profile } = await supabase
        .from('profiles')
        .select('referral_code')
        .eq('id', user.id)
        .single()

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            {/* Header */}
            <div className="animate-slide-down">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg">
                                <Wallet className="w-5 h-5 text-white" />
                            </div>
                            <h1 className="text-2xl md:text-3xl font-bold text-slate-800">กระเป๋าเงิน</h1>
                        </div>
                        <p className="text-slate-500 text-sm">สะสมแต้มจากกิจกรรม ใช้ปลดล็อกคอนเทนต์พิเศษ</p>
                    </div>
                    <Link
                        href="/dashboard/wallet/topup"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all"
                    >
                        <Plus className="w-4 h-4" />
                        เติมแต้ม
                    </Link>
                </div>
            </div>

            {/* Main Balance */}
            <div className="animate-slide-up delay-100">
                <WalletBalance wallet={wallet} showActions={false} />
            </div>

            {/* Stats & Actions Grid */}
            <div className="grid md:grid-cols-3 gap-4 animate-slide-up delay-200">
                {/* Earning Methods */}
                <div className="md:col-span-2 space-y-4">
                    <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                            <Sparkles className="w-3 h-3 text-white" />
                        </div>
                        <h2 className="font-semibold text-slate-800">วิธีสะสมแต้ม</h2>
                    </div>
                    <div className="grid sm:grid-cols-3 gap-3">
                        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 hover:shadow-md hover:border-emerald-200 transition-all group">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/25">
                                <BookOpen className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="font-semibold text-slate-800 mb-1">เรียนจบคอร์ส</h3>
                            <p className="text-xs text-emerald-600 font-medium">+50 - 200 แต้ม</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100 hover:shadow-md hover:border-blue-200 transition-all group">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/25">
                                <Star className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="font-semibold text-slate-800 mb-1">เขียนรีวิว</h3>
                            <p className="text-xs text-blue-600 font-medium">+10 - 50 แต้ม</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100 hover:shadow-md hover:border-violet-200 transition-all group">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-lg shadow-violet-500/25">
                                <Users className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="font-semibold text-slate-800 mb-1">แนะนำเพื่อน</h3>
                            <p className="text-xs text-violet-600 font-medium">+20 แต้ม/คน</p>
                        </div>
                    </div>
                </div>

                {/* Referral Code */}
                <div className="space-y-4">
                    {profile?.referral_code && (
                        <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-50 via-pink-50 to-violet-50 border border-rose-100">
                            <div className="flex items-center gap-2 text-rose-600 mb-3">
                                <Gift className="w-4 h-4" />
                                <span className="text-sm font-medium">รหัสแนะนำเพื่อน</span>
                            </div>
                            <p className="text-xl font-mono font-bold text-rose-600 bg-white/60 px-4 py-3 rounded-xl text-center border border-rose-100">
                                {profile.referral_code}
                            </p>
                            <p className="text-xs text-rose-500 mt-3 text-center">
                                แนะนำเพื่อนได้ 20 Coin / คน
                            </p>
                            <Link
                                href="/dashboard/referral"
                                className="flex items-center justify-center gap-1 mt-3 text-sm text-rose-500 hover:text-rose-600 font-medium transition-colors"
                            >
                                ดูรายละเอียด
                                <ChevronRight className="w-4 h-4" />
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Recent Transactions */}
            <div className="animate-slide-up delay-300">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-slate-400 to-slate-500 flex items-center justify-center">
                            <History className="w-3 h-3 text-white" />
                        </div>
                        <h2 className="font-semibold text-slate-800">รายการล่าสุด</h2>
                    </div>
                    <Link
                        href="/dashboard/wallet/history"
                        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 transition-colors"
                    >
                        ดูทั้งหมด
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
                <div className="rounded-2xl bg-white border border-slate-100 overflow-hidden">
                    <TransactionHistory transactions={transactions || []} limit={5} />
                </div>
            </div>

            {/* How to Use Points */}
            <div className="animate-slide-up delay-400">
                <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 border border-amber-100">
                    <div className="flex items-start gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-amber-500/25">
                            <Coins className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 mb-3 text-lg">ใช้แต้มได้ที่ไหน?</h3>
                            <div className="grid sm:grid-cols-2 gap-2 text-sm text-slate-600">
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                    <span>ปลดล็อกบทความพรีเมียม</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                    <span>อ่านนิยายตอนพิเศษ</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                    <span>แลกคูปองส่วนลด</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                    <span>ใช้ร่วมจ่ายค่าคอร์ส</span>
                                </div>
                            </div>
                            <p className="text-xs text-amber-600 mt-4 font-medium">* แต้มไม่มีวันหมดอายุ</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
