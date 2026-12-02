'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import useToast from '@/hooks/use-toast'
import { useTranslations } from 'next-intl'

const ROLES = ['TEACHER', 'MANAGER', 'ADMIN'] as const

interface RoleSelectProps {
  userId: string
  currentRole: string
}

export function RoleSelect({ userId, currentRole }: RoleSelectProps) {
  const { toast } = useToast()
  const t = useTranslations()
  const router = useRouter()
  const [value, setValue] = useState(currentRole)
  const [loading, setLoading] = useState(false)
  const [refreshing, startRefresh] = useTransition()

  // Follow the server value after router.refresh() or a parent update.
  useEffect(() => {
    setValue(currentRole)
  }, [currentRole])

  const handleChange = async (newRole: string) => {
    if (newRole === value) return
    const previousRole = value
    // Optimistic: show the new role immediately.
    setValue(newRole)
    setLoading(true)
    try {
      const res = await fetch(`/api/user/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ user_role: newRole }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || 'ሚናውን መቀየር አልተቻለም')
      }

      toast({ variant: 'success', title: t('Common.Success'), description: 'ሚናው ተቀይሯል' })
      startRefresh(() => router.refresh())
    } catch (error) {
      // Roll back to the previous role.
      setValue(previousRole)
      toast({
        title: t('Common.Error'),
        description: error instanceof Error ? error.message : 'ሚናውን መቀየር አልተቻለም',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Select value={value} onValueChange={handleChange} disabled={loading || refreshing}>
      <SelectTrigger className="h-8 w-[130px]" aria-label="ሚና ቀይር">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {ROLES.map((role) => (
          <SelectItem key={role} value={role}>
            {t(`Roles.${role}`)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
