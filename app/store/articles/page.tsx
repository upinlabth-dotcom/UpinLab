'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    FileText, Clock, Eye, Star, Share2, ArrowRight, Search,
    BookOpen, TrendingUp, Sparkles, MessageCircle, Facebook,
    Twitter, Copy, CheckCircle2, ArrowLeft, Heart, Bookmark,
    Zap, Brain, Bot, Code, Rocket
} from 'lucide-react'

// Mockup articles data
const ARTICLES = [
    {
        id: '1',
        slug: 'chatgpt-prompts-101',
        title: '10 Prompt ChatGPT ที่ทุกคนต้องรู้',
        description: 'เรียนรู้เทคนิคการเขียน Prompt ที่จะทำให้ ChatGPT ตอบได้ตรงใจมากขึ้น พร้อมตัวอย่างที่ใช้ได้จริง',
        content: `
## 1. Be Specific (เจาะจงให้ชัด)

แทนที่จะถามว่า "เขียนบทความให้หน่อย" ให้ลองถามว่า "เขียนบทความ 500 คำ เกี่ยวกับประโยชน์ของการออกกำลังกายตอนเช้า สำหรับคนทำงานออฟฟิศ โทนเป็นกันเอง"

## 2. Role Playing (กำหนดบทบาท)

เริ่มต้นด้วย "คุณคือ..." เช่น "คุณคือผู้เชี่ยวชาญด้านการตลาดดิจิทัลที่มีประสบการณ์ 10 ปี..."

## 3. Chain of Thought (คิดทีละขั้น)

เพิ่มคำว่า "ช่วยอธิบายทีละขั้นตอน" หรือ "Let's think step by step"

## 4. Few-Shot Examples (ให้ตัวอย่าง)

ให้ตัวอย่างสิ่งที่คุณต้องการ 2-3 ตัวอย่าง แล้ว ChatGPT จะเข้าใจรูปแบบที่คุณต้องการ

## 5. Output Format (กำหนดรูปแบบ)

ระบุรูปแบบที่ต้องการ เช่น "ตอบเป็นตาราง" "ตอบเป็น bullet points" "ตอบเป็น JSON"
        `,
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
        content: `
## What's New in V6

Midjourney V6 มาพร้อมกับ:
- Text rendering ที่ดีขึ้นมาก
- Prompt following ที่แม่นยำขึ้น
- Detail และ Realism สูงขึ้น

## Basic Parameters

- --ar (Aspect Ratio): กำหนดสัดส่วนภาพ เช่น --ar 16:9
- --v 6 (Version): ระบุเวอร์ชัน
- --style raw: ได้ภาพที่ดิบขึ้น ไม่มี Midjourney style

## Pro Tips

1. ใช้ภาษาธรรมชาติมากขึ้น V6 เข้าใจดีกว่า
2. ใส่รายละเอียดให้ครบ: แสง, มุมกล้อง, อารมณ์
3. ใช้ "text" ในเครื่องหมายคำพูดเมื่อต้องการข้อความในภาพ
        `,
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
        description: 'วิเคราะห์ข้อดีข้อเสียของ 2 แพลตฟอร์ม Automation ยอดนิยม พร้อมแนะนำว่าใครควรใช้อะไร',
        content: `
## Make (Integromat)

### ข้อดี
- ราคาถูกกว่า
- ยืดหยุ่นกว่า สร้าง flow ซับซ้อนได้
- Visual builder สวย

### ข้อเสีย
- Learning curve สูงกว่า
- Community เล็กกว่า

## Zapier

### ข้อดี
- ใช้ง่ายมาก
- Integration เยอะที่สุด
- Support ดี

### ข้อเสีย
- แพงกว่า
- ยืดหยุ่นน้อยกว่า

## สรุป
- **เลือก Make**: ถ้าต้องการประหยัดและชอบ flexibility
- **เลือก Zapier**: ถ้าต้องการความง่ายและ integration เยอะ
        `,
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
        tags: ['Automation', 'Make', 'Zapier', 'No-Code']
    },
    {
        id: '4',
        slug: 'ai-side-income-2024',
        title: 'สร้างรายได้เสริมด้วย AI ในปี 2024',
        description: '7 วิธีสร้างรายได้เสริมด้วย AI ที่ทำได้จริง เริ่มต้นได้เลยวันนี้ ไม่ต้องมีทุน',
        content: `
## 1. AI Content Writing

ใช้ ChatGPT ช่วยเขียน content แล้วรับงาน freelance
- รายได้: 500-3,000 บาท/บทความ

## 2. AI Art & Design

สร้างภาพด้วย Midjourney ขายบน stock หรือรับงาน
- รายได้: 100-5,000 บาท/ภาพ

## 3. Chatbot Development

สร้าง chatbot ให้ธุรกิจด้วย no-code tools
- รายได้: 5,000-50,000 บาท/project

## 4. AI Consulting

ให้คำปรึกษาธุรกิจเรื่องการใช้ AI
- รายได้: 1,000-5,000 บาท/ชั่วโมง

## 5. Course Creation

สร้างคอร์สสอน AI ขายออนไลน์
- รายได้: passive income

## 6. Prompt Engineering

ขาย prompt หรือรับจ้างเขียน prompt
- รายได้: 100-1,000 บาท/prompt

## 7. AI Automation Services

รับทำระบบ automation ให้ธุรกิจ
- รายได้: 10,000-100,000 บาท/project
        `,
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
        tags: ['AI', 'Side Income', 'Freelance', 'Business']
    },
    {
        id: '5',
        slug: 'python-ai-basics',
        title: 'Python สำหรับ AI: เริ่มต้นจาก 0',
        description: 'คู่มือเริ่มต้นเรียน Python เพื่อทำงานด้าน AI และ Machine Learning สำหรับผู้เริ่มต้น',
        content: `
## ทำไมต้อง Python?

Python เป็นภาษาที่นิยมที่สุดในวงการ AI เพราะ:
- ง่ายต่อการเรียนรู้
- มี Library มากมาย (TensorFlow, PyTorch, etc.)
- Community ใหญ่

## เริ่มต้นติดตั้ง

\`\`\`bash
# ติดตั้ง Python
# ดาวน์โหลดจาก python.org

# ติดตั้ง libraries
pip install numpy pandas matplotlib
\`\`\`

## Python Basics

\`\`\`python
# Variables
name = "UPIN LAB"
age = 25

# Lists
courses = ["AI", "Python", "Automation"]

# Functions
def greet(name):
    return f"Hello, {name}!"

# Loops
for course in courses:
    print(course)
\`\`\`

## Next Steps

1. เรียน NumPy และ Pandas
2. เรียน Data Visualization
3. เริ่มต้น Machine Learning ด้วย Scikit-learn
        `,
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
        tags: ['Python', 'AI', 'Programming', 'Beginner']
    }
]

