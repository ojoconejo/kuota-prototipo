import { Building2, Store } from 'lucide-react'
import { useState } from 'react'
import { textos } from '../../content/es-CO'
import { expedienteActual, useEstado, useExpediente, type Destino } from '../../estado/expediente'
import { useConfigVigente } from '../../estado/configuracion'
import { ContactoAsesor } from '../../landing/ContactoAsesor'
import { formatoFrase } from '../../lib/dinero'
import { digitoVerificacion } from '../../lib/nit'
import { Alert } from '../../ui/Alert'
import { Button } from '../../ui/Button'
import { DigitsField } from '../../ui/DigitsField'
import { Field, Select } from '../../ui/Field'
import { OptionCards } from '../../ui/OptionCards'
import { PillOptions } from '../../ui/PillOptions'
import { Paso } from '../Paso'
import { usePaso } from '../usePaso'

const s = textos.solicitud
const { errores } = textos

const siNo = (si: string, no: string) => [
  { value: 'si', label: si },
  { value: 'no', label: no },
]

const tipos = [
  {
    value: 'empresa',
    title: s.inicio.empresa,
    description: s.inicio.empresaDetalle,
    icon: Building2,
  },
  { value: 'persona', title: s.inicio.persona, description: s.inicio.personaDetalle, icon: Store },
] as const

export function Inicio() {
  const { siguiente } = usePaso('inicio')
  const { respuestas } = useExpediente()
  const { responder } = useEstado.getState()
  const [rut, setRut] = useState<string | null>(respuestas.nit ? 'si' : null)
  const [contacto, setContacto] = useState(false)
  const persona = respuestas.tipo === 'persona'
  const sinRut = persona && rut === 'no'

  return (
    <Paso
      ruta="inicio"
      titulo={s.inicio.titulo}
      intro={s.inicio.promesa}
      onSubmit={sinRut ? undefined : siguiente}
      falta={(respuestas.tipo === null || (persona && rut === null)) && s.inicio.falta}
    >
      <OptionCards
        legend={s.inicio.pregunta}
        name="tipo"
        options={tipos}
        value={respuestas.tipo}
        onChange={(tipo) =>
          // El número cambia de sentido (NIT o cédula), así que se vuelve a pedir.
          tipo !== respuestas.tipo && responder({ tipo, nit: '', cedula: '' })
        }
      />
      {persona && (
        <PillOptions
          legend={s.inicio.rut}
          name="rut"
          options={siNo(s.inicio.si, s.inicio.no)}
          value={rut}
          onChange={setRut}
        />
      )}
      {sinRut && (
        <Alert title={s.inicio.sinRut} role="status">
          <p className="mb-16">{s.inicio.sinRutTexto}</p>
          <Button onClick={() => setContacto(true)}>{s.inicio.sinRutBoton}</Button>
        </Alert>
      )}
      {contacto && <ContactoAsesor onClose={() => setContacto(false)} />}
    </Paso>
  )
}

export function Nit() {
  const { siguiente } = usePaso('empresa')
  const { respuestas } = useExpediente()
  const persona = respuestas.tipo === 'persona'
  const [numero, setNumero] = useState(respuestas.nit)
  const [error, setError] = useState<string>()

  // Muchas personas escriben el NIT con el dígito incluido: si viene, se revisa.
  const conDigito = !persona && numero.length === 10
  const nit = conDigito ? numero.slice(0, 9) : numero
  const completo = persona ? numero.length >= 6 : nit.length === 9

  const revisar = () => {
    let problema: string | undefined
    if (!numero) problema = errores.obligatorio
    else if (!completo) problema = persona ? s.empresa.cortoPersona : s.empresa.corto
    else if (conDigito && digitoVerificacion(nit) !== numero[9]) problema = s.empresa.digitoErrado
    setError(problema)
    return !problema
  }

  return (
    <Paso
      ruta="empresa"
      titulo={persona ? s.empresa.tituloPersona : s.empresa.titulo}
      onSubmit={() => {
        if (!revisar()) return
        const { responder } = useEstado.getState()
        responder(persona ? { nit, cedula: nit, esRepresentante: true } : { nit })
        siguiente()
      }}
    >
      <div className="grid grid-cols-[1fr_auto] items-start gap-16">
        <DigitsField
          label={persona ? s.empresa.cedula : s.empresa.nit}
          hint={persona ? s.empresa.ayudaPersona : s.empresa.ayuda}
          error={error}
          value={numero}
          maxDigits={10}
          masked={persona}
          onValueChange={(valor) => {
            setNumero(valor)
            setError(undefined)
          }}
          onBlur={() => numero && revisar()}
        />
        {/* La etiqueta en una sola línea: si se parte, la caja baja y pierde la alineación con el NIT. */}
        <div className="w-min whitespace-nowrap">
          <Field
            label={s.empresa.digito}
            readOnly
            tabIndex={-1}
            value={completo && !error ? digitoVerificacion(nit) : ''}
            className="text-center font-semibold"
          />
        </div>
      </div>
    </Paso>
  )
}

