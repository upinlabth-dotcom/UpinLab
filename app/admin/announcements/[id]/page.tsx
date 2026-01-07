'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import Link from 'next/link'
import { ArrowLeft, Megaphone, Save, Info, AlertTriangle, CheckCircle, Gift, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export default function EditAnnouncementPage() {
    const router = useRouter()
    const params = useParams()
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [form, setForm] = useState({
        title: '',
        content: '',
        type: 'info',
        target_roles: ['guest', 'member', 'diamond'],
        is_active: true,
        show_on_login: true,
        priority: 0,
        expires_at: '',
    })

    const typeOptions = [
        { value: 'info', label: 'ข้อมูลทั่วไป', icon: Info, color: 'bg-blue-100 text-blue-600 border-blue-200' },
        { value: 'warning', label: 'แจ้งเตือน', icon: AlertTriangle, color: 'bg-amber-100 text-amber-600 border-amber-200' },
        { value: 'success', label: 'สำเร็จ/ข่าวดี', icon: CheckCircle, color: 'bg-emerald-100 text-emerald-600 border-emerald-200' },
        { value: 'promo', label: 'โปรโมชั่น', icon: Gift, color: 'bg-purple-100 text-purple-600 border-purple-200' },
    ]

    const roleOptions = [
        { value: 'guest', label: 'Guest' },
        { value: 'member', label: 'Member' },
        { value: 'diamond', label: 'Diamond' },
    ]

    useEffect(() => {
        const fetchAnnouncement = async () => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('announcements')
                .select('*')
                .eq('id', params.id)
                .single()

            if (error || !data) {
                toast.error('ไม่พบประกาศ')
                router.push('/admin/announcements')
                return
            }

            setForm({
                title: data.title,
                content: data.content,
                type: data.type,
                target_roles: data.target_roles || ['guest', 'member', 'diamond'],
                is_active: data.is_active,
                show_on_login: data.show_on_login,
                priority: data.priority || 0,
                expires_at: data.expires_at ? new Date(data.expires_at).toISOString().slice(0, 16) : '',
            })
            setFetching(false)
        }

        fetchAnnouncement()
    }, [params.id, router])

    const handleRoleChange = (role: string, checked: boolean) => {
        if (checked) {
            setForm({ ...form, target_roles: [...form.target_roles, role] })
        } else {
            setForm({ ...form, target_roles: form.target_roles.filter(r => r !== role) })
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!form.title.trim() || !form.content.trim()) {
            toast.error('กรุณากรอกหัวข้อและเนื้อหา')
            return
        }

        if (form.target_roles.length === 0) {
            toast.error('กรุณาเลือกกลุ่มเป้าหมายอย่างน้อย 1 กลุ่ม')
            return
        }

        setLoading(true)
        try {
            const supabase = createClient()

            const { error } = await supabase
                .from('announcements')
                .update({
                    title: form.title,
                    content: form.content,
                    type: form.type,
                    target_roles: form.target_roles,
                    is_active: form.is_active,
                    show_on_login: form.show_on_login,
                    priority: form.priority,
                    expires_at: form.expires_at || null,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', params.id)

            if (error) throw error

            toast.success('อัปเดตประกาศสำเร็จ')
            router.push('/admin/announcements')
        } catch {
            toast.error('เกิดข้อผิดพลาด กรุณาลองใหม่')
        } finally {
            setLoading(false)
        }
    }

    if (fetching) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button asChild variant="ghost" size="sm" className="text-slate-600">
                    <Link href="/admin/announcements">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        กลับ
                    </Link>
                </Button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Megaphone className="w-7 h-7 text-indigo-500" />
                        แก้ไขประกาศ
                    </h1>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card className="glass-card border-0 rounded-2xl">
                            <CardHeader>
                                <CardTitle className="text-base">เนื้อหาประกาศ</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">หัวข้อ *</Label>
                                    <Input
                                        id="title"
                                        value={form.title}
                                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                                        placeholder="เช่น: แจ้งปิดปรับปรุงระบบ"
                                        className="rounded-xl"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="content">เนื้อหา *</Label>
                                    <Textarea
                                        id="content"
                                        value={form.content}
                                        onChange={(e) => setForm({ ...form, content: e.target.value })}
                                        placeholder="รายละเอียดของประกาศ..."
                                        className="rounded-xl min-h-[150px]"
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="glass-card border-0 rounded-2xl">
                            <CardHeader>
                                <CardTitle className="text-base">ประเภทประกาศ</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    {typeOptions.map((option) => {
                                        const IconComponent = option.icon
                                        return (
                                            <button
                                                key={option.value}
                                                type="button"
                                                onClick={() => setForm({ ...form, type: option.value })}
                                                className={`p-4 rounded-xl border-2 transition-all ${form.type === option.value
                                                    ? option.color + ' border-current'
                                                    : 'bg-slate-50 text-slate-600 border-transparent hover:border-slate-200'
                                                    }`}
                                            >
                                                <IconComponent className="w-6 h-6 mx-auto mb-2" />
                                                <span className="text-sm font-medium">{option.label}</span>
                                            </button>
                                        )
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar Settings */}
                    <div className="space-y-6">
                        <Card className="glass-card border-0 rounded-2xl">
                            <CardHeader>
                                <CardTitle className="text-base">การตั้งค่า</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="is_active">เปิดใช้งาน</Label>
                                    <Switch
                                        id="is_active"
                                        checked={form.is_active}
                                        onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="show_on_login">แสดงตอนล็อคอิน</Label>
                                    <Switch
                                        id="show_on_login"
                                        checked={form.show_on_login}
                                        onCheckedChange={(checked) => setForm({ ...form, show_on_login: checked })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="priority">ลำดับความสำคัญ</Label>
                                    <Input
                                        id="priority"
                                        type="number"
                                        value={form.priority}
                                        onChange={(e) => setForm({ ...form, priority: parseInt(e.target.value) || 0 })}
                                        className="rounded-xl"
                                        min="0"
                                    />
                                    <p className="text-xs text-slate-400">ยิ่งตัวเลขสูง ยิ่งแสดงก่อน</p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="expires_at">วันหมดอายุ (ถ้ามี)</Label>
                                    <Input
                                        id="expires_at"
                                        type="datetime-local"
                                        value={form.expires_at}
                                        onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
                                        className="rounded-xl"
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="glass-card border-0 rounded-2xl">
                            <CardHeader>
                                <CardTitle className="text-base">กลุ่มเป้าหมาย</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {roleOptions.map((role) => (
                                    <div key={role.value} className="flex items-center space-x-2">
                                        <Checkbox
                                            id={`role-${role.value}`}
                                            checked={form.target_roles.includes(role.value)}
                                            onCheckedChange={(checked) => handleRoleChange(role.value, checked as boolean)}
                                        />
                                        <label
                                            htmlFor={`role-${role.value}`}
                                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                        >
                                            {role.label}
                                        </label>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Button
                            type="submit"
                            className="w-full bg-indigo-500 hover:bg-indigo-600 rounded-xl"
                            disabled={loading}
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {loading ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    )
}
