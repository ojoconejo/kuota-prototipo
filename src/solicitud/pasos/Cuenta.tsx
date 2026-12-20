import { Landmark } from 'lucide-react'
import { useState } from 'react'
import { textos } from '../../content/es-CO'
import { useEstado, useExpediente, type Documento } from '../../estado/expediente'
import { nitCompleto } from '../../lib/nit'
import { servicios } from '../../services'
import { Alert } from '../../ui/Alert'
import { Button } from '../../ui/Button'
import { CodeField } from '../../ui/CodeField'
import { DigitsField } from '../../ui/DigitsField'
import { Select } from '../../ui/Field'
import { FileField } from '../../ui/FileField'
import { PillOptions } from '../../ui/PillOptions'
import { TextButton } from '../../ui/TextButton'
import { CODIGO_DEMO, enviarCodigo } from '../codigo'
import { Paso } from '../Paso'
import { usePaso } from '../usePaso'

const s = textos.solicitud
const t = s.cuenta
const bancos = t.bancos.map((banco) => ({ value: banco, label: banco }))

/** Cambiar la cuenta después de un intento con otro titular exige verificar de nuevo. */
function CambioCuenta() {
  const { respuestas } = useExpediente()
  const [destino, setDestino] = useState<string | null>(null)
  const [codigo, setCodigo] = useState('')
  const [error, setError] = useState<string>()
  return (
    <Alert tone="warning" title={t.cambio}>
      <p className="mb-16">{t.cambioTexto}</p>
      {destino ? (
        <div className="flex flex-col gap-16">
          <p>{s.identidad.codigoEnviado(destino)}</p>
          <CodeField
            label={s.codigo.etiqueta}
            value={codigo}
            error={error}
            onChange={(valor) => {
              setCodigo(valor)
              setError(undefined)
              if (valor.length < 6) return
              if (valor === CODIGO_DEMO)
                useEstado.getState().editar({ cambioCuentaVerificado: true })
              else {
                setCodigo('')
                setError(textos.solicitud.codigo.noEs)
              }
            }}
          />
        </div>
      ) : (
        <Button
          variant="secondary"
          onClick={() => void enviarCodigo(respuestas.nit).then(setDestino)}
        >
          {t.verificarCambio}
        </Button>
      )}
    </Alert>
  )
}

export function Cuenta() {
  const { siguiente } = usePaso('cuenta')
  const { respuestas, empresa, cuentaRechazada, cambioCuentaVerificado } = useExpediente()
  const [banco, setBanco] = useState('')
  const [tipo, setTipo] = useState<'ahorros' | 'corriente' | null>(null)
  const [numero, setNumero] = useState('')
  const [titular, setTitular] = useState('')
  const [soporte, setSoporte] = useState<Documento | null>(null)
  const [revisado, setRevisado] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const bloqueada = cuentaRechazada && !cambioCuentaVerificado

  const obligatorio = textos.errores.obligatorio
  const problemas = {
    banco: banco ? undefined : obligatorio,
    numero: !numero ? obligatorio : numero.length < 8 ? t.numeroCorto : undefined,
    titular: titular ? undefined : obligatorio,
  }

  const enviar = async () => {
    setRevisado(true)
    if (Object.values(problemas).some(Boolean) || !tipo || enviando) return
    setEnviando(true)
    // Con o sin dígito de verificación, el titular es el mismo.
    const nitTitular =
      titular.startsWith(respuestas.nit) && titular.length <= respuestas.nit.length + 1
        ? respuestas.nit
        : titular
    const respuesta = await servicios.titularidadCuenta(
      respuestas.nit,
      empresa?.razonSocial ?? '',
      nitTitular,
    )
    setEnviando(false)
    const { editar } = useEstado.getState()
    if (!respuesta.ok || !respuesta.data.coincide) {
      setNumero('')
      setTitular('')
      setSoporte(null)
      setRevisado(false)
      editar({ cuentaRechazada: true, cambioCuentaVerificado: false })
      return
    }
    editar({ cuenta: { banco, tipo, numero } })
    siguiente()
  }

  return (
    <Paso
      ruta="cuenta"
      titulo={t.titulo}
      intro={t.regla(nitCompleto(respuestas.nit))}
      boton={t.boton}
      onSubmit={() => void enviar()}
      falta={
        bloqueada
          ? t.faltaCambio
          : tipo === null
            ? s.inicio.falta
            : soporte?.estado !== 'revisado' && t.faltaSoporte
      }
    >
      {bloqueada && (
        <>
          <Alert tone="neutral" title={t.noCoincide} role="alert">
            {t.noCoincideTexto}
          </Alert>
          <CambioCuenta />
        </>
      )}
      {cambioCuentaVerificado && (
        <Alert tone="success" title={t.cambioListo} role="status">
          {t.cambioListoTexto}
        </Alert>
      )}
      {!bloqueada && (
        <>
          <Select
            label={t.banco}
            placeholder={t.elige}
            options={bancos}
            value={banco}
            error={revisado ? problemas.banco : undefined}
            onChange={(event) => setBanco(event.target.value)}
          />
          <PillOptions
            legend={t.tipo}
            name="tipo-cuenta"
            options={[
              { value: 'ahorros', label: t.ahorros },
              { value: 'corriente', label: t.corriente },
            ]}
            value={tipo}
            onChange={setTipo}
          />
          <DigitsField
            label={t.numero}
            plain
            masked
            maxDigits={16}
            value={numero}
            onValueChange={setNumero}
            error={revisado ? problemas.numero : undefined}
          />
          <DigitsField
            label={t.titular}
            maxDigits={10}
            value={titular}
            onValueChange={setTitular}
            error={revisado ? problemas.titular : undefined}
          />
          <FileField
            label={t.certificacion}
            value={soporte}
            onChange={setSoporte}
            alternativa={
              soporte?.estado !== 'revisado' && (
                <TextButton
                  className="text-body-sm"
                  onClick={() => {
                    setSoporte({ estado: 'cargando' })
                    setTimeout(() => setSoporte({ estado: 'revisado', archivo: t.validada }), 1200)
                  }}
                >
                  <Landmark aria-hidden size={16} strokeWidth={1.75} />
                  {t.validarBanco}
                </TextButton>
              )
            }
          >
            <p className="text-body-sm text-slate">{t.soporte}</p>
          </FileField>
        </>
      )}
    </Paso>
  )
}
