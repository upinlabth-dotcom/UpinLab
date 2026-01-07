'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
    GraduationCap, BookOpen, Award, Send, CheckCircle2,
    Clock, XCircle, AlertCircle, Plus, X, Globe, Youtube,
    Facebook, Twitter, Briefcase, Sparkles, FileText, Link2, ArrowRight
} from 'lucide-react'
import Link from 'next/link'
import { submitInstructorApplication, ApplicationData } from './actions'

interface Application {
    id: string
    status: 'pending' | 'approved' | 'rejected' | 'under_review'
    bio: string
    expertise: string[]
    experience: string
    motivation: string
    admin_note: string | null
    created_at: string
    reviewed_at: string | null
}

interface InstructorProfile {
    id: string
    bio: string
    expertise: string[]
    status: string
}

export default function BecomeInstructorPage() {
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [application, setApplication] = useState<Application | null>(null)
    const [instructorProfile, setInstructorProfile] = useState<InstructorProfile | null>(null)
    const [message, setMessage] = useState({ type: '', text: '' })

    // Form state
    const [bio, setBio] = useState('')
    const [expertise, setExpertise] = useState<string[]>([])
    const [expertiseInput, setExpertiseInput] = useState('')
    const [experience, setExperience] = useState('')
    const [motivation, setMotivation] = useState('')
    const [portfolioUrl, setPortfolioUrl] = useState('')
    const [socialLinks, setSocialLinks] = useState({
        facebook: '',
        youtube: '',
        twitter: '',
        website: ''
    })

    const supabase = createClient()

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        // Check instructor profile
        const { data: profile } = await supabase
            .from('instructor_profiles')
            .select('*')
            .eq('user_id', user.id)
            .single()

        if (profile) {
            setInstructorProfile(profile)
            setLoading(false)
            return
        }

        // Check existing application
        const { data: app } = await supabase
            .from('instructor_applications')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single()

        if (app) {
            setApplication(app)
        }

        setLoading(false)
    }

    const addExpertise = () => {
        const trimmed = expertiseInput.trim()
        if (trimmed && !expertise.includes(trimmed) && expertise.length < 10) {
            setExpertise([...expertise, trimmed])
            setExpertiseInput('')
        }
    }

    const removeExpertise = (item: string) => {
        setExpertise(expertise.filter(e => e !== item))
    }

    const handleSubmit = async () => {
        // Validation
        if (!bio.trim()) {
            setMessage({ type: 'error', text: 'กรุณากรอกประวัติโดยย่อ' })
            return
        }
        if (expertise.length === 0) {
            setMessage({ type: 'error', text: 'กรุณาเพิ่มความเชี่ยวชาญอย่างน้อย 1 รายการ' })
            return
        }
        if (!experience.trim()) {
            setMessage({ type: 'error', text: 'กรุณากรอกประสบการณ์การสอน' })
            return
        }
        if (!motivation.trim()) {
            setMessage({ type: 'error', text: 'กรุณากรอกเหตุผลที่ต้องการเป็น Instructor' })
            return
        }

        setSubmitting(true)
        setMessage({ type: '', text: '' })

        const data: ApplicationData = {
            bio: bio.trim(),
            expertise,
            experience: experience.trim(),
            motivation: motivation.trim(),
            portfolio_url: portfolioUrl.trim() || undefined,
            social_links: {
                facebook: socialLinks.facebook.trim() || undefined,
                youtube: socialLinks.youtube.trim() || undefined,
                twitter: socialLinks.twitter.trim() || undefined,
                website: socialLinks.website.trim() || undefined
            }
        }

        const result = await submitInstructorApplication(data)

        if (result.success) {
            setMessage({ type: 'success', text: 'ส่งใบสมัครสำเร็จ! เราจะพิจารณาและแจ้งผลให้ทราบ' })
            fetchData()
        } else {
            setMessage({ type: 'error', text: result.error || 'เกิดข้อผิดพลาด' })
        }

        setSubmitting(false)
    }

    const statusConfig = {
        pending: { icon: Clock, color: 'bg-amber-100 text-amber-700 border-amber-200', label: 'รอพิจารณา' },
        under_review: { icon: FileText, color: 'bg-blue-100 text-blue-700 border-blue-200', label: 'กำลังพิจารณา' },
        approved: { icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-700 border-emerald-200', label: 'อนุมัติแล้ว' },
        rejected: { icon: XCircle, color: 'bg-red-100 text-red-700 border-red-200', label: 'ไม่ผ่านการพิจารณา' }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500"></div>
            </div>
        )
    }

    // Already an instructor
    if (instructorProfile) {
        return (
            <div className="max-w-2xl mx-auto space-y-6">
                <Card className="glass-card border-0 rounded-3xl overflow-hidden">
                    <div className="h-32 bg-gradient-to-r from-emerald-500 to-teal-500 relative">
                        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NDEgMC0xOCA4LjA1OS0xOCAxOHM4LjA1OSAxOCAxOCAxOGM5Ljk0MSAwIDE4LTguMDU5IDE4LTE4cy04LjA1OS0xOC0xOC0xOHptMCAzMmMtNy43MzIgMC0xNC02LjI2OC0xNC0xNHM2LjI2OC0xNCAxNC0xNCAxNCA2LjI2OCAxNCAxNC02LjI2OCAxNC0xNCAxNHoiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iLjA1Ii8+PC9nPjwvc3ZnPg==')] opacity-30" />
                    </div>
                    <CardContent className="relative px-6 pb-6 -mt-12 text-center">
                        <div className="w-24 h-24 rounded-full bg-white shadow-xl flex items-center justify-center mx-auto mb-4">
                            <GraduationCap className="w-12 h-12 text-emerald-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-2">คุณเป็น Instructor แล้ว!</h2>
                        <p className="text-slate-500 mb-6">คุณสามารถสร้างและจัดการคอร์สได้แล้ว</p>
                        <div className="flex flex-wrap justify-center gap-2 mb-6">
                            {instructorProfile.expertise?.map((item, i) => (
                                <Badge key={i} variant="secondary" className="bg-emerald-100 text-emerald-700">
                                    {item}
                                </Badge>
                            ))}
                        </div>
                        <Button asChild className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl">
                            <Link href="/dashboard/instructor/courses">
                                ไปหน้าจัดการคอร์ส
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    // Has existing application
    if (application) {
        const status = statusConfig[application.status]
        const StatusIcon = status.icon

        return (
            <div className="max-w-2xl mx-auto space-y-6">
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-bold text-slate-800">สถานะใบสมัคร</h1>
                    <p className="text-slate-500">ติดตามสถานะการสมัครเป็น Instructor ของคุณ</p>
                </div>

                <Card className="glass-card border-0 rounded-3xl overflow-hidden">
                    <CardContent className="p-8">
                        <div className="flex flex-col items-center text-center mb-8">
                            <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 ${status.color}`}>
                                <StatusIcon className="w-10 h-10" />
                            </div>
                            <Badge className={`${status.color} border px-4 py-1 text-sm`}>
                                {status.label}
                            </Badge>
                            <p className="text-sm text-slate-500 mt-4">
                                สมัครเมื่อ: {new Date(application.created_at).toLocaleDateString('th-TH', {
                                    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                })}
                            </p>
                            {application.reviewed_at && (
                                <p className="text-sm text-slate-500">
                                    พิจารณาเมื่อ: {new Date(application.reviewed_at).toLocaleDateString('th-TH', {
                                        year: 'numeric', month: 'long', day: 'numeric'
                                    })}
                                </p>
                            )}
                        </div>

                        {application.admin_note && (
                            <div className={`p-4 rounded-xl mb-6 ${application.status === 'rejected' ? 'bg-red-50 border border-red-200' : 'bg-blue-50 border border-blue-200'
                                }`}>
                                <p className="text-sm font-medium text-slate-700 mb-1">หมายเหตุจาก Admin:</p>
                                <p className="text-sm text-slate-600">{application.admin_note}</p>
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="p-4 rounded-xl bg-slate-50">
                                <p className="text-xs text-slate-500 mb-1">ประวัติโดยย่อ</p>
                                <p className="text-sm text-slate-700">{application.bio}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50">
                                <p className="text-xs text-slate-500 mb-2">ความเชี่ยวชาญ</p>
                                <div className="flex flex-wrap gap-2">
                                    {application.expertise.map((item, i) => (
                                        <Badge key={i} variant="secondary">{item}</Badge>
                                    ))}
                                </div>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50">
                                <p className="text-xs text-slate-500 mb-1">ประสบการณ์การสอน</p>
                                <p className="text-sm text-slate-700">{application.experience}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50">
                                <p className="text-xs text-slate-500 mb-1">เหตุผลที่ต้องการเป็น Instructor</p>
                                <p className="text-sm text-slate-700">{application.motivation}</p>
                            </div>
                        </div>

                        {application.status === 'rejected' && (
                            <div className="mt-6 pt-6 border-t border-slate-100">
                                <p className="text-sm text-slate-500 text-center mb-4">
                                    คุณสามารถสมัครใหม่ได้หลังจากปรับปรุงข้อมูลตามคำแนะนำ
                                </p>
                                <Button
                                    onClick={() => setApplication(null)}
                                    className="w-full bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl"
                                >
                                    สมัครใหม่
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        )
    }

    // Application form
    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold text-slate-800">สมัครเป็น Instructor</h1>
                <p className="text-slate-500">แบ่งปันความรู้และสร้างรายได้ไปกับเรา</p>
            </div>

            {/* Benefits */}
            <div className="grid grid-cols-3 gap-4">
                <Card className="glass-card border-0 rounded-2xl p-4 text-center">
                    <div className="w-12 h-12 rounded-xl bg-rose-100 flex items-center justify-center mx-auto mb-3">
                        <BookOpen className="w-6 h-6 text-rose-500" />
                    </div>
                    <h3 className="font-semibold text-slate-800 text-sm">สร้างคอร์ส</h3>
                    <p className="text-xs text-slate-500 mt-1">สร้างและจัดการคอร์สของคุณเอง</p>
                </Card>
                <Card className="glass-card border-0 rounded-2xl p-4 text-center">
                    <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center mx-auto mb-3">
                        <Sparkles className="w-6 h-6 text-emerald-500" />
                    </div>
                    <h3 className="font-semibold text-slate-800 text-sm">สร้างรายได้</h3>
                    <p className="text-xs text-slate-500 mt-1">รับส่วนแบ่งจากยอดขายคอร์ส</p>
                </Card>
                <Card className="glass-card border-0 rounded-2xl p-4 text-center">
                    <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center mx-auto mb-3">
                        <Award className="w-6 h-6 text-violet-500" />
                    </div>
                    <h3 className="font-semibold text-slate-800 text-sm">สร้างชื่อเสียง</h3>
                    <p className="text-xs text-slate-500 mt-1">เป็นที่รู้จักในวงการ AI</p>
                </Card>
            </div>

            {/* Form */}
            <Card className="glass-card border-0 rounded-3xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <GraduationCap className="w-5 h-5 text-rose-500" />
                        ข้อมูลการสมัคร
                    </CardTitle>
                    <CardDescription>กรอกข้อมูลให้ครบถ้วนเพื่อพิจารณาเป็น Instructor</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Bio */}
                    <div className="space-y-2">
                        <Label className="text-slate-700 font-medium">
                            ประวัติโดยย่อ <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="แนะนำตัวเอง ประสบการณ์ และความสนใจ..."
                            className="min-h-[100px] rounded-xl border-slate-200"
                        />
                    </div>

                    {/* Expertise */}
                    <div className="space-y-2">
                        <Label className="text-slate-700 font-medium">
                            ความเชี่ยวชาญ <span className="text-red-500">*</span>
                        </Label>
                        <div className="flex gap-2">
                            <Input
                                value={expertiseInput}
                                onChange={(e) => setExpertiseInput(e.target.value)}
                                placeholder="เช่น Machine Learning, Python, AI Art"
                                className="flex-1 rounded-xl border-slate-200"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault()
                                        addExpertise()
                                    }
                                }}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={addExpertise}
                                className="rounded-xl"
                            >
                                <Plus className="w-4 h-4" />
                            </Button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {expertise.map((item, i) => (
                                <Badge key={i} variant="secondary" className="gap-1 pr-1">
                                    {item}
                                    <button
                                        type="button"
                                        onClick={() => removeExpertise(item)}
                                        className="ml-1 hover:bg-slate-300 rounded p-0.5"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </Badge>
                            ))}
                        </div>
                        <p className="text-xs text-slate-400">กด Enter หรือปุ่ม + เพื่อเพิ่ม (สูงสุด 10 รายการ)</p>
                    </div>

                    {/* Experience */}
                    <div className="space-y-2">
                        <Label className="text-slate-700 font-medium flex items-center gap-2">
                            <Briefcase className="w-4 h-4" />
                            ประสบการณ์การสอน <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                            value={experience}
                            onChange={(e) => setExperience(e.target.value)}
                            placeholder="อธิบายประสบการณ์การสอน การอบรม หรือการแบ่งปันความรู้..."
                            className="min-h-[100px] rounded-xl border-slate-200"
                        />
                    </div>

                    {/* Motivation */}
                    <div className="space-y-2">
                        <Label className="text-slate-700 font-medium flex items-center gap-2">
                            <Sparkles className="w-4 h-4" />
                            ทำไมถึงอยากเป็น Instructor? <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                            value={motivation}
                            onChange={(e) => setMotivation(e.target.value)}
                            placeholder="เหตุผลและแรงบันดาลใจที่ต้องการเป็น Instructor..."
                            className="min-h-[80px] rounded-xl border-slate-200"
                        />
                    </div>

                    {/* Portfolio URL */}
                    <div className="space-y-2">
                        <Label className="text-slate-700 font-medium flex items-center gap-2">
                            <Link2 className="w-4 h-4" />
                            Portfolio URL (ถ้ามี)
                        </Label>
                        <Input
                            value={portfolioUrl}
                            onChange={(e) => setPortfolioUrl(e.target.value)}
                            placeholder="https://..."
                            className="rounded-xl border-slate-200"
                        />
                    </div>

                    {/* Social Links */}
                    <div className="space-y-3">
                        <Label className="text-slate-700 font-medium">Social Media (ถ้ามี)</Label>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="flex items-center gap-2">
                                <Facebook className="w-4 h-4 text-blue-600" />
                                <Input
                                    value={socialLinks.facebook}
                                    onChange={(e) => setSocialLinks({ ...socialLinks, facebook: e.target.value })}
                                    placeholder="Facebook URL"
                                    className="rounded-xl border-slate-200 text-sm"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <Youtube className="w-4 h-4 text-red-600" />
                                <Input
                                    value={socialLinks.youtube}
                                    onChange={(e) => setSocialLinks({ ...socialLinks, youtube: e.target.value })}
                                    placeholder="YouTube URL"
                                    className="rounded-xl border-slate-200 text-sm"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <Twitter className="w-4 h-4 text-sky-500" />
                                <Input
                                    value={socialLinks.twitter}
                                    onChange={(e) => setSocialLinks({ ...socialLinks, twitter: e.target.value })}
                                    placeholder="Twitter/X URL"
                                    className="rounded-xl border-slate-200 text-sm"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <Globe className="w-4 h-4 text-slate-600" />
                                <Input
                                    value={socialLinks.website}
                                    onChange={(e) => setSocialLinks({ ...socialLinks, website: e.target.value })}
                                    placeholder="Website URL"
                                    className="rounded-xl border-slate-200 text-sm"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Message */}
                    {message.text && (
                        <div className={`p-4 rounded-xl flex items-start gap-3 ${message.type === 'success'
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                            : 'bg-red-50 border border-red-200 text-red-700'
                            }`}>
                            {message.type === 'success' ? (
                                <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                            ) : (
                                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                            )}
                            <p className="text-sm">{message.text}</p>
                        </div>
                    )}

                    {/* Submit */}
                    <Button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white rounded-xl py-6 text-base shadow-lg shadow-rose-500/25 gap-2"
                    >
                        <Send className="w-5 h-5" />
                        {submitting ? 'กำลังส่ง...' : 'ส่งใบสมัคร'}
                    </Button>

                    <p className="text-xs text-slate-400 text-center">
                        การสมัครจะถูกพิจารณาโดยทีมงาน และจะแจ้งผลภายใน 3-5 วันทำการ
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}
