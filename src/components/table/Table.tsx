import * as React from 'react'
import {createChangeDetails, useAgentControl, type ChangeDetails} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {ChevronDownIcon, ChevronsUpDownIcon} from '../../utils/icons'
import classes from './table.module.css'

export type TableSort = 'ascending' | 'descending' | 'none'

export type TableAlign = 'start' | 'center' | 'end'

const SORT_OPTIONS: Array<{value: TableSort; label: string}> = [
  {value: 'ascending', label: 'Ascending'},
  {value: 'descending', label: 'Descending'},
  {value: 'none', label: 'None'},
]

export interface TableRootProps extends React.TableHTMLAttributes<HTMLTableElement> {
  variant?: 'default' | 'bordered'
  size?: 'sm' | 'md'
  stickyHeader?: boolean
  maxHeight?: React.CSSProperties['maxHeight']
}

export function TableRoot({
  variant = 'default',
  size = 'md',
  stickyHeader = false,
  maxHeight,
  className,
  'aria-label': ariaLabel,
  ...props
}: TableRootProps) {
  const scrollRef = React.useRef<HTMLDivElement | null>(null)
  const [scrollable, setScrollable] = React.useState(false)

  React.useEffect(() => {
    const el = scrollRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const measure = () =>
      setScrollable(el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={scrollRef}
      data-ss-ui="table"
      data-variant={variant}
      data-size={size}
      data-agent-section={ariaLabel}
      role={scrollable ? 'group' : undefined}
      aria-label={scrollable ? ariaLabel : undefined}
      tabIndex={scrollable ? 0 : undefined}
      className={cn(
        classes.root,
        variant === 'bordered' && classes.bordered,
        size === 'sm' && classes.small,
        stickyHeader && classes.sticky,
        className,
      )}
      style={maxHeight === undefined ? undefined : {maxHeight}}
    >
      <table aria-label={ariaLabel} className={classes.table} {...props} />
    </div>
  )
}

export function TableCaption({className, ...props}: React.HTMLAttributes<HTMLTableCaptionElement>) {
  return <caption className={cn(classes.caption, className)} {...props} />
}

export function TableHeader({className, ...props}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn(classes.header, className)} {...props} />
}

export function TableBody({className, ...props}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn(classes.body, className)} {...props} />
}

export function TableFooter({className, ...props}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tfoot className={cn(classes.footer, className)} {...props} />
}

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean
}

export function TableRow({selected = false, className, ...props}: TableRowProps) {
  return (
    <tr data-selected={selected ? '' : undefined} className={cn(classes.row, className)} {...props} />
  )
}

interface SortButtonProps {
  sort: TableSort
  onSortChange: (sort: TableSort, details: ChangeDetails) => void
  children: React.ReactNode
}

function SortButton({sort, onSortChange, children}: SortButtonProps) {
  const buttonRef = React.useRef<HTMLButtonElement | null>(null)

  const changeSort = (next: TableSort) => {
    if (next === sort) return
    const details = createChangeDetails()
    onSortChange(next, details)
    if (!details.isCanceled()) agent.emit('value', next, sort, 'sort-change')
  }

  const agent = useAgentControl({
    component: 'table-sort',
    elementRef: buttonRef,
    getLabel: () => `Sort by ${buttonRef.current?.textContent?.trim() || 'column'}`,
    getState: () => ({value: sort}),
    getItems: () => SORT_OPTIONS,
    actions: {
      setValue: (next: unknown) => {
        const match = SORT_OPTIONS.find(option => option.value === String(next).trim().toLowerCase())
        if (!match) return false
        changeSort(match.value)
        return true
      },
      press: () => {
        buttonRef.current?.click()
      },
    },
  })

  return (
    <button
      ref={buttonRef}
      type="button"
      data-sort={sort}
      className={classes.sortButton}
      onClick={() => changeSort(sort === 'ascending' ? 'descending' : 'ascending')}
    >
      {children}
      {sort === 'none' ? (
        <ChevronsUpDownIcon size={14} className={classes.sortIcon} />
      ) : (
        <ChevronDownIcon size={14} className={classes.sortIcon} />
      )}
    </button>
  )
}

export interface TableHeadProps extends Omit<React.ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
  align?: TableAlign
  sort?: TableSort
  onSortChange?: (sort: TableSort, details: ChangeDetails) => void
}

export function TableHead({
  align = 'start',
  sort = 'none',
  onSortChange,
  scope = 'col',
  className,
  children,
  ...props
}: TableHeadProps) {
  return (
    <th
      scope={scope}
      aria-sort={sort === 'none' ? undefined : sort}
      data-align={align}
      className={cn(classes.head, className)}
      {...props}
    >
      {onSortChange ? (
        <SortButton sort={sort} onSortChange={onSortChange}>
          {children}
        </SortButton>
      ) : (
        children
      )}
    </th>
  )
}

export interface TableCellProps extends Omit<React.TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
  align?: TableAlign
}

export function TableCell({align = 'start', className, ...props}: TableCellProps) {
  return <td data-align={align} className={cn(classes.cell, className)} {...props} />
}
