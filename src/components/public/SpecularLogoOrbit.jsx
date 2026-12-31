const BRAND_LOGOS = {
  corsair: {
    name: 'Corsair',
    src: '/images/logos/corsair.svg',
    pillBorder: 'border-corsair/45 bg-obsidian/75 shadow-[0_0_28px_rgba(255,230,0,0.22)]',
    arcClass: 'specular-arc-corsair',
    dotClass: 'bg-corsair shadow-[0_0_14px_rgba(255,230,0,0.9)]',
    glowClass: 'drop-shadow-[0_0_18px_rgba(255,230,0,0.45)]',
  },
  bluetti: {
    name: 'BLUETTI',
    src: '/images/logos/bluetti.svg',
    pillBorder: 'border-bluetti/45 bg-obsidian/75 shadow-[0_0_28px_rgba(0,168,255,0.24)]',
    arcClass: 'specular-arc-bluetti',
    dotClass: 'bg-bluetti shadow-[0_0_14px_rgba(0,168,255,0.9)]',
    glowClass: 'drop-shadow-[0_0_18px_rgba(0,168,255,0.5)]',
  },
  hiksemi: {
    name: 'HIKSEMI',
    src: '/images/logos/hiksemi.svg',
    pillBorder: 'border-hiksemi/45 bg-obsidian/75 shadow-[0_0_28px_rgba(255,30,45,0.24)]',
    arcClass: 'specular-arc-hiksemi',
    dotClass: 'bg-hiksemi shadow-[0_0_14px_rgba(255,30,45,0.9)]',
    glowClass: 'drop-shadow-[0_0_18px_rgba(255,30,45,0.5)]',
  },
}

const HOME_SATELLITES = [
  { key: 'corsair', angle: -30, sheenDelay: '0s' },
  { key: 'bluetti', angle: 90, sheenDelay: '1.8s' },
  { key: 'hiksemi', angle: 210, sheenDelay: '3.6s' },
]

/**
 * Specular Orbit hero background animation featuring official brand logos.
 *
 * - mode="home": orbits Corsair, BLUETTI, and HIKSEMI together in the homepage hero backdrop.
 * - mode="brand": orbits ONLY the active brand's official logo (never sibling brands).
 */
