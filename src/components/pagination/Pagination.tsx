import * as React from 'react'
import * as pagination from '@zag-js/pagination'
import {normalizeProps, useMachine} from '@zag-js/react'
import {
  createChangeDetails,
  useAgentControl,
  useIsomorphicLayoutEffect,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {ChevronLeftIcon, ChevronRightIcon} from '../../utils/icons'
import classes from './pagination.module.css'

export interface PaginationProps {
  count: number
  pageSize?: number
  page?: number
  defaultPage?: number
  siblingCount?: number
  onPageChange?: (page: number, details: ChangeDetails) => void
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
  const rootRef = React.useRef<HTMLElement | null>(null)
  const prevPageRef = React.useRef<number>(page ?? defaultPage)
  const apiRef = React.useRef<ReturnType<typeof pagination.connect> | null>(null)
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'pagination',
    elementRef: rootRef,
    getLabel: () => ariaLabel,
    isShown: () => (apiRef.current?.totalPages ?? Math.ceil(count / pageSize)) > 1,
    getState: () => ({
      page: apiRef.current?.page ?? page ?? defaultPage,
      totalPages: apiRef.current?.totalPages ?? Math.ceil(count / pageSize),
    }),
    actions: {
      setPage: (next: unknown) => {
        const num = Number(next)
        const total = apiRef.current?.totalPages ?? 1
        if (!Number.isInteger(num) || num < 1 || num > total) return false
        apiRef.current?.setPage(num)
        return true
      },
      nextPage: () => {
        if (!apiRef.current?.nextPage) return false
        apiRef.current.goToNextPage()
        return true
      },
      prevPage: () => {
        if (!apiRef.current?.previousPage) return false
        apiRef.current.goToPrevPage()
        return true
      },
    },
  })

  const service = useMachine(pagination.machine, {
    id: React.useId(),
    count,
    pageSize,
    ...(isControlled ? {page} : {defaultPage}),
    siblingCount,
    onPageChange: details => {
      if (revertingRef.current) {
        revertingRef.current = false
        return
      }
      const prev = prevPageRef.current
      const changeDetails = createChangeDetails()
      onPageChange?.(details.page, changeDetails)
      if (changeDetails.isCanceled()) {
        if (!isControlled) {
          revertingRef.current = true
          apiRef.current?.setPage(prev)
        }
        return
      }
      prevPageRef.current = details.page
      agent.emit('page', details.page, prev, 'page-change')
    },
  })
  const api = pagination.connect(service, normalizeProps)
  useIsomorphicLayoutEffect(() => {
    apiRef.current = api
    if (isControlled && page !== undefined) prevPageRef.current = page
  })

  if (api.totalPages <= 1) return null

  return (
    <nav
      ref={rootRef}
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
