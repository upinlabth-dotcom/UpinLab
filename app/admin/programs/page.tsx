import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus, Trash2, Pencil, Package } from 'lucide-react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { deleteProgram } from './actions'

export default async function AdminProgramsPage() {
    const supabase = await createClient()

    const { data: programs } = await supabase
        .from('programs')
        .select('*')
        .order('created_at', { ascending: false })

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold tracking-tight">จัดการ Programs</h2>
                <Link href="/admin/programs/new">
                    <Button className="bg-brand-gradient text-white">
                        <Plus className="mr-2 h-4 w-4" /> สร้าง Program ใหม่
                    </Button>
                </Link>
            </div>

            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ชื่อ Program</TableHead>
                            <TableHead>Version</TableHead>
                            <TableHead>สิทธิ์เข้าถึง</TableHead>
                            <TableHead className="text-right">จัดการ</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {programs?.map((program) => (
                            <TableRow key={program.id}>
                                <TableCell className="font-medium">
                                    <div className="flex items-center gap-2">
                                        <Package className="h-4 w-4 text-purple-500" />
                                        {program.name}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <span className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-700">
                                        v{program.version || '1.0.0'}
                                    </span>
                                </TableCell>
                                <TableCell className="capitalize">{program.required_role}</TableCell>
                                <TableCell className="text-right flex justify-end gap-2">
                                    <Button variant="ghost" size="icon" asChild>
                                        <Link href={`/admin/programs/${program.id}`}>
                                            <Pencil className="h-4 w-4 text-blue-500" />
                                        </Link>
                                    </Button>

                                    <form action={deleteProgram.bind(null, program.id)}>
                                        <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </form>
                                </TableCell>
                            </TableRow>
                        ))}
                        {(!programs || programs.length === 0) && (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                                    ยังไม่มี Programs ในระบบ
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
