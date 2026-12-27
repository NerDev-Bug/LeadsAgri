/**
 * 30 Years of Growing Together page.
 *
 * Replace a photo or video by changing its path below.
 * Photos live in frontend/public/leads/ and can be swapped by editing the path.
 * Add another hero slide, pillar, or decade card by adding an object to that list.
 * Leave `image` or `video` as '' to keep the frame at its full size and show "No video/Photo for now".
 */

export const yearsPagePath = '/30-years-of-growing-together'

export interface YearsHeroSlide {
  image: string
  title: string
  subtitle: string
}

export interface YearsMediaSlot {
  image: string
  video: string
  alt: string
}

export const yearsHeroSlides: YearsHeroSlide[] = [
  {
    image: '/leads/banner-2.webp',
    title: '30 Years of\nGrowing Together',
    subtitle: 'Celebrating three decades of partnership with Filipino farmers.',
  },
  {
    image: '/leads/banner-1.webp',
    title: 'Our LEADS\nAgri Story',
    subtitle: 'Kaagapay para sa Masaganang Ani at Maunlad na Buhay.',
  },
  {
    image: '/leads/banner-3.webp',
    title: 'Boss ng Bukid',
    subtitle: 'Ang magsasaka ang Boss ng kanyang bukid.',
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

export const yearsSearch = {
  placeholder: 'What do you need help with today?',
  helper: 'Search crops, products, farming tips, or solutions',
  popularLabel: 'Popular searches:',
  popular: ['Rice', 'Corn', 'Vegetables', 'Mango', 'Fertilizer'],
}

export const yearsPartnership = {
  title: 'A Partnership\nthat Grows Stronger\nfor 30 Years',
  text: 'For three decades, LEADS Agri has worked alongside Filipino farmers, providing crop solutions, practical guidance, and programs that help build healthier crops, bigger harvests, and stronger farming communities.',
}

export const yearsPillars = [
  {
    icon: 'calendar',
    title: '30 Years\nof Trust',
    text: 'A long-standing partner of Filipino farmers.',
  },
  {
    icon: 'community',
    title: 'Farmers\nat the Center',
    text: 'Solutions and support for real farming needs.',
  },
  {
    icon: 'sprout',
    title: 'Innovation\nin the Field',
    text: 'Relevant products and guidance for better harvests.',
  },
  {
    icon: 'handshake',
    title: 'A More Productive\nFuture',
    text: 'Continuing our commitment to Philippine agriculture.',
  },
]

export const yearsDecades = {
  title: 'Three Decades of Partnership',
  text: 'A journey shaped by people, progress, and shared purpose. From one growing season to the next, LEADS Agri remains committed to helping farmers grow better, harvest more, and build stronger communities.',
  items: [
    {
      icon: 'crop',
      title: 'Better Crops',
      text: 'Crop solutions that help plants grow healthier and stronger.',
      image: '/leads/rice.webp',
      video: '',
      alt: 'Ripe rice grains in the field',
      to: '/#solutions-by-crop',
    },
    {
      icon: 'community',
      title: 'Stronger Communities',
      text: 'Working hand in hand with Filipino farmers across the country.',
      image: '/leads/story-partnership.webp',
      video: '',
      alt: 'Farmers inspecting rice together',
      to: '/boss-ng-bukid',
    },
    {
      icon: 'growth',
      title: 'Sustainable Growth',
      text: 'Building a more productive and resilient agriculture sector for future generations.',
      image: '/leads/story-progress.webp',
      video: '',
      alt: 'Rice field and mountains at sunrise',
      to: '/about-us',
    },
  ],
}

export const yearsStory: YearsMediaSlot & {
  title: string
  text: string
  cta: string
  to: string
} = {
  title: 'Our LEADS Agri Story',
  text: 'From the first steps of crop establishment to a future of stronger, more productive farms, our story is a story of partnership, innovation, and the people who make Philippine agriculture thrive.',
  cta: 'Discover Our Story',
  to: '/our-leads-agri-story',
  image: '/leads/story-partnership.webp',
  video: '',
  alt: 'Two farmers holding rice in a field',
}

export const yearsCta = {
  title: 'Be Part of Our Continuing Journey',
  points: [
    'Get solutions for your crop needs.',
    'Learn practical tips from our experts.',
  ],
  cta: 'Consult an Expert',
  to: '/contact-us',
}
