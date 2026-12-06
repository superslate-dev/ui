import {cn} from '../../utils/cn'
import classes from './button.module.css'

export type ButtonVariant = 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

export function buttonClassName({
  variant = 'default',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
} = {}): string {
  return cn(classes.root, classes[variant], classes[size], className)
}
