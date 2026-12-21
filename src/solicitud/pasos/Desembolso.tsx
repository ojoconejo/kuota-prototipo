import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { textos } from '../../content/es-CO'
import { useConfigVigente } from '../../estado/configuracion'
import {
  expedienteActual,
  expedienteNuevo,
  useEstado,
  useExpediente,
} from '../../estado/expediente'
import { desdeISO, fechaCompromiso, fechaLarga } from '../../lib/calendario'
import { formatoFrase, formatoPesos } from '../../lib/dinero'
import { ultimosCuatro } from '../../lib/enmascarar'
import { servicios } from '../../services'
import { Alert } from '../../ui/Alert'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Money } from '../../ui/Money'
import { planDeOferta } from '../oferta'
import { Paso } from '../Paso'

const t = textos.solicitud.desembolso
const c = textos.solicitud.oferta.columnas

async function desembolsar() {
  const { respuestas } = expedienteActual()
  const [pago, aviso] = await Promise.all([
    servicios.desembolso(respuestas.nit),
    servicios.otp(respuestas.nit),
  ])
  const { cuenta, oferta, desembolso, autorizaciones } = expedienteActual()
  if (!pago.ok || desembolso || !cuenta || !oferta) return
  const fecha = new Date().toISOString()
  const { editar, enviar } = useEstado.getState()
  editar(({ hitos }) => ({
    desembolso: { referencia: pago.data.referencia, fecha },
    hitos: { ...hitos, desembolso: fecha },
  }))
  if (aviso.ok) {
    enviar({
      canal: 'correo',
      para: aviso.data.enviado_a,
      texto: t.mensaje(formatoFrase(oferta.monto), ultimosCuatro(cuenta.numero)),
    })
  }
  if (autorizaciones.whatsapp) {
    enviar({ canal: 'whatsapp', para: ultimosCuatro(respuestas.celular), texto: t.mensajeWhatsapp })
  }
}

function descargar(plan: ReturnType<typeof planDeOferta>) {
  const filas = plan.filas.map((f) =>
    [f.numero, f.fecha, f.capital, f.interes, f.seguro + f.fng, f.total, f.saldo].join(';'),
  )
  // El BOM y el punto y coma hacen que Excel en español lo abra bien.
  const csv = `\uFEFF${[Object.values(c).join(';'), ...filas].join('\r\n')}`
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = t.archivo
  enlace.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function Desembolso() {
  const navigate = useNavigate()
  const expediente = useExpediente()
  const config = useConfigVigente()
  const { oferta, cuenta, desembolso, cambioCuentaVerificado } = expediente

  useEffect(() => {
    if (!desembolso) void desembolsar()
  }, [desembolso])

  if (!oferta || !cuenta) return null
  if (!desembolso) {
    return (
      <Paso ruta="desembolso" titulo={t.preparando} sinAtras>
        <p role="status">{textos.comun.cargando}</p>
      </Paso>
    )
  }
  const plan = planDeOferta(expediente, config, oferta)
  const primera = plan.filas[0]!
  const manana = new Date(Date.parse(desembolso.fecha) + 86_400_000)
  const datos = [
    { nombre: t.cuenta, valor: `${cuenta.banco} ${ultimosCuatro(cuenta.numero)}` },
    {
      nombre: t.primera,
      valor: t.primeraValor(formatoPesos(primera.total), fechaLarga(desdeISO(primera.fecha))),
    },
    { nombre: t.referencia, valor: desembolso.referencia },
  ]
  return (
    <Paso
      ruta="desembolso"
      titulo={t.titulo}
      intro={t.avisado}
      sinAtras
      acciones={
        <Button
          className="ml-auto"
          onClick={() => {
            useEstado.getState().abrir(expedienteNuevo())
            void navigate('/')
          }}
        >
          {t.volver}
        </Button>
      }
    >
      {cambioCuentaVerificado && (
        <Alert title={t.espera}>{t.esperaTexto(fechaCompromiso(manana))}</Alert>
      )}
      <Card className="flex flex-col gap-24 sm:p-32">
        <div>
          <p className="text-body-sm text-slate">{t.monto}</p>
          <p className="font-display text-heading-lg font-bold">
            <Money contar value={oferta.monto} />
          </p>
        </div>
        <dl className="flex flex-col gap-16">
          {datos.map(({ nombre, valor }) => (
            <div key={nombre}>
              <dt className="text-body-sm text-slate">{nombre}</dt>
              <dd className="font-medium">{valor}</dd>
            </div>
          ))}
        </dl>
        <Button variant="secondary" onClick={() => descargar(plan)} className="self-start">
          {t.descargar}
        </Button>
      </Card>
      <section>
        <h2 className="mb-8 text-subheading">{t.proximos}</h2>
        <ul className="flex list-disc flex-col gap-8 pl-20 text-slate marker:text-aqua-deep">
          {t.proximosLista.map((paso) => (
            <li key={paso}>{paso}</li>
          ))}
        </ul>
      </section>
    </Paso>
  )
}
