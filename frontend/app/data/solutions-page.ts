/**
 * Solutions by Crop page opened from the homepage carousel.
 *
 * Replace a photo or video by changing its path below.
 * Photos live in frontend/public/leads/ and can be swapped by editing the path.
 * Add another hero slide or crop card by adding an object to that list.
 * Leave `image` or `video` as '' to keep the frame at its full size and show "No video/Photo for now".
 */

export const solutionsPagePath = '/solutions-by-crop'

export interface SolutionsHeroSlide {
  image: string
  title: string
  subtitle: string
  align?: 'left' | 'right'
}

export interface SolutionsCropCard {
  icon: 'rice' | 'corn' | 'upland' | 'lowland' | 'mango' | 'sugarcane'
  title: string
  text: string
  image: string
  video: string
  alt: string
  to: string
}

export const solutionsHeroSlides: SolutionsHeroSlide[] = [
  {
    image: '',
    title: 'Solutions by\nCrop',
    subtitle: 'Practical solutions for healthier crops\nand higher yields.',
    align: 'right',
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
    image: '/leads/banner-4.webp',
    title: 'Digisaka',
    subtitle: 'Real-time farm updates,\nsmart advisories, and\npractical guides — all in one place.',
  },
]

export const solutionsSearch = {
  placeholder: 'What do you need help with today?',
  helper: 'Search crops, products, farming tips, or solutions...',
  popularLabel: 'Popular searches:',
  popular: ['Rice', 'Corn', 'Vegetables', 'Mango', 'Fertilizer'],
}

export const solutionsIntro = {
  title: 'Get the Right Solutions\nfor Your Farm',
  text: 'LEADS Agri provides crop-specific products, practical guidance, and expert-recommended solutions to help Filipino farmers grow healthier crops, increase yields, and achieve more productive harvests.',
}

export const solutionsCrops: SolutionsCropCard[] = [
  {
    icon: 'rice',
    title: 'Rice',
    text: 'Complete crop solutions from land preparation to harvest, including crop protection, nutrition, and yield improvement.',
    image: '/leads/rice.webp',
    video: '',
    alt: 'Ripe rice grains in the field',
    to: '/solutions-by-crop/rice',
  },
  {
    icon: 'corn',
    title: 'Corn',
    text: 'Trusted solutions for healthier plants and higher yields, from establishment to grain filling.',
    image: '/leads/corn.webp',
    video: '',
    alt: 'Corn cob growing in the field',
    to: '/solutions-by-crop/corn',
  },
  {
    icon: 'upland',
    title: 'Upland\nVegetables',
    text: 'Crop care solutions for a wide range of high-value vegetables, including pest control, nutrition, and disease management.',
    image: '/leads/upland-vegetables.webp',
    video: '',
    alt: 'Fresh upland vegetables',
    to: '/solutions-by-crop/upland-vegetables',
  },
  {
    icon: 'lowland',
    title: 'Lowland\nVegetables',
    text: 'Effective solutions for common lowland vegetable crops, from seedling to harvest, for better quality and marketable yields.',
    image: '/leads/lowland-vegetables.webp',
    video: '',
    alt: 'Fresh lowland vegetables',
    to: '/solutions-by-crop/lowland-vegetables',
  },
  {
    icon: 'mango',
    title: 'Mango',
    text: 'Specialized crop protection and nutrition for healthier trees, better flowering and fruit set, and higher-quality fruits.',
    image: '/leads/mango.webp',
    video: '',
    alt: 'Ripe mangoes in a basket',
    to: '/solutions-by-crop/mango',
  },
  {
    icon: 'sugarcane',
    title: 'Sugarcane',
    text: 'Reliable solutions for stronger growth, higher tonnage, and better sugar recovery, from establishment to harvest.',
    image: '/leads/sugarcane.webp',
    video: '',
    alt: 'Sugarcane stalks in the field',
    to: '/solutions-by-crop/sugarcane',
  },
]

export const solutionsCta = {
  title: 'Not sure which solution fits your farm?',
  points: [
    'Get crop-specific recommendations based on your needs, location, and growing conditions.',
    'Talk to our crop experts for practical advice and the right LEADS Agri products for your crops.',
  ],
  cta: 'Consult an Expert',
  to: '/contact-us',
}
