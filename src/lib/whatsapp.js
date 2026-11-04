import { contact } from '@/content/site'

/** Link WhatsApp dengan pesan otomatis (sudah di-encode). */
export function waLink(message = contact.whatsapp.defaultMessage) {
  return `https://wa.me/${contact.whatsapp.number}?text=${encodeURIComponent(message)}`
}

/** Pesan tanya harga untuk produk tertentu. */
export function waProductLink(product) {
  if (!product) return waLink()
  const detail = [product.levelText, product.netto].filter(Boolean).join(', ')
  const name = detail ? `${product.name} (${detail})` : product.name
  return waLink(`Halo BoomBoo! Saya mau tanya harga ${name}. Masih ada stok? Terima kasih.`)
}
