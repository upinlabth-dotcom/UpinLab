'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
    ArrowLeft, Clock, Eye, Star, Share2, Heart, Bookmark,
    Facebook, Twitter, MessageCircle, Copy, CheckCircle2,
    Brain, Sparkles, Zap, Code, Rocket, ArrowRight, Lock
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

// Same articles data
const ARTICLES = [
    {
        id: '1',
        slug: 'chatgpt-prompts-101',
        title: '10 Prompt ChatGPT ที่ทุกคนต้องรู้',
        description: 'เรียนรู้เทคนิคการเขียน Prompt ที่จะทำให้ ChatGPT ตอบได้ตรงใจมากขึ้น พร้อมตัวอย่างที่ใช้ได้จริง',
        content: `## 1. Be Specific (เจาะจงให้ชัด)

แทนที่จะถามว่า "เขียนบทความให้หน่อย" ให้ลองถามว่า "เขียนบทความ 500 คำ เกี่ยวกับประโยชน์ของการออกกำลังกายตอนเช้า สำหรับคนทำงานออฟฟิศ โทนเป็นกันเอง"

## 2. Role Playing (กำหนดบทบาท)

เริ่มต้นด้วย "คุณคือ..." เช่น "คุณคือผู้เชี่ยวชาญด้านการตลาดดิจิทัลที่มีประสบการณ์ 10 ปี..."

## 3. Chain of Thought (คิดทีละขั้น)

เพิ่มคำว่า "ช่วยอธิบายทีละขั้นตอน" หรือ "Let's think step by step"

## 4. Few-Shot Examples (ให้ตัวอย่าง)

ให้ตัวอย่างสิ่งที่คุณต้องการ 2-3 ตัวอย่าง แล้ว ChatGPT จะเข้าใจรูปแบบที่คุณต้องการ

## 5. Output Format (กำหนดรูปแบบ)

ระบุรูปแบบที่ต้องการ เช่น "ตอบเป็นตาราง" "ตอบเป็น bullet points" "ตอบเป็น JSON"

## 6. Context Setting (ให้บริบท)

อธิบายบริบทของงาน เช่น "ฉันกำลังทำ presentation ให้ผู้บริหาร..."

## 7. Constraints (กำหนดข้อจำกัด)

ระบุข้อจำกัด เช่น "ไม่เกิน 100 คำ" "ไม่ใช้ศัพท์เทคนิค"

## 8. Iterative Refinement (ปรับปรุงทีละขั้น)

ถามต่อเนื่อง "ช่วยปรับให้..." "เพิ่มเติมในส่วน..."

## 9. Persona Prompting

สร้าง persona สำหรับ ChatGPT ที่เฉพาะเจาะจง

## 10. Meta Prompting

ถาม ChatGPT ว่า "ถ้าฉันต้องการ X ควรถามอย่างไร?"

---

## สรุป

การเขียน Prompt ที่ดีคือทักษะที่ต้องฝึกฝน ลองนำเทคนิคเหล่านี้ไปใช้และปรับให้เหมาะกับงานของคุณ!`,
        category: 'AI Tips',
        author: 'อ.สมชาย เทคโนโลยี',
        authorAvatar: 'อ.',
        readTime: 5,
        views: 1234,
        likes: 89,
        isPremium: false,
        price: 0,
        coverGradient: 'from-emerald-500 to-teal-500',
        icon: Brain,
        publishedAt: '2024-01-15',
        tags: ['ChatGPT', 'Prompt', 'AI', 'เทคนิค']
    },
    {
        id: '2',
        slug: 'midjourney-v6-guide',
        title: 'Midjourney V6: คู่มือสร้างภาพ AI สวยระดับมือโปร',
        description: 'ทุกสิ่งที่คุณต้องรู้เกี่ยวกับ Midjourney V6 ตั้งแต่ parameter พื้นฐานจนถึงเทคนิคขั้นสูง',
        content: `## What's New in V6

Midjourney V6 มาพร้อมกับ:
- Text rendering ที่ดีขึ้นมาก
- Prompt following ที่แม่นยำขึ้น
- Detail และ Realism สูงขึ้น

## Basic Parameters

- **--ar (Aspect Ratio)**: กำหนดสัดส่วนภาพ เช่น --ar 16:9
- **--v 6 (Version)**: ระบุเวอร์ชัน
- **--style raw**: ได้ภาพที่ดิบขึ้น ไม่มี Midjourney style

## Pro Tips

1. ใช้ภาษาธรรมชาติมากขึ้น V6 เข้าใจดีกว่า
2. ใส่รายละเอียดให้ครบ: แสง, มุมกล้อง, อารมณ์
3. ใช้ "text" ในเครื่องหมายคำพูดเมื่อต้องการข้อความในภาพ

## Example Prompts

### Portrait Photography
\`\`\`
Portrait of a Thai woman, soft natural lighting,
golden hour, bokeh background, shot on Canon EOS R5,
85mm lens --ar 3:4 --v 6
\`\`\`

### Product Photography
\`\`\`
Minimalist product photo of a coffee cup,
white marble surface, soft shadows,
professional studio lighting --ar 1:1 --v 6
\`\`\`

## Advanced Techniques

### Style Mixing
ผสมผสาน style จากหลายแหล่ง

### Image Prompting
ใช้รูปภาพเป็น reference

### Remix Mode
ปรับแต่ง generation ที่มีอยู่`,
        category: 'Tutorial',
        author: 'K.นภา โค้ดดิ้ง',
        authorAvatar: 'K.',
        readTime: 8,
        views: 2456,
        likes: 156,
        isPremium: false,
        price: 0,
        coverGradient: 'from-violet-500 to-purple-500',
        icon: Sparkles,
        publishedAt: '2024-01-12',
        tags: ['Midjourney', 'AI Art', 'Tutorial']
    },
    {
        id: '3',
        slug: 'automation-make-zapier',
        title: 'เปรียบเทียบ Make vs Zapier: เลือกอะไรดี?',
        description: 'วิเคราะห์ข้อดีข้อเสียของ 2 แพลตฟอร์ม Automation ยอดนิยม',
        content: `## Make (Integromat)

### ข้อดี
- ราคาถูกกว่า
- ยืดหยุ่นกว่า สร้าง flow ซับซ้อนได้
- Visual builder สวย

### ข้อเสีย
- Learning curve สูงกว่า

## Zapier

### ข้อดี
- ใช้ง่ายมาก
- Integration เยอะที่สุด

### ข้อเสีย
- แพงกว่า

## สรุป
- **เลือก Make**: ถ้าต้องการประหยัดและชอบ flexibility
- **เลือก Zapier**: ถ้าต้องการความง่าย`,
        category: 'Comparison',
        author: 'ดร.วิไล ดิจิทัล',
        authorAvatar: 'ดร.',
        readTime: 6,
        views: 987,
        likes: 45,
        isPremium: false,
        price: 0,
        coverGradient: 'from-blue-500 to-cyan-500',
        icon: Zap,
        publishedAt: '2024-01-10',
        tags: ['Automation', 'Make', 'Zapier']
    },
    {
        id: '4',
        slug: 'ai-side-income-2024',
        title: 'สร้างรายได้เสริมด้วย AI ในปี 2024',
        description: '7 วิธีสร้างรายได้เสริมด้วย AI ที่ทำได้จริง',
        content: `## บทความนี้เป็น Premium Content

สำหรับดูเนื้อหาเต็ม กรุณาปลดล็อกด้วยแต้มสะสม`,
        category: 'Business',
        author: 'อ.สมชาย เทคโนโลยี',
        authorAvatar: 'อ.',
        readTime: 10,
        views: 5678,
        likes: 234,
        isPremium: true,
        price: 50,
        coverGradient: 'from-amber-500 to-orange-500',
        icon: Rocket,
        publishedAt: '2024-01-08',
        tags: ['AI', 'Side Income', 'Freelance']
    },
    {
        id: '5',
        slug: 'python-ai-basics',
        title: 'Python สำหรับ AI: เริ่มต้นจาก 0',
        description: 'คู่มือเริ่มต้นเรียน Python เพื่อทำงานด้าน AI',
        content: `## บทความนี้เป็น Premium Content

สำหรับดูเนื้อหาเต็ม กรุณาปลดล็อกด้วยแต้มสะสม`,
        category: 'Programming',
        author: 'K.นภา โค้ดดิ้ง',
        authorAvatar: 'K.',
        readTime: 15,
        views: 3456,
        likes: 178,
        isPremium: true,
        price: 100,
        coverGradient: 'from-rose-500 to-pink-500',
        icon: Code,
        publishedAt: '2024-01-05',
        tags: ['Python', 'AI', 'Programming']
    }
]

