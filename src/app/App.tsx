import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { textos } from '../content/es-CO'
import { Inicio } from '../landing/Inicio'
import { PantallaPendiente } from '../solicitud/PantallaPendiente'
import { pantallas } from '../solicitud/pantallas'
import { Componentes } from '../ui/Componentes'
import { NoEncontrada } from './NoEncontrada'
import { VistaPendiente } from './VistaPendiente'

export function Rutas() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/solicitud" element={<Navigate to="/solicitud/inicio" replace />} />
      {pantallas.map((pantalla) => (
        <Route
          key={pantalla.ruta}
          path={`/solicitud/${pantalla.ruta}`}
          element={<PantallaPendiente key={pantalla.ruta} pantalla={pantalla} />}
        />
      ))}
      <Route path="/asesor" element={<VistaPendiente titulo={textos.asesor.titulo} fase={6} />} />
      <Route path="/admin" element={<VistaPendiente titulo={textos.admin.titulo} fase={6} />} />
      <Route path="/componentes" element={<Componentes />} />
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
  )
}

export function App() {
  // GitHub Pages no reescribe rutas: con hash, recargar nunca da 404.
  return (
    <HashRouter>
      <Rutas />
    </HashRouter>
  )
}
