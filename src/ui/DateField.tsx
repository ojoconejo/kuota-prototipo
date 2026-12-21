import { parseDate } from '@internationalized/date'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  Button as AriaButton,
  Calendar,
  CalendarCell,
  CalendarGrid,
  DateInput,
  DatePicker,
  DateSegment,
  Dialog,
  Group,
  Heading,
  Label,
  Popover,
} from 'react-aria-components'
import { textos } from '../content/es-CO'
import { Ayudas, caja, etiqueta } from './Field'

const t = textos.componentesBase

interface DateFieldProps {
  label: string
  /** YYYY-MM-DD; '' es sin fecha. */
  value: string
  onChange: (iso: string) => void
  hint?: string
  error?: string
}

const leer = (iso: string) => {
  try {
    return iso ? parseDate(iso) : null
  } catch {
    return null
  }
}

const botonMes =
  'flex size-40 cursor-pointer items-center justify-center rounded-full outline-none hover:bg-aqua-mist data-focus-visible:outline-2 data-focus-visible:outline-aqua-deep'

/** Fecha por partes (día, mes y año) con un calendario al lado. */
export function DateField({ label, value, onChange, hint, error }: DateFieldProps) {
  return (
    <DatePicker
      value={leer(value)}
      onChange={(fecha) => onChange(fecha ? fecha.toString() : '')}
      isInvalid={Boolean(error)}
      validationBehavior="aria"
      className="group flex flex-col gap-8"
    >
      <Label className={etiqueta}>{label}</Label>
      <Group className={`${caja(error)} h-48 justify-between pr-4 pl-14`}>
        <DateInput className="flex tabular-nums">
          {(segmento) => (
            <DateSegment
              segment={segmento}
              className="rounded-checkbox px-1 outline-none data-focused:bg-aqua data-focused:text-kuota-navy data-placeholder:text-ash data-[type=literal]:px-0"
            />
          )}
        </DateInput>
        <AriaButton aria-label={t.abrirCalendario} className={botonMes}>
          <CalendarDays aria-hidden size={18} strokeWidth={1.75} />
        </AriaButton>
      </Group>
      <Ayudas hint={hint} error={error} />
      <Popover
        offset={6}
        className="rounded-xl border-[1.5px] border-kuota-navy bg-pure-white p-12 transition duration-150 data-entering:-translate-y-4 data-entering:opacity-0"
      >
        <Dialog className="outline-none">
          <Calendar>
            <header className="mb-8 flex items-center justify-between gap-8">
              <AriaButton slot="previous" aria-label={t.mesAnterior} className={botonMes}>
                <ChevronLeft aria-hidden size={18} />
              </AriaButton>
              <Heading className="text-body font-semibold first-letter:uppercase" />
              <AriaButton slot="next" aria-label={t.mesSiguiente} className={botonMes}>
                <ChevronRight aria-hidden size={18} />
              </AriaButton>
            </header>
            <CalendarGrid className="border-separate border-spacing-2 text-center text-body-sm">
              {(fecha) => (
                <CalendarCell
                  date={fecha}
                  className="flex size-36 cursor-pointer items-center justify-center rounded-full outline-none hover:bg-aqua-mist data-focus-visible:outline-2 data-focus-visible:outline-aqua-deep data-outside-month:invisible data-selected:bg-kuota-navy data-selected:font-semibold data-selected:text-mist-white"
                />
              )}
            </CalendarGrid>
          </Calendar>
        </Dialog>
      </Popover>
    </DatePicker>
  )
}
