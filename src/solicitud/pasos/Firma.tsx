import { useEffect, useState } from 'react'
import { textos } from '../../content/es-CO'
import { useEstado, useExpediente } from '../../estado/expediente'
import { sumarDiasHabiles } from '../../lib/calendario'
import { formatoFrase } from '../../lib/dinero'
import { Card } from '../../ui/Card'
import { Checkbox } from '../../ui/Checkbox'
import { CodeField } from '../../ui/CodeField'
import { Dialog } from '../../ui/Dialog'
import { TextButton } from '../../ui/TextButton'
import { CODIGO_DEMO, INTENTOS_CODIGO, bloquearSolicitud, enviarCodigo } from '../codigo'
import { Paso } from '../Paso'
import { usePaso } from '../usePaso'

const s = textos.solicitud
const t = s.firma

export function Firma() {
  const { siguiente } = usePaso('firma')
  const { decision, oferta, respuestas, socios } = useExpediente()
  const [abierto, setAbierto] = useState<keyof typeof t.documentos | null>(null)
  const [terminos, setTerminos] = useState(false)
  const [codigo, setCodigo] = useState('')
  const [error, setError] = useState<string>()
  const [intentos, setIntentos] = useState(0)
  const [destino, setDestino] = useState<string | null>(null)
  const [firmas, setFirmas] = useState(0)
  // El primero de la lista es quien solicita y firma aquí.
  const otros = (socios ?? []).slice(1)

  useEffect(() => {
    let vigente = true
    void enviarCodigo(respuestas.nit).then((para) => vigente && setDestino(para))
    return () => {
      vigente = false
    }
  }, [respuestas.nit])

  // Los demás socios firman desde su correo; aquí llegan uno por uno.
  useEffect(() => {
    if (firmas >= otros.length) return
    const reloj = setTimeout(() => setFirmas(firmas + 1), 2500)
    return () => clearTimeout(reloj)
  }, [firmas, otros.length])

  if (!oferta) return null
  const documentos = (Object.keys(t.documentos) as (keyof typeof t.documentos)[]).filter(
    (clave) => clave !== 'fng' || decision?.conFng,
  )

  const firmar = () => {
    if (codigo !== CODIGO_DEMO) {
      const van = intentos + 1
      setIntentos(van)
      setCodigo('')
      if (van >= INTENTOS_CODIGO) {
        bloquearSolicitud(sumarDiasHabiles(new Date(), 1).toISOString())
      } else {
        setError(s.codigo.errado(INTENTOS_CODIGO - van))
      }
      return
    }
    useEstado.getState().editar(({ hitos }) => ({
      firmado: true,
      hitos: { ...hitos, firma: new Date().toISOString() },
    }))
    siguiente()
  }

  return (
    <Paso
      ruta="firma"
      titulo={t.titulo}
      intro={t.intro}
      boton={t.boton}
      onSubmit={firmar}
      falta={
        firmas < otros.length
          ? t.faltaSocios
          : !terminos
            ? t.faltaTerminos
            : codigo.length < 6 && t.faltaCodigo
      }
    >
      <Card className="py-8">
        <ul className="divide-y divide-pebble">
          {documentos.map((clave) => (
            <li key={clave} className="flex flex-wrap items-center justify-between gap-x-16 py-8">
              <span className="font-medium">{t.documentos[clave].nombre}</span>
              <TextButton
                aria-label={t.verDe(t.documentos[clave].nombre)}
                onClick={() => setAbierto(clave)}
              >
                {t.ver}
              </TextButton>
            </li>
          ))}
        </ul>
      </Card>
      {otros.length > 0 && (
        <section>
          <h2 className="mb-8 text-subheading">{t.avalistas}</h2>
          <ul role="status" className="flex flex-col gap-8">
            {otros.map(({ nombre }, i) => (
              <li key={nombre} className="flex justify-between gap-16">
                {nombre}
                <span className={i < firmas ? 'font-medium text-success' : 'text-slate'}>
                  {i < firmas ? t.firmado : t.pendiente}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Checkbox
        label={t.terminos}
        checked={terminos}
        onChange={(event) => setTerminos(event.target.checked)}
      />
      {destino && (
        <div className="flex flex-col gap-16">
          <p className="text-slate">{t.codigo(destino)}</p>
          <CodeField
            label={s.codigo.etiqueta}
            value={codigo}
            error={error}
            onChange={(valor) => {
              setCodigo(valor)
              setError(undefined)
            }}
          />
        </div>
      )}
      {abierto && (
        <Dialog title={t.documentos[abierto].nombre} onClose={() => setAbierto(null)}>
          <p>{t.documentos[abierto].texto(formatoFrase(oferta.monto), oferta.plazo)}</p>
          <p className="mt-16 text-caption text-ash">{t.ejemplo}</p>
        </Dialog>
      )}
    </Paso>
  )
}
