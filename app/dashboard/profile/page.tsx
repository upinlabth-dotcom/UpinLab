'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { User, Mail, Crown, Camera, Save, Sparkles, Shield, Check, ArrowRight } from 'lucide-react'
import Link from 'next/link'

interface Profile {
    id: string
    email: string
    role: string
    avatar_url: string | null
    full_name: string | null
    created_at: string
}

export default function ProfilePage() {
    const [profile, setProfile] = useState<Profile | null>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [fullName, setFullName] = useState('')
    const [avatarUrl, setAvatarUrl] = useState('')
    const [message, setMessage] = useState('')

    const supabase = createClient()

    useEffect(() => {
        fetchProfile()
    }, [])

    const fetchProfile = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single()

        if (data) {
            setProfile(data)
            setFullName(data.full_name || '')
            setAvatarUrl(data.avatar_url || user.user_metadata?.avatar_url || '')
        }
        setLoading(false)
    }

    const handleSave = async () => {
        if (!profile) return
        setSaving(true)
        setMessage('')

        const { error } = await supabase
            .from('profiles')
            .update({
                full_name: fullName,
                avatar_url: avatarUrl,
            })
            .eq('id', profile.id)

        if (error) {
            setMessage('error')
        } else {
            setMessage('success')
            fetchProfile()
        }
        setSaving(false)
        setTimeout(() => setMessage(''), 3000)
    }

    const roleConfig: Record<string, { gradient: string, label: string, icon: string, description: string, benefits: string[] }> = {
        'guest': {
            gradient: 'from-slate-500 to-slate-600',
            label: 'Guest',
            icon: '👤',
            description: 'บัญชีทั่วไป',
            benefits: ['เข้าถึงคอร์สฟรี', 'อ่านบทความพื้นฐาน']
        },
        'member': {
            gradient: 'from-amber-500 to-orange-500',
            label: 'Member',
            icon: '⭐',
            description: 'เข้าถึงคอร์ส Member',
            benefits: ['เข้าถึงคอร์ส Member ทั้งหมด', 'ดาวน์โหลดโปรแกรม Member', 'Community Discord']
        },
        'diamond': {
            gradient: 'from-cyan-500 to-blue-500',
            label: 'Diamond',
            icon: '💎',
            description: 'เข้าถึงทุกอย่าง + Programs',
            benefits: ['เข้าถึงทุกคอร์ส + Programs', 'Priority Support', 'Community พิเศษ', 'Early Access']
        },
        'admin': {
            gradient: 'from-rose-500 to-pink-500',
            label: 'Admin',
            icon: '🔧',
            description: 'จัดการระบบ',
            benefits: ['Full Access', 'Admin Panel', 'User Management']
        },
        'super_admin': {
            gradient: 'from-violet-500 to-purple-500',
            label: 'Super Admin',
            icon: '👑',
            description: 'สิทธิ์สูงสุด',
            benefits: ['Full System Access', 'All Permissions']
        },
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 animate-pulse" />
            </div>
        )
    }

    if (!profile) return null

    const currentRole = roleConfig[profile.role] || roleConfig['guest']
    const initials = (fullName || profile.email || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Header */}
            <div className="animate-slide-down">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center shadow-lg">
                        <User className="w-5 h-5 text-white" />
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-slate-800">โปรไฟล์ของฉัน</h1>
                </div>
                <p className="text-slate-500 text-sm">จัดการข้อมูลส่วนตัวของคุณ</p>
            </div>

            {/* Profile Card */}
            <div className="animate-slide-up delay-100">
                <div className="rounded-3xl overflow-hidden bg-white border border-slate-100 shadow-lg">
                    {/* Banner */}
                    <div className={`h-28 bg-gradient-to-r ${currentRole.gradient} relative overflow-hidden`}>
                        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NDEgMC0xOCA4LjA1OS0xOCAxOHM4LjA1OSAxOCAxOCAxOGM5Ljk0MSAwIDE4LTguMDU5IDE4LTE4cy04LjA1OS0xOC0xOC0xOHptMCAzMmMtNy43MzIgMC0xNC02LjI2OC0xNC0xNHM2LjI2OC0xNCAxNC0xNCAxNCA2LjI2OCAxNCAxNC02LjI2OCAxNC0xNCAxNHoiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iLjA1Ii8+PC9nPjwvc3ZnPg==')] opacity-30" />
                        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                    </div>

                    <div className="relative px-6 pb-6">
                        {/* Avatar */}
                        <div className="flex justify-center -mt-14 mb-4">
                            <div className="relative group">
                                <div className={`absolute inset-0 bg-gradient-to-r ${currentRole.gradient} rounded-full blur-lg opacity-50 group-hover:opacity-75 transition-opacity`} />
                                <Avatar className="h-28 w-28 ring-4 ring-white shadow-xl relative">
                                    <AvatarImage src={avatarUrl} alt={fullName || 'User'} />
                                    <AvatarFallback className={`bg-gradient-to-br ${currentRole.gradient} text-white text-2xl font-bold`}>
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                            </div>
                        </div>

                        {/* Name & Role */}
                        <div className="text-center mb-6">
                            <h2 className="text-xl font-bold text-slate-800">{fullName || 'ยังไม่ได้ตั้งชื่อ'}</h2>
                            <p className="text-sm text-slate-500">{profile.email}</p>
                            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r ${currentRole.gradient} text-white mt-4 shadow-lg`}>
                                <span className="text-lg">{currentRole.icon}</span>
                                <span>{currentRole.label}</span>
                            </div>
                        </div>

                        {/* Form */}
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-slate-700 font-medium flex items-center gap-2">
                                    <User className="w-4 h-4 text-slate-400" />
                                    ชื่อที่แสดง
                                </Label>
                                <Input
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="ใส่ชื่อที่ต้องการแสดง"
                                    className="rounded-xl border-slate-200 focus:border-rose-300 focus:ring-rose-300 h-12"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-700 font-medium flex items-center gap-2">
                                    <Camera className="w-4 h-4 text-slate-400" />
                                    URL รูปโปรไฟล์
                                </Label>
                                <Input
                                    value={avatarUrl}
                                    onChange={(e) => setAvatarUrl(e.target.value)}
                                    placeholder="https://example.com/avatar.jpg"
                                    className="rounded-xl border-slate-200 focus:border-rose-300 focus:ring-rose-300 h-12"
                                />
                                <p className="text-xs text-slate-400">ใส่ URL ของรูปภาพที่ต้องการใช้เป็นรูปโปรไฟล์</p>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-700 font-medium flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-slate-400" />
                                    อีเมล
                                </Label>
                                <Input
                                    value={profile.email}
                                    disabled
                                    className="rounded-xl bg-slate-50 text-slate-500 h-12"
                                />
                            </div>

                            {message && (
                                <div className={`text-sm text-center p-3 rounded-xl flex items-center justify-center gap-2 ${message === 'success'
                                    ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                                    : 'text-red-700 bg-red-50 border border-red-200'
                                    }`}>
                                    {message === 'success' ? (
                                        <>
                                            <Check className="w-4 h-4" />
                                            บันทึกสำเร็จ!
                                        </>
                                    ) : (
                                        'เกิดข้อผิดพลาดในการบันทึก'
                                    )}
                                </div>
                            )}

                            <Button
                                onClick={handleSave}
                                disabled={saving}
                                className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white rounded-xl h-12 text-base shadow-lg shadow-rose-500/25 gap-2"
                            >
                                <Save className="w-5 h-5" />
                                {saving ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Role Benefits Card */}
            <div className="animate-slide-up delay-200">
                <div className="rounded-2xl overflow-hidden bg-white border border-slate-100 p-5">
                    <div className="flex items-center gap-3 mb-4">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${currentRole.gradient} flex items-center justify-center shadow-lg`}>
                            <Shield className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-slate-800">สิทธิ์การใช้งาน</h3>
                            <p className="text-xs text-slate-500">ระดับสมาชิกและสิทธิประโยชน์ของคุณ</p>
                        </div>
                    </div>

                    <div className="space-y-2 mb-4">
                        {currentRole.benefits.map((benefit, i) => (
                            <div key={i} className="flex items-center gap-2 text-sm text-slate-600">
                                <div className={`w-5 h-5 rounded-full bg-gradient-to-br ${currentRole.gradient} flex items-center justify-center`}>
                                    <Check className="w-3 h-3 text-white" />
                                </div>
                                {benefit}
                            </div>
                        ))}
                    </div>

                    {(profile.role === 'guest' || profile.role === 'member') && (
                        <Link
                            href="/pricing"
                            className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 hover:border-amber-300 transition-colors group"
                        >
                            <div className="flex items-center gap-3">
                                <Sparkles className="w-6 h-6 text-amber-500" />
                                <div>
                                    <p className="text-sm font-medium text-amber-800">อัพเกรดเพื่อปลดล็อกเนื้อหาทั้งหมด!</p>
                                    <p className="text-xs text-amber-600">เข้าถึงคอร์สเรียนและ Programs พิเศษ</p>
                                </div>
                            </div>
                            <ArrowRight className="w-5 h-5 text-amber-500 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    )}

                    <div className="text-xs text-slate-400 text-center mt-4 pt-4 border-t border-slate-100">
                        สมาชิกตั้งแต่: {new Date(profile.created_at).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                </div>
            </div>
        </div>
    )
}
