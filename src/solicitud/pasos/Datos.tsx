import { Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { textos } from '../../content/es-CO'
import {
  expedienteActual,
  useEstado,
  useExpediente,
  type DatosEmpresa,
  type Destino,
} from '../../estado/expediente'
import { desdeISO, fechaLarga } from '../../lib/calendario'
import { nitCompleto } from '../../lib/nit'
import { servicios } from '../../services'
import type { Municipio } from '../../services/tipos'
import { Alert } from '../../ui/Alert'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Field, Select } from '../../ui/Field'
import { PillOptions } from '../../ui/PillOptions'
import { TextButton } from '../../ui/TextButton'
import { Paso } from '../Paso'
import { usePaso } from '../usePaso'

const t = textos.solicitud.datos
const destinos = Object.entries(textos.comun.destinos).map(([value, label]) => ({ value, label }))

type Campo = keyof typeof t.campos

const titulo = (texto: string) =>
  texto
    .toLocaleLowerCase('es-CO')
    .replace(/(^|[\s(])\p{L}/gu, (letra) => letra.toLocaleUpperCase('es-CO'))
    .replace(/ (De|Del|La|Las|Los|El|Y)(?= )/g, (particula) => particula.toLowerCase())

/** Trae el registro la primera vez que se llega aquí, ya con la identidad verificada. */
function useDatosEmpresa() {
  const { empresa, respuestas } = useExpediente()
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'sin_datos'>(
    empresa ? 'listo' : 'cargando',
  )
  useEffect(() => {
    if (empresa) return
    let vigente = true
    void servicios.rues(respuestas.nit, respuestas.cedula).then((registro) => {
      if (!vigente) return
      const datos = registro.ok ? registro.data : null
      const vacia: DatosEmpresa = {
        razonSocial: '',
        matricula: '',
        fechaMatricula: '',
        ciiu: '',
        representante: '',
        municipio: null,
      }
      useEstado.getState().editar({
        empresa: datos
          ? {
              razonSocial: datos.razonSocial,
              matricula: datos.matricula,
              fechaMatricula: datos.fechaMatricula,
              ciiu: datos.ciiu,
              representante: datos.representante,
              municipio: datos.municipio,
            }
          : vacia,
      })
      setEstado(datos ? 'listo' : 'sin_datos')
    })
    return () => {
      vigente = false
    }
  }, [empresa, respuestas.nit, respuestas.cedula])
  return { empresa, estado }
}

function SelectorMunicipio({ municipios }: { municipios: Municipio[] }) {
  const { empresa } = useExpediente()
  const [departamento, setDepartamento] = useState(empresa?.municipio?.slice(0, 2) ?? '')
  const departamentos = [...new Map(municipios.map((m) => [m.cod_dpto, m.dpto]))]
  return (
    <div className="grid gap-16 sm:grid-cols-2">
      <Select
        label={t.departamento}
        placeholder={t.elige}
        value={departamento}
        options={departamentos.map(([value, label]) => ({ value, label: titulo(label) }))}
        onChange={(event) => setDepartamento(event.target.value)}
      />
      <Select
        label={t.municipio}
        placeholder={t.elige}
        value={empresa?.municipio ?? ''}
        options={municipios
          .filter((m) => m.cod_dpto === departamento)
          .map((m) => ({ value: m.cod_mpio, label: titulo(m.nom_mpio) }))}
        onChange={(event) =>
          useEstado.getState().editar(({ empresa: actual }) => ({
            empresa: actual && { ...actual, municipio: event.target.value || null },
          }))
        }
      />
    </div>
  )
}

interface FilaSocio {
  id: number
  nombre: string
  participacion: string
}

export function Datos() {
  const { siguiente } = usePaso('datos')
  const { respuestas, socios, alertas } = useExpediente()
  const { empresa, estado } = useDatosEmpresa()
  const [municipios, setMunicipios] = useState<Municipio[]>([])
  const marcados = alertas.find((alerta) => alerta.tipo === 'datos_incorrectos')?.campos ?? []
  const [reparto, setReparto] = useState<'unico' | 'varios' | null>(
    socios ? (socios.length > 1 ? 'varios' : 'unico') : null,
  )
  const [filas, setFilas] = useState<FilaSocio[]>(() =>
    (socios && socios.length > 1
      ? socios
      : [
          { nombre: '', participacion: 0 },
          { nombre: '', participacion: 0 },
        ]
    ).map((socio, id) => ({
      id,
      nombre: socio.nombre,
      participacion: String(socio.participacion || ''),
    })),
  )
  const [revisado, setRevisado] = useState(false)

  useEffect(() => {
    let vigente = true
    void servicios.divipola().then((r) => vigente && r.ok && setMunicipios(r.data))
    return () => {
      vigente = false
    }
  }, [])

  const marcar = (campo: Campo) => {
    const campos = marcados.includes(campo)
      ? marcados.filter((marcado) => marcado !== campo)
      : [...marcados, campo]
    useEstado.getState().editar(({ alertas: actuales }) => ({
      alertas: [
        ...actuales.filter((alerta) => alerta.tipo !== 'datos_incorrectos'),
        ...(campos.length > 0 ? [{ tipo: 'datos_incorrectos' as const, campos }] : []),
      ],
    }))
  }

  const nombreMunicipio = municipios.find((m) => m.cod_mpio === empresa?.municipio)?.nom_mpio
  const valores: Record<Campo, string> = {
    razonSocial: empresa?.razonSocial ?? '',
    nit: nitCompleto(respuestas.nit),
    matricula: empresa?.matricula ?? '',
    fechaMatricula: empresa?.fechaMatricula ? fechaLarga(desdeISO(empresa.fechaMatricula)) : '',
    ciiu: empresa?.ciiu ?? '',
    municipio: nombreMunicipio ? titulo(nombreMunicipio) : '',
    representante: empresa ? titulo(empresa.representante) : '',
  }
  const elegirMunicipio = !empresa?.municipio || marcados.includes('municipio')

  const errorNombre = (fila: FilaSocio) =>
    revisado && !fila.nombre.trim() ? textos.errores.obligatorio : undefined
  const invalida = ({ participacion }: FilaSocio) => {
    const valor = Number(participacion.replace(',', '.'))
    return !(valor > 5 && valor <= 100)
  }
  const suma = filas.reduce(
    (total, f) => total + (Number(f.participacion.replace(',', '.')) || 0),
    0,
  )
  const cambiar = (id: number, cambio: Partial<FilaSocio>) =>
    setFilas(filas.map((fila) => (fila.id === id ? { ...fila, ...cambio } : fila)))

  const enviar = () => {
    setRevisado(true)
    if (reparto === 'varios' && (suma > 100 || filas.some((f) => !f.nombre.trim() || invalida(f))))
      return
    useEstado.getState().editar({
      socios:
        reparto === 'varios'
          ? filas.map((fila) => ({
              nombre: fila.nombre.trim(),
              participacion: Number(fila.participacion.replace(',', '.')),
            }))
          : [
              {
                nombre: titulo(expedienteActual().empresa?.representante ?? ''),
                participacion: 100,
              },
            ],
    })
    siguiente()
  }

  return (
    <Paso
      ruta="datos"
      titulo={t.titulo}
      intro={t.intro}
      onSubmit={enviar}
      falta={estado === 'cargando' ? t.cargando : reparto === null && textos.solicitud.inicio.falta}
    >
      {estado === 'cargando' && <p role="status">{t.cargando}</p>}
      {estado === 'sin_datos' && (
        <Alert tone="warning" title={t.sinDatos}>
          {t.sinDatosTexto}
        </Alert>
      )}
      {estado === 'listo' && (
        <Card className="py-8">
          <dl className="divide-y divide-pebble">
            {(Object.keys(t.campos) as Campo[])
              .filter((campo) => valores[campo])
              .map((campo) => {
                const marcado = marcados.includes(campo)
                return (
                  <div
                    key={campo}
                    className="flex flex-wrap items-center justify-between gap-x-16 py-8"
                  >
                    <div className="min-w-0 flex-1 basis-200">
                      <dt className="text-body-sm text-slate">{t.campos[campo]}</dt>
                      <dd className="font-medium">{valores[campo]}</dd>
                    </div>
                    <dd className="text-body-sm">
                      {marcado && <span className="mr-8 text-warning">{t.marcado}</span>}
                      <TextButton
                        aria-pressed={marcado}
                        aria-label={t.incorrectoDe(t.campos[campo])}
                        onClick={() => marcar(campo)}
                      >
                        {marcado ? t.deshacer : t.incorrecto}
                      </TextButton>
                    </dd>
                  </div>
                )
              })}
          </dl>
        </Card>
      )}
      <p role="status" className="text-body-sm text-slate empty:hidden">
        {marcados.length > 0 && t.avisoIncorrecto}
      </p>
      {estado !== 'cargando' && elegirMunicipio && municipios.length > 0 && (
        <SelectorMunicipio municipios={municipios} />
      )}
      <section className="flex flex-col gap-16 border-t border-pebble pt-24">
        <div>
          <PillOptions
            legend={t.socios}
            name="socios"
            options={[
              { value: 'unico', label: t.unico },
              { value: 'varios', label: t.varios },
            ]}
            value={reparto}
            onChange={setReparto}
          />
          <p className="mt-8 text-body-sm text-ash">{t.sociosAyuda}</p>
        </div>
        {reparto === 'varios' && (
          <>
            {filas.map((fila, i) => (
              <fieldset
                key={fila.id}
                className="grid grid-cols-[1fr_auto] items-start gap-x-16 gap-y-8"
              >
                <legend className="mb-8 font-semibold">{t.socio(i + 1)}</legend>
                <div className="col-span-2 sm:col-span-1">
                  <Field
                    label={t.nombreSocio}
                    value={fila.nombre}
                    error={errorNombre(fila)}
                    onChange={(event) => cambiar(fila.id, { nombre: event.target.value })}
                  />
                </div>
                <div className="flex items-end gap-8">
                  <div className="w-144">
                    <Field
                      label={t.participacion}
                      inputMode="decimal"
                      value={fila.participacion}
                      error={revisado && invalida(fila) ? t.errorParticipacion : undefined}
                      onChange={(event) =>
                        cambiar(fila.id, {
                          participacion: event.target.value.replace(/[^\d.,]/g, '').slice(0, 5),
                        })
                      }
                    />
                  </div>
                  {filas.length > 2 && (
                    <button
                      type="button"
                      aria-label={t.quitar(i + 1)}
                      onClick={() => setFilas(filas.filter(({ id }) => id !== fila.id))}
                      className="flex size-52 cursor-pointer items-center justify-center self-start rounded-full hover:bg-aqua-mist max-sm:mt-30 sm:mt-30"
                    >
                      <Trash2 aria-hidden size={20} strokeWidth={1.75} />
                    </button>
                  )}
                </div>
              </fieldset>
            ))}
            <p role="alert" className="text-body-sm text-error empty:hidden">
              {suma > 100 && t.errorSuma(suma)}
            </p>
            <Button
              variant="secondary"
              className="self-start"
              onClick={() =>
                setFilas([
                  ...filas,
                  { id: Math.max(...filas.map(({ id }) => id)) + 1, nombre: '', participacion: '' },
                ])
              }
            >
              {t.agregar}
            </Button>
          </>
        )}
      </section>
      <Select
        label={t.destino}
        options={destinos}
        value={respuestas.destino}
        onChange={(event) =>
          useEstado.getState().responder({ destino: event.target.value as Destino })
        }
      />
    </Paso>
  )
}
