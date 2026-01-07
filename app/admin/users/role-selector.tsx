'use client'

import { updateUserRole } from './actions'
import { useState } from 'react'

export default function RoleSelector({ userId, currentRole }: { userId: string, currentRole: string }) {
    const [isLoading, setIsLoading] = useState(false)

    const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newRole = e.target.value
        setIsLoading(true)
        await updateUserRole(userId, newRole)
        setIsLoading(false)
    }

    return (
        <select
            defaultValue={currentRole}
            onChange={handleChange}
            disabled={isLoading}
            className="px-2 py-1 text-sm border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-brand-purple disabled:opacity-50"
        >
            <option value="guest">Guest</option>
            <option value="member">Member</option>
            <option value="admin">Admin</option>
        </select>
    )
}
