/**
 * News & Updates page opened from View all news on the homepage.
 *
 * Replace a photo or video by changing its path below.
 * Photos live in frontend/public/leads/ and can be swapped by editing the path.
 * News cards and event details are managed in Admin → News.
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

export const newsEvents: Record<string, string> = {
  '/news/bida-kasaka-dealers-day-brings-leads-agri-and-visayas-dealers-together': 'Event: August 29, 2026,\nSarrosa International Hotel & Residential Suites, Cebu City,\nRegion 7 and Region 8 teams.',
  '/news/leads-agri-joins-super-pinoy-onion-festival-in-pangasinan': 'Event: Bayambang Pangasinan, October 2026,\nalongside East-West Seed.',
  '/news/leads-agri-meets-mindoro-farmers-for-a-big-meeting-on-crop-solutions': 'Event: Mindoro, August 2026.',
}

export const newsCta = {
  title: 'Stay Connected with LEADS Agri',
  text: 'Get the latest news, events, and stories from our\nfarmer communities and partners nationwide.',
  cta: 'View All News',
  to: '#latest-stories',
}
