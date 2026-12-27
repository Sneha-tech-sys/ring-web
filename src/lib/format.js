import { BRAND } from '../config/brand.js'

const priceFormat = new Intl.NumberFormat(BRAND.locale, {
  style: 'currency',
  currency: BRAND.currency,
  maximumFractionDigits: 0,
})

export const formatPrice = (value) => priceFormat.format(value)
