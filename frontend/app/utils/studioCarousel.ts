export interface CarouselSlide {
  id?: string
  image: string
  alt: string
  title: string
  caption: string
  ctaLabel: string
  ctaTo: string
}

export function carouselSlides(value: unknown): CarouselSlide[] {
  return Array.isArray(value) ? value : []
}

export function newSlide(): CarouselSlide {
  return { id: crypto.randomUUID(), image: '/leads/rice.webp', alt: 'Rice', title: 'New slide', caption: '', ctaLabel: '', ctaTo: '' }
}