const plazos = [3, 6, 12, 18, 24, 36].map((value) => ({ value, label: textos.comun.meses(value) }))
const destinos = Object.entries(textos.comun.destinos).map(([value, label]) => ({ value, label }))

export function Necesidad() {
  const { siguiente } = usePaso('necesidad')
  const { respuestas } = useExpediente()
  const { responder } = useEstado.getState()
  const { montoMin, montoMax } = useConfigVigente().reglas
  const [error, setError] = useState<string>()
  const { montoPedido, plazo, destino, cicloCobro } = respuestas

  const revisar = () => {
    const monto = expedienteActual().respuestas.montoPedido
    const problema = !monto
      ? errores.obligatorio
      : monto < montoMin
        ? errores.montoBajo(formatoFrase(montoMin))
        : monto > montoMax
          ? errores.montoAlto(formatoFrase(montoMax))
          : undefined
    setError(problema)
    return !problema
  }

  return (
    <Paso
      ruta="necesidad"
      titulo={s.necesidad.titulo}
      onSubmit={() => revisar() && siguiente()}
      falta={cicloCobro === null && s.inicio.falta}
    >
      <DigitsField
        label={s.necesidad.monto}
        prefix="$"
        maxDigits={11}
        hint={textos.landing.simulador.rangoMonto(formatoFrase(montoMin), formatoFrase(montoMax))}
        error={error}
        value={montoPedido ? String(montoPedido) : ''}
        onValueChange={(digitos) => {
          responder({ montoPedido: Number(digitos) })
          setError(undefined)
        }}
        onBlur={revisar}
      />
      <PillOptions
        legend={s.necesidad.plazo}
        name="plazo"
        options={plazos}
        value={plazo}
        onChange={(valor) => responder({ plazo: valor })}
      />
      <Select
        label={s.necesidad.destino}
        options={destinos}
        value={destino}
        onChange={(valor) => responder({ destino: valor as Destino })}
      />
      <div className="flex flex-col gap-8">
        <PillOptions
          legend={s.necesidad.ciclo}
          name="ciclo"
          options={s.necesidad.ciclos}
          value={cicloCobro}
          onChange={(valor) => responder({ cicloCobro: valor })}
        />
        <p className="text-body-sm text-ash">{s.necesidad.cicloAyuda}</p>
      </div>
    </Paso>
  )
}

export function Ventas() {
  const { siguiente } = usePaso('ventas')
  const { respuestas } = useExpediente()
  const { responder } = useEstado.getState()
  const [tocados, setTocados] = useState<Record<string, boolean>>({})
  const { ventasAnuales, cuotasActuales, cedula, esRepresentante, cargo, tipo } = respuestas
  const persona = tipo === 'persona'
  const tocar = (campo: string) => () => setTocados((previos) => ({ ...previos, [campo]: true }))

  const problemas = {
    ventas: ventasAnuales > 0 ? undefined : errores.obligatorio,
    cedula: !cedula ? errores.obligatorio : cedula.length < 6 ? s.ventas.cedulaCorta : undefined,
    cargo: esRepresentante === false && !cargo.trim() ? errores.obligatorio : undefined,
  }

  return (
    <Paso
      ruta="ventas"
      titulo={s.ventas.titulo}
      falta={esRepresentante === null && s.inicio.falta}
      onSubmit={() => {
        setTocados({ ventas: true, cedula: true, cargo: true })
        if (!Object.values(problemas).some(Boolean)) siguiente()
      }}
    >
      <DigitsField
        label={s.ventas.ventas}
        hint={s.ventas.ventasAyuda}
        prefix="$"
        value={ventasAnuales ? String(ventasAnuales) : ''}
        onValueChange={(digitos) => responder({ ventasAnuales: Number(digitos) })}
        onBlur={tocar('ventas')}
        error={tocados.ventas ? problemas.ventas : undefined}
      />
      <DigitsField
        label={s.ventas.cuotas}
        prefix="$"
        value={cuotasActuales ? String(cuotasActuales) : ''}
        onValueChange={(digitos) => responder({ cuotasActuales: Number(digitos) })}
      />
      {!persona && (
        <>
          <DigitsField
            label={s.ventas.cedula}
            masked
            maxDigits={10}
            value={cedula}
            onValueChange={(digitos) => responder({ cedula: digitos })}
            onBlur={tocar('cedula')}
            error={tocados.cedula ? problemas.cedula : undefined}
          />
          <PillOptions
            legend={s.ventas.representante}
            name="representante"
            options={siNo(s.ventas.si, s.ventas.no)}
            value={esRepresentante === null ? null : esRepresentante ? 'si' : 'no'}
            onChange={(valor) => responder({ esRepresentante: valor === 'si' })}
          />
        </>
      )}
      {esRepresentante === false && (
        <>
          <Field
            label={s.ventas.cargo}
            autoComplete="organization-title"
            value={cargo}
            onChange={(event) => responder({ cargo: event.target.value })}
            onBlur={tocar('cargo')}
            error={tocados.cargo ? problemas.cargo : undefined}
          />
          <p className="text-body-sm text-slate">{s.ventas.otraPersona}</p>
        </>
      )}
    </Paso>
  )
}
