/**
 * Our LEADS Agri Story page.
 *
 * Replace a photo or video by changing its path below.
 * Story photos live in frontend/public/leads/ and can be swapped by editing the path.
 * Add another hero slide, focus card, timeline item, or value by adding an object to that list.
 * Leave `image` or `video` as '' to keep the frame at its full size and show "No video/Photo for now".
 */

export const storyPagePath = '/our-leads-agri-story'

export interface StoryHeroSlide {
  image: string
  title: string
  subtitle: string
  text: string
}

export interface StoryMediaSlot {
  image: string
  video: string
  alt: string
}

export const storyHeroSlides: StoryHeroSlide[] = [
  {
    image: '/leads/banner-1.webp',
    title: 'Our LEADS\nAgri Story',
    subtitle: 'Kaagapay para sa Masaganang\nAni at Maunlad na Buhay',
    text: 'Helping Filipino farmers grow healthier crops and build more productive farms.',
  },
  {
    image: '/leads/banner-2.webp',
    title: '30 Years of Growing Together',
    subtitle: 'Celebrating three decades of partnership with Filipino farmers.',
    text: 'A story of partnership, innovation, and shared growth with Filipino farmers.',
  },
  {
    image: '/leads/banner-3.webp',
    title: 'Boss ng Bukid',
    subtitle: 'Ang magsasaka ang Boss ng kanyang bukid.',
    text: 'Stories, tips, and inspiration from Filipino farmers like you.',
  },
  {
    image: '/leads/banner-4.webp',
    title: 'Digisaka',
    subtitle: 'Real-time farm updates, smart advisories, and practical guides.',
    text: 'Digital farming information and practical farm tools.',
  },
  {
    image: '/leads/banner-5.webp',
    title: 'Solutions by Crop',
    subtitle: 'Practical solutions for healthier crops and higher yields.',
    text: 'Explore crop-specific products and practical guidance for every stage of farming.',
  },
]

export const storyPartnership = {
  title: 'A Partnership for\nFilipino Farmers',
  text: 'For over 30 years, LEADS Agri has been a trusted partner of Filipino farmers, providing innovative crop solutions, practical guidance, and continuous support for healthier crops and more productive farms.',
}

export const storyFeature: StoryMediaSlot & {
  title: string
  text: string
  cta: string
} = {
  title: 'Our Story',
  text: 'LEADS Agri was built on a simple purpose — to be a reliable partner of Filipino farmers in achieving better harvests, stronger communities, and a more food-secure Philippines.',
  cta: 'Watch Our Story',
  image: '/leads/story-rice-field.webp',
  video: '',
  alt: 'Rice field and mountains at sunrise',
}

export const storyFocus = {
  title: 'Our Key Focus Areas',
  items: [
    {
      icon: 'crop',
      title: 'Better Crops',
      text: 'Solutions for\nhealthier and\nstronger plants.',
    },
    {
      icon: 'community',
      title: 'Stronger\nCommunities',
      text: 'Working hand in hand\nwith Filipino farmers.',
    },
    {
      icon: 'growth',
      title: 'Sustainable\nGrowth',
      text: 'Building a more\nproductive and\nresilient agriculture.',
    },
    {
      icon: 'support',
      title: 'Farmer Support',
      text: 'Practical guidance,\ntips, and expert\nrecommendations.',
    },
  ],
}

export const storyJourney = {
  title: 'Our Journey Through the Years',
  text: 'From a growing idea to a trusted partner, our journey continues with and for Filipino farmers.',
  items: [
    {
      icon: 'sprout',
      year: '1990s',
      title: 'The Beginning',
      text: 'Started with a commitment to support Filipino farmers.',
    },
    {
      icon: 'community',
      year: '2000s',
      title: 'Growing Together',
      text: 'Expanded our crop solutions and farmers\' network across the country.',
    },
    {
      icon: 'partner',
      year: '2010s',
      title: 'A Stronger Partner',
      text: 'Deepened our partnerships and introduced more farmer-focused programs.',
    },
    {
      icon: 'leaf',
      year: 'Today',
      title: 'Moving Forward',
      text: 'Continuing to innovate and deliver solutions for better crops and brighter livelihoods.',
    },
  ],
}

export const storyValues = {
  title: 'Our Values',
  text: 'The principles that guide our work and partnership with Filipino farmers.',
  items: [
    {
      icon: 'leaf',
      title: 'Trust',
      text: 'A long-term partner farmers can rely on.',
      image: '/leads/story-trust.webp',
      video: '',
      alt: 'Seedling held in hands',
    },
    {
      icon: 'community',
      title: 'Partnership',
      text: 'Working together for shared success.',
      image: '/leads/story-partnership.webp',
      video: '',
      alt: 'Farmers working together in the field',
    },
    {
      icon: 'leaf',
      title: 'Progress',
      text: 'Driving innovation for more productive and sustainable farms.',
      image: '/leads/story-progress.webp',
      video: '',
      alt: 'Sunrise over a farm field',
    },
  ],
}

export const storyCta = {
  title: 'Grow Forward\nTogether',
  points: [
    'Explore our solutions and farmer programs.',
    'Be part of a community that supports Filipino farmers.',
  ],
  cta: 'Explore Our Solutions',
  to: '/#solutions-by-crop',
}
