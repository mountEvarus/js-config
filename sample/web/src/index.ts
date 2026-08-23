export { Badge } from './components/Badge'

export const GREETING = 'js-config sample'

export const formatLabel = (label: string, isUppercase: boolean): string =>
  isUppercase ? label.toUpperCase() : label
