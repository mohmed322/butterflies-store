import { useLocation } from 'react-router-dom'

interface ButterflyConfig {
  id: number
  top: string
  size: number
  duration: string
  delay: string
  opacity: number
  color: string
  direction: 'ltr' | 'rtl'
  flapDuration: string
}

const BUTTERFLIES: ButterflyConfig[] = [
  { id: 1, top: '12%', size: 18, duration: '24s', delay: '-2s', opacity: 0.38, color: '#1D8DF2', direction: 'rtl', flapDuration: '0.45s' },
  { id: 2, top: '26%', size: 14, duration: '29s', delay: '-11s', opacity: 0.3, color: '#60A5FA', direction: 'ltr', flapDuration: '0.52s' },
  { id: 3, top: '40%', size: 20, duration: '22s', delay: '-7s', opacity: 0.28, color: '#38BDF8', direction: 'rtl', flapDuration: '0.42s' },
  { id: 4, top: '55%', size: 15, duration: '31s', delay: '-16s', opacity: 0.32, color: '#818CF8', direction: 'ltr', flapDuration: '0.48s' },
  { id: 5, top: '68%', size: 17, duration: '26s', delay: '-4s', opacity: 0.3, color: '#1D8DF2', direction: 'rtl', flapDuration: '0.46s' },
  { id: 6, top: '82%', size: 13, duration: '34s', delay: '-20s', opacity: 0.26, color: '#7DD3FC', direction: 'ltr', flapDuration: '0.55s' },
  { id: 7, top: '18%', size: 12, duration: '28s', delay: '-14s', opacity: 0.28, color: '#93C5FD', direction: 'ltr', flapDuration: '0.5s' },
  { id: 8, top: '48%', size: 16, duration: '25s', delay: '-19s', opacity: 0.34, color: '#2563EB', direction: 'rtl', flapDuration: '0.44s' },
  { id: 9, top: '74%', size: 19, duration: '27s', delay: '-9s', opacity: 0.25, color: '#38BDF8', direction: 'rtl', flapDuration: '0.47s' },
  { id: 10, top: '34%', size: 13, duration: '32s', delay: '-24s', opacity: 0.27, color: '#60A5FA', direction: 'ltr', flapDuration: '0.51s' },
]

export function FloatingButterflies() {
  const { pathname } = useLocation()

  // Keep admin workspace focused without ambient animation
  if (pathname.startsWith('/admin')) return null

  return (
    <div
      className="floating-butterflies pointer-events-none fixed inset-0 z-30 overflow-hidden"
      aria-hidden="true"
    >
      {BUTTERFLIES.map((b) => (
        <div
          key={b.id}
          className={`butterfly-track ${b.direction === 'rtl' ? 'butterfly-rtl' : 'butterfly-ltr'}`}
          style={{
            top: b.top,
            animationDuration: b.duration,
            animationDelay: b.delay,
            opacity: b.opacity,
          }}
        >
          <div
            className="butterfly-bob"
            style={{
              width: b.size,
              height: b.size,
              animationDuration: `${3.2 + (b.id % 3) * 0.8}s`,
            }}
          >
            <svg
              viewBox="0 0 64 64"
              fill="none"
              className={`h-full w-full ${b.direction === 'rtl' ? '-rotate-12' : 'rotate-12'}`}
            >
              <g
                className="butterfly-wing-left"
                style={{ animationDuration: b.flapDuration }}
              >
                <path
                  d="M31 30C26 16 12 10 8 18C5 25 14 34 28 34C18 37 12 46 18 52C23 56 30 48 31 36"
                  fill={b.color}
                />
              </g>
              <g
                className="butterfly-wing-right"
                style={{ animationDuration: b.flapDuration }}
              >
                <path
                  d="M33 30C38 16 52 10 56 18C59 25 50 34 36 34C46 37 52 46 46 52C41 56 34 48 33 36"
                  fill={b.color}
                  fillOpacity="0.82"
                />
              </g>
              <ellipse cx="32" cy="34" rx="1.8" ry="9" fill="#0F4C9C" fillOpacity="0.7" />
            </svg>
          </div>
        </div>
      ))}
    </div>
  )
}
