const ALWAYS_ON = {
  team: 'rgb-frame rgb-frame-team',
  corsair: 'rgb-frame rgb-frame-corsair',
  bluetti: 'rgb-frame rgb-frame-bluetti',
  hiksemi: 'rgb-frame rgb-frame-hiksemi',
  idcooling: 'rgb-frame rgb-frame-idcooling',
}

const ON_HOVER = {
  team: 'rgb-frame-hover rgb-hover-team',
  corsair: 'rgb-frame-hover rgb-hover-corsair',
  bluetti: 'rgb-frame-hover rgb-hover-bluetti',
  hiksemi: 'rgb-frame-hover rgb-hover-hiksemi',
  idcooling: 'rgb-frame-hover rgb-hover-idcooling',
}

/**
 * Wraps a card with a thin animated RGB border tuned to its brand/segment.
 * `mode="always"` keeps the slow sweep active; `mode="hover"` activates it on hover/focus.
 */
export default function RgbBorder({
  variant = 'team',
  mode = 'always',
  rounded = 'rounded-2xl',
  className = '',
  children,
}) {
  const map = mode === 'hover' ? ON_HOVER : ALWAYS_ON
  const frameClass = map[variant] || map.team

  return <div className={`${frameClass} ${rounded} ${className}`}>{children}</div>
}

/** Thin animated RGB hairline used under the navbar and between sections. */
export function RgbDivider({ variant = 'team', className = '' }) {
  const lineClass =
    variant === 'corsair'
      ? 'rgb-line-corsair'
      : variant === 'bluetti'
        ? 'rgb-line-bluetti'
        : variant === 'hiksemi'
          ? 'rgb-line-hiksemi'
          : variant === 'idcooling'
            ? 'rgb-line-idcooling'
            : 'rgb-line-team'

  return <div aria-hidden="true" className={`rgb-line ${lineClass} ${className}`} />
}
