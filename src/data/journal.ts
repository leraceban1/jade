// Journal posts, in listing order. Figma: "Journal" (95:12456).
// Only one sample story exists (Mary + Ben); every card links to it and the
// categories are spread out so the filter on the listing can be tried.
import type { ImageMetadata } from 'astro';
import brideSatin from '../assets/images/journal/bride-satin.jpg';
import softFabric from '../assets/images/journal/soft-fabric.jpg';
import coupleWindow from '../assets/images/journal/couple-window.jpg';
import veilEyes from '../assets/images/journal/veil-eyes.jpg';
import orangeFlowers from '../assets/images/journal/orange-flowers.jpg';
import gardenBride from '../assets/images/journal/garden-bride.jpg';
import veilMotion from '../assets/images/journal/veil-motion.jpg';
import streetBw from '../assets/images/journal/street-bw.jpg';
import veilSmile from '../assets/images/journal/veil-smile.jpg';

export const categories = [
  { id: 'all', label: 'All' },
  { id: 'weddings', label: 'Weddings' },
  { id: 'couples', label: 'Couples' },
  { id: 'lifestyle', label: 'Lifestyle' },
  { id: 'tips', label: 'Tips & Inspiration' },
] as const;

export type Category = Exclude<(typeof categories)[number]['id'], 'all'>;

export interface Post {
  title: string;
  subtitle: string;
  category: Category;
  href: string;
  image: ImageMetadata;
  alt: string;
  /** tall = portrait cover (315px in Figma), short = landscape (161px) */
  size: 'tall' | 'short';
  /** bottom-align the card in its row (Figma row 3, middle) */
  low?: boolean;
  /** object-position of the crop, from Figma */
  position?: string;
}

const mary = {
  title: 'Mary + Ben.',
  subtitle: 'A Summer Wedding at Château de Villette, France',
  href: '/journal/mary-ben/',
};

export const posts: Post[] = [
  { ...mary, category: 'weddings', image: brideSatin, alt: 'Bride resting on white satin', size: 'tall' },
  { ...mary, category: 'tips', image: softFabric, alt: 'A hand in soft focus against linen', size: 'short', position: '50% 89%' },
  { ...mary, category: 'couples', image: coupleWindow, alt: 'Couple by a tall window in a stone hall', size: 'tall' },
  { ...mary, category: 'lifestyle', image: veilEyes, alt: 'A face seen through a sheer veil', size: 'tall' },
  { ...mary, category: 'weddings', image: orangeFlowers, alt: 'Bride holding an armful of orange blooms', size: 'tall' },
  { ...mary, category: 'couples', image: gardenBride, alt: 'Bride among garden plants', size: 'short', position: '50% 42%' },
  { ...mary, category: 'lifestyle', image: veilMotion, alt: 'A bride in motion, her veil blurred', size: 'tall' },
  { ...mary, category: 'tips', image: streetBw, alt: 'Wedding guests on a city terrace, black and white', size: 'short', low: true, position: '50% 71%' },
  { ...mary, category: 'weddings', image: veilSmile, alt: 'Smiling bride under a long veil', size: 'tall' },
];
