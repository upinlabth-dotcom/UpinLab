import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Bell, Gift, Coins, Megaphone, Users, Star, CheckCheck } from 'lucide-react'
import { NotificationsList } from './notifications-list'

export default async function NotificationsPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect('/login')
    }

    // Get all notifications
    const { data: notifications } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)

    // Get unread count
    const { count: unreadCount } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_read', false)

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">การแจ้งเตือน</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        ประวัติการแจ้งเตือนทั้งหมดของคุณ
                    </p>
                </div>
                {unreadCount && unreadCount > 0 && (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-100 text-rose-600">
                        <Bell className="w-4 h-4" />
                        <span className="text-sm font-semibold">{unreadCount} ยังไม่อ่าน</span>
                    </div>
                )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="rounded-2xl border-0 bg-gradient-to-br from-rose-50 to-pink-50">
                    <CardContent className="p-4 text-center">
                        <Bell className="w-6 h-6 mx-auto text-rose-500 mb-2" />
                        <p className="text-2xl font-bold text-rose-600">{notifications?.length || 0}</p>
                        <p className="text-xs text-slate-500">ทั้งหมด</p>
                    </CardContent>
                </Card>
                <Card className="rounded-2xl border-0 bg-gradient-to-br from-amber-50 to-orange-50">
                    <CardContent className="p-4 text-center">
                        <Gift className="w-6 h-6 mx-auto text-amber-500 mb-2" />
                        <p className="text-2xl font-bold text-amber-600">
                            {notifications?.filter(n => n.type === 'reward').length || 0}
                        </p>
                        <p className="text-xs text-slate-500">รางวัล</p>
                    </CardContent>
                </Card>
                <Card className="rounded-2xl border-0 bg-gradient-to-br from-violet-50 to-purple-50">
                    <CardContent className="p-4 text-center">
                        <Megaphone className="w-6 h-6 mx-auto text-violet-500 mb-2" />
                        <p className="text-2xl font-bold text-violet-600">
                            {notifications?.filter(n => n.type === 'announcement').length || 0}
                        </p>
                        <p className="text-xs text-slate-500">ประกาศ</p>
                    </CardContent>
                </Card>
                <Card className="rounded-2xl border-0 bg-gradient-to-br from-emerald-50 to-teal-50">
                    <CardContent className="p-4 text-center">
                        <CheckCheck className="w-6 h-6 mx-auto text-emerald-500 mb-2" />
                        <p className="text-2xl font-bold text-emerald-600">
                            {notifications?.filter(n => n.is_read).length || 0}
                        </p>
                        <p className="text-xs text-slate-500">อ่านแล้ว</p>
                    </CardContent>
                </Card>
            </div>

            {/* Notifications List */}
            <Card className="rounded-2xl border-0 shadow-lg">
                <CardHeader className="border-b border-slate-100">
                    <CardTitle className="flex items-center gap-2 text-slate-800">
                        <Bell className="w-5 h-5" />
                        รายการแจ้งเตือน
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <NotificationsList notifications={notifications || []} />
                </CardContent>
            </Card>
        </div>
    )
}