export default function SpecularLogoOrbit({ mode = 'home', brand = 'corsair' }) {
  if (mode === 'brand') {
    const cfg = BRAND_LOGOS[brand] || BRAND_LOGOS.corsair
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Centered / right-biased orbital system behind the brand hero */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 lg:left-[62%]">
          {/* Outer Specular Orbit Ring */}
          <div className="specular-orbit-ring relative h-[26rem] w-[26rem] sm:h-[34rem] sm:w-[34rem] lg:h-[40rem] lg:w-[40rem]">
            {/* Faint base orbital hairline */}
            <div className="absolute inset-0 rounded-full border border-white/[0.06]" />
            {/* Moving specular comet arc */}
            <div className={`absolute inset-0 rounded-full opacity-80 ${cfg.arcClass}`} />

            {/* Two opposing satellites carrying ONLY this brand's official logo */}
            {[0, 180].map((angle, idx) => (
              <div
                key={angle}
                className="absolute inset-0"
                style={{ transform: `rotate(${angle}deg)` }}
              >
                <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
                  {/* Un-rotate static angle so counter-rotation keeps the logo level */}
                  <div style={{ transform: `rotate(${-angle}deg)` }}>
                    <div className="specular-orbit-counter">
                      <div
                        className={`specular-logo-pill flex items-center justify-center rounded-2xl border px-4 py-2.5 sm:px-5 sm:py-3 ${cfg.pillBorder}`}
                        style={{ animationDelay: `${idx * 2.4}s` }}
                      >
                        <img
                          src={cfg.src}
                          alt=""
                          aria-hidden="true"
                          data-no-hover-preview="true"
                          className={`h-6 w-auto max-w-[110px] object-contain opacity-85 sm:h-7 sm:max-w-[135px] ${cfg.glowClass}`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Inner counter-rotating specular highlight ring */}
          <div className="specular-orbit-ring-reverse absolute left-1/2 top-1/2 h-[17rem] w-[17rem] -translate-x-1/2 -translate-y-1/2 sm:h-[22rem] sm:w-[22rem] lg:h-[26rem] lg:w-[26rem]">
            <div className="absolute inset-0 rounded-full border border-dashed border-white/[0.07]" />
            <div className={`absolute inset-0 rounded-full opacity-60 ${cfg.arcClass}`} />
            <span
              className={`absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ${cfg.dotClass}`}
            />
          </div>

          {/* Subtle breathing core emblem watermark — strictly this brand's own logo */}
          <div className="specular-core-logo absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <img
              src={cfg.src}
              alt=""
              aria-hidden="true"
              data-no-hover-preview="true"
              className={`h-11 w-auto max-w-[200px] object-contain sm:h-14 sm:max-w-[250px] ${cfg.glowClass}`}
            />
          </div>
        </div>
      </div>
    )
  }

  // Homepage multi-brand Specular Orbit (Corsair, BLUETTI, HIKSEMI)
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2">
        {/* Outer Tri-Brand Specular Orbit Ring */}
        <div className="specular-orbit-ring relative h-[28rem] w-[28rem] sm:h-[40rem] sm:w-[40rem] lg:h-[48rem] lg:w-[48rem]">
          {/* Base orbital track */}
          <div className="absolute inset-0 rounded-full border border-white/[0.06]" />
          {/* Sweeping specular highlight arc */}
          <div className="specular-arc-team absolute inset-0 rounded-full opacity-80" />

          {/* 3 Official Brand Logo Satellites spaced at 120° */}
          {HOME_SATELLITES.map(({ key, angle, sheenDelay }) => {
            const cfg = BRAND_LOGOS[key]
            return (
              <div
                key={key}
                className="absolute inset-0"
                style={{ transform: `rotate(${angle}deg)` }}
              >
                <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
                  <div style={{ transform: `rotate(${-angle}deg)` }}>
                    <div className="specular-orbit-counter">
                      <div
                        className={`specular-logo-pill flex items-center justify-center rounded-2xl border px-4 py-2.5 sm:px-5 sm:py-3 ${cfg.pillBorder}`}
                        style={{ animationDelay: sheenDelay }}
                      >
                        <img
                          src={cfg.src}
                          alt=""
                          aria-hidden="true"
                          data-no-hover-preview="true"
                          className={`h-6 w-auto max-w-[115px] object-contain opacity-90 sm:h-8 sm:max-w-[148px] ${cfg.glowClass}`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Inner counter-rotating specular ring with tri-brand photon dots */}
        <div className="specular-orbit-ring-reverse absolute left-1/2 top-1/2 h-[18rem] w-[18rem] -translate-x-1/2 -translate-y-1/2 sm:h-[27rem] sm:w-[27rem] lg:h-[33rem] lg:w-[33rem]">
          <div className="absolute inset-0 rounded-full border border-dashed border-white/[0.07]" />
          <div className="specular-arc-team absolute inset-0 rounded-full opacity-55" />
          <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-corsair shadow-[0_0_14px_rgba(255,230,0,0.9)]" />
          <span className="absolute bottom-[14%] left-[7%] h-2 w-2 rounded-full bg-bluetti shadow-[0_0_14px_rgba(0,168,255,0.9)]" />
          <span className="absolute bottom-[14%] right-[7%] h-2 w-2 rounded-full bg-hiksemi shadow-[0_0_14px_rgba(255,30,45,0.9)]" />
        </div>
      </div>

      {/* Soft center vignette so hero text & CTA buttons remain razor-sharp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 42% at 50% 45%, rgba(11, 15, 25, 0.62) 0%, rgba(11, 15, 25, 0.12) 68%, transparent 100%)',
        }}
      />
    </div>
  )
}
