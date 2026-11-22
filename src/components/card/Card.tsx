import * as React from 'react'
import {cn} from '../../utils/cn'
import classes from './card.module.css'

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean
}

export function Card({interactive = false, className, ...props}: CardProps) {
  return (
    <div
      data-ss-ui="card"
      className={cn(classes.card, interactive && classes.interactive, className)}
      {...props}
    />
  )
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  bordered?: boolean
  hasAction?: boolean
}

export function CardHeader({
  bordered = false,
  hasAction = false,
  className,
  ...props
}: CardHeaderProps) {
  return (
    <div
      className={cn(
        classes.header,
        bordered && classes.headerBordered,
        hasAction && classes.headerAction,
        className,
      )}
      {...props}
    />
  )
}

export function CardTitle({className, ...props}: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn(classes.title, className)} {...props} />
}

export function CardDescription({className, ...props}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn(classes.description, className)} {...props} />
}

export function CardAction({className, ...props}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(classes.action, className)} {...props} />
}

export function CardContent({className, ...props}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(classes.content, className)} {...props} />
}

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  bordered?: boolean
}

export function CardFooter({bordered = false, className, ...props}: CardFooterProps) {
  return (
    <div className={cn(classes.footer, bordered && classes.footerBordered, className)} {...props} />
  )
}
