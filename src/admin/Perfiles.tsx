import { textos } from '../content/es-CO'
import type { Configuracion, PerfilPrestamo } from '../motor/configuracion'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { TextButton } from '../ui/TextButton'
import { NumeroEntrada } from './campos'

const t = textos.admin.perfil
type Campo = keyof typeof t.campos

const PORCENTAJES: Campo[] = ['endeudamientoMax', 'topeVentas', 'tasaMin', 'tasaMax']
const CASILLAS: Campo[] = ['activo', 'exigeFng']
/** Pueden quedar sin mirar. */
const OPCIONALES: Campo[] = ['moras12MesesMax', 'endeudamientoMax']

interface CeldaProps {
  perfil: PerfilPrestamo
  campo: Campo
  onChange: (cambio: Partial<PerfilPrestamo>) => void
}

function Celda({ perfil, campo, onChange }: CeldaProps) {
  const label = `${perfil.nombre}: ${t.campos[campo]}`
  const valor = perfil[campo]
  const casilla = (checked: boolean, alCambiar: (marcada: boolean) => void, nombre: string) => (
    <input
      type="checkbox"
      aria-label={nombre}
      checked={checked}
      onChange={(event) => alCambiar(event.target.checked)}
      className="size-24 cursor-pointer accent-aqua-deep"
    />
  )
  if (CASILLAS.includes(campo)) {
    return casilla(Boolean(valor), (marcada) => onChange({ [campo]: marcada }), label)
  }
  if (campo === 'nombre') {
    return (
      <input
        aria-label={label}
        value={perfil.nombre}
        onChange={(event) => onChange({ nombre: event.target.value })}
        className="h-44 w-full min-w-144 rounded-xl border-[1.5px] border-field bg-pure-white px-12 font-semibold"
      />
    )
  }
  if (campo === 'canal') {
    return (
      <select
        aria-label={label}
        value={perfil.canal}
        onChange={(event) => onChange({ canal: event.target.value as PerfilPrestamo['canal'] })}
        className="h-44 w-full cursor-pointer rounded-xl border-[1.5px] border-field bg-pure-white px-12"
      >
        {Object.entries(t.canales).map(([value, texto]) => (
          <option key={value} value={value}>
            {texto}
          </option>
        ))}
      </select>
    )
  }
  const opcional = OPCIONALES.includes(campo)
  return (
    <div className="flex items-center gap-8">
      {opcional &&
        casilla(valor !== null, (marcada) => onChange({ [campo]: marcada ? 0 : null }), label)}
      {valor === null ? (
        <span className="text-body-sm text-ash">{textos.admin.noAplica}</span>
      ) : (
        <NumeroEntrada
          label={label}
          value={valor as number}
          porcentaje={PORCENTAJES.includes(campo)}
          onChange={(numero) => onChange({ [campo]: numero })}
        />
      )}
    </div>
  )
}

interface SeccionProps {
  config: Configuracion
  onChange: (config: Configuracion) => void
}

export function Perfiles({ config, onChange }: SeccionProps) {
  const { perfiles } = config
  const cambiar = (id: string, cambio: Partial<PerfilPrestamo>) =>
    onChange({ ...config, perfiles: perfiles.map((p) => (p.id === id ? { ...p, ...cambio } : p)) })
  const agregar = (base: PerfilPrestamo, nombre: string) =>
    // Nace inactivo: no afecta decisiones hasta que alguien lo encienda.
    onChange({
      ...config,
      perfiles: [
        ...perfiles,
        { ...base, id: `perfil-${perfiles.length + 1}`, nombre, activo: false },
      ],
    })

  return (
    <div className="flex flex-col gap-24">
      <p className="text-body-sm text-slate">{t.orden}</p>
      <div
        tabIndex={0}
        role="region"
        aria-label={t.tabla}
        className="overflow-x-auto rounded-2xl border border-pebble bg-pure-white"
      >
        <table className="w-full text-body-sm">
          <thead className="sr-only">
            <tr>
              <th scope="col">{t.condicion}</th>
              {perfiles.map(({ id, nombre }) => (
                <th key={id} scope="col">
                  {nombre}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-pebble">
            {(Object.keys(t.campos) as Campo[]).map((campo) => (
              <tr key={campo}>
                <th scope="row" className="min-w-200 px-16 py-8 text-left font-medium">
                  {t.campos[campo]}
                </th>
                {perfiles.map((perfil) => (
                  <td
                    key={perfil.id}
                    className={`px-12 py-8 ${perfil.activo ? '' : 'bg-navy-tint'}`}
                  >
                    <Celda
                      perfil={perfil}
                      campo={campo}
                      onChange={(cambio) => cambiar(perfil.id, cambio)}
                    />
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row" className="px-16 py-8 text-left font-medium">
                {t.accion}
              </th>
              {perfiles.map((perfil) => (
                <td key={perfil.id} className="px-12 py-8">
                  <TextButton
                    aria-label={t.duplicarDe(perfil.nombre)}
                    onClick={() => agregar(perfil, t.copia(perfil.nombre))}
                  >
                    {t.duplicar}
                  </TextButton>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <Button
        variant="secondary"
        className="self-start"
        onClick={() => agregar(perfiles.at(-1)!, t.nuevo)}
      >
        {t.agregar}
      </Button>
      <Alert tone="neutral" title={t.exclusion}>
        {t.exclusionTexto}
      </Alert>
    </div>
  )
}
