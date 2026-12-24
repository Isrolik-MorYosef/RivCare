import * as Menu from '@radix-ui/react-dropdown-menu'
import { Check, CircleCheck, CircleDashed, CircleSlash, Clock, Ellipsis, RotateCcw } from 'lucide-react'
import { useCare } from '../../data/care-context'
import { toClockTime } from '../../domain/dates'
import { DOSE_LABELS, FORM_LABELS } from '../../domain/labels'
import { doseStatus, type Dose, type DoseStatus } from '../../domain/schedule'
import { Badge, IconTile, type Tone } from '../ui/Badge'
import { Button, IconButton } from '../ui/Button'
import { Surface } from '../ui/Surface'
import { FORM_ICONS } from './visuals'

const STATUS_LOOK: Record<DoseStatus, { tone: Tone; icon: typeof Clock }> = {
  given: { tone: 'brand', icon: CircleCheck },
  skipped: { tone: 'neutral', icon: CircleSlash },
  unrecorded: { tone: 'attention', icon: CircleDashed },
  upcoming: { tone: 'neutral', icon: Clock },
}

const ITEM = 'flex h-11 items-center gap-2.5 rounded-md px-3 outline-none data-[highlighted]:bg-canvas'

/** One scheduled dose today, with its administration status. */
export function DoseCard({ dose }: { dose: Dose }) {
  const { today, now, actions, parentName } = useCare()
  const { medication, record, time } = dose
  const status = doseStatus(dose, today, now)
  const look = STATUS_LOOK[status]

  return (
    <Surface className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:flex-nowrap sm:px-5">
      <time className="w-14 text-heading font-semibold tabular-nums">{time}</time>
      <IconTile icon={FORM_ICONS[medication.form]} tone="brand" className="max-sm:hidden" />
      <div className="min-w-0 flex-1">
        <p className="text-heading font-semibold"><bdi>{medication.name}</bdi></p>
        <p className="text-ink-soft"><span className="sr-only">{FORM_LABELS[medication.form]}, </span><bdi>{medication.dose}</bdi></p>
      </div>
      <div className="flex justify-end sm:w-28 sm:justify-start"><Badge tone={look.tone} icon={look.icon}>{DOSE_LABELS[status]}</Badge></div>

      <div className="flex w-full items-center justify-end gap-1 sm:w-44">
        {record ? (
          <>
            <p className="flex-1 text-caption text-ink-muted sm:text-end">
              {parentName(record.parentId)}, {toClockTime(new Date(record.recordedAt))}
            </p>
            <IconButton
              label={`ביטול הסימון של ${medication.name}, ${time}`} icon={RotateCcw}
              onClick={() => actions.clearDose(dose)}
            />
          </>
        ) : (
          <>
            <Button
              size="sm" icon={Check} className="flex-1"
              variant={status === 'unrecorded' ? 'primary' : 'secondary'}
              aria-label={`סימון שניתנה: ${medication.name}, ${time}`}
              onClick={() => actions.recordDose(dose, 'given')}
            >
              סימון שניתנה
            </Button>
            <Menu.Root dir="rtl">
              <Menu.Trigger asChild>
                <IconButton label={`אפשרויות נוספות: ${medication.name}, ${time}`} icon={Ellipsis} />
              </Menu.Trigger>
              <Menu.Portal>
                <Menu.Content align="end" sideOffset={6} className="z-40 min-w-48 rounded-control border border-line bg-surface p-1 shadow-raised">
                  <Menu.Item className={ITEM} onSelect={() => actions.recordDose(dose, 'skipped')}>
                    <CircleSlash aria-hidden className="size-4.5 text-ink-muted" />
                    סימון שלא ניתנה
                  </Menu.Item>
                </Menu.Content>
              </Menu.Portal>
            </Menu.Root>
          </>
        )}
      </div>
    </Surface>
  )
}
