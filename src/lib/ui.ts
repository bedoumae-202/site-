import type { CategoryId } from '../data/menu'

export const openProduct = (id: string) => window.dispatchEvent(new CustomEvent('pasa:product', { detail: id }))
export const showCategory = (c: CategoryId) => {
  window.dispatchEvent(new CustomEvent('pasa:category', { detail: c }))
  document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })
}
export const replayIntro = () => window.dispatchEvent(new CustomEvent('pasa:replay'))
