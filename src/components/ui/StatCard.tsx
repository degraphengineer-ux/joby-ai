import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Card } from './Card'

type StatCardProps = {
  label: string
  value: number | string
  href: string
  icon: ReactNode
  visualization: ReactNode
}

export function StatCard({ label, value, href, icon, visualization }: StatCardProps) {
  return (
    <Link
      to={href}
      className="group rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
    >
      <Card className="flex h-full min-h-36 flex-col justify-between gap-4 p-5 transition-colors group-hover:border-coral/50">
        <span className="flex items-start justify-between gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-teal-50 text-teal-800">
            {icon}
          </span>
          {visualization}
        </span>
        <span className="min-w-0">
          <span className="block text-2xl font-bold text-navy">{value}</span>
          <span className="block text-sm text-slatebody">{label}</span>
        </span>
      </Card>
    </Link>
  )
}