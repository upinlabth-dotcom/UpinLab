'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { createLesson, updateLesson, deleteLesson } from '../actions'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
    BookOpen, ArrowLeft, ImageIcon, DollarSign, Save,
    Plus, Trash2, Edit3, Youtube, Upload, X, Loader2,
    CheckCircle2, AlertCircle, Video, ExternalLink, Eye, Rocket
} from 'lucide-react'

interface Lesson {
    id: string
    title: string
    video_url: string | null
    order_index: number
}

interface Course {
    id: string
    title: string
    description: string | null
    cover_image: string | null
    preview_video_url: string | null
    is_free: boolean
    price_thb: number | null
}

export default function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter()
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [courseId, setCourseId] = useState<string>('')
    const [course, setCourse] = useState<Course | null>(null)
    const [lessons, setLessons] = useState<Lesson[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState({ type: '', text: '' })

    // Course form
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [coverImage, setCoverImage] = useState('')
    const [previewVideoUrl, setPreviewVideoUrl] = useState('')
    const [isFree, setIsFree] = useState(false)
    const [priceThb, setPriceThb] = useState('')

    // Image upload
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string>('')
    const [uploadingImage, setUploadingImage] = useState(false)

    // Lesson form
    const [showLessonForm, setShowLessonForm] = useState(false)
    const [editingLesson, setEditingLesson] = useState<Lesson | null>(null)
    const [lessonTitle, setLessonTitle] = useState('')
    const [lessonVideoUrl, setLessonVideoUrl] = useState('')
    const [savingLesson, setSavingLesson] = useState(false)

    // Delete confirmation
    const [deleteConfirm, setDeleteConfirm] = useState<{ type: 'lesson', id: string } | null>(null)

    const supabase = createClient()

    useEffect(() => {
        params.then(p => {
            setCourseId(p.id)
            fetchCourse(p.id)
        })
    }, [params])

    async function fetchCourse(id: string) {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                router.push('/login')
                return
            }

            // Get instructor profile
            const { data: instructorProfile } = await supabase
                .from('instructor_profiles')
                .select('id')
                .eq('user_id', user.id)
                .single()

            if (!instructorProfile) {
                router.push('/dashboard/instructor')
                return
            }

            // Fetch course
            const { data: courseData, error } = await supabase
                .from('courses')
                .select('*')
                .eq('id', id)
                .eq('instructor_id', instructorProfile.id)
                .single()

            if (error || !courseData) {
                router.push('/dashboard/instructor/courses')
                return
            }

            setCourse(courseData)
            setTitle(courseData.title || '')
            setDescription(courseData.description || '')
            setCoverImage(courseData.cover_image || '')
            setImagePreview(courseData.cover_image || '')
            setPreviewVideoUrl(courseData.preview_video_url || '')
            setIsFree(courseData.is_free || false)
            setPriceThb(courseData.price_thb ? String(courseData.price_thb) : '')

            // Fetch lessons
            const { data: lessonsData } = await supabase
                .from('lessons')
                .select('*')
                .eq('course_id', id)
                .order('order_index', { ascending: true })

            setLessons(lessonsData || [])
        } catch (error) {
            console.error('Error fetching course:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            if (!file.type.startsWith('image/')) {
                setMessage({ type: 'error', text: 'กรุณาเลือกไฟล์รูปภาพเท่านั้น' })
                return
            }
            if (file.size > 10 * 1024 * 1024) {
                setMessage({ type: 'error', text: 'ไฟล์รูปภาพต้องไม่เกิน 10MB' })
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
        setCoverImage('')
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const uploadImage = async (): Promise<string | null> => {
        if (!imageFile) return coverImage || null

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
            throw new Error('อัพโหลดรูปภาพไม่สำเร็จ: ' + error.message)
        } finally {
            setUploadingImage(false)
        }
    }

    async function handleSaveCourse() {
        setSaving(true)
        setMessage({ type: '', text: '' })

        try {
            // Upload new image if selected
            let finalCoverImage = coverImage
            if (imageFile) {
                finalCoverImage = await uploadImage() || ''
            }

            const coursePrice = isFree ? 0 : (priceThb ? parseFloat(priceThb) : 0)

            const { error } = await supabase
                .from('courses')
                .update({
                    title,
                    description,
                    cover_image: finalCoverImage || null,
                    preview_video_url: previewVideoUrl ? getYoutubeEmbedUrl(previewVideoUrl) : null,
                    is_free: isFree,
                    required_role: isFree ? 'guest' : 'member',
                    price_thb: coursePrice,
                    price_coin: Math.ceil(coursePrice / 10),
                })
                .eq('id', courseId)

            if (error) throw error

            setCoverImage(finalCoverImage)
            setImageFile(null)
            setMessage({ type: 'success', text: 'บันทึกข้อมูลคอร์สสำเร็จ' })
            setTimeout(() => setMessage({ type: '', text: '' }), 3000)
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'เกิดข้อผิดพลาด' })
        } finally {
            setSaving(false)
        }
    }

    function openAddLesson() {
        setEditingLesson(null)
        setLessonTitle('')
        setLessonVideoUrl('')
        setShowLessonForm(true)
    }

    function openEditLesson(lesson: Lesson) {
        setEditingLesson(lesson)
        setLessonTitle(lesson.title)
        setLessonVideoUrl(lesson.video_url || '')
        setShowLessonForm(true)
    }

    async function handleSaveLesson() {
        if (!lessonTitle.trim()) {
            setMessage({ type: 'error', text: 'กรุณาใส่ชื่อบทเรียน' })
            return
        }

        setSavingLesson(true)

        try {
            // Convert YouTube URL to embed format before saving
            const embedUrl = getYoutubeEmbedUrl(lessonVideoUrl)

            if (editingLesson) {
                const result = await updateLesson(editingLesson.id, courseId, {
                    title: lessonTitle,
                    video_url: embedUrl,
                })
                if (result.error) throw new Error(result.error)

                setLessons(lessons.map(l =>
                    l.id === editingLesson.id
                        ? { ...l, title: lessonTitle, video_url: embedUrl }
                        : l
                ))
            } else {
                const maxOrder = lessons.length > 0
                    ? Math.max(...lessons.map(l => l.order_index))
                    : 0

                const result = await createLesson(courseId, {
                    title: lessonTitle,
                    video_url: embedUrl,
                    order_index: maxOrder + 1,
                })
                if (result.error) throw new Error(result.error)

                if (result.lesson) {
                    setLessons([...lessons, result.lesson])
                }
            }

            setShowLessonForm(false)
            setMessage({ type: 'success', text: editingLesson ? 'แก้ไขบทเรียนสำเร็จ' : 'เพิ่มบทเรียนสำเร็จ' })
            setTimeout(() => setMessage({ type: '', text: '' }), 3000)
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'เกิดข้อผิดพลาด' })
        } finally {
            setSavingLesson(false)
        }
    }

    async function handleDeleteLesson() {
        if (!deleteConfirm || deleteConfirm.type !== 'lesson') return

        try {
            const result = await deleteLesson(deleteConfirm.id, courseId)
            if (result.error) throw new Error(result.error)

            setLessons(lessons.filter(l => l.id !== deleteConfirm.id))
            setMessage({ type: 'success', text: 'ลบบทเรียนสำเร็จ' })
            setTimeout(() => setMessage({ type: '', text: '' }), 3000)
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'เกิดข้อผิดพลาด' })
        } finally {
            setDeleteConfirm(null)
        }
    }

    function getYoutubeEmbedUrl(url: string): string {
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

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    if (!course) {
        return (
            <div className="text-center py-16">
                <p className="text-white/50">ไม่พบคอร์ส</p>
            </div>
        )
    }

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button
                        asChild
                        variant="ghost"
                        size="icon"
                        className="rounded-xl text-white/70 hover:text-white hover:bg-white/10"
                    >
                        <Link href="/dashboard/instructor/courses">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                            <Edit3 className="w-6 h-6 text-violet-400" />
                            แก้ไขคอร์ส
                        </h1>
                        <p className="text-white/50">{course.title}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        asChild
                        className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl gap-2"
                    >
                        <Link href={`/dashboard/instructor/courses/${courseId}/promote`}>
                            <Rocket className="w-4 h-4" />
                            โปรโมทคอร์ส
                        </Link>
                    </Button>
                    <Button
                        asChild
                        variant="outline"
                        className="border-white/20 text-white/70 hover:text-white hover:bg-white/10 rounded-xl gap-2"
                    >
                        <Link href={`/courses/${courseId}`} target="_blank">
                            <Eye className="w-4 h-4" />
                            ดูหน้าคอร์ส
                        </Link>
                    </Button>
                </div>
            </div>

            {/* Message */}
            {message.text && (
                <div className={`p-4 rounded-xl flex items-center gap-2 ${message.type === 'success'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-red-500/20 text-red-300 border border-red-500/30'
                    }`}>
                    {message.type === 'success' ? (
                        <CheckCircle2 className="w-5 h-5" />
                    ) : (
                        <AlertCircle className="w-5 h-5" />
                    )}
                    {message.text}
                </div>
            )}

            {/* Course Details */}
            <Card className="bg-white/5 border-white/10 rounded-2xl">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-violet-400" />
                        ข้อมูลคอร์ส
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label className="text-white">ชื่อคอร์ส *</Label>
                        <Input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="bg-white/5 border-white/10 text-white rounded-xl"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="text-white">รายละเอียด</Label>
                        <Textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={4}
                            className="bg-white/5 border-white/10 text-white rounded-xl resize-none"
                        />
                    </div>

                    {/* Cover Image Upload */}
                    <div className="space-y-2">
                        <Label className="text-white flex items-center gap-2">
                            <ImageIcon className="w-4 h-4" />
                            รูปภาพปก
                        </Label>

                        {imagePreview ? (
                            <div className="relative rounded-xl overflow-hidden border border-white/10">
                                <img
                                    src={imagePreview}
                                    alt="Preview"
                                    className="w-full h-48 object-cover"
                                />
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    className="absolute top-2 right-2 rounded-full w-8 h-8"
                                    onClick={removeImage}
                                >
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>
                        ) : (
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center cursor-pointer hover:border-violet-500/50 hover:bg-white/5 transition-colors"
                            >
                                <Upload className="w-10 h-10 mx-auto mb-3 text-white/30" />
                                <p className="text-white/70 mb-1">คลิกเพื่ออัพโหลดรูปภาพ</p>
                                <p className="text-xs text-white/40">รองรับ JPG, PNG, WebP ขนาดไม่เกิน 10MB</p>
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

                    {/* Preview Video URL */}
                    <div className="space-y-2">
                        <Label className="text-white flex items-center gap-2">
                            <Youtube className="w-4 h-4 text-red-500" />
                            วิดีโอแนะนำคอร์ส (YouTube)
                        </Label>
                        <Input
                            value={previewVideoUrl}
                            onChange={(e) => setPreviewVideoUrl(e.target.value)}
                            placeholder="https://www.youtube.com/watch?v=xxxxx"
                            className="bg-white/5 border-white/10 text-white rounded-xl"
                        />
                        <p className="text-xs text-white/40">
                            ใส่ลิงก์ YouTube สำหรับวิดีโอแนะนำคอร์ส (ไม่บังคับ)
                        </p>

                        {/* Video Preview */}
                        {previewVideoUrl && (
                            <div className="rounded-xl overflow-hidden bg-black aspect-video border border-white/10">
                                <iframe
                                    src={getYoutubeEmbedUrl(previewVideoUrl)}
                                    className="w-full h-full"
                                    allowFullScreen
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex items-center gap-2">
                            <DollarSign className="w-5 h-5 text-emerald-400" />
                            <Label className="text-white font-medium">คอร์สฟรี</Label>
                        </div>
                        <Switch checked={isFree} onCheckedChange={setIsFree} />
                    </div>

                    {!isFree && (
                        <div className="space-y-2">
                            <Label className="text-white">ราคาคอร์ส (บาท)</Label>
                            <Input
                                type="number"
                                placeholder="เช่น 990"
                                value={priceThb}
                                onChange={(e) => setPriceThb(e.target.value)}
                                className="bg-white/5 border-white/10 text-white"
                            />
                            {priceThb && (
                                <p className="text-sm text-amber-400">
                                    หรือ {Math.ceil(parseFloat(priceThb) / 10).toLocaleString()} Coin
                                </p>
                            )}
                        </div>
                    )}

                    <Button
                        onClick={handleSaveCourse}
                        disabled={saving || uploadingImage}
                        className="w-full bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white rounded-xl gap-2"
                    >
                        {(saving || uploadingImage) && <Loader2 className="w-4 h-4 animate-spin" />}
                        <Save className="w-4 h-4" />
                        {uploadingImage ? 'กำลังอัพโหลดรูป...' : saving ? 'กำลังบันทึก...' : 'บันทึกข้อมูลคอร์ส'}
                    </Button>
                </CardContent>
            </Card>

            {/* Lessons Section */}
            <Card className="bg-white/5 border-white/10 rounded-2xl">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-white flex items-center gap-2">
                                <Video className="w-5 h-5 text-red-500" />
                                บทเรียน (YouTube)
                            </CardTitle>
                            <CardDescription className="text-white/50">
                                เพิ่มบทเรียนและใส่ลิงก์วิดีโอจาก YouTube
                            </CardDescription>
                        </div>
                        <Button
                            onClick={openAddLesson}
                            className="bg-red-500/20 text-red-300 hover:bg-red-500/30 rounded-xl gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            เพิ่มบทเรียน
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    {lessons.length > 0 ? (
                        <div className="space-y-3">
                            {lessons.map((lesson, index) => (
                                <div
                                    key={lesson.id}
                                    className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10 group hover:bg-white/10 transition-colors"
                                >
                                    <div className="flex items-center gap-3 flex-1 min-w-0">
                                        <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center text-violet-300 font-medium">
                                            {index + 1}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-white font-medium truncate">{lesson.title}</p>
                                            {lesson.video_url ? (
                                                <div className="flex items-center gap-1 text-sm text-red-400">
                                                    <Youtube className="w-3 h-3" />
                                                    <span>มีวิดีโอ YouTube</span>
                                                </div>
                                            ) : (
                                                <p className="text-sm text-white/40">ยังไม่มีวิดีโอ</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {lesson.video_url && (
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                asChild
                                                className="text-white/50 hover:text-white rounded-lg"
                                            >
                                                <a href={lesson.video_url} target="_blank" rel="noopener noreferrer">
                                                    <ExternalLink className="w-4 h-4" />
                                                </a>
                                            </Button>
                                        )}
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => openEditLesson(lesson)}
                                            className="text-white/50 hover:text-white rounded-lg"
                                        >
                                            <Edit3 className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => setDeleteConfirm({ type: 'lesson', id: lesson.id })}
                                            className="text-red-400/50 hover:text-red-400 rounded-lg"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <Youtube className="w-12 h-12 mx-auto mb-3 text-red-500/30" />
                            <p className="text-white/50 mb-4">ยังไม่มีบทเรียน</p>
                            <Button
                                onClick={openAddLesson}
                                variant="outline"
                                className="border-white/20 text-white/70 hover:text-white hover:bg-white/10 rounded-xl gap-2"
                            >
                                <Plus className="w-4 h-4" />
                                เพิ่มบทเรียนแรก
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* YouTube Guide */}
            <Card className="bg-red-500/10 border-red-500/20 rounded-2xl">
                <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                        <Youtube className="w-5 h-5 text-red-500 mt-0.5" />
                        <div className="text-sm">
                            <p className="font-medium text-white mb-1">วิธีใส่ลิงก์ YouTube</p>
                            <p className="text-white/60">
                                1. ไปที่วิดีโอใน YouTube ที่ต้องการ<br/>
                                2. คัดลอก URL จาก address bar<br/>
                                3. วางในช่อง YouTube URL ตอนเพิ่มบทเรียน
                            </p>
                            <p className="text-white/40 mt-2">
                                รองรับ: youtube.com/watch?v=xxx, youtu.be/xxx
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Lesson Form Dialog */}
            <AlertDialog open={showLessonForm} onOpenChange={setShowLessonForm}>
                <AlertDialogContent className="bg-slate-900 border-white/10 rounded-2xl max-w-lg">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-white flex items-center gap-2">
                            <Youtube className="w-5 h-5 text-red-500" />
                            {editingLesson ? 'แก้ไขบทเรียน' : 'เพิ่มบทเรียนใหม่'}
                        </AlertDialogTitle>
                    </AlertDialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label className="text-white">ชื่อบทเรียน *</Label>
                            <Input
                                value={lessonTitle}
                                onChange={(e) => setLessonTitle(e.target.value)}
                                placeholder="เช่น บทที่ 1: แนะนำคอร์ส"
                                className="bg-white/5 border-white/10 text-white rounded-xl"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-white flex items-center gap-2">
                                <Youtube className="w-4 h-4 text-red-500" />
                                YouTube URL
                            </Label>
                            <Input
                                value={lessonVideoUrl}
                                onChange={(e) => setLessonVideoUrl(e.target.value)}
                                placeholder="https://www.youtube.com/watch?v=xxxxx"
                                className="bg-white/5 border-white/10 text-white rounded-xl"
                            />
                            <p className="text-xs text-white/40">
                                วางลิงก์จาก YouTube ได้เลย ระบบจะแปลงให้อัตโนมัติ
                            </p>
                        </div>

                        {/* Video Preview */}
                        {lessonVideoUrl && (
                            <div className="rounded-xl overflow-hidden bg-black aspect-video">
                                <iframe
                                    src={getYoutubeEmbedUrl(lessonVideoUrl)}
                                    className="w-full h-full"
                                    allowFullScreen
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                />
                            </div>
                        )}
                    </div>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="bg-white/5 border-white/10 text-white hover:bg-white/10 rounded-xl">
                            ยกเลิก
                        </AlertDialogCancel>
                        <Button
                            onClick={handleSaveLesson}
                            disabled={savingLesson}
                            className="bg-red-500 hover:bg-red-600 text-white rounded-xl"
                        >
                            {savingLesson ? 'กำลังบันทึก...' : 'บันทึก'}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
                <AlertDialogContent className="bg-slate-900 border-white/10 rounded-2xl">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-white">ยืนยันการลบ</AlertDialogTitle>
                        <AlertDialogDescription className="text-white/60">
                            คุณต้องการลบบทเรียนนี้ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="bg-white/5 border-white/10 text-white hover:bg-white/10 rounded-xl">
                            ยกเลิก
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteLesson}
                            className="bg-red-500 hover:bg-red-600 text-white rounded-xl"
                        >
                            ลบ
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
