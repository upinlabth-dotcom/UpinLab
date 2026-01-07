import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Megaphone, Plus, Edit, Trash2, Eye, EyeOff, Bell, Info, AlertTriangle, CheckCircle, Gift, Calendar, Users } from 'lucide-react'
import { revalidatePath } from 'next/cache'

async function deleteAnnouncement(formData: FormData) {
    'use server'
    const supabase = await createClient()
    const id = formData.get('id') as string

    await supabase.from('announcements').delete().eq('id', id)
    revalidatePath('/admin/announcements')
}

async function toggleAnnouncement(formData: FormData) {
    'use server'
    const supabase = await createClient()
    const id = formData.get('id') as string
    const currentActive = formData.get('is_active') === 'true'

    await supabase.from('announcements').update({ is_active: !currentActive }).eq('id', id)
    revalidatePath('/admin/announcements')
}

export default async function AnnouncementsPage() {
    const supabase = await createClient()

    const { data: announcements } = await supabase
        .from('announcements')
        .select('*, profiles:created_by(full_name, email)')
        .order('created_at', { ascending: false })

    const typeConfig: Record<string, { icon: typeof Bell, color: string, bg: string, label: string }> = {
        info: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-100', label: 'ข้อมูล' },
        warning: { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-100', label: 'แจ้งเตือน' },
        success: { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-100', label: 'สำเร็จ' },
        promo: { icon: Gift, color: 'text-purple-600', bg: 'bg-purple-100', label: 'โปรโมชั่น' },
    }

    const roleLabels: Record<string, string> = {
        guest: 'Guest',
        member: 'Member',
        diamond: 'Diamond',
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Megaphone className="w-7 h-7 text-indigo-500" />
                        จัดการประกาศ
                    </h1>
                    <p className="text-slate-500">สร้างและจัดการประกาศสำหรับผู้ใช้งาน</p>
                </div>
                <Button asChild className="bg-indigo-500 hover:bg-indigo-600">
                    <Link href="/admin/announcements/new">
                        <Plus className="w-4 h-4 mr-2" />
                        สร้างประกาศใหม่
                    </Link>
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                                <Megaphone className="w-5 h-5 text-indigo-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-slate-800">{announcements?.length || 0}</p>
                                <p className="text-xs text-slate-500">ประกาศทั้งหมด</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                                <Eye className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-slate-800">
                                    {announcements?.filter(a => a.is_active).length || 0}
                                </p>
                                <p className="text-xs text-slate-500">กำลังแสดง</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                                <Gift className="w-5 h-5 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-slate-800">
                                    {announcements?.filter(a => a.type === 'promo' && a.is_active).length || 0}
                                </p>
                                <p className="text-xs text-slate-500">โปรโมชั่น</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                                <Bell className="w-5 h-5 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-slate-800">
                                    {announcements?.filter(a => a.show_on_login && a.is_active).length || 0}
                                </p>
                                <p className="text-xs text-slate-500">แสดงตอนล็อคอิน</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Announcements List */}
            <Card className="glass-card border-0 rounded-2xl">
                <CardHeader>
                    <CardTitle className="text-base">รายการประกาศ</CardTitle>
                </CardHeader>
                <CardContent>
                    {announcements && announcements.length > 0 ? (
                        <div className="space-y-4">
                            {announcements.map((announcement) => {
                                const config = typeConfig[announcement.type] || typeConfig.info
                                const IconComponent = config.icon
                                const isExpired = announcement.expires_at && new Date(announcement.expires_at) < new Date()

                                return (
                                    <div
                                        key={announcement.id}
                                        className={`p-4 rounded-xl border transition-colors ${announcement.is_active && !isExpired
                                            ? 'bg-white border-slate-200'
                                            : 'bg-slate-50 border-slate-100 opacity-60'
                                            }`}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-start gap-3 flex-1">
                                                <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0`}>
                                                    <IconComponent className={`w-5 h-5 ${config.color}`} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap mb-1">
                                                        <h3 className="font-semibold text-slate-800">{announcement.title}</h3>
                                                        <Badge className={`${config.bg} ${config.color} border-0`}>
                                                            {config.label}
                                                        </Badge>
                                                        {announcement.show_on_login && (
                                                            <Badge variant="outline" className="border-amber-200 text-amber-700 bg-amber-50">
                                                                <Bell className="w-3 h-3 mr-1" />
                                                                Login
                                                            </Badge>
                                                        )}
                                                        {isExpired && (
                                                            <Badge variant="outline" className="border-red-200 text-red-600 bg-red-50">
                                                                หมดอายุ
                                                            </Badge>
                                                        )}
                                                        {!announcement.is_active && (
                                                            <Badge variant="outline" className="border-slate-200 text-slate-500">
                                                                ปิดใช้งาน
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-slate-600 line-clamp-2 mb-2">{announcement.content}</p>
                                                    <div className="flex items-center gap-4 text-xs text-slate-400">
                                                        <span className="flex items-center gap-1">
                                                            <Users className="w-3 h-3" />
                                                            {announcement.target_roles?.map((r: string) => roleLabels[r] || r).join(', ')}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Calendar className="w-3 h-3" />
                                                            {new Date(announcement.created_at).toLocaleDateString('th-TH')}
                                                        </span>
                                                        {announcement.expires_at && (
                                                            <span className="flex items-center gap-1">
                                                                หมดอายุ: {new Date(announcement.expires_at).toLocaleDateString('th-TH')}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 flex-shrink-0">
                                                <form action={toggleAnnouncement}>
                                                    <input type="hidden" name="id" value={announcement.id} />
                                                    <input type="hidden" name="is_active" value={String(announcement.is_active)} />
                                                    <Button
                                                        type="submit"
                                                        variant="ghost"
                                                        size="sm"
                                                        className={announcement.is_active ? 'text-emerald-600 hover:text-emerald-700' : 'text-slate-400 hover:text-slate-600'}
                                                    >
                                                        {announcement.is_active ? (
                                                            <Eye className="w-4 h-4" />
                                                        ) : (
                                                            <EyeOff className="w-4 h-4" />
                                                        )}
                                                    </Button>
                                                </form>
                                                <Button asChild variant="ghost" size="sm" className="text-slate-600">
                                                    <Link href={`/admin/announcements/${announcement.id}`}>
                                                        <Edit className="w-4 h-4" />
                                                    </Link>
                                                </Button>
                                                <form action={deleteAnnouncement}>
                                                    <input type="hidden" name="id" value={announcement.id} />
                                                    <Button
                                                        type="submit"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </form>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <Megaphone className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                            <p className="text-slate-500">ยังไม่มีประกาศ</p>
                            <Button asChild className="mt-4 bg-indigo-500 hover:bg-indigo-600">
                                <Link href="/admin/announcements/new">
                                    <Plus className="w-4 h-4 mr-2" />
                                    สร้างประกาศแรก
                                </Link>
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
