// Layouts are expanded into ordinary blocks so they work with the existing
// renderer, the archive and both API configurations.
interface LayoutBlock {
  type: 'richText' | 'ctaBand' | 'carousel' | 'imageBanner'
  props: Record<string, string>
}
interface StudioLayout {
  id: string
  title: string
  cover: string
  blocks: LayoutBlock[]
}

const dealers: LayoutBlock = {
  type: 'ctaBand',
  props: { title: 'Find a dealer near you', text: 'Search the directory by province or city.', ctaLabel: 'Where to buy', ctaTo: '/where-to-buy' },
}

export const studioLayouts: StudioLayout[] = [
  {
    id: 'crop', title: 'Crop spotlight', cover: '/leads/rice.webp',
    blocks: [
      { type: 'richText', props: { eyebrow: 'Crop spotlight', title: 'Growing rice', body: 'Explore products for each stage of your crop.', image: '/leads/rice.webp', imageAlt: 'Rice in the field', ctaLabel: 'Browse products', ctaTo: '/products' } },
      dealers,
    ],
  },
  {
    id: 'story', title: 'Farmer stories', cover: '/leads/banner-1.webp',
    blocks: [
      { type: 'imageBanner', props: { image: '/leads/banner-1.webp', alt: 'Farmers in a rice field', linkTo: '/#real-farmers' } },
      { type: 'richText', props: { eyebrow: 'Real farmers', title: 'Stories from the field', body: 'Meet the people behind the harvest.', image: '/leads/corn.webp', imageAlt: 'Ears of corn', imagePosition: 'left', ctaLabel: 'Watch their stories', ctaTo: '/#real-farmers' } },
    ],
  },
  {
    id: 'collection', title: 'Product showcase', cover: '/leads/corn.webp',
    blocks: [
      { type: 'carousel', props: {} },
      { type: 'richText', props: { eyebrow: 'Explore the catalog', title: 'Find products by crop', body: 'Filter the catalog by crop, product type or growth stage.', image: '/leads/corn.webp', imageAlt: 'Corn', ctaLabel: 'View catalog', ctaTo: '/products' } },
      dealers,
    ],
  },
]
