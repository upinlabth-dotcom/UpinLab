import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Gift, Coins, Users, History, Search } from 'lucide-react'
import { RewardForm } from './reward-form'
import { RecentRewards } from './recent-rewards'

export default async function RewardsPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect('/login')
    }

    // Check admin
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profile?.role !== 'admin' && profile?.role !== 'super_admin') {
        redirect('/dashboard')
    }

    // Get all users for selection
    const { data: users } = await supabase
        .from('profiles')
        .select('id, full_name, email, role, avatar_url')
        .order('full_name')

    // Get recent coin transactions (rewards)
    const { data: recentRewards } = await supabase
        .from('coin_transactions')
        .select(`
            *,
            user:profiles!coin_transactions_user_id_fkey(id, full_name, email, avatar_url),
            admin:profiles!coin_transactions_admin_id_fkey(id, full_name)
        `)
        .in('type', ['admin_grant', 'admin_deduct', 'reward'])
        .order('created_at', { ascending: false })
        .limit(20)

    // Stats
    const { data: totalGranted } = await supabase
        .from('coin_transactions')
        .select('amount')
        .in('type', ['admin_grant', 'reward'])
        .gt('amount', 0)

    const totalCoinsGranted = totalGranted?.reduce((sum, t) => sum + t.amount, 0) || 0

    const { count: totalRewardsCount } = await supabase
        .from('coin_transactions')
        .select('*', { count: 'exact', head: true })
        .in('type', ['admin_grant', 'admin_deduct', 'reward'])

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">แจก Coins / รางวัล</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        ให้รางวัลพิเศษแก่ผู้ใช้หรือ Instructor พร้อมแจ้งเตือนอัตโนมัติ
                    </p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="rounded-2xl border-0 bg-gradient-to-br from-rose-50 to-pink-50">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center">
                                <Gift className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-rose-600">{totalRewardsCount || 0}</p>
                                <p className="text-xs text-slate-500">รางวัลที่แจก</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="rounded-2xl border-0 bg-gradient-to-br from-amber-50 to-orange-50">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                                <Coins className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-amber-600">{totalCoinsGranted.toLocaleString()}</p>
                                <p className="text-xs text-slate-500">Coins ที่แจกไป</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="rounded-2xl border-0 bg-gradient-to-br from-violet-50 to-purple-50">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
                                <Users className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-violet-600">{users?.length || 0}</p>
                                <p className="text-xs text-slate-500">ผู้ใช้ทั้งหมด</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="rounded-2xl border-0 bg-gradient-to-br from-cyan-50 to-blue-50">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                                <History className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-cyan-600">{recentRewards?.length || 0}</p>
                                <p className="text-xs text-slate-500">รายการล่าสุด</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Reward Form */}
                <Card className="rounded-2xl border-0 shadow-lg">
                    <CardHeader className="bg-gradient-to-r from-rose-500 to-pink-500 rounded-t-2xl">
                        <CardTitle className="text-white flex items-center gap-2">
                            <Gift className="w-5 h-5" />
                            แจกรางวัลใหม่
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        <RewardForm users={users || []} adminId={user.id} />
                    </CardContent>
                </Card>

                {/* Recent Rewards */}
                <Card className="rounded-2xl border-0 shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-slate-800">
                            <History className="w-5 h-5" />
                            ประวัติรางวัลล่าสุด
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4">
                        <RecentRewards rewards={recentRewards || []} />
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
