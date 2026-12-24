import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useState } from 'react'
import { useQuickForm } from '../../app/quick-actions'
import { Button, IconButton } from '../../components/ui/Button'
import { Segmented } from '../../components/ui/Choices'
import { PageHeader } from '../../components/ui/PageHeader'
import { useCare } from '../../data/care-context'
import { addDays, formatDate, formatMonth, monthGrid, shiftMonth } from '../../domain/dates'
import { WEEKDAYS, WEEKDAYS_SHORT } from '../../domain/labels'
import { periodEnd, positionOn } from '../../domain/schedule'
import { DayCell } from './DayCell'
import { DayPanel } from './DayPanel'

type View = 'month' | 'period'

/**
 * Two readings of the same days: by calendar month (columns are weekdays), or by
 * protocol period (each row is a treatment week that opens on Day 1, 8, 15...).
 */
export function CalendarPage() {
  const { data, today } = useCare()
  const openForm = useQuickForm()
  const periods = data.protocol?.periods ?? []
  const [view, setView] = useState<View>('month')
  const [selected, setSelected] = useState(today)
  const [month, setMonth] = useState(today)
  const [periodIndex, setPeriodIndex] = useState(() =>
    Math.max(0, periods.findIndex((p) => p.id === positionOn(data.protocol, today)?.period.id)))

  const period = periods[periodIndex]
  const byPeriod = view === 'period' && !!period
  const days = byPeriod
    ? Array.from({ length: period.lengthDays }, (_, i) => addDays(period.startDate, i))
    : monthGrid(month)

  const move = (step: 1 | -1) =>
    byPeriod ? setPeriodIndex(periodIndex + step) : setMonth(shiftMonth(month, step))
  const goToday = () => {
    setSelected(today)
    setMonth(today)
    const index = periods.findIndex((p) => p.id === positionOn(data.protocol, today)?.period.id)
    if (index >= 0) setPeriodIndex(index)
  }

  return (
    <>
      <PageHeader
        title="לוח טיפולים" text="תרופות, ביקורים ופרוצדורות, לפי תאריך או לפי יום בפרוטוקול."
        action={<Button variant="primary" icon={Plus} onClick={() => openForm('event', { date: selected })}>הוספת אירוע</Button>}
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <IconButton label={byPeriod ? 'התקופה הקודמת' : 'החודש הקודם'} icon={ChevronRight} onClick={() => move(-1)} disabled={byPeriod && periodIndex === 0} className="disabled:opacity-35" />
          <IconButton label={byPeriod ? 'התקופה הבאה' : 'החודש הבא'} icon={ChevronLeft} onClick={() => move(1)} disabled={byPeriod && periodIndex === periods.length - 1} className="disabled:opacity-35" />
          <h2 aria-live="polite" className="mx-2 text-heading font-semibold">{byPeriod ? period.name : formatMonth(month)}</h2>
          <Button size="sm" onClick={goToday}>היום</Button>
        </div>
        {periods.length > 0 && (
          <div className="w-full sm:w-auto">
            <Segmented
              label="תצוגת הלוח" value={view} onChange={setView}
              options={[{ value: 'month', label: 'לפי חודש' }, { value: 'period', label: 'לפי ימי פרוטוקול' }]}
            />
          </div>
        )}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <div className="overflow-hidden rounded-surface border border-line bg-line">
            {!byPeriod && (
              <div className="grid grid-cols-7 bg-surface text-center text-caption font-medium text-ink-muted">
                {WEEKDAYS.map((name, i) => (
                  <span key={name} className="py-2.5">
                    <span className="sm:hidden">{WEEKDAYS_SHORT[i]}</span>
                    <span className="hidden sm:inline">{name}</span>
                  </span>
                ))}
              </div>
            )}
            <div className="grid grid-cols-7 gap-px border-t border-line">
              {days.map((date) => (
                <DayCell
                  key={date} date={date} selected={date === selected} onSelect={() => setSelected(date)}
                  lead={byPeriod ? 'protocol' : 'date'} muted={!byPeriod && date.slice(0, 7) !== month.slice(0, 7)}
                />
              ))}
            </div>
          </div>
          <Legend />
          {byPeriod && (
            <p className="mt-2 text-caption text-ink-muted">
              {formatDate(period.startDate)} עד {formatDate(periodEnd(period))}. כל שורה היא שבוע טיפול.
            </p>
          )}
        </div>
        <DayPanel date={selected} />
      </div>
    </>
  )
}

function Legend() {
  const items = [
    ['bg-brand', 'מתן תרופות'], ['bg-visit', 'ביקורים ובדיקות'],
    ['bg-procedure', 'פרוצדורות'], ['bg-ink-muted', 'אחר'],
  ]
  return (
    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-caption text-ink-soft">
      {items.map(([color, label]) => (
        <li key={label} className="flex items-center gap-2"><span aria-hidden className={`size-2 rounded-full ${color}`} />{label}</li>
      ))}
    </ul>
  )
}