export default function ArticlesPage() {
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
    const [shareModalOpen, setShareModalOpen] = useState<string | null>(null)
    const [copied, setCopied] = useState(false)

    const categories = [...new Set(ARTICLES.map(a => a.category))]

    const filteredArticles = ARTICLES.filter(article => {
        const matchSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            article.description.toLowerCase().includes(searchQuery.toLowerCase())
        const matchCategory = !selectedCategory || article.category === selectedCategory
        return matchSearch && matchCategory
    })

    async function copyLink(articleSlug: string) {
        const url = `${window.location.origin}/store/articles/${articleSlug}`
        try {
            await navigator.clipboard.writeText(url)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (err) {
            console.error('Failed to copy:', err)
        }
    }

    function shareToSocial(platform: string, article: typeof ARTICLES[0]) {
        const text = `${article.title} - อ่านบทความดีๆ จาก UPIN LAB`
        const url = `${window.location.origin}/store/articles/${article.slug}`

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
        setShareModalOpen(null)
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            {/* Header */}
            <div className="bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 text-white">
                <div className="container mx-auto px-4 py-12">
                    <div className="flex items-center gap-2 mb-4">
                        <Link href="/" className="text-white/70 hover:text-white transition-colors">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <span className="text-white/70">/</span>
                        <span>บทความ</span>
                    </div>
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <FileText className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold mb-2">บทความ & Tutorial</h1>
                            <p className="text-white/80">เรียนรู้เทคนิค AI และ Automation จากผู้เชี่ยวชาญ</p>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="relative max-w-xl">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <Input
                            placeholder="ค้นหาบทความ..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-12 py-6 rounded-xl bg-white/10 backdrop-blur-sm border-white/20 text-white placeholder:text-white/50 focus:bg-white focus:text-slate-800"
                        />
                    </div>
                </div>
            </div>

            {/* Categories */}
            <div className="container mx-auto px-4 py-6">
                <div className="flex flex-wrap gap-2">
                    <Button
                        variant={selectedCategory === null ? "default" : "outline"}
                        onClick={() => setSelectedCategory(null)}
                        className={`rounded-full ${selectedCategory === null ? 'bg-violet-500 hover:bg-violet-600 text-white' : ''}`}
                    >
                        ทั้งหมด
                    </Button>
                    {categories.map((cat) => (
                        <Button
                            key={cat}
                            variant={selectedCategory === cat ? "default" : "outline"}
                            onClick={() => setSelectedCategory(cat)}
                            className={`rounded-full ${selectedCategory === cat ? 'bg-violet-500 hover:bg-violet-600 text-white' : ''}`}
                        >
                            {cat}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Share Points Banner */}
            <div className="container mx-auto px-4 mb-8">
                <Card className="border-0 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-2xl overflow-hidden">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center">
                                <Share2 className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <p className="font-semibold text-slate-800">แชร์บทความ รับแต้มฟรี!</p>
                                <p className="text-sm text-slate-500">แชร์บทความให้เพื่อน รับ +10 แต้มต่อการแชร์</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1">
                            <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                            <span className="font-bold text-amber-600">+10</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Articles Grid */}
            <div className="container mx-auto px-4 pb-16">
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredArticles.map((article) => (
                        <Card key={article.id} className="glass-card border-0 rounded-2xl overflow-hidden hover-lift group">
                            {/* Cover */}
                            <div className={`h-40 bg-gradient-to-br ${article.coverGradient} relative`}>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <article.icon className="w-16 h-16 text-white/30" />
                                </div>
                                {article.isPremium && (
                                    <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center gap-1">
                                        <Star className="w-3 h-3" /> Premium
                                    </div>
                                )}
                                <div className="absolute top-3 right-3 flex gap-2">
                                    <button
                                        onClick={() => setShareModalOpen(article.id)}
                                        className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors"
                                    >
                                        <Share2 className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Share Modal */}
                                {shareModalOpen === article.id && (
                                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-20">
                                        <div className="bg-white rounded-xl p-4 m-4 w-full max-w-xs">
                                            <h4 className="font-semibold text-slate-800 mb-3 text-center">แชร์บทความ</h4>
                                            <div className="flex gap-2 mb-3">
                                                <Button
                                                    onClick={() => shareToSocial('facebook', article)}
                                                    className="flex-1 bg-[#1877F2] hover:bg-[#1877F2]/90 text-white text-xs"
                                                    size="sm"
                                                >
                                                    <Facebook className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    onClick={() => shareToSocial('line', article)}
                                                    className="flex-1 bg-[#00B900] hover:bg-[#00B900]/90 text-white text-xs"
                                                    size="sm"
                                                >
                                                    <MessageCircle className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    onClick={() => shareToSocial('twitter', article)}
                                                    className="flex-1 bg-[#1DA1F2] hover:bg-[#1DA1F2]/90 text-white text-xs"
                                                    size="sm"
                                                >
                                                    <Twitter className="w-4 h-4" />
                                                </Button>
                                            </div>
                                            <Button
                                                onClick={() => copyLink(article.slug)}
                                                variant="outline"
                                                className="w-full text-xs"
                                                size="sm"
                                            >
                                                {copied ? <CheckCircle2 className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
                                                {copied ? 'คัดลอกแล้ว!' : 'คัดลอกลิงก์'}
                                            </Button>
                                            <button
                                                onClick={() => setShareModalOpen(null)}
                                                className="w-full mt-2 text-xs text-slate-500 hover:text-slate-700"
                                            >
                                                ปิด
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <CardContent className="p-4">
                                {/* Category & Meta */}
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-violet-600 bg-violet-50 px-2 py-1 rounded-lg">
                                        {article.category}
                                    </span>
                                    <div className="flex items-center gap-3 text-xs text-slate-400">
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" /> {article.readTime} นาที
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Eye className="w-3 h-3" /> {article.views.toLocaleString()}
                                        </span>
                                    </div>
                                </div>

                                {/* Title */}
                                <h3 className="font-bold text-slate-800 mb-2 line-clamp-2 group-hover:text-violet-600 transition-colors">
                                    {article.title}
                                </h3>

                                {/* Description */}
                                <p className="text-sm text-slate-500 mb-4 line-clamp-2">
                                    {article.description}
                                </p>

                                {/* Author */}
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white text-xs font-bold">
                                            {article.authorAvatar}
                                        </div>
                                        <span className="text-sm text-slate-600">{article.author}</span>
                                    </div>
                                    {article.isPremium ? (
                                        <div className="flex items-center gap-1 text-amber-600">
                                            <Star className="w-4 h-4 fill-amber-500" />
                                            <span className="font-bold">{article.price}</span>
                                        </div>
                                    ) : (
                                        <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                                            ฟรี
                                        </span>
                                    )}
                                </div>

                                {/* Tags */}
                                <div className="flex flex-wrap gap-1 mt-3">
                                    {article.tags.slice(0, 3).map((tag) => (
                                        <span key={tag} className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>

                                {/* Read Button */}
                                <Link href={`/store/articles/${article.slug}`}>
                                    <Button className="w-full mt-4 rounded-xl bg-violet-500 hover:bg-violet-600 text-white group/btn">
                                        อ่านบทความ
                                        <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {filteredArticles.length === 0 && (
                    <div className="text-center py-16">
                        <FileText className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                        <p className="text-slate-500">ไม่พบบทความที่ค้นหา</p>
                    </div>
                )}
            </div>
        </div>
    )
}
