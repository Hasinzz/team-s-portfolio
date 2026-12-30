import { ArrowUpRight } from 'lucide-react'
import { getPublicMediaUrl } from '../../lib/storage'
import Badge from '../ui/Badge'

export default function ProductCard({ product, showBrand = false, tone = 'light' }) {
  const imageUrl = getPublicMediaUrl(product.image_path)
  const isForcedDark = tone === 'dark'
  const brandTheme = product.brand?.theme

  const cardSurface = isForcedDark
    ? 'border-white/10 bg-charcoal text-white hover:border-corsair/45'
    : 'border-slate-200/90 bg-white/90 text-slate-900 shadow-sm backdrop-blur-xs hover:border-sky-300 hover:shadow-md dark:border-white/10 dark:bg-charcoal/90 dark:text-white dark:hover:border-bluetti/45'

  const topAccent =
    brandTheme === 'corsair' ? 'bg-corsair' : brandTheme === 'bluetti' ? 'bg-bluetti' : 'bg-slate-400'

  return (
    <article
      className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 ${cardSurface}`}
    >
      <div className={`h-1 w-full ${topAccent}`} />
      <div className="flex-1">
        {imageUrl && (
          <div
            className={`aspect-[16/10] w-full overflow-hidden ${
              isForcedDark ? 'bg-obsidian' : 'bg-slate-100 dark:bg-obsidian'
            }`}
          >
            <img src={imageUrl} alt={product.name} loading="lazy" className="h-full w-full object-cover" />
          </div>
        )}
        <div className="p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge
              variant={
                isForcedDark
                  ? 'corsair'
                  : brandTheme === 'bluetti'
                    ? 'bluetti'
                    : brandTheme === 'corsair'
                      ? 'corsair-light'
                      : 'neutral'
              }
            >
              {product.category}
            </Badge>
            {showBrand && product.brand && (
              <Badge variant={brandTheme === 'corsair' ? 'corsair' : 'bluetti'}>
                {brandTheme === 'corsair' ? 'Corsair' : 'BLUETTI'}
              </Badge>
            )}
          </div>
          <h3
            className={`font-display text-lg font-bold ${
              isForcedDark ? 'text-white' : 'text-slate-900 dark:text-white'
            }`}
          >
            {product.name}
          </h3>
          {product.key_specs && (
            <p
              className={`mt-1.5 text-xs font-semibold ${
                isForcedDark
                  ? 'text-corsair/90'
                  : brandTheme === 'corsair'
                    ? 'text-corsair-ink dark:text-corsair'
                    : 'text-bluetti-ink dark:text-bluetti'
              }`}
            >
              {product.key_specs}
            </p>
          )}
          {product.description && (
            <p
              className={`mt-2.5 text-sm leading-relaxed ${
                isForcedDark ? 'text-slate-400' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {product.description}
            </p>
          )}
        </div>
      </div>

      {product.product_url && (
        <div
          className={`border-t px-5 py-3.5 ${
            isForcedDark ? 'border-white/10' : 'border-slate-100 dark:border-white/10'
          }`}
        >
          <a
            href={product.product_url}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
              isForcedDark
                ? 'text-corsair hover:text-white'
                : 'text-bluetti-ink hover:text-obsidian dark:text-bluetti dark:hover:text-white'
            }`}
          >
            <span>Official product lineup</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      )}
    </article>
  )
}
