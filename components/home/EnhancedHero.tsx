'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { BookOpen, ArrowRight, Sparkles, Play, Zap, Brain, Bot, Rocket } from 'lucide-react'
import { motion } from 'framer-motion'
import { SparklesIcon, RocketIcon, BrainIcon } from '@/components/decorative/SVGIcons'

interface EnhancedHeroProps {
    user: any
}

export function EnhancedHero({ user }: EnhancedHeroProps) {
    return (
        <section className="relative container mx-auto px-4 py-16 md:py-24 lg:py-32 overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Gradient orbs */}
                <motion.div
                    className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full opacity-20"
                    style={{
                        background: 'radial-gradient(circle, rgba(244,63,94,0.4) 0%, rgba(236,72,153,0.2) 50%, transparent 70%)',
                        filter: 'blur(60px)',
                    }}
                    animate={{
                        scale: [1, 1.2, 1],
                        x: [0, 50, 0],
                        y: [0, 30, 0],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                />
                <motion.div
                    className="absolute -bottom-40 -left-40 w-[400px] h-[400px] rounded-full opacity-20"
                    style={{
                        background: 'radial-gradient(circle, rgba(139,92,246,0.4) 0%, rgba(99,102,241,0.2) 50%, transparent 70%)',
                        filter: 'blur(60px)',
                    }}
                    animate={{
                        scale: [1, 1.3, 1],
                        x: [0, -30, 0],
                        y: [0, -50, 0],
                    }}
                    transition={{
                        duration: 25,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                />

                {/* Floating particles */}
                {[...Array(20)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-1 h-1 rounded-full bg-gradient-to-br from-rose-400 to-pink-400"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                        }}
                        animate={{
                            y: [0, -100, 0],
                            x: [0, Math.random() * 50 - 25, 0],
                            opacity: [0.2, 0.6, 0.2],
                            scale: [1, 1.5, 1],
                        }}
                        transition={{
                            duration: 8 + Math.random() * 8,
                            repeat: Infinity,
                            delay: Math.random() * 5,
                            ease: "easeInOut"
                        }}
                    />
                ))}
            </div>

            {/* Main content */}
            <div className="relative max-w-6xl mx-auto">
                <div className="text-center space-y-8">
                    {/* Badge */}
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
                        className="inline-block"
                    >
                        <div className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-rose-100 via-pink-100 to-rose-100 border-2 border-rose-200 shadow-lg shadow-rose-500/10 animate-float">
                            <motion.div
                                animate={{ rotate: [0, 360] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                            >
                                <SparklesIcon className="w-5 h-5 text-rose-500" />
                            </motion.div>
                            <span className="text-sm font-bold text-rose-700">เรียน AI ง่ายๆ กับ UPIN LAB</span>
                        </div>
                    </motion.div>

                    {/* Main Heading */}
                    <div className="space-y-4">
                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2, duration: 0.6 }}
                            className="text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black leading-tight"
                        >
                            <span className="text-slate-800 block mb-2">ห้องทดลองความรู้</span>
                            <span className="relative inline-block">
                                <span className="absolute inset-0 bg-gradient-to-r from-rose-500 via-pink-500 to-violet-500 blur-2xl opacity-40" />
                                <span className="relative bg-gradient-to-r from-rose-500 via-pink-500 to-red-500 bg-clip-text text-transparent animate-gradient-text">
                                    AI + Automation
                                </span>
                            </span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4, duration: 0.6 }}
                            className="text-xl md:text-2xl lg:text-3xl text-slate-600 max-w-4xl mx-auto leading-relaxed font-medium"
                        >
                            เรียนรู้เทคโนโลยีล้ำสมัย พัฒนาทักษะด้วย AI และ Automation
                            <br />
                            <span className="text-rose-500 font-bold">ตั้งแต่พื้นฐานจนถึงขั้นสูง</span>
                        </motion.p>
                    </div>

                    {/* CTA Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6, duration: 0.6 }}
                        className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6"
                    >
                        <Button
                            asChild
                            size="lg"
                            className="group relative overflow-hidden bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white text-lg px-10 py-7 rounded-2xl shadow-2xl shadow-rose-500/30 hover:shadow-rose-500/50 transition-all duration-300"
                        >
                            <Link href="/courses">
                                {/* Shimmer effect */}
                                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000">
                                    <div className="h-full w-1/2 bg-white/20 skew-x-12" />
                                </div>

                                <BookOpen className="w-5 h-5 mr-2 relative" />
                                <span className="relative font-bold">ดูคอร์สทั้งหมด</span>
                                <ArrowRight className="w-5 h-5 ml-2 transform transition-transform duration-300 group-hover:translate-x-2 relative" />
                            </Link>
                        </Button>

                        <Button
                            asChild
                            size="lg"
                            variant="outline"
                            className="group text-lg px-10 py-7 rounded-2xl border-2 border-slate-300 hover:border-rose-300 hover:bg-rose-50 transition-all duration-300 shadow-lg hover:shadow-xl"
                        >
                            <Link href={user ? "/dashboard" : "/login"}>
                                <Play className="w-5 h-5 mr-2 group-hover:text-rose-600 transition-colors" />
                                <span className="font-bold">{user ? "ไปหน้า Dashboard" : "สมัครเรียนฟรี"}</span>
                                <ArrowRight className="w-5 h-5 ml-2 opacity-0 transform -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 group-hover:text-rose-600" />
                            </Link>
                        </Button>
                    </motion.div>

                    {/* Feature highlights */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8, duration: 0.6 }}
                        className="flex flex-wrap items-center justify-center gap-6 pt-8 text-sm text-slate-500"
                    >
                        {[
                            { icon: Sparkles, text: 'เนื้อหาคุณภาพสูง' },
                            { icon: Zap, text: 'เรียนได้ทันที' },
                            { icon: BookOpen, text: 'อัปเดตตลอด' },
                        ].map((item, i) => (
                            <motion.div
                                key={i}
                                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm border border-slate-200 shadow-md hover:shadow-lg transition-shadow"
                                whileHover={{ scale: 1.05 }}
                            >
                                <item.icon className="w-4 h-4 text-rose-500" />
                                <span className="font-semibold">{item.text}</span>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>

                {/* Floating decorative elements */}
                <motion.div
                    className="hidden lg:block absolute top-20 left-0 xl:-left-20"
                    initial={{ opacity: 0, x: -100 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1, duration: 0.8 }}
                >
                    <motion.div
                        className="w-24 h-24 rounded-3xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-2xl shadow-purple-500/30"
                        animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
                        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                    >
                        <BrainIcon className="w-12 h-12 text-white" />
                    </motion.div>
                </motion.div>

                <motion.div
                    className="hidden lg:block absolute top-40 right-0 xl:-right-20"
                    initial={{ opacity: 0, x: 100 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.2, duration: 0.8 }}
                >
                    <motion.div
                        className="w-20 h-20 rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-2xl shadow-cyan-500/30"
                        animate={{ y: [0, -15, 0], rotate: [0, -5, 0] }}
                        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    >
                        <Bot className="w-10 h-10 text-white" />
                    </motion.div>
                </motion.div>

                <motion.div
                    className="hidden lg:block absolute bottom-20 left-10 xl:left-0"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.4, duration: 0.8, type: "spring" }}
                >
                    <motion.div
                        className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-2xl shadow-amber-500/30"
                        animate={{ y: [0, -10, 0], rotate: [0, 10, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                    >
                        <Zap className="w-8 h-8 text-white" />
                    </motion.div>
                </motion.div>

                <motion.div
                    className="hidden lg:block absolute bottom-32 right-20"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.6, duration: 0.8, type: "spring" }}
                >
                    <motion.div
                        className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-2xl shadow-emerald-500/30"
                        animate={{ y: [0, -12, 0], rotate: [0, -8, 0] }}
                        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                    >
                        <RocketIcon className="w-7 h-7 text-white" />
                    </motion.div>
                </motion.div>
            </div>
        </section>
    )
}
