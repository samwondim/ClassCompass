"use client"
import React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Calendar,
  BookOpen,
  LogOut,
  BrainCog,
  LayoutDashboardIcon,
  GraduationCap,
  Briefcase,
  CalendarCheck,
  Sun,
  Moon,
  Settings,
  MoreHorizontal,
  User
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useTranslations } from 'next-intl'
import { useTheme } from "@/components/theme-provider"

// Logging out just bounces a real user back to Telegram auth with nothing to
// switch to, so only show it where dev login is enabled (to swap between
// seeded roles while testing).
const DEV_LOGIN_ENABLED = process.env.NEXT_PUBLIC_DEV_LOGIN === 'true'

interface AppLayoutProps {
  children: React.ReactNode
  userRole: string | null
  photoUrl?: string | null
  firstName?: string | null
  lastName?: string | null
}

export function AppLayout({ children, userRole, photoUrl, firstName, lastName }: AppLayoutProps) {
  const pathname = usePathname()
  const [isMounted, setIsMounted] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [appName, setAppName] = useState<string | null>(null)
  const t = useTranslations()
  const { resolvedTheme, toggleTheme } = useTheme()

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    let cancelled = false
    fetch('/api/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.settings?.app_name) setAppName(data.settings.app_name)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  // Close the navigation when the route changes
  useEffect(() => {
    setNavOpen(false)
  }, [pathname])

  // Close the navigation on Escape
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const locale = pathname?.split("/")[1] || "am"
  const rolePath = userRole ? `/${locale}/${userRole.toLowerCase()}` : `/${locale}`

  if (!isMounted) {
    return null
  }

  const isActive = (path: string) => {
    if (!pathname) return false
    const normalizedPath = path.endsWith('/') ? path.slice(0, -1) : path
    const normalizedCurrent = pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
    if (normalizedCurrent === normalizedPath) return true
    const segments = normalizedPath.split('/')
    const currentSegments = normalizedCurrent.split('/')
    if (segments.length !== currentSegments.length) return false
    return segments.every((seg, i) => seg === currentSegments[i])
  }

  const adminNavItems = [
    { label: t('Navigation.Dashboard'), href: `/${locale}/admin`, icon: LayoutDashboardIcon },
    { label: t('Navigation.Teachers'), href: `/${locale}/admin/teachers`, icon: GraduationCap },
    { label: t('Navigation.Managers'), href: `/${locale}/admin/managers`, icon: Briefcase },
    { label: t('Navigation.Sections'), href: `/${locale}/admin/sections`, icon: BookOpen },
    { label: t('Navigation.Schedules'), href: `/${locale}/admin/schedules`, icon: Calendar },
    { label: t('Navigation.MySchedules'), href: `/${locale}/admin/my-schedules`, icon: CalendarCheck },
    { label: t('Navigation.Courses'), href: `/${locale}/admin/courses`, icon: BrainCog },
    { label: t('Navigation.Settings'), href: `/${locale}/admin/settings`, icon: Settings },
  ]

  const managerNavItems = [
    { label: t('Navigation.Dashboard'), href: `/${locale}/manager`, icon: LayoutDashboardIcon },
    { label: t('Navigation.Teachers'), href: `/${locale}/manager/teachers`, icon: GraduationCap },
    { label: t('Navigation.Courses'), href: `/${locale}/manager/courses`, icon: BrainCog },
    { label: t('Navigation.Schedules'), href: `/${locale}/manager/schedules`, icon: Calendar },
    { label: t('Navigation.MySchedules'), href: `/${locale}/manager/my-schedules`, icon: CalendarCheck },
  ]

  const teacherNavItems = [
    { label: t('Navigation.Dashboard'), href: `/${locale}/teacher`, icon: LayoutDashboardIcon },
    { label: t('Navigation.MySchedules'), href: `/${locale}/teacher/my-schedules`, icon: CalendarCheck },
  ]

  const roleNavItems = userRole === "ADMIN" ? adminNavItems : userRole === "MANAGER" ? managerNavItems : teacherNavItems

  // The 3 items each role reaches for daily live in the bottom tab bar; the
  // rest (plus profile/logout) live behind the trailing "More" tab.
  const primaryHrefs =
    userRole === "ADMIN"
      ? [`/${locale}/admin`, `/${locale}/admin/schedules`, `/${locale}/admin/my-schedules`]
      : userRole === "MANAGER"
        ? [`/${locale}/manager`, `/${locale}/manager/schedules`, `/${locale}/manager/my-schedules`]
        : [`/${locale}/teacher`, `/${locale}/teacher/my-schedules`]

  const primaryNavItems = primaryHrefs
    .map((href) => roleNavItems.find((item) => item.href === href))
    .filter((item): item is typeof roleNavItems[number] => Boolean(item))
  const overflowNavItems = roleNavItems.filter((item) => !primaryHrefs.includes(item.href))
  const hasOverflow = overflowNavItems.length > 0

  // Wide-screen sidebar groups: daily destinations first, management second,
  // settings pinned at the bottom with the profile.
  const settingsHref = `/${locale}/admin/settings`
  const mainHrefs = primaryHrefs
  const sidebarGroups = [
    { label: t('Navigation.Main'), items: roleNavItems.filter((item) => mainHrefs.includes(item.href)) },
    {
      label: t('Navigation.Manage'),
      items: roleNavItems.filter((item) => !mainHrefs.includes(item.href) && item.href !== settingsHref),
    },
  ].filter((group) => group.items.length > 0)
  const settingsItem = roleNavItems.find((item) => item.href === settingsHref)

  const displayName = [firstName, lastName].filter(Boolean).join(" ").trim()
  const roleLabel = userRole ? userRole.charAt(0) + userRole.slice(1).toLowerCase() : ""
  const roleColorClass =
    userRole === "ADMIN"
      ? "bg-role-admin/12 text-role-admin"
      : userRole === "MANAGER"
        ? "bg-role-manager/12 text-role-manager"
        : "bg-secondary text-secondary-foreground"

  const getInitials = () => {
    if (firstName && lastName) {
      return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
    }
    if (firstName) {
      return firstName.substring(0, 2).toUpperCase()
    }
    if (userRole) {
       const role = userRole.toUpperCase()
       return role === "ADMIN" ? "AD" : role === "MANAGER" ? "MG" : "TC"
    }
    return "US"
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/session', { method: 'DELETE' });
    } catch (error) {
      console.error('Logout error:', error);
    }
    window.location.href = `/${locale}`;
  }

  const themeToggle = (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label="Toggle theme"
    >
      {resolvedTheme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  )

  const wordmark = (
    <Link href={rolePath} className="flex min-w-0 items-center gap-2">
      <span className="truncate font-display text-2xl text-primary">{appName || t('Common.AppName')}</span>
    </Link>
  )

  // In the 240px sidebar the name wraps onto two lines instead of truncating.
  const sidebarWordmark = (
    <Link href={rolePath} className="font-display text-xl leading-tight text-primary">
      {appName || t('Common.AppName')}
    </Link>
  )

  const roleChip = roleLabel ? (
    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${roleColorClass}`}>
      {roleLabel}
    </span>
  ) : null

  const sidebarLinkClass = (active: boolean) =>
    `relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
      active
        ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground before:absolute before:left-0 before:bottom-2 before:top-2 before:w-[3px] before:rounded-r before:bg-sidebar-primary"
        : "font-medium text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
    }`

  return (
    <div className="min-h-screen bg-background lg:flex">
      {/* Sidebar: the persistent spine on wide screens (Telegram Desktop / web) */}
      <aside className="sticky top-0 hidden h-screen w-sidebar shrink-0 flex-col gap-1 border-r border-sidebar-border bg-sidebar p-3 text-sidebar-foreground lg:flex">
        <div className="px-3 pb-3 pt-2">
          {sidebarWordmark}
        </div>

        <nav aria-label={t('Navigation.Menu')} className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {sidebarGroups.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {group.label}
              </p>
              {group.items.map((item) => {
                const active = isActive(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={sidebarLinkClass(active)}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>

        {settingsItem && (
          <Link
            href={settingsItem.href}
            aria-current={isActive(settingsItem.href) ? "page" : undefined}
            className={sidebarLinkClass(isActive(settingsItem.href))}
          >
            <settingsItem.icon className="h-4 w-4 shrink-0" />
            <span>{settingsItem.label}</span>
          </Link>
        )}

        {/* Profile, theme and (dev) logout pinned to the bottom */}
        <div className="mt-1 flex items-center gap-2 border-t border-sidebar-border pt-3">
          <Avatar className="h-8 w-8">
            {photoUrl && <AvatarImage src={photoUrl} alt={firstName || ""} />}
            <AvatarFallback className="bg-primary/10 text-xs text-primary">{getInitials()}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold">{displayName || t('Navigation.Profile')}</p>
            {roleChip}
          </div>
          {themeToggle}
          {DEV_LOGIN_ENABLED && (
            <Button variant="ghost" size="icon" onClick={handleLogout} aria-label={t('Navigation.LogOut')} className="text-destructive">
              <LogOut className="h-5 w-5" />
            </Button>
          )}
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
      {/* Top bar (phones) */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b bg-card px-4 lg:hidden">
        <div className="flex min-w-0 items-center gap-2">
          {wordmark}
          {roleChip}
        </div>
        <div className="flex items-center gap-2">
          {themeToggle}
        </div>
      </header>

      {/* "More" sheet: overflow nav items + profile + logout */}
      {navOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setNavOpen(false)} />
          <nav className="fixed inset-x-0 bottom-[72px] z-50 rounded-t-3xl border-t bg-card shadow-overlay lg:hidden">
            <div className="mx-auto max-h-[calc(100vh-9rem)] w-full max-w-3xl overflow-y-auto p-4">
              <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-border" />

              {/* Profile */}
              <Link
                href={rolePath}
                onClick={() => setNavOpen(false)}
                className="flex items-center gap-3 rounded-lg p-3 transition hover:bg-muted"
              >
                <Avatar className="h-10 w-10">
                  {photoUrl && <AvatarImage src={photoUrl} alt={firstName || ""} />}
                  <AvatarFallback className="bg-primary/10 text-primary">{getInitials()}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-semibold">{displayName || t('Navigation.Profile')}</p>
                  {roleLabel && <p className="text-xs text-muted-foreground">{roleLabel}</p>}
                </div>
              </Link>

              {overflowNavItems.length > 0 && (
                <>
                  <div className="my-3 border-t" />
                  <div className="flex flex-col gap-1">
                    {overflowNavItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setNavOpen(false)}
                        aria-current={isActive(item.href) ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-lg px-3 py-3 text-base font-medium transition ${
                          isActive(item.href)
                            ? "bg-primary/10 text-primary"
                            : "text-foreground hover:bg-muted"
                        }`}
                      >
                        <item.icon className="h-6 w-6 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    ))}
                  </div>
                </>
              )}

              {DEV_LOGIN_ENABLED && (
                <>
                  <div className="my-3 border-t" />

                  {/* Logout */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-base font-medium text-destructive transition hover:bg-muted"
                  >
                    <LogOut className="h-6 w-6 shrink-0" />
                    <span>{t('Navigation.LogOut')}</span>
                  </button>
                </>
              )}
            </div>
          </nav>
        </>
      )}

      {/* Main Content */}
      <main className="flex-1 pb-24 lg:pb-0">
        {children}
      </main>

      {/* Bottom tab bar */}
      <nav aria-label={t('Navigation.Menu')} className="fixed inset-x-0 bottom-0 z-40 flex h-[72px] border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
        {primaryNavItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            className={`flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
              isActive(item.href) ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </Link>
        ))}
        <button
          type="button"
          onClick={() => setNavOpen((prev) => !prev)}
          aria-label={hasOverflow ? t('Navigation.More') : t('Navigation.Profile')}
          className={`flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
            navOpen ? "text-primary" : "text-muted-foreground"
          }`}
        >
          {hasOverflow ? <MoreHorizontal className="h-5 w-5" /> : <User className="h-5 w-5" />}
          {hasOverflow ? t('Navigation.More') : t('Navigation.Profile')}
        </button>
      </nav>
      </div>
    </div>
  )
}
