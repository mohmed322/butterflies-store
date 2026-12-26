export function ButterflyLogo({
  className = 'h-9 w-9',
  color = '#1D8DF2',
}: {
  className?: string
  color?: string
}) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M31 30C26 16 12 10 8 18C5 25 14 34 28 34C18 37 12 46 18 52C23 56 30 48 31 36"
        fill={color}
        fillOpacity="0.92"
      />
      <path
        d="M33 30C38 16 52 10 56 18C59 25 50 34 36 34C46 37 52 46 46 52C41 56 34 48 33 36"
        fill={color}
        fillOpacity="0.72"
      />
      <ellipse cx="32" cy="34" rx="2.3" ry="12" fill="#0F4C9C" />
      <path
        d="M31 23C29 17 25 14 23 13M33 23C35 17 39 14 41 13"
        stroke="#0F4C9C"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="17" cy="22" r="2.2" fill="white" fillOpacity="0.7" />
      <circle cx="47" cy="22" r="2.2" fill="white" fillOpacity="0.6" />
    </svg>
  )
}
