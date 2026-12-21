import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { textos } from '../content/es-CO'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'

const t = textos.landing.nav

interface BarraProps {
  onCupo: () => void
  onAsesor: () => void
}

export function Barra({ onCupo, onAsesor }: BarraProps) {
  const [bajo, setBajo] = useState(false)
  const [abierto, setAbierto] = useState(false)
  const solida = bajo || abierto

  useEffect(() => {
    const revisar = () => setBajo(window.scrollY > 24)
    revisar()
    window.addEventListener('scroll', revisar, { passive: true })
    return () => window.removeEventListener('scroll', revisar)
  }, [])

  useEffect(() => {
    if (!abierto) return
    const alTeclear = (event: KeyboardEvent) => event.key === 'Escape' && setAbierto(false)
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [abierto])

  return (
    // Sobre la foto es transparente; al bajar se vuelve una píldora flotante, sin sombra.
    <header className="fixed inset-x-0 top-0 z-30 px-12 pt-8 sm:px-16 lg:pt-12">
      <div
        className={`mx-auto max-w-1232 border transition-[background-color,border-color,border-radius,color] duration-300 ease-out ${
          abierto ? 'rounded-2xl-2' : 'rounded-full'
        } ${
          solida
            ? 'border-pebble bg-mist-white text-kuota-navy'
            : 'border-transparent text-mist-white'
        }`}
      >
        <div className="flex items-center justify-between gap-16 py-6 pr-6 pl-16 sm:pl-20">
          <Logo claro={!solida} />
          <nav aria-label={t.etiqueta} className="hidden lg:block">
            <ul className="flex">
              {t.enlaces.map(({ id, texto }) => (
                <li key={id}>
                  <Link
                    to={`/?ir=${id}`}
                    className={`flex min-h-44 items-center rounded-full px-18 font-medium transition-colors duration-200 ${
                      solida ? 'hover:bg-aqua-mist' : 'hover:bg-mist-white/12'
                    }`}
                  >
                    {texto}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-8">
            <Button
              variant={solida ? 'secondary' : 'ghost'}
              onClick={onAsesor}
              className="max-lg:hidden"
            >
              {t.asesor}
            </Button>
            <Button
              onClick={onCupo}
              className="min-h-44! px-16! whitespace-nowrap max-sm:text-body-sm sm:px-24!"
            >
              {t.cupo}
            </Button>
            <button
              type="button"
              aria-expanded={abierto}
              aria-controls="menu-movil"
              aria-label={abierto ? t.cerrarMenu : t.abrirMenu}
              onClick={() => setAbierto(!abierto)}
              className="flex size-44 cursor-pointer items-center justify-center rounded-full lg:hidden"
            >
              {abierto ? (
                <X aria-hidden size={24} strokeWidth={1.75} />
              ) : (
                <Menu aria-hidden size={24} strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>
        {abierto && (
          <nav
            id="menu-movil"
            aria-label={t.etiqueta}
            className="animate-entrar border-t border-pebble px-20 py-16 lg:hidden"
          >
            <ul className="flex flex-col">
              {t.enlaces.map(({ id, texto }) => (
                <li key={id}>
                  <Link
                    to={`/?ir=${id}`}
                    onClick={() => setAbierto(false)}
                    className="flex min-h-48 items-center font-medium"
                  >
                    {texto}
                  </Link>
                </li>
              ))}
            </ul>
            <Button
              variant="secondary"
              onClick={() => {
                setAbierto(false)
                onAsesor()
              }}
              className="mt-16 w-full"
            >
              {t.asesor}
            </Button>
          </nav>
        )}
      </div>
    </header>
  )
}
