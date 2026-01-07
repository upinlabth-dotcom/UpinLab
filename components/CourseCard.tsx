'use client'

import Link from 'next/link'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Clock, BookOpen, Star, Play, Lock, ArrowRight, User, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'

interface InstructorProfile {
    profiles?: {
        full_name: string | null
        avatar_url: string | null
    } | null
}

interface Course {
    id: string
    title: string
    description: string
    cover_image: string | null
    is_free: boolean
    required_role: string
    instructor?: InstructorProfile | null
    avg_rating?: number
    review_count?: number
}

const gradients = [
    'from-violet-500 to-purple-500',
    'from-rose-500 to-pink-500',
    'from-cyan-500 to-blue-500',
    'from-emerald-500 to-green-500',
    'from-amber-500 to-orange-500',
    'from-indigo-500 to-blue-500',
]

export function CourseCard({ course, isEnrolled = false }: { course: Course, isEnrolled?: boolean }) {
    // Generate consistent gradient based on course id
    const gradientIndex = course.id.charCodeAt(0) % gradients.length
    const gradient = gradients[gradientIndex]

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            whileHover={{ y: -8 }}
            className="h-full"
        >
            <Link href={`/courses/${course.id}`} className="block h-full group">
                <Card className="luxury-card border-0 rounded-3xl overflow-hidden group relative flex flex-col h-full spotlight">
                    {/* Glow effect on hover */}
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-rose-500 via-pink-500 to-violet-500 rounded-3xl opacity-0 group-hover:opacity-20 blur-xl transition-all duration-500" />

                    <div className="relative flex flex-col h-full">
                        {/* Image container */}
                        <div className={`aspect-video relative bg-gradient-to-br ${gradient} overflow-hidden`}>
                            {course.cover_image ? (
                                <img
                                    src={course.cover_image}
                                    alt={course.title}
                                    className="object-cover w-full h-full transition-all duration-700 group-hover:scale-110 group-hover:rotate-1"
                                />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <motion.div
                                        className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center"
                                        whileHover={{ scale: 1.1, rotate: 360 }}
                                        transition={{ duration: 0.6 }}
                                    >
                                        <BookOpen className="w-10 h-10 text-white" />
                                    </motion.div>
                                </div>
                            )}

                            {/* Gradient overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" />

                            {/* Shimmer effect */}
                            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out">
                                <div className="h-full w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12" />
                            </div>

                            {/* Badge */}
                            <motion.div
                                className="absolute top-3 right-3 flex gap-2"
                                initial={{ scale: 0 }}
                                whileInView={{ scale: 1 }}
                                transition={{ delay: 0.2, type: "spring" }}
                            >
                                {course.is_free ? (
                                    <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white border-0 shadow-xl backdrop-blur-sm flex items-center gap-1 px-3 py-1">
                                        <Sparkles className="w-3 h-3" />
                                        FREE
                                    </Badge>
                                ) : (
                                    <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 shadow-xl backdrop-blur-sm flex items-center gap-1 px-3 py-1">
                                        <Lock className="w-3 h-3" />
                                        {course.required_role === 'diamond' ? 'Diamond' : 'Pro'}
                                    </Badge>
                                )}
                            </motion.div>

                            {/* Rating */}
                            <motion.div
                                className="absolute bottom-3 left-3"
                                initial={{ x: -20, opacity: 0 }}
                                whileInView={{ x: 0, opacity: 1 }}
                                transition={{ delay: 0.3 }}
                            >
                                <div className="flex items-center gap-1.5 text-white bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 shadow-lg">
                                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                    <span className="text-sm font-bold">
                                        {course.avg_rating ? course.avg_rating.toFixed(1) : '4.9'}
                                    </span>
                                </div>
                            </motion.div>

                            {/* Play button overlay on hover */}
                            <motion.div
                                className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                initial={false}
                            >
                                <div className="w-16 h-16 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                                    <Play className="w-8 h-8 text-rose-600 ml-1" />
                                </div>
                            </motion.div>
                        </div>

                        {/* Content */}
                        <CardHeader className="pb-2 flex-shrink-0">
                            <CardTitle className="line-clamp-1 text-lg font-bold text-slate-800 group-hover:text-rose-600 transition-colors duration-300">
                                {course.title}
                            </CardTitle>
                            {/* Instructor */}
                            {course.instructor?.profiles && (
                                <div className="flex items-center gap-2 mt-2">
                                    <Avatar className="h-7 w-7 ring-2 ring-white shadow-md">
                                        <AvatarImage src={course.instructor.profiles.avatar_url || ''} />
                                        <AvatarFallback className="bg-gradient-to-br from-slate-200 to-slate-300 text-slate-600 text-xs">
                                            <User className="w-3.5 h-3.5" />
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="text-xs text-slate-500 font-medium">
                                        {course.instructor.profiles.full_name || 'Instructor'}
                                    </span>
                                </div>
                            )}
                        </CardHeader>

                        <CardContent className="flex-1 pb-3">
                            <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed mb-4">
                                {course.description || "เรียนรู้ทักษะใหม่และพัฒนาตัวเองไปอีกขั้น"}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-slate-400">
                                <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-50 group-hover:bg-rose-50 transition-colors">
                                    <Clock className="w-3.5 h-3.5 group-hover:text-rose-500 transition-colors" />
                                    <span className="font-medium">8 ชม.</span>
                                </div>
                                <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-50 group-hover:bg-rose-50 transition-colors">
                                    <BookOpen className="w-3.5 h-3.5 group-hover:text-rose-500 transition-colors" />
                                    <span className="font-medium">12 บท</span>
                                </div>
                            </div>
                        </CardContent>

                        <CardFooter className="pt-0 flex-shrink-0">
                            <div className="w-full relative overflow-hidden rounded-xl group/btn">
                                <div className="absolute inset-0 bg-gradient-to-r from-rose-500 to-pink-500 group-hover/btn:from-rose-600 group-hover/btn:to-pink-600 transition-all duration-300" />
                                <div className="absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700">
                                    <div className="h-full w-1/2 bg-white/20 skew-x-12" />
                                </div>
                                <div className="relative px-4 py-2.5 flex items-center justify-center text-white font-semibold">
                                    {isEnrolled ? (
                                        <>
                                            <Play className="w-4 h-4 mr-2" />
                                            <span>เรียนต่อ</span>
                                        </>
                                    ) : (
                                        <>
                                            <BookOpen className="w-4 h-4 mr-2" />
                                            <span>ดูรายละเอียด</span>
                                        </>
                                    )}
                                    <ArrowRight className="w-4 h-4 ml-2 transform translate-x-0 group-hover/btn:translate-x-1 opacity-0 group-hover/btn:opacity-100 transition-all duration-300" />
                                </div>
                            </div>
                        </CardFooter>
                    </div>
                </Card>
            </Link>
        </motion.div>
    )
}
