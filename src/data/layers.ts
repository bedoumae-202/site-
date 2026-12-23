// Exploded-view build-up for each dessert, bottom → top.
// Based on the product name and the brand's own photos/menu text. Künefe recipes (e.g. the cream filling)
// should be confirmed by the shop and can be edited here (later: from the admin dashboard).
import type { Product } from './menu'

export type LayerKind =
  | 'kadayif' | 'cream' | 'cheese' | 'chocolate' | 'whiteChocolate' | 'pistachioCream'
  | 'pistachio' | 'pistachioWhole' | 'nuts' | 'walnut' | 'fruits' | 'phyllo' | 'syrup' | 'dough' | 'sugar'
  | 'split' // half white chocolate / half chocolate, or similar
export type Layer = { kind: LayerKind; split?: [LayerKind, LayerKind] }

const K = (...kinds: LayerKind[]): Layer[] => kinds.map((kind) => ({ kind }))
const base: LayerKind[] = ['kadayif', 'cream', 'kadayif']

export const layersByProduct: Record<string, Layer[]> = {
  klasik: K(...base, 'syrup', 'pistachio'),
  hasir: K(...base, 'syrup', 'pistachio'),
  special: K(...base, 'syrup', 'pistachio'),
  mozaik: K(...base, 'syrup', 'nuts', 'pistachio'),
  cevrili: K('kadayif', 'cream', 'walnut', 'kadayif', 'syrup', 'pistachio'),
  fistikzade: K(...base, 'syrup', 'pistachio', 'pistachio'),
  'yari-beyaz': [...K(...base, 'syrup'), { kind: 'split', split: ['whiteChocolate', 'chocolate'] }, ...K('pistachio')],
  'yari-fistik-billuriya': [...K(...base, 'syrup'), { kind: 'split', split: ['pistachio', 'pistachioWhole'] }],
  besli: K(...base, 'syrup', 'chocolate', 'nuts', 'pistachio'),
  'creme-pistache': K(...base, 'pistachioCream', 'pistachio'),
  billuriya: K(...base, 'syrup', 'pistachioWhole', 'pistachio'),
  cikolatali: K(...base, 'chocolate', 'pistachio'),
  meyveli: K(...base, 'chocolate', 'fruits'),
  'peynir-fistik': [...K('kadayif', 'cheese', 'kadayif', 'syrup'), { kind: 'split', split: ['pistachio', 'kadayif'] }],
  beyaz: K(...base, 'whiteChocolate', 'pistachio'),
  pasa: K(...base, 'chocolate', 'whiteChocolate', 'fruits'),
  's-beyaz': K(...base, 'whiteChocolate', 'pistachio'),
  's-creme': K(...base, 'pistachioCream', 'pistachio'),
  's-cikolatali': K(...base, 'chocolate', 'pistachio'),
  's-hasir': K(...base, 'syrup', 'pistachio'),
  's-kuruyemis': K(...base, 'syrup', 'nuts'),
  's-pistache': K(...base, 'syrup', 'pistachio'),
  burge: K('kadayif', 'cream', 'pistachio'),
  bulbul: K('kadayif', 'syrup', 'nuts', 'pistachio'),
  baklava: K('phyllo', 'phyllo', 'pistachio', 'phyllo', 'phyllo', 'syrup'),
  havuc: K('phyllo', 'phyllo', 'pistachio', 'phyllo', 'syrup', 'pistachio'),
  // From the official menu: farine fine, crème de lait, poudre de pistache, sucre / chocolat italien
  'katmar-special': K('dough', 'cream', 'dough', 'pistachio', 'sugar'),
  'katmar-cikolata': K('dough', 'cream', 'dough', 'chocolate', 'pistachio'),
}

export const layerNames: Record<LayerKind, { ar: string; fr: string; tr: string }> = {
  kadayif: { ar: 'خيوط الكنافة', fr: 'Cheveux d’ange (kadayıf)', tr: 'Kadayıf telleri' },
  cream: { ar: 'القشطة', fr: 'Crème de lait', tr: 'Kaymak' },
  cheese: { ar: 'الجبن', fr: 'Fromage', tr: 'Peynir' },
  chocolate: { ar: 'الشوكولاتة', fr: 'Chocolat', tr: 'Çikolata' },
  whiteChocolate: { ar: 'الشوكولاتة البيضاء', fr: 'Chocolat blanc', tr: 'Beyaz çikolata' },
  pistachioCream: { ar: 'كريمة الفستق', fr: 'Crème de pistache', tr: 'Fıstık kreması' },
  pistachio: { ar: 'الفستق المطحون', fr: 'Pistache concassée', tr: 'Toz fıstık' },
  pistachioWhole: { ar: 'حبات الفستق', fr: 'Pistaches entières', tr: 'Bütün fıstık' },
  nuts: { ar: 'المكسرات', fr: 'Fruits secs', tr: 'Kuruyemiş' },
  walnut: { ar: 'الجوز', fr: 'Noix', tr: 'Ceviz' },
  fruits: { ar: 'الفواكه', fr: 'Fruits', tr: 'Meyve' },
  phyllo: { ar: 'رقائق العجين', fr: 'Pâte filo', tr: 'Yufka' },
  syrup: { ar: 'القطر', fr: 'Sirop', tr: 'Şerbet' },
  dough: { ar: 'العجين الرقيق', fr: 'Pâte fine', tr: 'İnce hamur' },
  sugar: { ar: 'السكر', fr: 'Sucre', tr: 'Şeker' },
  split: { ar: 'نصف ونصف', fr: 'Moitié-moitié', tr: 'Yarı yarıya' },
}

export const getLayers = (p: Product) => layersByProduct[p.id]
