export function ButterflyLogo({
  className = 'h-9 w-9',
}: {
  className?: string
  color?: string
}) {
  return (
    <img
      src="/butterflies-logo.jpg"
      alt="Butterflies Logo"
      className={`${className} shrink-0 rounded-full object-cover shadow-xs ring-1 ring-sky-200/70`}
      loading="eager"
      decoding="async"
    />
  )
}
