import { azar } from '../lib/azar'

const colores = ['bg-aqua', 'bg-aqua-deep', 'bg-pebble', 'bg-kuota-navy']

/** Unas pocas piezas que caen una vez. Con movimiento reducido no se ve. */
export function Confeti() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden motion-reduce:hidden"
    >
      {Array.from({ length: 28 }, (_, i) => (
        <span
          key={i}
          className={`absolute -top-16 h-12 w-6 animate-caer rounded-full ${colores[i % colores.length]}`}
          style={{
            left: `${azar(`x${i}`) * 100}%`,
            rotate: `${azar(`r${i}`) * 180}deg`,
            animationDelay: `${azar(`d${i}`) * 700}ms`,
          }}
        />
      ))}
    </div>
  )
}
