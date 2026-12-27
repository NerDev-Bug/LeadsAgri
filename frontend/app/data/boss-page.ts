/**
 * Watch Their Stories page for Boss ng Bukid.
 *
 * Replace a photo or video by changing its path below.
 * Photos live in frontend/public/leads/ and can be swapped by editing the path.
 * Add another hero slide, category, or featured story by adding an object to that list.
 * Leave `image` or `video` as '' to keep the frame at its full size and show "No video/Photo for now".
 */

export const bossPagePath = '/watch-their-stories-boss-ng-bukid'

export interface BossHeroSlide {
  image: string
  title: string
  subtitle: string
}

export interface BossMediaSlot {
  image: string
  video: string
  alt: string
}

export const bossHeroSlides: BossHeroSlide[] = [
  {
    image: '/leads/banner-3.webp',
    title: 'Boss ng Bukid',
    subtitle: 'Stories, tips, and inspiration\nfrom Filipino farmers\nlike you.',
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
    image: '/leads/banner-4.webp',
    title: 'Digisaka',
    subtitle: 'Real-time farm updates, smart advisories, and practical guides.',
  },
  {
    image: '/leads/banner-5.webp',
    title: 'Solutions by Crop',
    subtitle: 'Practical solutions for healthier crops and higher yields.',
  },
]

export const bossSearch = {
  placeholder: 'What do you want to explore today?',
  helper: 'Search stories, tips, farming guides, or topics...',
  popularLabel: 'Popular searches:',
  popular: [
    { label: 'Farmer Stories', to: '#featured-stories' },
    { label: 'Field Tips', to: '/kaagapay-tips' },
    { label: 'Success Stories', to: '#featured-stories' },
  ],
}

export const bossIntro = {
  title: 'Real Stories from\nOur Farmers',
  text: 'Meet Filipino farmers from different regions, learn from their real experiences, and discover practical tips and inspiring stories that celebrate the hard work and success of our farming community.',
}

export const bossJourney: BossMediaSlot & {
  title: string
  text: string
  cta: string
} = {
  title: 'A Farmer\'s Journey\nto a Better Harvest',
  text: 'Discover how a Filipino farmer improved\ncrop yields through the right solutions,\npractical guidance, and continuous learning\nwith LEADS Agri.',
  cta: 'Watch the Full Story',
  image: '/leads/story-hero-farmers.webp',
  video: '',
  alt: 'Farmer standing in a rice field',
}

export const bossCategories = [
  {
    icon: 'stories',
    title: 'Farmer Stories',
    text: 'Real experiences from\nfarmers in the field.',
    to: '#featured-stories',
  },
  {
    icon: 'tips',
    title: 'Field Tips',
    text: 'Practical advice and\ntechniques you can use\nin your own farm.',
    to: '/kaagapay-tips',
  },
  {
    icon: 'success',
    title: 'Success Stories',
    text: 'Inspiring journeys of\nFilipino farmers.',
    to: '#featured-stories',
  },
]

export const bossFeatured = {
  title: 'Featured Stories',
  viewAll: 'View All Stories',
  viewAllTo: '/news',
  items: [
    {
      title: 'Higher Yields, Happier Harvest',
      text: 'How the right crop solutions helped increase farm productivity.',
      image: '/leads/story-partnership.webp',
      video: '',
      alt: 'Two farmers inspecting rice in the field',
      to: '/news',
    },
    {
      title: 'Practical Tips for Healthier Crops',
      text: 'Simple and effective farming practices from a fellow farmer.',
      image: '/leads/banner-1.webp',
      video: '',
      alt: 'Farmers holding rice during harvest',
      to: '/kaagapay-tips',
    },
    {
      title: 'From Challenges to Success',
      text: 'A farmer\'s story of resilience, learning, and growth.',
      image: '/leads/banner-3.webp',
      video: '',
      alt: 'Farmers reviewing field updates together',
      to: '/news',
    },
  ],
}

export const bossCta = {
  title: 'Be Part of\nBoss ng Bukid',
  points: [
    'Stay connected with real farmer stories\nand practical tips.',
    'Learn, share, and grow with a community\nof Filipino farmers.',
  ],
  cta: 'Join Boss ng Bukid',
  to: 'https://digisaka.app/forms/seed-distribution',
  external: true,
}
