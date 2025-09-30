'use client'

import Link from "next/link"
import {
  Home,
  Users,
  Book,
  FileText,
  BarChart,
  GitCompare,
  LogOut,
  BookOpenCheck,
  ClipboardList
} from "lucide-react"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { useAuth } from "@/hooks/use-auth"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const adminNavItems = [
  { href: "/admin/dashboard", icon: Home, label: "Dashboard" },
  { href: "/admin/teachers", icon: Users, label: "Teachers" },
  { href: "/admin/courses", icon: Book, label: "Courses" },
  { href: "/admin/forms", icon: FileText, label: "Forms" },
  { href: "/admin/compare", icon: GitCompare, label: "Compare" },
]

const teacherNavItems = [
  { href: "/teacher/dashboard", icon: Home, label: "Dashboard" },
]

const studentNavItems = [
  { href: "/student/dashboard", icon: ClipboardList, label: "My Forms" },
]

const getNavItems = (role) => {
  switch (role) {
    case "admin":
      return adminNavItems
    case "teacher":
      return teacherNavItems
    case "student":
      return studentNavItems
    default:
      return []
  }
}

export function Sidebar() {
  const { currentUser } = useAuth()
  const navItems = getNavItems(currentUser?.role)

  return (
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
      <nav className="flex flex-col items-center gap-4 px-2 sm:py-5">
        <Link
          href="#"
          className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:h-8 md:w-8 md:text-base"
        >
          <BookOpenCheck className="h-4 w-4 transition-all group-hover:scale-110" />
          <span className="sr-only">Sufi Feedback Hub</span>
        </Link>
        {navItems.map((item) => (
          <NavItem key={item.href} {...item} />
        ))}
      </nav>
      <nav className="mt-auto flex flex-col items-center gap-4 px-2 sm:py-5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Link
              href="#"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8"
            >
              <LogOut className="h-5 w-5" />
              <span className="sr-only">Logout</span>
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">Logout</TooltipContent>
        </Tooltip>
      </nav>
    </aside>
  )
}

export function MobileNav() {
    const { currentUser, logout } = useAuth()
    const navItems = getNavItems(currentUser?.role)

    return (
        <nav className="grid gap-6 text-lg font-medium">
            <Link
              href="#"
              className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
            >
              <BookOpenCheck className="h-5 w-5 transition-all group-hover:scale-110" />
              <span className="sr-only">Sufi Feedback Hub</span>
            </Link>
            {navItems.map(item => (
                <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground"
                >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                </Link>
            ))}
             <Link
                href="#"
                onClick={logout}
                className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground"
                >
                <LogOut className="h-5 w-5" />
                Logout
            </Link>
        </nav>
    )
}

function NavItem({ href, icon: Icon, label }) {
    const pathname = usePathname()
    const isActive = pathname.startsWith(href)
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={href}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:text-foreground md:h-8 md:w-8",
            isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground"
          )}
        >
          <Icon className="h-5 w-5" />
          <span className="sr-only">{label}</span>
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}
