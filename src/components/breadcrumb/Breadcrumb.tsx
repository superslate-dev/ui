import * as React from 'react'
import {cn} from '../../utils/cn'
import {ChevronRightIcon} from '../../utils/icons'
import classes from './breadcrumb.module.css'

export function BreadcrumbRoot({
  'aria-label': ariaLabel = 'Breadcrumb',
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <nav
      aria-label={ariaLabel}
      data-ss-ui="breadcrumb"
      className={cn(classes.nav, className)}
      {...props}
    />
  )
}

export function BreadcrumbList({className, ...props}: React.OlHTMLAttributes<HTMLOListElement>) {
  return <ol className={cn(classes.list, className)} {...props} />
}

export function BreadcrumbItem({className, ...props}: React.LiHTMLAttributes<HTMLLIElement>) {
  return <li className={cn(classes.item, className)} {...props} />
}

export function BreadcrumbLink({className, ...props}: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={cn(classes.link, className)} {...props} />
}

export function BreadcrumbPage({className, ...props}: React.HTMLAttributes<HTMLSpanElement>) {
  return <span aria-current="page" className={cn(classes.page, className)} {...props} />
}

export function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span role="presentation" aria-hidden="true" className={cn(classes.separator, className)} {...props}>
      {children ?? <ChevronRightIcon size={14} />}
    </span>
  )
}

export const Breadcrumb = {
  Root: BreadcrumbRoot,
  List: BreadcrumbList,
  Item: BreadcrumbItem,
  Link: BreadcrumbLink,
  Page: BreadcrumbPage,
  Separator: BreadcrumbSeparator,
}
