import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
    GraduationCap, Users, Clock, CheckCircle2,
    XCircle, FileText, AlertCircle
} from 'lucide-react'
import ApplicationsTable from './applications-table'
import InstructorsTable from './instructors-table'

export default async function AdminInstructorsPage() {
    const supabase = await createClient()

    // Debug: Check current user session
    const { data: { user } } = await supabase.auth.getUser()
    console.log('Current user:', user?.id, user?.email)

    // Fetch stats
    const [
        { count: totalApplications },
        { count: pendingCount },
        { count: approvedCount },
        { count: rejectedCount },
        { count: underReviewCount },
        { count: totalInstructors }
    ] = await Promise.all([
        supabase.from('instructor_applications').select('*', { count: 'exact', head: true }),
        supabase.from('instructor_applications').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('instructor_applications').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
        supabase.from('instructor_applications').select('*', { count: 'exact', head: true }).eq('status', 'rejected'),
        supabase.from('instructor_applications').select('*', { count: 'exact', head: true }).eq('status', 'under_review'),
        supabase.from('instructor_profiles').select('*', { count: 'exact', head: true })
    ])

    // Fetch applications without join first
    const { data: rawApplications, error: appError } = await supabase
        .from('instructor_applications')
        .select('*')
        .order('created_at', { ascending: false })

    // Fetch instructor profiles without join
    const { data: rawInstructors, error: instError } = await supabase
        .from('instructor_profiles')
        .select('*')
        .order('created_at', { ascending: false })

    // Get all unique user IDs
    const userIds = [
        ...(rawApplications || []).map(a => a.user_id),
        ...(rawInstructors || []).map(i => i.user_id)
    ].filter(Boolean)

    // Fetch profiles separately (profiles table has public read access)
    const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, email, full_name, avatar_url, role')
        .in('id', userIds.length > 0 ? userIds : ['00000000-0000-0000-0000-000000000000'])

    // Create a map of profiles by ID
    const profilesMap = new Map((profilesData || []).map(p => [p.id, p]))

    // Merge applications with profiles
    const applications = (rawApplications || []).map(app => ({
        ...app,
        profiles: profilesMap.get(app.user_id) || {
            id: app.user_id,
            email: 'ไม่พบข้อมูล',
            full_name: null,
            avatar_url: null,
            role: 'guest'
        }
    }))

    // Merge instructors with profiles
    const instructors = (rawInstructors || []).map(inst => ({
        ...inst,
        profiles: profilesMap.get(inst.user_id) || {
            id: inst.user_id,
            email: 'ไม่พบข้อมูล',
            full_name: null,
            avatar_url: null
        }
    }))

    // Log for debugging
    console.log('Raw applications count:', rawApplications?.length || 0)
    console.log('Raw instructors count:', rawInstructors?.length || 0)
    console.log('Profiles found:', profilesData?.length || 0)
    if (appError) console.error('Applications error:', appError)
    if (instError) console.error('Instructors error:', instError)

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <GraduationCap className="w-7 h-7 text-rose-500" />
                        จัดการ Instructors
                    </h1>
                    <p className="text-slate-500">พิจารณาใบสมัครและจัดการ Instructor ทั้งหมด</p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                                <FileText className="w-6 h-6 text-slate-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-slate-800">{totalApplications || 0}</p>
                                <p className="text-xs text-slate-500">ใบสมัครทั้งหมด</p>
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
                            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                                <AlertCircle className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-blue-600">{underReviewCount || 0}</p>
                                <p className="text-xs text-slate-500">กำลังพิจารณา</p>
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

                <Card className="glass-card border-0 rounded-2xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center">
                                <Users className="w-6 h-6 text-violet-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-violet-600">{totalInstructors || 0}</p>
                                <p className="text-xs text-slate-500">Instructors</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Pending Applications Alert */}
            {(pendingCount || 0) > 0 && (
                <Card className="border-amber-200 bg-amber-50 rounded-2xl">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                            <Clock className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                            <p className="font-medium text-amber-800">
                                มี {pendingCount} ใบสมัครรอพิจารณา
                            </p>
                            <p className="text-sm text-amber-600">
                                กรุณาตรวจสอบและพิจารณาใบสมัครที่รอดำเนินการ
                            </p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Applications Table */}
            <Card className="glass-card border-0 rounded-2xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-rose-500" />
                        ใบสมัครทั้งหมด
                    </CardTitle>
                    <CardDescription>พิจารณาและจัดการใบสมัครเป็น Instructor</CardDescription>
                </CardHeader>
                <CardContent>
                    <ApplicationsTable applications={applications || []} />
                </CardContent>
            </Card>

            {/* Instructors Table */}
            <Card className="glass-card border-0 rounded-2xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <GraduationCap className="w-5 h-5 text-rose-500" />
                        Instructors ปัจจุบัน
                    </CardTitle>
                    <CardDescription>รายชื่อ Instructor ที่ได้รับอนุมัติแล้ว</CardDescription>
                </CardHeader>
                <CardContent>
                    <InstructorsTable instructors={instructors || []} />
                </CardContent>
            </Card>
        </div>
    )
}