export default function ArticleDetailPage() {
    const params = useParams()
    const slug = params.slug as string
    const [article, setArticle] = useState<typeof ARTICLES[0] | null>(null)
    const [liked, setLiked] = useState(false)
    const [saved, setSaved] = useState(false)
    const [copied, setCopied] = useState(false)
    const [showShareMenu, setShowShareMenu] = useState(false)
    const [user, setUser] = useState<any>(null)
    const supabase = createClient()

    useEffect(() => {
        // Find article
        const found = ARTICLES.find(a => a.slug === slug)
        setArticle(found || null)

        // Check user
        supabase.auth.getUser().then(({ data: { user } }) => {
            setUser(user)
        })
    }, [slug])

    async function copyLink() {
        const url = window.location.href
        try {
            await navigator.clipboard.writeText(url)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (err) {
            console.error('Failed to copy:', err)
        }
    }

    function shareToSocial(platform: string) {
        if (!article) return
        const text = `${article.title} - อ่านบทความดีๆ จาก UPIN LAB`
        const url = window.location.href

        let shareUrl = ''
        switch (platform) {
            case 'facebook':
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`
                break
            case 'twitter':
                shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`
                break
            case 'line':
                shareUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
                break
        }

        if (shareUrl) {
            window.open(shareUrl, '_blank', 'width=600,height=400')
        }
        setShowShareMenu(false)
    }

    if (!article) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="text-slate-500 mb-4">ไม่พบบทความ</p>
                    <Link href="/store/articles">
                        <Button variant="outline" className="rounded-xl">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            กลับไปหน้าบทความ
                        </Button>
                    </Link>
                </div>
            </div>
        )
    }

    const IconComponent = article.icon

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            {/* Header */}
            <div className={`bg-gradient-to-r ${article.coverGradient} text-white`}>
                <div className="container mx-auto px-4 py-8">
                    <Link href="/store/articles" className="inline-flex items-center gap-2 text-white/70 hover:text-white mb-6 transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                        กลับไปหน้าบทความ
                    </Link>

                    <div className="flex items-start gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                            <IconComponent className="w-8 h-8 text-white" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-lg">
                                    {article.category}
                                </span>
                                {article.isPremium && (
                                    <span className="text-xs font-medium bg-amber-500 px-2 py-1 rounded-lg flex items-center gap-1">
                                        <Star className="w-3 h-3" /> Premium
                                    </span>
                                )}
                            </div>
                            <h1 className="text-2xl md:text-3xl font-bold mb-3">{article.title}</h1>
                            <p className="text-white/80 mb-4">{article.description}</p>

                            <div className="flex flex-wrap items-center gap-4 text-sm text-white/70">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white text-xs font-bold">
                                        {article.authorAvatar}
                                    </div>
                                    <span>{article.author}</span>
                                </div>
                                <span className="flex items-center gap-1">
                                    <Clock className="w-4 h-4" /> {article.readTime} นาที
                                </span>
                                <span className="flex items-center gap-1">
                                    <Eye className="w-4 h-4" /> {article.views.toLocaleString()} views
                                </span>
                                <span className="flex items-center gap-1">
                                    <Heart className="w-4 h-4" /> {article.likes}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-3xl mx-auto">
                    {/* Action Buttons */}
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                className={`rounded-xl ${liked ? 'bg-rose-50 border-rose-200 text-rose-600' : ''}`}
                                onClick={() => setLiked(!liked)}
                            >
                                <Heart className={`w-4 h-4 mr-1 ${liked ? 'fill-rose-500' : ''}`} />
                                {liked ? 'ถูกใจแล้ว' : 'ถูกใจ'}
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                className={`rounded-xl ${saved ? 'bg-violet-50 border-violet-200 text-violet-600' : ''}`}
                                onClick={() => setSaved(!saved)}
                            >
                                <Bookmark className={`w-4 h-4 mr-1 ${saved ? 'fill-violet-500' : ''}`} />
                                {saved ? 'บันทึกแล้ว' : 'บันทึก'}
                            </Button>
                        </div>

                        <div className="relative">
                            <Button
                                variant="outline"
                                size="sm"
                                className="rounded-xl"
                                onClick={() => setShowShareMenu(!showShareMenu)}
                            >
                                <Share2 className="w-4 h-4 mr-1" />
                                แชร์ +10
                                <Star className="w-3 h-3 ml-1 text-amber-500 fill-amber-500" />
                            </Button>

                            {showShareMenu && (
                                <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-xl border p-3 z-10 w-48">
                                    <Button
                                        onClick={() => shareToSocial('facebook')}
                                        className="w-full mb-2 bg-[#1877F2] hover:bg-[#1877F2]/90 text-white text-xs"
                                        size="sm"
                                    >
                                        <Facebook className="w-4 h-4 mr-2" /> Facebook
                                    </Button>
                                    <Button
                                        onClick={() => shareToSocial('line')}
                                        className="w-full mb-2 bg-[#00B900] hover:bg-[#00B900]/90 text-white text-xs"
                                        size="sm"
                                    >
                                        <MessageCircle className="w-4 h-4 mr-2" /> LINE
                                    </Button>
                                    <Button
                                        onClick={() => shareToSocial('twitter')}
                                        className="w-full mb-2 bg-[#1DA1F2] hover:bg-[#1DA1F2]/90 text-white text-xs"
                                        size="sm"
                                    >
                                        <Twitter className="w-4 h-4 mr-2" /> Twitter
                                    </Button>
                                    <Button
                                        onClick={copyLink}
                                        variant="outline"
                                        className="w-full text-xs"
                                        size="sm"
                                    >
                                        {copied ? <CheckCircle2 className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                                        {copied ? 'คัดลอกแล้ว!' : 'คัดลอกลิงก์'}
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Article Content */}
                    {article.isPremium && !user ? (
                        <Card className="border-0 rounded-2xl bg-gradient-to-br from-amber-50 to-yellow-50">
                            <CardContent className="p-8 text-center">
                                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center mb-4">
                                    <Lock className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-2">บทความ Premium</h3>
                                <p className="text-slate-500 mb-4">
                                    บทความนี้ต้องใช้ {article.price} แต้มเพื่อปลดล็อก
                                </p>
                                <div className="flex items-center justify-center gap-1 mb-6">
                                    <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
                                    <span className="text-2xl font-bold text-amber-600">{article.price}</span>
                                    <span className="text-slate-500">แต้ม</span>
                                </div>
                                <div className="flex gap-3 justify-center">
                                    <Link href="/login">
                                        <Button className="rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white">
                                            เข้าสู่ระบบเพื่อปลดล็อก
                                        </Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="prose prose-slate max-w-none">
                            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm">
                                {article.content.split('\n').map((line, i) => {
                                    if (line.startsWith('## ')) {
                                        return <h2 key={i} className="text-xl font-bold text-slate-800 mt-8 mb-4">{line.replace('## ', '')}</h2>
                                    } else if (line.startsWith('### ')) {
                                        return <h3 key={i} className="text-lg font-semibold text-slate-700 mt-6 mb-3">{line.replace('### ', '')}</h3>
                                    } else if (line.startsWith('- ')) {
                                        return <li key={i} className="text-slate-600 ml-4">{line.replace('- ', '')}</li>
                                    } else if (line.startsWith('```')) {
                                        return null
                                    } else if (line.trim() === '') {
                                        return <br key={i} />
                                    } else {
                                        return <p key={i} className="text-slate-600 leading-relaxed mb-4">{line}</p>
                                    }
                                })}
                            </div>
                        </div>
                    )}

                    {/* Tags */}
                    <div className="mt-8 pt-8 border-t">
                        <p className="text-sm text-slate-500 mb-3">Tags:</p>
                        <div className="flex flex-wrap gap-2">
                            {article.tags.map((tag) => (
                                <span key={tag} className="text-sm text-violet-600 bg-violet-50 px-3 py-1 rounded-lg">
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* More Articles */}
                    <div className="mt-12">
                        <h3 className="text-xl font-bold text-slate-800 mb-6">บทความอื่นๆ ที่น่าสนใจ</h3>
                        <div className="grid md:grid-cols-2 gap-4">
                            {ARTICLES.filter(a => a.slug !== slug).slice(0, 2).map((a) => (
                                <Link key={a.id} href={`/store/articles/${a.slug}`}>
                                    <Card className="glass-card border-0 rounded-2xl overflow-hidden hover-lift group h-full">
                                        <div className={`h-24 bg-gradient-to-br ${a.coverGradient} relative`}>
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <a.icon className="w-10 h-10 text-white/30" />
                                            </div>
                                        </div>
                                        <CardContent className="p-4">
                                            <h4 className="font-semibold text-slate-800 group-hover:text-violet-600 transition-colors line-clamp-2">
                                                {a.title}
                                            </h4>
                                            <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                                                <span>{a.category}</span>
                                                <span>|</span>
                                                <span>{a.readTime} นาที</span>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
