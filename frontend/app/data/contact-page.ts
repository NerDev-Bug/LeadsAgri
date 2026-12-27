/**
 * Contact Us page opened from Contact Us in the header.
 *
 * Replace a photo or video by changing its path below.
 * Photos live in frontend/public/leads/ and can be swapped by editing the path.
 * Leave `image` or `video` as '' to keep the frame at its full size and show "No video/Photo for now".
 */

export const contactPagePath = '/contact-us'

export interface ContactHero {
  image: string
  video: string
  alt: string
  title: string
  text: string
}

export interface ContactDetail {
  icon: 'phone' | 'mail' | 'pin' | 'clock'
  label: string
  lines: string[]
}

export const contactHero: ContactHero = {
  image: '/leads/story-rice-field.webp',
  video: '',
  alt: 'Rice field with mountains at sunrise',
  title: 'Contact Us',
  text: 'We\'re here to help. Reach out to\nLEADS Agri for inquiries, product\ninformation, or partnerships.',
}

export const contactDetails: ContactDetail[] = [
  {
    icon: 'phone',
    label: 'Call Us',
    lines: ['(02) 8XXX-XXXX'],
  },
  {
    icon: 'mail',
    label: 'Email Us',
    lines: ['info@leadsagri.com'],
  },
  {
    icon: 'pin',
    label: 'Visit Us',
    lines: ['LEADS Agri Head Office', 'San Pedro, Laguna, Philippines'],
  },
  {
    icon: 'clock',
    label: 'Office Hours',
    lines: ['Monday – Friday', '8:00 AM – 5:00 PM', '(Except holidays)'],
  },
]

export const contactForm = {
  title: 'Send Us a Message',
  text: 'Have a question or need assistance? Fill out the form below and our team will get back to you as soon as possible.',
  name: 'Name *',
  email: 'Email *',
  subject: 'Subject *',
  message: 'Your Message *',
  submit: 'Send Message',
  success: 'Thank you. Our team will get back to you as soon as possible.',
  subjects: [
    'Product Information',
    'Dealer Inquiry',
    'Boss ng Bukid',
    'Partnership',
    'General Inquiry',
  ],
}
