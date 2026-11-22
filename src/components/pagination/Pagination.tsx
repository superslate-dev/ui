import * as React from 'react'
import * as pagination from '@zag-js/pagination'
import {normalizeProps, useMachine} from '@zag-js/react'
import {cn} from '../../utils/cn'
import {ChevronLeftIcon, ChevronRightIcon} from '../../utils/icons'
import classes from './pagination.module.css'

export interface PaginationProps {
  count: number
  pageSize?: number
  page?: number
  defaultPage?: number
  siblingCount?: number
  onPageChange?: (page: number) => void
  prevLabel?: string
  nextLabel?: string
  'aria-label'?: string
  className?: string
}

export function Pagination({
  count,
  pageSize = 10,
  page,
  defaultPage = 1,
  siblingCount = 1,
  onPageChange,
  prevLabel = 'Previous page',
  nextLabel = 'Next page',
  'aria-label': ariaLabel = 'Pagination',
  className,
}: PaginationProps) {
  const isControlled = page !== undefined
  const service = useMachine(pagination.machine, {
    id: React.useId(),
    count,
    pageSize,
    ...(isControlled ? {page} : {defaultPage}),
    siblingCount,
    onPageChange: details => onPageChange?.(details.page),
  })
  const api = pagination.connect(service, normalizeProps)

  if (api.totalPages <= 1) return null

  return (
    <nav
      {...api.getRootProps()}
      aria-label={ariaLabel}
      data-ss-ui="pagination"
      className={cn(classes.root, className)}
    >
      <button
        {...api.getPrevTriggerProps()}
        type="button"
        aria-label={prevLabel}
        className={classes.button}
      >
        <ChevronLeftIcon size={15} />
      </button>

      <div className={classes.pages}>
        {api.pages.map((entry, index) => {
          if (entry.type === 'page') {
            return (
              <button
                key={entry.value}
                {...api.getItemProps(entry)}
                type="button"
                className={cn(classes.button, entry.value === api.page && classes.active)}
              >
                {entry.value}
              </button>
            )
          }
          return (
            <span
              key={`ellipsis-${index}`}
              {...api.getEllipsisProps({index})}
              className={classes.ellipsis}
            >
              …
            </span>
          )
        })}
      </div>

      <button
        {...api.getNextTriggerProps()}
        type="button"
        aria-label={nextLabel}
        className={classes.button}
      >
        <ChevronRightIcon size={15} />
      </button>
    </nav>
  )
}
