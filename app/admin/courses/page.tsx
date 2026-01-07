
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus, Trash2, Pencil } from 'lucide-react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { deleteCourse } from './actions'

export default async function AdminCoursesPage() {
    const supabase = await createClient()

    const { data: courses } = await supabase
        .from('courses')
        .select('*')
        .order('created_at', { ascending: false })

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold tracking-tight">จัดการคอร์สเรียน</h2>
                <Link href="/admin/courses/new">
                    <Button className="bg-brand-gradient text-white">
                        <Plus className="mr-2 h-4 w-4" /> สร้างคอร์สใหม่
                    </Button>
                </Link>
            </div>

            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ชื่อคอร์ส</TableHead>
                            <TableHead>ประเภท</TableHead>
                            <TableHead>สิทธิ์เข้าถึง</TableHead>
                            <TableHead className="text-right">จัดการ</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {courses?.map((course) => (
                            <TableRow key={course.id}>
                                <TableCell className="font-medium">{course.title}</TableCell>
                                <TableCell>
                                    <span className={`px-2 py-1 rounded text-xs ${course.is_free ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'}`}>
                                        {course.is_free ? 'ฟรี' : 'พรีเมียม'}
                                    </span>
                                </TableCell>
                                <TableCell className="capitalize">{course.required_role}</TableCell>
                                <TableCell className="text-right flex justify-end gap-2">
                                    <Button variant="ghost" size="icon" asChild>
                                        <Link href={`/admin/courses/${course.id}`}>
                                            <Pencil className="h-4 w-4 text-blue-500" />
                                        </Link>
                                    </Button>

                                    <form action={deleteCourse.bind(null, course.id)}>
                                        <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </form>
                                </TableCell>
                            </TableRow>
                        ))}
                        {courses?.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                                    ยังไม่มีคอร์สในระบบ
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
