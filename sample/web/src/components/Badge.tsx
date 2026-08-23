import type { ReactNode } from 'react'

type BadgeProps = {
  children: ReactNode
  isMuted?: boolean
}

export const Badge = ({ children, isMuted = false }: BadgeProps): ReactNode => (
  <span className={isMuted ? 'text-slate-400' : 'font-medium text-slate-900'}>{children}</span>
)
