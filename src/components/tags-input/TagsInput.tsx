import * as React from 'react'
import * as tagsInput from '@zag-js/tags-input'
import {normalizeProps, useMachine} from '@zag-js/react'
import {
  createChangeDetails,
  useAgentControl,
  useIsomorphicLayoutEffect,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {CloseIcon} from '../../utils/icons'
import {useFieldControl} from '../field/Field'
import classes from './tags-input.module.css'

export interface TagsInputProps {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], details: ChangeDetails) => void
  placeholder?: string
  max?: number
  allowOverflow?: boolean
  disabled?: boolean
  readOnly?: boolean
  invalid?: boolean
  name?: string
  label?: React.ReactNode
  'aria-label'?: string
  className?: string
}

function keyedTags(tags: readonly string[]): Array<{tag: string; index: number; key: string}> {
  const seen = new Map<string, number>()
  return tags.map((tag, index) => {
    const occurrence = seen.get(tag) ?? 0
    seen.set(tag, occurrence + 1)
    return {tag, index, key: JSON.stringify([tag, occurrence])}
  })
}

export function TagsInput({
  value,
  defaultValue = [],
  onValueChange,
  placeholder = 'Add tag…',
  max,
  allowOverflow = false,
  disabled,
  readOnly = false,
  invalid,
  name,
  label,
  'aria-label': ariaLabel,
  className,
}: TagsInputProps) {
  const {field, isInvalid, isDisabled, describedBy} = useFieldControl({invalid, disabled})
  const isControlled = value !== undefined
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const apiRef = React.useRef<ReturnType<typeof tagsInput.connect> | null>(null)
  const prevValueRef = React.useRef<string[]>(value ?? defaultValue)
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'tags-input',
    elementRef: rootRef,
    getLabel: () => ariaLabel ?? (typeof label === 'string' ? label : undefined),
    isDisabled: () => isDisabled,
    isReadOnly: () => readOnly,
    getState: () => ({
      value: apiRef.current?.value ?? value ?? defaultValue,
      ...(max !== undefined ? {max} : {}),
    }),
    actions: {
      setValue: (next: unknown) => {
        const list = Array.isArray(next) ? next.map(String) : [String(next ?? '')].filter(Boolean)
        apiRef.current?.setValue(list)
        return true
      },
      add: (tag: unknown) => {
        const str = String(tag ?? '').trim()
        if (!str) return false
        apiRef.current?.addValue(str)
        return true
      },
      remove: (tag: unknown) => {
        const str = String(tag ?? '').trim()
        const current = apiRef.current?.value ?? []
        if (!current.includes(str)) return false
        apiRef.current?.setValue(current.filter(v => v !== str))
        return true
      },
      clear: () => {
        apiRef.current?.clearValue()
        return true
      },
    },
  })

  const service = useMachine(tagsInput.machine, {
    id: React.useId(),
    ids: field ? {input: field.id} : undefined,
    ...(isControlled ? {value} : {defaultValue}),
    max,
    allowOverflow,
    disabled: isDisabled,
    readOnly,
    invalid: isInvalid,
    name,
    onValueChange: details => {
      if (revertingRef.current) {
        revertingRef.current = false
        return
      }
      const prev = prevValueRef.current
      const changeDetails = createChangeDetails()
      onValueChange?.(details.value, changeDetails)
      if (changeDetails.isCanceled()) {
        if (!isControlled) {
          revertingRef.current = true
          apiRef.current?.setValue(prev)
        }
        return
      }
      prevValueRef.current = details.value
      agent.emit('value', details.value, prev, 'tags-change')
    },
  })
  const api = tagsInput.connect(service, normalizeProps)
  useIsomorphicLayoutEffect(() => {
    apiRef.current = api
    if (isControlled && value !== undefined) prevValueRef.current = value
  })

  return (
    <div
      ref={rootRef}
      {...api.getRootProps()}
      data-ss-ui="tags-input"
      className={cn(classes.root, className)}
    >
      {label && (
        <label {...api.getLabelProps()} className={classes.label}>
          {label}
        </label>
      )}
      <div
        {...api.getControlProps()}
        className={cn(classes.control, isInvalid && classes.invalid)}
      >
        {keyedTags(api.value).map(({tag, index, key}) => (
          <span key={key} {...api.getItemProps({index, value: tag})} className={classes.item}>
            <span {...api.getItemPreviewProps({index, value: tag})} className={classes.tag}>
              <span {...api.getItemTextProps({index, value: tag})}>{tag}</span>
              {!isDisabled && !readOnly && (
                <button
                  {...api.getItemDeleteTriggerProps({index, value: tag})}
                  type="button"
                  aria-label={`Remove ${tag}`}
                  className={classes.removeBtn}
                >
                  <CloseIcon size={12} />
                </button>
              )}
            </span>
            <input {...api.getItemInputProps({index, value: tag})} className={classes.editInput} />
          </span>
        ))}
        <input
          {...api.getInputProps()}
          aria-label={ariaLabel}
          aria-describedby={describedBy}
          aria-invalid={isInvalid || undefined}
          placeholder={placeholder}
          className={classes.input}
        />
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}
