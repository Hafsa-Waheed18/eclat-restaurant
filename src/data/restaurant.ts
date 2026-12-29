export type MenuCategory = 'starters' | 'mains' | 'desserts' | 'wines';
export type MenuFilterTab = 'all' | MenuCategory;
export type NavSectionId = 'home' | 'about' | 'menu' | 'events' | 'reservation';

export interface NavLinkItem {
  id: NavSectionId;
  label: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  image?: string;
  badge?: string;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface EventItem {
  title: string;
  date: string;
  time: string;
  desc: string;
  price: string;
}

export const NAV_LINKS: NavLinkItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'menu', label: 'Menu' },
  { id: 'events', label: 'Events' },
  { id: 'reservation', label: 'Reservation' },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: '1',
    name: 'Cast-Iron Seared Pork Chop',
    category: 'mains',
    price: 42,
    description:
      'Prime heritage pork chop seared in black cast-iron with fresh rosemary, roasted garlic, and flaky sea salt.',
    badge: "Chef's Special",
  },
  {
    id: '2',
    name: 'Truffle & Wild Mushroom Risotto',
    category: 'mains',
    price: 38,
    description:
      'Carnaroli rice, aged Parmigiano-Reggiano, forest chanterelles, and black truffle shavings.',
  },
  {
    id: '3',
    name: 'Pan-Seared Sea Scallops',
    category: 'starters',
    price: 26,
    description:
      'Hokkaido scallops, parsnip purée, crispy pancetta, and citrus herb oil.',
  },
  {
    id: '4',
    name: 'Artisanal Burrata & Heirloom Tomato',
    category: 'starters',
    price: 22,
    description:
      'Pugliese burrata, heirloom tomatoes, aged balsamic glaze, basil oil, and toasted sourdough.',
  },
  {
    id: '5',
    name: 'Valrhona Chocolate Soufflé',
    category: 'desserts',
    price: 18,
    description:
      'Warm dark chocolate soufflé served with Madagascar vanilla bean gelato.',
    badge: 'Must Try',
  },
  {
    id: '6',
    name: 'Lemon Tartlet & Meringue',
    category: 'desserts',
    price: 16,
    description:
      'Meyer lemon curd, toasted Italian meringue, and buttery sablé breton crust.',
  },
  {
    id: '7',
    name: 'Château Margaux Grand Vin 2018',
    category: 'wines',
    price: 240,
    description:
      'Exceptional structure, rich blackberry, subtle cedar notes, and velvety tannins.',
  },
  {
    id: '8',
    name: 'Dom Pérignon Vintage Champagne',
    category: 'wines',
    price: 290,
    description:
      'Radiant aromas of white peach and dried flowers with a vibrant mineral finish.',
  },
];

export const EVENTS: EventItem[] = [
  {
    title: 'Winemaker Solstice Dinner',
    date: 'Coming Soon',
    time: '19:00 - 22:30',
    desc: 'A 6-course tasting menu paired with rare vintages from Bordeaux estates, hosted by guest sommelier Claire Laurent.',
    price: '$280 per guest',
  },
  {
    title: 'Masterclass: Cast-Iron & Smoke',
    date: 'Coming Soon',
    time: '14:00 - 17:00',
    desc: 'Learn advanced sears, roasting techniques, and herb butter infusions directly from Chef Éric.',
    price: '$195 per guest',
  },
  {
    title: 'Jazz & Truffle Evening',
    date: 'Coming Soon',
    time: '20:00 - 23:00',
    desc: 'Live acoustic jazz performances accompanied by a bespoke white truffle and champagne tasting menu.',
    price: '$240 per guest',
  },
];

export const OPENING_HOURS: string[] = [
  'Tue - Thu: 17:30 - 23:00',
  'Fri - Sat: 17:00 - 24:00',
  'Sunday: 17:00 - 22:00',
  'Monday: Closed',
];

export const CONTACT_INFO = {
  address: '428 Gastronomy Ave, Suite 1',
  phone: '+1 (555) 987-6543',
  email: 'concierge@eclatrestaurant.com',
} as const;
