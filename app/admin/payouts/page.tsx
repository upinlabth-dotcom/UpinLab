import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
    CreditCard, Clock, CheckCircle2, XCircle, Phone, Building2
} from 'lucide-react'
import PayoutApprovalTable from './payout-table'

export default async function AdminPayoutsPage() {
    const supabase = await createClient()

    // Fetch stats
    const [
        { count: totalRequests },
        { count: pendingCount },
        { count: approvedCount }
    ] = await Promise.all([
        supabase.from('instructor_payout_info').select('*', { count: 'exact', head: true }),
        supabase.from('instructor_payout_info').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('instructor_payout_info').select('*', { count: 'exact', head: true }).eq('status', 'approved')
    ])

    // Fetch payout requests
    const { data: rawPayouts } = await supabase
        .from('instructor_payout_info')
        .select('*')
        .order('created_at', { ascending: false })

    // Get user IDs
    const userIds = (rawPayouts || []).map(p => p.user_id).filter(Boolean)

    // Fetch profiles
    const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, email, full_name, avatar_url, phone')
        .in('id', userIds.length > 0 ? userIds : ['00000000-0000-0000-0000-000000000000'])

    // Merge
    const profilesMap = new Map((profilesData || []).map(p => [p.id, p]))
    const payouts = (rawPayouts || []).map(payout => ({
        ...payout,
        profiles: profilesMap.get(payout.user_id) || {
            id: payout.user_id,
            email: 'ไม่พบข้อมูล',
            full_name: null,
            avatar_url: null,
            phone: null
        }
    }))

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <CreditCard className="w-7 h-7 text-rose-500" />
                    จัดการบัญชีรับเงิน
                </h1>
                <p className="text-slate-500">อนุมัติคำขอเปลี่ยนบัญชีธนาคารของ Instructor</p>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                                <Building2 className="w-6 h-6 text-slate-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-slate-800">{totalRequests || 0}</p>
                                <p className="text-xs text-slate-500">คำขอทั้งหมด</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                                <Clock className="w-6 h-6 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-amber-600">{pendingCount || 0}</p>
                                <p className="text-xs text-slate-500">รอพิจารณา</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-emerald-600">{approvedCount || 0}</p>
                                <p className="text-xs text-slate-500">อนุมัติแล้ว</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Important Notice */}
            {(pendingCount || 0) > 0 && (
                <Card className="border-amber-200 bg-amber-50 rounded-2xl">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                            <Phone className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                            <p className="font-medium text-amber-800">
                                มี {pendingCount} คำขอรอการอนุมัติ
                            </p>
                            <p className="text-sm text-amber-600">
                                กรุณาโทรยืนยันตัวตนกับเจ้าของบัญชีก่อนอนุมัติทุกครั้ง
                            </p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Payout Requests Table */}
            <Card className="glass-card border-0 rounded-2xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-rose-500" />
                        คำขอเปลี่ยนบัญชี
                    </CardTitle>
                    <CardDescription>ตรวจสอบและอนุมัติคำขอเปลี่ยนบัญชีธนาคาร</CardDescription>
                </CardHeader>
                <CardContent>
                    <PayoutApprovalTable payouts={payouts} />
                </CardContent>
            </Card>
        </div>
    )
}
