/**
 * News & Updates page opened from View all news on the homepage.
 *
 * Replace a photo or video by changing its path below.
 * Photos live in frontend/public/leads/ and can be swapped by editing the path.
 * Add another story by adding an object to newsStories.
 * Leave `image` or `video` as '' to keep the frame at its full size and show "No video/Photo for now".
 */

export const newsPagePath = '/news'

export interface NewsHero {
  image: string
  video: string
  alt: string
  title: string
  subtitle: string
  text: string
}

export interface NewsStory {
  image: string
  video: string
  alt: string
  title: string
  text: string
  event: string
  to: string
}

export const newsHero: NewsHero = {
  image: '/leads/story-rice-field.webp',
  video: '',
  alt: 'Rice field with mountains at sunrise',
  title: 'News & Updates',
  subtitle: 'Stories from the field. Connections that\nmove agriculture forward.',
  text: 'Stay informed about LEADS Agri events, farmer\nengagements, company milestones, and\nagricultural initiatives across the Philippines.',
}

export const newsStoriesIntro = {
  title: 'Latest Stories',
  subtitle: "Discover what's happening at LEADS Agri.",
  text: 'Browse the stories below to learn more about recent activities and partnerships.',
}

export const newsStories: NewsStory[] = [
  {
    image: '',
    video: '',
    alt: "Bida Kasaka Dealers' Day in Cebu",
    title: "Bida Kasaka Dealers' Day Brings LEADS Agri Teams Together in Cebu",
    text: 'A day of connection with dealers and the LEADS Agri\nteams in Visayas.',
    event: 'Event: August 29, 2026,\nSarrosa International Hotel & Residential Suites, Cebu City,\nRegion 7 and Region 8 teams.',
    to: '/news/bida-kasaka-dealers-day-brings-leads-agri-and-visayas-dealers-together',
  },
  {
    image: '',
    video: '',
    alt: 'LEADS Agri at the Super Pinoy Onion Festival in Pangasinan',
    title: 'LEADS Agri Joins the Super Pinoy Onion Festival in Pangasinan',
    text: 'Connecting with farmers and agricultural partners\nat the festival.',
    event: 'Event: Bayambang Pangasinan, October 2026,\nalongside East-West Seed.',
    to: '/news/leads-agri-joins-super-pinoy-onion-festival-in-pangasinan',
  },
  {
    image: '',
    video: '',
    alt: 'LEADS Agri meeting with Mindoro farmers',
    title: 'LEADS Agri Meets Mindoro Farmers at Big Meeting',
    text: 'Conversations about agricultural products and\npractical crop solutions.',
    event: 'Event: Mindoro, August 2026.',
    to: '/news/leads-agri-meets-mindoro-farmers-for-a-big-meeting-on-crop-solutions',
  },
]

export const newsCta = {
  title: 'Stay Connected with LEADS Agri',
  text: 'Get the latest news, events, and stories from our\nfarmer communities and partners nationwide.',
  cta: 'View All News',
  to: '#latest-stories',
}
