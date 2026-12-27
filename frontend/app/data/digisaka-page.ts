/**
 * Digisaka page opened from the homepage carousel.
 *
 * Replace a photo or video by changing its path below.
 * Photos live in frontend/public/leads/ and can be swapped by editing the path.
 * Add another hero slide or feature card by adding an object to that list.
 * Leave `image` or `video` as '' to keep the frame at its full size and show "No video/Photo for now".
 */

export const digisakaPagePath = '/digisaka'
export const digisakaDownloadTo = 'https://digisaka.app'

export interface DigisakaHeroSlide {
  image: string
  title: string
  subtitle: string
}

export interface DigisakaMediaSlot {
  image: string
  video: string
  alt: string
}

export const digisakaHeroSlides: DigisakaHeroSlide[] = [
  {
    image: '/leads/banner-4.webp',
    title: 'Digisaka',
    subtitle: 'Real-time farm updates,\nsmart advisories, and\npractical guides — all in one place.',
  },
  {
    image: '/leads/banner-1.webp',
    title: 'Our LEADS\nAgri Story',
    subtitle: 'Kaagapay para sa Masaganang Ani at Maunlad na Buhay.',
  },
  {
    image: '/leads/banner-2.webp',
    title: '30 Years of\nGrowing Together',
    subtitle: 'Celebrating three decades of partnership with Filipino farmers.',
  },
  {
    image: '/leads/banner-3.webp',
    title: 'Boss ng Bukid',
    subtitle: 'Stories, tips, and inspiration\nfrom Filipino farmers\nlike you.',
  },
  {
    image: '/leads/banner-5.webp',
    title: 'Solutions by Crop',
    subtitle: 'Practical solutions for healthier crops and higher yields.',
  },
]

export const digisakaSearch = {
  placeholder: 'What do you need help with today?',
  helper: 'Search crops, products, farming tips, or solutions...',
  popularLabel: 'Popular searches:',
  popular: ['Rice', 'Corn', 'Vegetables', 'Mango', 'Fertilizer'],
}

export const digisakaIntro = {
  title: 'Your Digital\nFarm Companion',
  text: 'Digisaka gives you timely and reliable information to help you make better farming decisions — anytime, anywhere. Get real-time weather updates, expert advisories, and easy-to-follow crop guides in one place.',
}

export const digisakaFeatures = [
  {
    icon: 'weather',
    title: 'Weather Updates',
    text: 'Stay informed with\nreal-time weather\nconditions.',
  },
  {
    icon: 'advisory',
    title: 'Farm Advisories',
    text: 'Get timely crop and\npest advisories from\nour experts.',
  },
  {
    icon: 'guides',
    title: 'Crop Guides',
    text: 'Access practical and\neasy-to-follow guides\nfor your crops.',
  },
  {
    icon: 'manage',
    title: 'Farm Management',
    text: 'Helpful information to\nplan, protect, and grow\nyour harvest.',
  },
]

export const digisakaInfo: DigisakaMediaSlot & {
  title: string
  text: string
  chips: { icon: string, title: string, text: string }[]
} = {
  title: 'Get Timely Information\nfor Smarter Farming',
  text: 'From weather updates to crop advisories and practical guides, Digisaka brings the right information to your fingertips so you can make confident, informed decisions for a healthier and more productive farm.',
  image: '',
  video: '',
  alt: 'Farmer checking Digisaka on a phone in the field',
  chips: [
    { icon: 'weather', title: 'Weather Today', text: '30.9°C | 72%' },
    { icon: 'advisory', title: 'Crop Advisory', text: 'Watch for pests' },
    { icon: 'guides', title: 'Quick Guide', text: 'Rice care tips' },
  ],
}

export const digisakaCta = {
  title: 'Start Using Digisaka Today',
  points: [
    'Get real-time weather and advisories.',
    'Access expert crop guides.',
    'Stay updated, plan better and grow more.',
  ],
  cta: 'DOWNLOAD DigiSaka',
  to: digisakaDownloadTo,
}
