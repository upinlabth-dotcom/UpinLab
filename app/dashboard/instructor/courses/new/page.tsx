'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
    ArrowLeft, ImagePlus, Upload, X, Loader2,
    Youtube, CircleDollarSign, Sparkles, CheckCircle,
    AlertTriangle, Info, ChevronRight
} from 'lucide-react'

export default function NewCoursePage() {
    const router = useRouter()
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isFree, setIsFree] = useState(false)
    const [message, setMessage] = useState({ type: '', text: '' })

    // Image upload state
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string>('')
    const [uploadingImage, setUploadingImage] = useState(false)

    // Form data
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [priceThb, setPriceThb] = useState('')
    const [previewVideoUrl, setPreviewVideoUrl] = useState('')

    const supabase = createClient()

    // Convert YouTube URL to embed format
    const getYoutubeEmbedUrl = (url: string): string => {
        if (!url) return ''
        if (url.includes('/embed/')) return url

        let videoId = ''
        if (url.includes('youtu.be/')) {
            videoId = url.split('youtu.be/')[1]?.split('?')[0] || ''
        } else if (url.includes('youtube.com/watch')) {
            const urlParams = new URLSearchParams(url.split('?')[1])
            videoId = urlParams.get('v') || ''
        } else if (url.includes('youtube.com/v/')) {
            videoId = url.split('youtube.com/v/')[1]?.split('?')[0] || ''
        }

        if (videoId) {
            return `https://www.youtube.com/embed/${videoId}`
        }
        return url
    }

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            if (!file.type.startsWith('image/')) {
                setMessage({ type: 'error', text: 'รองรับเฉพาะไฟล์รูปภาพ' })
                return
            }
            if (file.size > 10 * 1024 * 1024) {
                setMessage({ type: 'error', text: 'ขนาดไฟล์ต้องไม่เกิน 10MB' })
                return
            }
            setImageFile(file)
            setImagePreview(URL.createObjectURL(file))
            setMessage({ type: '', text: '' })
        }
    }

    const removeImage = () => {
        setImageFile(null)
        setImagePreview('')
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const uploadImage = async (): Promise<string | null> => {
        if (!imageFile) return null

        setUploadingImage(true)
        try {
            const fileExt = imageFile.name.split('.').pop()
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
            const filePath = `covers/${fileName}`

            const { error: uploadError } = await supabase.storage
                .from('courses')
                .upload(filePath, imageFile)

            if (uploadError) throw uploadError

            const { data: { publicUrl } } = supabase.storage
                .from('courses')
                .getPublicUrl(filePath)

            return publicUrl
        } catch (error: any) {
            console.error('Upload error:', error)
            throw new Error('ไม่สามารถอัปโหลดรูปภาพได้')
        } finally {
            setUploadingImage(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!title.trim()) {
            setMessage({ type: 'error', text: 'กรุณาระบุชื่อคอร์ส' })
            return
        }

        setIsLoading(true)
        setMessage({ type: '', text: '' })

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('กรุณาเข้าสู่ระบบ')

            const { data: instructorProfile } = await supabase
                .from('instructor_profiles')
                .select('id')
                .eq('user_id', user.id)
                .single()

            if (!instructorProfile) throw new Error('ไม่พบข้อมูลผู้สอน')

            let coverImageUrl: string | null = null
            if (imageFile) {
                coverImageUrl = await uploadImage()
            }

            const coursePrice = isFree ? 0 : (priceThb ? parseFloat(priceThb) : 0)

            const { data: course, error } = await supabase
                .from('courses')
                .insert({
                    title,
                    description: description || null,
                    cover_image: coverImageUrl,
                    preview_video_url: previewVideoUrl ? getYoutubeEmbedUrl(previewVideoUrl) : null,
                    is_free: isFree,
                    required_role: isFree ? 'guest' : 'member',
                    instructor_id: instructorProfile.id,
                    price_thb: coursePrice,
                    price_coin: Math.ceil(coursePrice / 10),
                })
                .select()
                .single()

            if (error) throw error

            if (course && !isFree && priceThb && parseFloat(priceThb) > 0) {
                await supabase.from('products').insert({
                    type: 'course',
                    title,
                    description: description || null,
                    cover_image: coverImageUrl,
                    price_thb: parseFloat(priceThb),
                    price_coin: Math.floor(parseFloat(priceThb) * 10),
                    course_id: course.id,
                    owner_id: user.id,
                    status: 'draft',
                })
            }

            setMessage({ type: 'success', text: 'สร้างคอร์สสำเร็จ' })
            router.push(`/dashboard/instructor/courses/${course.id}`)
        } catch (error: any) {
            console.error('Create course error:', error)
            setMessage({ type: 'error', text: error.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่' })
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen">
            {/* Header */}
            <div className="border-b border-white/10 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-4xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/dashboard/instructor/courses"
                                className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                <span className="text-sm">กลับ</span>
                            </Link>
                            <div className="h-5 w-px bg-white/20" />
                            <h1 className="text-lg font-semibold text-white">สร้างคอร์สใหม่</h1>
                        </div>
                        <Button
                            onClick={handleSubmit}
                            disabled={isLoading || uploadingImage || !title.trim()}
                            className="rounded-xl gap-2"
                        >
                            {(isLoading || uploadingImage) ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    กำลังสร้าง...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-4 h-4" />
                                    สร้างคอร์ส
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-4xl mx-auto px-4 py-8">
                {/* Alert Message */}
                {message.text && (
                    <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${
                        message.type === 'success'
                            ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                            : 'bg-red-500/10 border border-red-500/20 text-red-400'
                    }`}>
                        {message.type === 'success' ? (
                            <CheckCircle className="w-5 h-5 flex-shrink-0" />
                        ) : (
                            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                        )}
                        <span className="text-sm">{message.text}</span>
                    </div>
                )}

                <div className="grid lg:grid-cols-5 gap-8">
                    {/* Main Form */}
                    <div className="lg:col-span-3 space-y-6">
                        {/* Basic Info */}
                        <Card className="bg-white/5 border-white/10 rounded-2xl overflow-hidden">
                            <div className="p-6 border-b border-white/10">
                                <h2 className="text-white font-semibold">ข้อมูลพื้นฐาน</h2>
                                <p className="text-sm text-white/50 mt-1">รายละเอียดหลักของคอร์ส</p>
                            </div>
                            <CardContent className="p-6 space-y-5">
                                <div className="space-y-2">
                                    <Label className="text-white text-sm">
                                        ชื่อคอร์ส <span className="text-red-400">*</span>
                                    </Label>
                                    <Input
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="เช่น เริ่มต้นพัฒนาเว็บไซต์ด้วย React"
                                        className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-white text-sm">คำอธิบาย</Label>
                                    <Textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="อธิบายสิ่งที่ผู้เรียนจะได้รับจากคอร์สนี้..."
                                        rows={4}
                                        className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl resize-none"
                                    />
                                    <p className="text-xs text-white/40">คำอธิบายที่ดีช่วยให้ผู้เรียนตัดสินใจได้ง่ายขึ้น</p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Media */}
                        <Card className="bg-white/5 border-white/10 rounded-2xl overflow-hidden">
                            <div className="p-6 border-b border-white/10">
                                <h2 className="text-white font-semibold">สื่อประกอบ</h2>
                                <p className="text-sm text-white/50 mt-1">รูปภาพและวิดีโอแนะนำคอร์ส</p>
                            </div>
                            <CardContent className="p-6 space-y-5">
                                {/* Cover Image */}
                                <div className="space-y-2">
                                    <Label className="text-white text-sm flex items-center gap-2">
                                        <ImagePlus className="w-4 h-4 text-white/50" />
                                        ภาพปกคอร์ส
                                    </Label>

                                    {imagePreview ? (
                                        <div className="relative rounded-xl overflow-hidden border border-white/10 aspect-video">
                                            <img
                                                src={imagePreview}
                                                alt="Preview"
                                                className="w-full h-full object-cover"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                size="sm"
                                                className="absolute bottom-3 right-3 rounded-lg gap-2"
                                                onClick={removeImage}
                                            >
                                                <X className="w-4 h-4" />
                                                ลบรูป
                                            </Button>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            className="border border-dashed border-white/20 rounded-xl p-8 text-center cursor-pointer hover:border-violet-500/50 hover:bg-violet-500/5 transition-all aspect-video flex flex-col items-center justify-center"
                                        >
                                            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
                                                <Upload className="w-6 h-6 text-white/40" />
                                            </div>
                                            <p className="text-white/70 text-sm mb-1">คลิกเพื่ออัปโหลดรูปภาพ</p>
                                            <p className="text-xs text-white/40">PNG, JPG หรือ WebP (สูงสุด 10MB)</p>
                                            <p className="text-xs text-white/30 mt-2">แนะนำ 1280 × 720 พิกเซล</p>
                                        </div>
                                    )}

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageSelect}
                                        className="hidden"
                                    />
                                </div>

                                {/* Preview Video */}
                                <div className="space-y-2">
                                    <Label className="text-white text-sm flex items-center gap-2">
                                        <Youtube className="w-4 h-4 text-red-500" />
                                        วิดีโอตัวอย่าง
                                    </Label>
                                    <Input
                                        value={previewVideoUrl}
                                        onChange={(e) => setPreviewVideoUrl(e.target.value)}
                                        placeholder="วาง URL จาก YouTube"
                                        className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
                                    />
                                    <p className="text-xs text-white/40">
                                        วิดีโอสั้นๆ แนะนำคอร์สช่วยเพิ่มยอดลงทะเบียน
                                    </p>

                                    {previewVideoUrl && getYoutubeEmbedUrl(previewVideoUrl) && (
                                        <div className="rounded-xl overflow-hidden bg-black aspect-video border border-white/10 mt-3">
                                            <iframe
                                                src={getYoutubeEmbedUrl(previewVideoUrl)}
                                                className="w-full h-full"
                                                allowFullScreen
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            />
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Pricing */}
                        <Card className="bg-white/5 border-white/10 rounded-2xl overflow-hidden">
                            <div className="p-6 border-b border-white/10">
                                <h2 className="text-white font-semibold flex items-center gap-2">
                                    <CircleDollarSign className="w-5 h-5 text-emerald-400" />
                                    ราคา
                                </h2>
                            </div>
                            <CardContent className="p-6 space-y-4">
                                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                                    <div>
                                        <p className="text-white text-sm font-medium">คอร์สฟรี</p>
                                        <p className="text-xs text-white/50 mt-0.5">เปิดให้เรียนโดยไม่เสียค่าใช้จ่าย</p>
                                    </div>
                                    <Switch
                                        checked={isFree}
                                        onCheckedChange={setIsFree}
                                    />
                                </div>

                                {!isFree && (
                                    <div className="space-y-2">
                                        <Label className="text-white/70 text-sm">ราคา (บาท)</Label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50">฿</span>
                                            <Input
                                                value={priceThb}
                                                onChange={(e) => setPriceThb(e.target.value)}
                                                type="number"
                                                min="0"
                                                step="1"
                                                placeholder="0"
                                                className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 pl-10 text-lg"
                                            />
                                        </div>
                                    </div>
                                )}

                                {isFree && (
                                    <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                                        <p className="text-xs text-emerald-400">
                                            ทุกคนสามารถเข้าถึงคอร์สนี้ได้ฟรี
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Tips */}
                        <Card className="bg-violet-500/10 border-violet-500/20 rounded-2xl">
                            <CardContent className="p-5">
                                <div className="flex items-start gap-3">
                                    <Info className="w-5 h-5 text-violet-400 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-violet-300 mb-2">ขั้นตอนถัดไป</p>
                                        <ul className="text-xs text-violet-300/70 space-y-1.5">
                                            <li className="flex items-center gap-2">
                                                <ChevronRight className="w-3 h-3" />
                                                เพิ่มบทเรียนและเนื้อหา
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <ChevronRight className="w-3 h-3" />
                                                ตรวจสอบและเผยแพร่คอร์ส
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Status */}
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-white/50">สถานะ</span>
                                <span className="text-amber-400 font-medium">ฉบับร่าง</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
