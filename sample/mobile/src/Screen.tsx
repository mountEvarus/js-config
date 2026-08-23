import type { ReactNode } from 'react'

type ScreenProps = {
  children: ReactNode
  isActive: boolean
}

const Frame = ({ children }: { children: ReactNode }): ReactNode => children

export const Screen = ({ children, isActive }: ScreenProps): ReactNode => (
  <Frame>{isActive ? children : undefined}</Frame>
)
