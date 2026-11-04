import { forwardRef } from 'react'
import { images } from '@/content/images'
import { cn } from '@/lib/utils'

/**
 * Gambar responsif dari peta src/content/images.js.
 * Otomatis memberi width/height (mencegah layout bergeser), srcset WebP, dan lazy loading.
 * eager = untuk gambar di layar pertama.
 */
export const Img = forwardRef(function Img({ name, alt = '', sizes = '100vw', eager = false, className, ...rest }, ref) {
  const data = images[name]
  if (!data) return null
  return (
    <img
      ref={ref}
      src={data.src}
      srcSet={data.srcSet}
      sizes={sizes}
      width={data.width}
      height={data.height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
      draggable={false}
      className={cn('block', className)}
      {...rest}
    />
  )
})

export const imageRatio = (name) => {
  const d = images[name]
  return d ? d.width / d.height : 1
}
