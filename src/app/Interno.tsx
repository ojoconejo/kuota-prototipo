import { Check, ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Button as AriaButton,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
} from 'react-aria-components'
import { Link, useLocation, useNavigate } from 'react-router'
import { textos } from '../content/es-CO'
import { useConfiguracion, type RolInterno } from '../estado/configuracion'
import { PageShell } from './PageShell'

const t = textos.interno
const ROLES = Object.keys(t.personas) as RolInterno[]

function Avatar({ rol, chico = false }: { rol: RolInterno; chico?: boolean }) {
  const iniciales = t.personas[rol].nombre
    .split(' ')
    .map((parte) => parte[0])
    .join('')
  // Las iniciales se dibujan con CSS: son adorno y no se suman al nombre del botón.
  return (
    <span
      aria-hidden
      data-iniciales={iniciales}
      className={`flex shrink-0 items-center justify-center rounded-full font-display font-bold before:content-[attr(data-iniciales)] ${
        rol === 'asesor' ? 'bg-aqua text-kuota-navy' : 'bg-kuota-navy text-mist-white'
      } ${chico ? 'size-32 text-caption' : 'size-40 text-body-sm'}`}
    />
  )
}

function Persona({ rol }: { rol: RolInterno }) {
  const { nombre, rol: cargo } = t.personas[rol]
  return (
    <span className="flex min-w-0 flex-col text-left leading-tight">
      <span className="truncate text-body-sm font-semibold">{nombre}</span>
      <span className="truncate text-caption text-slate">{cargo}</span>
    </span>
  )
}

/** Quién está usando la vista. Cambiar de rol lleva a la vista de ese rol. */
function SelectorRol({ rol }: { rol: RolInterno }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const cambiarRol = useConfiguracion((estado) => estado.cambiarRol)
  return (
    <AriaSelect
      aria-label={t.rol}
      value={rol}
      onChange={(clave) => {
        const nuevo = clave as RolInterno
        if (nuevo === 'asesor') return void navigate('/asesor')
        cambiarRol(nuevo)
        if (!pathname.startsWith('/admin')) void navigate('/admin')
      }}
      className="group"
    >
      <AriaButton className="flex min-h-48 cursor-pointer items-center gap-12 rounded-full border border-pebble py-4 pr-12 pl-4 transition-colors outline-none hover:border-kuota-navy data-focus-visible:outline-2 data-focus-visible:outline-aqua-deep group-data-open:border-kuota-navy">
        {/* El valor es controlado: se pinta la persona del rol actual. */}
        <SelectValue className="flex min-w-0 items-center gap-12">
          <Avatar rol={rol} />
          <span className="max-sm:sr-only">
            <Persona rol={rol} />
          </span>
        </SelectValue>
        <ChevronDown
          aria-hidden
          size={18}
          strokeWidth={1.75}
          className="shrink-0 transition-transform duration-200 group-data-open:rotate-180"
        />
      </AriaButton>
      <Popover
        placement="bottom end"
        offset={6}
        className="w-288 rounded-xl border-[1.5px] border-kuota-navy bg-pure-white transition duration-150 data-entering:-translate-y-4 data-entering:opacity-0"
      >
        <p className="px-16 pt-12 pb-4 text-caption font-medium text-ash">{t.rol}</p>
        <ListBox className="p-6 outline-none" items={ROLES.map((id) => ({ id }))}>
          {({ id }) => (
            <ListBoxItem
              id={id}
              textValue={`${t.personas[id].nombre}, ${t.personas[id].rol}`}
              className="flex min-h-56 cursor-pointer items-center gap-12 rounded-checkbox px-10 outline-none data-focus-visible:outline-2 data-focus-visible:outline-aqua-deep data-focused:bg-aqua-mist"
            >
              {({ isSelected }) => (
                <>
                  <Avatar rol={id} chico />
                  <Persona rol={id} />
                  {isSelected && (
                    <Check
                      aria-hidden
                      size={18}
                      strokeWidth={2.25}
                      className="ml-auto shrink-0 text-aqua-deep"
                    />
                  )}
                </>
              )}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </AriaSelect>
  )
}

export interface ItemMenu {
  etiqueta: string
  /** Ruta de destino; sin ruta, el ítem es un botón (por ejemplo, para bajar a una sección). */
  to?: string
  onPress?: () => void
  actual?: boolean
}

const claseItem =
  'relative inline-flex min-h-44 cursor-pointer items-center rounded-full px-14 text-body-sm font-medium whitespace-nowrap text-slate transition-colors hover:bg-aqua-mist hover:text-kuota-navy aria-[current=page]:bg-aqua-mist aria-[current=page]:text-kuota-navy'

function Menu({ items }: { items: ItemMenu[] }) {
  return (
    <nav aria-label={t.menu}>
      <ul className="flex items-center gap-4">
        {items.map(({ etiqueta, to, onPress, actual }) => (
          <li key={etiqueta}>
            {to ? (
              <Link to={to} aria-current={actual ? 'page' : undefined} className={claseItem}>
                {etiqueta}
              </Link>
            ) : (
              <button type="button" onClick={onPress} className={claseItem}>
                {etiqueta}
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}

interface InternoProps {
  titulo: string
  rol: RolInterno
  menu: ItemMenu[]
  acciones?: ReactNode
  children: ReactNode
}

/** Marco del asesor y del administrador: menú junto al logo y la persona a la derecha. */
export function Interno({ titulo, rol, menu, acciones, children }: InternoProps) {
  return (
    <PageShell
      titulo={titulo}
      className="max-w-1280"
      ancho="max-w-1280"
      menu={<Menu items={menu} />}
      encabezado={<SelectorRol rol={rol} />}
      acciones={acciones}
    >
      {children}
    </PageShell>
  )
}
