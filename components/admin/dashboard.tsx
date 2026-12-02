'use client'

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Users, BookOpen, TrendingUp, UserCheck, Upload, Bell, LayoutGrid } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useTranslations } from "next-intl"
import { ScheduleDateBadge } from "@/components/schedule-date-badge"
import { StatCard, StatCardGrid } from "@/components/ui/stat-card"

interface UpcomingSchedule {
  schedule_id: string
  schedule_date: string
  course: { course_name: string }
  teacher: { first_name: string; last_name: string }
  section: { section_name: string; section_id?: string }
}

interface Section {
  section_id: string
  section_name: string
}

export function AdminDashboard() {
  const t = useTranslations()
  const [sections, setSections] = useState<Section[]>([])
  const [weekSchedules, setWeekSchedules] = useState<UpcomingSchedule[]>([])
  const [teacherCount, setTeacherCount] = useState(0)
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()
  const pathname = usePathname()
  const locale = pathname?.split("/")[1] || "am"
  const adminBase = `/${locale}/admin`
  const [selectedSectionId, setSelectedSectionId] = useState<string | undefined>(undefined)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      const requestOptions: RequestInit = { credentials: 'include' };
      const [sectionsRes, schedulesRes, notificationsRes, teachersRes] = await Promise.all([
        fetch('/api/sections', requestOptions),
        fetch('/api/schedules', requestOptions),
        fetch('/api/notifications', requestOptions),
        fetch('/api/teachers', requestOptions),
      ])

      const [sectionsData, schedulesData, notificationsData, teachersData] = await Promise.all([
        sectionsRes.json(),
        schedulesRes.json(),
        notificationsRes.json(),
        teachersRes.json(),
      ])

      const allSchedules = schedulesData.schedules || []
      const now = new Date()
      const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
      const upcoming = allSchedules.filter((s: UpcomingSchedule) => {
        const scheduleDate = new Date(s.schedule_date)
        return scheduleDate >= now && scheduleDate <= nextWeek
      })

      setSections(sectionsData.sections || [])
      setWeekSchedules(upcoming)
      // /api/teachers returns one row per teacher-section pair.
      setTeacherCount(new Set((teachersData.teachers || []).map((r: any) => r.teacher?.user_id)).size)
      setUnreadCount(notificationsData.notifications?.filter((n: any) => !n.is_read).length || 0)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      toast({
        title: t('Common.Error'),
        description: error instanceof Error ? error.message : t('Dashboard.ErrorLoading'),
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const upcomingSchedules = weekSchedules
    .filter((s) => !selectedSectionId || s.section.section_id === selectedSectionId)
    .slice(0, 5)
  const emptySectionCount = sections.filter(
    (sec) => !weekSchedules.some((s) => s.section.section_id === sec.section_id)
  ).length

  const quickActions = [
    { href: `${adminBase}/teachers/new`, icon: Users, label: t('Dashboard.AddTeacher'), tint: "bg-role-admin/14 text-role-admin" },
    { href: `${adminBase}/managers/new`, icon: UserCheck, label: t('Dashboard.AddManager'), tint: "bg-role-manager/14 text-role-manager" },
    { href: `${adminBase}/courses/new`, icon: BookOpen, label: t('Dashboard.AddCourse'), tint: "bg-primary/14 text-primary" },
    { href: `${adminBase}/sections/new`, icon: Calendar, label: t('Dashboard.AddSection'), tint: "bg-[hsl(111,22%,35%)]/14 text-[hsl(111,22%,35%)]" },
    { href: `${adminBase}/bulk-upload`, icon: Upload, label: 'ስብስብ መረጃ ማስገቢያ', tint: "bg-destructive/14 text-destructive" },
    { href: `${adminBase}/notifications`, icon: Bell, label: t('Dashboard.Notifications'), badge: unreadCount, tint: "bg-primary/14 text-primary" },
  ]

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl text-foreground">የአድሚን ዳሽቦርድ</h1>
      </div>

      <StatCardGrid>
        <StatCard
          icon={Users}
          label={t('Navigation.Teachers')}
          value={teacherCount}
          sub={t('Dashboard.Total')}
          href={`${adminBase}/teachers`}
          loading={loading}
        />
        <StatCard
          icon={Calendar}
          label={t('Navigation.Schedules')}
          value={weekSchedules.length}
          sub={t('Dashboard.Next7Days')}
          href={`${adminBase}/schedules`}
          loading={loading}
        />
        <StatCard
          icon={LayoutGrid}
          label={t('Dashboard.EmptySections')}
          value={emptySectionCount}
          sub={t('Dashboard.Next7Days')}
          tone={emptySectionCount > 0 ? 'destructive' : 'default'}
          href={`${adminBase}/sections`}
          loading={loading}
        />
        <StatCard
          icon={Bell}
          label={t('Dashboard.Notifications')}
          value={unreadCount}
          sub={t('Dashboard.Unread')}
          href={`${adminBase}/notifications`}
          loading={loading}
        />
      </StatCardGrid>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            ፈጣን እርምጃዎች
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="relative flex flex-col items-center gap-2 rounded-2xl border bg-card p-3.5 text-center transition hover:bg-muted"
              >
                <span className={`flex h-9 w-9 items-center justify-center rounded-[10px] ${action.tint}`}>
                  <action.icon className="h-4 w-4" />
                </span>
                {action.badge !== undefined && action.badge > 0 && (
                  <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-medium text-destructive-foreground">
                    {action.badge > 9 ? '9+' : action.badge}
                  </span>
                )}
                <span className="text-[11px] font-semibold leading-tight">{action.label}</span>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Schedules */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                {t('Dashboard.UpcomingSchedules')}
              </CardTitle>
              <CardDescription>{t('Dashboard.UpcomingDesc')}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select onValueChange={(v) => setSelectedSectionId(v === 'all' ? undefined : v)} value={selectedSectionId}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="ሁሉንም ክፍሎች" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ሁሉንም ክፍሎች</SelectItem>
                  {sections.map((section) => (
                    <SelectItem key={section.section_id} value={section.section_id}>
                      {section.section_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Link href={`${adminBase}/schedules`}>
                <Button variant="outline" size="sm">ሁሉንም ይመልከቱ</Button>
              </Link>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">{t('Common.Loading')}</p>
          ) : upcomingSchedules.length === 0 ? (
            <p className="text-muted-foreground">{t('Dashboard.NoUpcoming')}</p>
          ) : (
            <div className="space-y-3">
              {upcomingSchedules.map((schedule) => (
                <div key={schedule.schedule_id} className="flex items-center gap-3 rounded-2xl border p-3">
                  <ScheduleDateBadge date={schedule.schedule_date} />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-[13.5px] font-semibold">{schedule.course.course_name}</p>
                    <p className="text-[11.5px] text-muted-foreground">
                      {schedule.teacher.first_name} {schedule.teacher.last_name} ● {schedule.section.section_name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
