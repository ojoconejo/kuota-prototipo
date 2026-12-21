import { Suspense, lazy, useEffect, useState } from 'react'
import { I18nProvider } from 'react-aria-components'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { textos } from '../content/es-CO'
import { Landing } from '../landing/Landing'
import { NoEncontrada } from './NoEncontrada'

// La landing carga sola; el resto llega después, para que abra rápido en el celular.
const cargar = {
  solicitud: () =>
    import('../solicitud/Solicitud').then(({ Solicitud }) => ({ default: Solicitud })),
  asesor: () => import('../asesor/Asesor').then(({ Asesor }) => ({ default: Asesor })),
  admin: () => import('../admin/Admin').then(({ Admin }) => ({ default: Admin })),
  demo: () => import('../demo/PanelDemo').then(({ PanelDemo }) => ({ default: PanelDemo })),
  componentes: () =>
    import('../ui/Componentes').then(({ Componentes }) => ({ default: Componentes })),
}
const Solicitud = lazy(cargar.solicitud)
const Asesor = lazy(cargar.asesor)
const Admin = lazy(cargar.admin)
const PanelDemo = lazy(cargar.demo)
const Componentes = lazy(cargar.componentes)

export function App() {
  const [conDemo, setConDemo] = useState(false)

  // Primero se pinta la vista; luego llega el panel de demo y se adelantan las demás,
  // para que todo siga funcionando si se cae el internet.
  useEffect(() => {
    const panel = setTimeout(() => setConDemo(true), 800)
    const reloj = setTimeout(() => {
      for (const vista of [cargar.solicitud, cargar.asesor, cargar.admin])
        void vista().catch(() => {})
    }, 3000)
    return () => {
      clearTimeout(panel)
      clearTimeout(reloj)
    }
  }, [])

  // GitHub Pages no reescribe rutas: con hash, recargar nunca da 404.
  // Los controles de React Aria anuncian y dan formato en español de Colombia.
  return (
    <I18nProvider locale="es-CO">
      <HashRouter>
        <Suspense fallback={<p className="p-24 text-slate">{textos.comun.cargando}</p>}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/solicitud" element={<Navigate to="/solicitud/inicio" replace />} />
            <Route path="/solicitud/:paso" element={<Solicitud />} />
            <Route path="/asesor/:id?" element={<Asesor />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/admin/:seccion" element={<Admin />} />
            <Route path="/admin/:seccion/:perfil" element={<Admin />} />
            <Route path="/componentes" element={<Componentes />} />
            <Route path="*" element={<NoEncontrada />} />
          </Routes>
        </Suspense>
        <Suspense fallback={null}>{conDemo && <PanelDemo />}</Suspense>
      </HashRouter>
    </I18nProvider>
  )
}
