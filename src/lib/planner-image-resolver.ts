/**
 * EGYPTX AI - EXPANDED AI PLANNER IMAGE RESOLVER (ISOLATED)
 * 
 * Maps all generated activities to authentic high-resolution photos
 * using a comprehensive keyword dictionary and a real-photo Nile fallback.
 * 
 * STRICTLY NO POSTER GRAPHICS.
 */

export type ItineraryCityKey =
  | 'Cairo'
  | 'Giza'
  | 'Luxor'
  | 'Aswan'
  | 'Alexandria'
  | 'Sharm El Sheikh'
  | 'Hurghada'
  | 'Marsa Matrouh'
  | 'Siwa'
  | 'Dahab'
  | 'Fayoum';

export type ItineraryCategoryKey =
  | 'historical'
  | 'culture'
  | 'relaxation'
  | 'adventure'
  | 'culinary';

const IMAGE_BLACKLIST_REGEX =
  /ambassador|avatar|icon|logo|king|charles|artisan|portrait|team|user|badge|profile|sponsor/i;

export function isBlacklistedImageUrl(url: string = ''): boolean {
  return !url || IMAGE_BLACKLIST_REGEX.test(url);
}

export const ITINERARY_ACTIVITY_IMAGES: Record<
  ItineraryCityKey,
  Record<ItineraryCategoryKey, string[]>
> = {
  Cairo: {
    historical: [
      '/images/Citadel of Saladin.jpg',
      '/images/Mosque of Muhammad Ali.jpg',
      '/images/Al-Azhar Mosque.webp',
      '/images/Ibn Tulun Mosque.webp',
      '/images/Sultan Hassan Mosque.webp',
      '/images/Hanging Church (El Muallaqa).jpeg',
      '/images/Amr ibn al-As Mosque.jpg',
      '/images/Al-Rifa\'i Mosque.jpg',
      '/images/Ben Ezra Synagogue.jpeg',
    ],
    culture: [
      '/images/Egyptian Museum (Tahrir).jpg',
      '/images/Egyptian Museum Cairo.webp',
      '/images/Museum of Islamic Art (Cairo).jpg',
      '/images/Coptic Museum.jpg',
      '/images/Bayt Al-Suhaymi.webp',
      '/images/Manial Palace Museum.jpg',
      '/images/Gayer-Anderson Museum.jpg',
    ],
    relaxation: [
      '/images/Al-Azhar Park.webp',
      '/images/Cairo Tower (Borg El Qahira).jpg',
      '/images/Qasr El Nil Bridge.jpg',
      '/destinations/cairo.jpg',
    ],
    adventure: [
      '/images/Khan el-Khalili Bazaar.jpg',
      '/cairo.jpg',
      '/destinations/cairo.jpg',
    ],
    culinary: [
      '/images/Khan el-Khalili Bazaar.jpg',
      '/images/Al-Azhar Park.webp',
      '/images/Bayt Al-Suhaymi.webp',
    ],
  },
  Giza: {
    historical: [
      '/images/Great Pyramid of Giza.jpg',
      '/images/Saqqara Step Pyramid.jpg',
      '/saqqara.jpg',
      '/sphinx.jpg',
    ],
    culture: [
      '/images/Grand Egyptian Museum.jpg',
      '/gem.jpg',
      '/destinations/giza.jpg',
      '/mummies.jpg',
    ],
    relaxation: [
      '/images/giza.jpg',
      '/sphinx-puzzle.jpg',
    ],
    adventure: [
      '/giza-puzzle.jpg',
      '/saqqara.jpg',
    ],
    culinary: [
      '/images/giza.jpg',
      '/destinations/giza.jpg',
    ],
  },
  Luxor: {
    historical: [
      '/images/Karnak Temple.jpeg',
      '/images/Luxor Temple.jpg',
      '/karnak-puzzle.jpg',
    ],
    culture: [
      '/luxor-majestic-temple.png',
      '/images/luxor.jpg',
      '/destinations/luxor.jpg',
    ],
    relaxation: [
      '/destinations/luxor.jpg',
      '/luxor-majestic-temple.png',
    ],
    adventure: [
      '/destinations/qena.jpg',
      '/images/Karnak Temple.jpeg',
    ],
    culinary: [
      '/images/luxor.jpg',
      '/destinations/luxor.jpg',
    ],
  },
  Aswan: {
    historical: [
      '/images/Philae Temple.jpeg',
      '/images/Abu Simbel Temples.jpg',
      '/destinations/sohag.jpg',
    ],
    culture: [
      '/images/aswan.jpg',
      '/destinations/aswan.jpg',
    ],
    relaxation: [
      '/aswan-nile-felucca.png',
      '/images/aswan.jpg',
    ],
    adventure: [
      '/images/Philae Temple.jpeg',
      '/destinations/aswan.jpg',
    ],
    culinary: [
      '/aswan-nile-felucca.png',
      '/destinations/aswan.jpg',
    ],
  },
  Alexandria: {
    historical: [
      '/destinations/alexandria.jpg',
      '/alex.jpg',
    ],
    culture: [
      '/images/Alexandria Library.webp',
      '/destinations/port-said.jpg',
    ],
    relaxation: [
      '/alamein.jpg',
      '/destinations/north-coast.jpg',
    ],
    adventure: [
      '/destinations/alexandria.jpg',
      '/destinations/port-said.jpg',
    ],
    culinary: [
      '/alex.jpg',
      '/destinations/alexandria.jpg',
    ],
  },
  'Sharm El Sheikh': {
    historical: [
      '/images/Saint Catherine Monastery.jpg',
      '/catherine.jpg',
    ],
    culture: [
      '/images/Sharm El Sheikh.jpg',
      '/destinations/sharm-el-sheikh.jpg',
    ],
    relaxation: [
      '/images/Ras Mohammed.jpg',
      '/images/ras-mohammed.jpg',
    ],
    adventure: [
      '/images/Ras Mohammeddd.jpg',
      '/images/Ras Mohammed.jpg',
    ],
    culinary: [
      '/images/Sharm El Sheikh.jpg',
      '/destinations/sharm-el-sheikh.jpg',
    ],
  },
  Hurghada: {
    historical: [
      '/images/Red Sea Coast Hurghada.jpg',
      '/destinations/suez.jpg',
    ],
    culture: [
      '/destinations/hurghada.jpg',
      '/images/hurghada.jpg',
    ],
    relaxation: [
      '/hurghada-red-sea-reef.png',
      '/images/Red Sea Coast Hurghada.jpg',
    ],
    adventure: [
      '/hurghada-red-sea-reef.png',
      '/images/hurghada.jpg',
    ],
    culinary: [
      '/destinations/hurghada.jpg',
      '/images/Red Sea Coast Hurghada.jpg',
    ],
  },
  'Marsa Matrouh': {
    historical: [
      '/alamein.jpg',
      '/destinations/marsa-matrouh.jpg',
    ],
    culture: [
      '/destinations/north-coast.jpg',
      '/destinations/alexandria.jpg',
    ],
    relaxation: [
      '/destinations/marsa-matrouh.jpg',
      '/destinations/north-coast.jpg',
    ],
    adventure: [
      '/destinations/marsa-matrouh.jpg',
      '/alamein.jpg',
    ],
    culinary: [
      '/destinations/north-coast.jpg',
      '/destinations/marsa-matrouh.jpg',
    ],
  },
  Siwa: {
    historical: [
      '/images/Siwa Oasis.jpg',
      '/destinations/siwa-oasis.jpg',
    ],
    culture: [
      '/hidden-siwa-oasis.png',
      '/images/Fantasy-Island-egypt-siwaa-oasis.jpg',
    ],
    relaxation: [
      '/images/Siwa-Oasis-at-golden-hour.png',
      '/siwa-magic-springs.png',
      '/images/Siwa Oasisss.jpg',
    ],
    adventure: [
      '/images/White Desert.jpg',
      '/images/White Desertt.jpg',
      '/images/White Deserttt.webp',
    ],
    culinary: [
      '/images/Siwa Oasis.jpg',
      '/hidden-siwa-oasis.png',
    ],
  },
  Dahab: {
    historical: [
      '/images/Saint Catherine Monastery.jpg',
      '/destinations/nuweiba.jpg',
    ],
    culture: [
      '/destinations/dahab.jpg',
      '/catherine.jpg',
    ],
    relaxation: [
      '/destinations/dahab.jpg',
      '/destinations/nuweiba.jpg',
    ],
    adventure: [
      '/destinations/nuweiba.jpg',
      '/catherine.jpg',
    ],
    culinary: [
      '/destinations/dahab.jpg',
      '/images/Ras Mohammed.jpg',
    ],
  },
  Fayoum: {
    historical: [
      '/images/Wadi El Hitan.jpeg',
      '/images/Wadi El Hitann.jpg',
      '/images/Wadi El Hitannn.webp',
    ],
    culture: [
      '/images/Fayoum Oasis.jpg',
      '/images/Fayoum Oasisss.jpg',
    ],
    relaxation: [
      '/fayoum-wadi-waterfalls.png',
      '/hidden-fayoum-oasis.png',
    ],
    adventure: [
      '/images/fayoum.jpg',
      '/destinations/fayoum.jpg',
      '/images/Wadi El Hitan.jpeg',
    ],
    culinary: [
      '/images/Fayoum Oasis.jpg',
      '/fayoum-wadi-waterfalls.png',
    ],
  },
};

const EXACT_LANDMARK_LOCAL_PHOTOS: Array<{ keywords: string[]; url: string }> = [
  { keywords: ['grand egyptian museum', 'gem'], url: '/images/Grand Egyptian Museum.jpg' },
  { keywords: ['great pyramid', 'giza pyramid', 'sphinx', 'khufu'], url: '/images/Great Pyramid of Giza.jpg' },
  { keywords: ['saqqara', 'step pyramid'], url: '/images/Saqqara Step Pyramid.jpg' },
  { keywords: ['egyptian museum', 'tahrir'], url: '/images/Egyptian Museum (Tahrir).jpg' },
  { keywords: ['khan el-khalili', 'khan el khalili'], url: '/images/Khan el-Khalili Bazaar.jpg' },
  { keywords: ['citadel of saladin', 'saladin citadel'], url: '/images/Citadel of Saladin.jpg' },
  { keywords: ['muhammad ali', 'mohamed ali mosque'], url: '/images/Mosque of Muhammad Ali.jpg' },
  { keywords: ['al-azhar park', 'azhar park'], url: '/images/Al-Azhar Park.webp' },
  { keywords: ['al-azhar mosque', 'azhar mosque'], url: '/images/Al-Azhar Mosque.webp' },
  { keywords: ['ibn tulun'], url: '/images/Ibn Tulun Mosque.webp' },
  { keywords: ['sultan hassan'], url: '/images/Sultan Hassan Mosque.webp' },
  { keywords: ['cairo tower'], url: '/images/Cairo Tower (Borg El Qahira).jpg' },
  { keywords: ['hanging church', 'muallaqa'], url: '/images/Hanging Church (El Muallaqa).jpeg' },
  { keywords: ['coptic museum'], url: '/images/Coptic Museum.jpg' },
  { keywords: ['suhaymi', 'muizz'], url: '/images/Bayt Al-Suhaymi.webp' },
  { keywords: ['manial palace'], url: '/images/Manial Palace Museum.jpg' },
  { keywords: ['islamic art'], url: '/images/Museum of Islamic Art (Cairo).jpg' },
  { keywords: ['gayer-anderson', 'gayer anderson'], url: '/images/Gayer-Anderson Museum.jpg' },
  { keywords: ['amr ibn al-as'], url: '/images/Amr ibn al-As Mosque.jpg' },
  { keywords: ['ben ezra'], url: '/images/Ben Ezra Synagogue.jpeg' },
  { keywords: ['karnak'], url: '/images/Karnak Temple.jpeg' },
  { keywords: ['luxor temple'], url: '/images/Luxor Temple.jpg' },
  { keywords: ['hatshepsut', 'ramesseum', 'west bank', 'luxor'], url: '/luxor-majestic-temple.png' },
  { keywords: ['philae'], url: '/images/Philae Temple.jpeg' },
  { keywords: ['abu simbel'], url: '/images/Abu Simbel Temples.jpg' },
  { keywords: ['bibliotheca alexandrina', 'library of alexandria'], url: '/images/Alexandria Library.webp' },
  { keywords: ['ras mohammed', 'ras muhammad'], url: '/images/Ras Mohammed.jpg' },
  { keywords: ['saint catherine', 'mount sinai'], url: '/images/Saint Catherine Monastery.jpg' },
  { keywords: ['wadi el hitan', 'wadi al-hitan'], url: '/images/Wadi El Hitan.jpeg' },
  { keywords: ['wadi el rayan', 'magic lake', 'fayoum', 'tunis village'], url: '/fayoum-wadi-waterfalls.png' },
  { keywords: ['white desert'], url: '/images/White Desert.jpg' },
  { keywords: ['shali fortress', 'salt lake', 'siwa'], url: '/images/Siwa Oasis.jpg' },
  { keywords: ['felucca', 'nile cruise'], url: '/aswan-nile-felucca.png' },
];

export function normalizeItineraryCity(rawCity: string = ''): ItineraryCityKey {
  const lower = rawCity.toLowerCase();
  if (lower.includes('fayoum') || lower.includes('فيوم') || lower.includes('wadi el rayan') || lower.includes('wadi el hitan') || lower.includes('tunis village')) return 'Fayoum';
  if (lower.includes('giza') || lower.includes('جيزة') || lower.includes('saqqara')) return 'Giza';
  if (lower.includes('luxor') || lower.includes('أقصر') || lower.includes('اقصر') || lower.includes('karnak') || lower.includes('qena')) return 'Luxor';
  if (lower.includes('aswan') || lower.includes('أسوان') || lower.includes('اسوان') || lower.includes('abu simbel') || lower.includes('sohag')) return 'Aswan';
  if (lower.includes('matrouh') || lower.includes('مطروح') || lower.includes('ageeba') || lower.includes('north coast')) return 'Marsa Matrouh';
  if (lower.includes('alex') || lower.includes('إسكندر') || lower.includes('اسكندر') || lower.includes('alamein')) return 'Alexandria';
  if (lower.includes('sharm') || lower.includes('شرم') || lower.includes('catherine')) return 'Sharm El Sheikh';
  if (lower.includes('hurghada') || lower.includes('غردق') || lower.includes('gouna')) return 'Hurghada';
  if (lower.includes('siwa') || lower.includes('سيوة') || lower.includes('white desert')) return 'Siwa';
  if (lower.includes('dahab') || lower.includes('دهب') || lower.includes('nuweiba') || lower.includes('نويبع')) return 'Dahab';
  return 'Cairo';
}

export function normalizeItineraryCategory(
  rawCategory: string = '',
  title: string = '',
  description: string = ''
): ItineraryCategoryKey {
  const combined = `${rawCategory} ${title} ${description}`.toLowerCase();
  if (
    ['food', 'dinner', 'lunch', 'breakfast', 'dining', 'culinary', 'restaurant', 'cafe', 'kitchen', 'feast', 'koshary', 'طعام', 'مطعم', 'عشاء', 'غداء', 'إفطار'].some((k) =>
      combined.includes(k)
    )
  ) {
    return 'culinary';
  }
  if (
    ['desert', 'safari', 'dune', 'diving', 'snorkeling', 'reef', 'balloon', 'quad', 'hike', 'canyon', 'adventure', 'souk', 'bazaar', 'market', 'سفاري', 'غوص', 'مغامر', 'سوق'].some((k) =>
      combined.includes(k)
    )
  ) {
    return 'adventure';
  }
  if (
    ['sunset', 'felucca', 'cruise', 'park', 'beach', 'relax', 'corniche', 'promenade', 'walk', 'spa', 'bay', 'nile ride', 'استرخاء', 'شاطئ', 'غروب', 'نيل', 'فلوكة'].some((k) =>
      combined.includes(k)
    )
  ) {
    return 'relaxation';
  }
  if (
    ['museum', 'library', 'art', 'palace', 'culture', 'coptic', 'heritage', 'house', 'متحف', 'مكتبة', 'ثقاف', 'قصر'].some((k) =>
      combined.includes(k)
    )
  ) {
    return 'culture';
  }
  return 'historical';
}

export function getCityCategorySafeFallback(
  city?: string,
  category?: string,
  title: string = ''
): string {
  const cityKey = normalizeItineraryCity(`${city || ''} ${title}`);
  const catKey = normalizeItineraryCategory(category, title);
  const pool = ITINERARY_ACTIVITY_IMAGES[cityKey][catKey];
  const safeFromPool = pool.find((u) => !isBlacklistedImageUrl(u));
  if (safeFromPool) return safeFromPool;

  if (cityKey === 'Hurghada' || cityKey === 'Sharm El Sheikh' || cityKey === 'Dahab') {
    return '/hurghada-red-sea-reef.png';
  }
  if (cityKey === 'Marsa Matrouh' || cityKey === 'Alexandria') {
    return '/destinations/alexandria.jpg';
  }
  if (cityKey === 'Fayoum') {
    return '/fayoum-wadi-waterfalls.png';
  }
  if (cityKey === 'Siwa') {
    return '/images/Siwa Oasis.jpg';
  }
  if (cityKey === 'Luxor') {
    return '/images/Karnak Temple.jpeg';
  }
  if (cityKey === 'Aswan') {
    return '/images/Philae Temple.jpeg';
  }
  if (cityKey === 'Giza') {
    return '/images/Great Pyramid of Giza.jpg';
  }
  return '/images/Citadel of Saladin.jpg';
}

export function pickUniqueItineraryImage(params: {
  city?: string;
  category?: string;
  title?: string;
  description?: string;
  exactLandmarkName?: string;
  usedImages: Set<string>;
}): string {
  const { city = 'Cairo', category = '', title = '', description = '', exactLandmarkName = '', usedImages } = params;
  const searchBlob = `${exactLandmarkName} ${title} ${description}`.toLowerCase();

  // 1. Exact landmark photo match if unused and safe
  for (const item of EXACT_LANDMARK_LOCAL_PHOTOS) {
    if (
      item.keywords.some((kw) => searchBlob.includes(kw)) &&
      !isBlacklistedImageUrl(item.url) &&
      !usedImages.has(item.url)
    ) {
      usedImages.add(item.url);
      return item.url;
    }
  }

  // 2. City + Category pool (unused & safe only)
  const cityKey = normalizeItineraryCity(`${city} ${exactLandmarkName} ${title}`);
  const catKey = normalizeItineraryCategory(category, title, description);
  const cityPools = ITINERARY_ACTIVITY_IMAGES[cityKey];

  for (const url of cityPools[catKey]) {
    if (!isBlacklistedImageUrl(url) && !usedImages.has(url)) {
      usedImages.add(url);
      return url;
    }
  }

  // 3. Other categories within the exact same city
  for (const catUrls of Object.values(cityPools)) {
    for (const url of catUrls) {
      if (!isBlacklistedImageUrl(url) && !usedImages.has(url)) {
        usedImages.add(url);
        return url;
      }
    }
  }

  // 4. Same category across other Egyptian cities
  for (const otherCity of Object.values(ITINERARY_ACTIVITY_IMAGES)) {
    for (const url of otherCity[catKey]) {
      if (!isBlacklistedImageUrl(url) && !usedImages.has(url)) {
        usedImages.add(url);
        return url;
      }
    }
  }

  // 5. Global curated pool sweep
  for (const otherCity of Object.values(ITINERARY_ACTIVITY_IMAGES)) {
    for (const catUrls of Object.values(otherCity)) {
      for (const url of catUrls) {
        if (!isBlacklistedImageUrl(url) && !usedImages.has(url)) {
          usedImages.add(url);
          return url;
        }
      }
    }
  }

  return getCityCategorySafeFallback(city, category, title);
}

export interface PlannerImageCategory {
  category: string;
  keywords: string[];
  url: string;
}

export const PLANNER_IMAGE_MAPPINGS: PlannerImageCategory[] = [
  // 1. Safari / Desert / Dunes / Quad
  {
    category: 'safari',
    keywords: ['safari', 'desert', 'dune', 'camp', 'quad', 'sandboard', 'camel'],
    url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=80',
  },

  // 2. Workshops / Handicrafts / Cultural Arts
  {
    category: 'workshop',
    keywords: ['workshop', 'handicraft', 'craft', 'coptic', 'heritage', 'painting', 'pottery', 'artisan'],
    url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
  },

  // 3. Cooking / Dining / Food / Feasts / Restaurants
  {
    category: 'food',
    keywords: ['cooking', 'food', 'class', 'tasting', 'dinner', 'lunch', 'feast', 'restaurant', 'breakfast', 'cuisine', 'culinary'],
    url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
  },

  // 4. Evening Walks / Corniche / Promenade / Night
  {
    category: 'walk',
    keywords: ['walk', 'promenade', 'corniche', 'evening', 'night', 'stroll'],
    url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
  },

  // 5. Souks / Traditional Markets / Bazaars / Shopping
  {
    category: 'market',
    keywords: ['souk', 'market', 'bazaar', 'shopping', 'khan'],
    url: 'https://images.unsplash.com/photo-1551806235-a05d89ce152c?auto=format&fit=crop&w=800&q=80',
  },

  // 6. Snorkeling / Scuba Diving / Marine / Beach / Red Sea
  {
    category: 'beach',
    keywords: ['snorkeling', 'diving', 'marine', 'sea', 'beach', 'coral', 'dahab', 'sharm', 'reef'],
    url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80',
  },

  // 7. Nile / Cruises / Feluccas / Boats
  {
    category: 'nile',
    keywords: ['cruise', 'nile', 'river', 'boat', 'felucca', 'sailing'],
    url: 'https://images.unsplash.com/photo-1558588942-930faae5a389?auto=format&fit=crop&w=800&q=80',
  },

  // 8. Mosques / Islamic Cairo / Citadel
  {
    category: 'mosque',
    keywords: ['mosque', 'azhar', 'islamic', 'tulun', 'citadel', 'sultan', 'muizz'],
    url: 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=800&q=80',
  },

  // 9. Museums / Antiquities / Military / Artifacts / Mummies
  {
    category: 'museum',
    keywords: ['war', 'museum', 'military', 'antiquities', 'artifact', 'mummy', 'nmec', 'gem'],
    url: 'https://images.unsplash.com/photo-1599839619722-39751411ea63?auto=format&fit=crop&w=800&q=80',
  },

  // 10. Pyramids / Sphinx / Giza / Saqqara
  {
    category: 'pyramid',
    keywords: ['pyramid', 'sphinx', 'giza', 'saqqara', 'khufu'],
    url: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2b45?auto=format&fit=crop&w=800&q=80',
  },

  // 11. Temples / Karnak / Luxor / Abu Simbel
  {
    category: 'temple',
    keywords: ['temple', 'karnak', 'luxor', 'abu simbel', 'philae', 'hatshepsut'],
    url: 'https://images.unsplash.com/photo-1600520611035-84cb58dc8d85?auto=format&fit=crop&w=800&q=80',
  },
];

/**
 * Real-Photo Fallback: Guaranteed working high-resolution photo of Egypt
 * (COMPLETELY REPLACES ANY POSTER GRAPHIC OR BROKEN URL)
 */
export const PLANNER_FALLBACK_IMAGE = '/cairo.jpg';

/**
 * Real local photo fallback (Aswan Nile photo) for offline resilience - NEVER a poster graphic
 */
export const PLANNER_LOCAL_PHOTO_FALLBACK = '/images/aswan.jpg';

/**
 * Validates a Wikipedia API image URL and page title.
 * Strictly REJECTS SVGs (.svg or .svg.png), flags, maps, coats of arms, icons,
 * and historical portrait mismatches for beach/nature queries (e.g., "Cleopatra Beach").
 */
export function isValidWikipediaImage(
  imageUrl?: string,
  pageTitle: string = '',
  activityTitle: string = ''
): boolean {
  if (!imageUrl || typeof imageUrl !== 'string') return false;

  const lowerUrl = imageUrl.toLowerCase();
  const lowerPage = pageTitle.toLowerCase();
  const lowerAct = activityTitle.toLowerCase();

  // 1. Strictly reject SVGs (including Wikimedia rasterized SVG thumbnails ending in .svg.png)
  if (lowerUrl.endsWith('.svg') || lowerUrl.includes('.svg/') || lowerUrl.includes('.svg.')) {
    return false;
  }

  // 2. Reject flags, maps, coats of arms, icons, emblems, and locator diagrams
  const bannedPatterns = [
    'flag',
    'map',
    'coat_of_arms',
    'emblem',
    'icon',
    'symbol',
    'locator',
    'logo',
    'blank',
    'placeholder',
    'commons-logo',
    'question_book',
    'disambig',
  ];

  if (bannedPatterns.some((pattern) => lowerUrl.includes(pattern) || lowerPage.includes(pattern))) {
    return false;
  }

  // 3. Prevent historical person portraits/busts/statues when the activity is a beach, bay, or coast (e.g. "Cleopatra Beach")
  const isBeachOrCoast =
    lowerAct.includes('beach') ||
    lowerAct.includes('bay') ||
    lowerAct.includes('coast') ||
    lowerAct.includes('sea') ||
    lowerAct.includes('lagoon');

  if (isBeachOrCoast) {
    const portraitIndicators = ['cleopatra_vii', 'bust', 'statue', 'portrait', 'painting', 'coin', 'queen', 'pharaoh', 'relief'];
    if (
      portraitIndicators.some((ind) => lowerUrl.includes(ind) || lowerPage.includes(ind)) ||
      lowerPage === 'cleopatra'
    ) {
      return false;
    }
  }

  return true;
}

/**
 * Smart Category Fallback Resolver:
 * When Wikipedia fails, returns 0 results, or is rejected (SVG/flag/map/portrait),
 * matches the activity title/description against the smart category dictionary.
 */
export function getSmartCategoryFallback(title: string = '', description: string = ''): string {
  const combined = `${title} ${description}`.toLowerCase();

  // 1. Beach / Sea / Bay / Matrouh / Cleopatra
  if (
    ['beach', 'sea', 'bay', 'matrouh', 'cleopatra', 'snorkeling', 'diving', 'coral', 'reef', 'dahab', 'hurghada', 'sharm'].some(
      (kw) => combined.includes(kw)
    )
  ) {
    return 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80';
  }

  // 2. Market / Souk / Camel / Bazaar
  if (['market', 'souk', 'camel', 'bazaar', 'khan', 'shopping'].some((kw) => combined.includes(kw))) {
    return 'https://images.unsplash.com/photo-1551806235-a05d89ce152c?auto=format&fit=crop&w=800&q=80';
  }

  // 3. Museum / Antiquities
  if (
    ['museum', 'antiquities', 'artifact', 'mummy', 'nmec', 'gem', 'library', 'catacomb'].some((kw) =>
      combined.includes(kw)
    )
  ) {
    return 'https://images.unsplash.com/photo-1599839619722-39751411ea63?auto=format&fit=crop&w=800&q=80';
  }

  // 4. Desert / Safari / Siwa / Dune
  if (
    ['desert', 'safari', 'siwa', 'dune', 'oasis', 'quad', 'sandboard', 'camp', 'wadi'].some((kw) =>
      combined.includes(kw)
    )
  ) {
    return 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=80';
  }

  // 5. Additional high-precision categories from PLANNER_IMAGE_MAPPINGS
  for (const mapping of PLANNER_IMAGE_MAPPINGS) {
    if (mapping.keywords.some((kw) => combined.includes(kw))) {
      return mapping.url;
    }
  }

  // Ultimate guaranteed fallback
  return PLANNER_FALLBACK_IMAGE;
}

/**
 * Matches activity title and description against the keyword dictionary.
 * Priority 1: Smart Category Fallback & Keyword Dictionary
 * Fallback: Guaranteed Egypt Landmark photo
 */
export function getPlannerActivityImage(title: string = '', description: string = ''): string {
  return getSmartCategoryFallback(title, description);
}

// Backward compatibility alias
export function resolvePlannerActivityImage(
  act: { title?: string; name?: string; type?: string; description?: string; imagePath?: string },
  _cityName: string = 'Cairo',
  _activityIndex: number = 0
): { primaryUrl: string; fallbackUrl: string; categoryId: string; label: string } {
  const title = act.title || act.name || '';
  const desc = act.description || '';
  const url = getSmartCategoryFallback(title, desc);

  return {
    primaryUrl: url,
    fallbackUrl: PLANNER_FALLBACK_IMAGE,
    categoryId: 'matched',
    label: 'Activity Photo',
  };
}

/**
 * Smart query optimizer for the Unsplash API search.
 * Cleans filler verbs and maps tricky landmarks or activities to highly effective search terms.
 */
export function optimizeImageQuery(rawTitle: string): string {
  if (!rawTitle || !rawTitle.trim()) {
    return 'Egypt Landmark';
  }

  const titleLower = rawTitle.toLowerCase();

  // 1. Tricky landmarks mapping
  if (titleLower.includes('catacomb')) {
    return 'Alexandria Catacombs Egypt';
  }
  if (titleLower.includes('mummif')) {
    return 'Mummy ancient Egypt';
  }
  if (titleLower.includes('citadel')) {
    return 'Cairo Citadel';
  }
  if (titleLower.includes('valley of the kings')) {
    return 'Luxor Valley of the Kings';
  }
  if (titleLower.includes('wadi el hitan') || titleLower.includes('wadi al-hitan')) {
    return 'Fayoum Desert';
  }

  // 2. Specific activities mapping
  if (titleLower.includes('safari') || titleLower.includes('quad') || titleLower.includes('dune') || titleLower.includes('dunes')) {
    return 'Sahara Desert Safari';
  }
  if (titleLower.includes('dinner') || titleLower.includes('lunch') || titleLower.includes('food')) {
    return 'Egyptian Food';
  }
  if (titleLower.includes('snorkeling') || titleLower.includes('diving')) {
    return 'Red Sea Coral Reef';
  }
  if (titleLower.includes('felucca') || titleLower.includes('cruise')) {
    return 'Nile River Boat Sunset';
  }

  // 3. Clean filler verbs/words (e.g., "Visit", "Explore", "Enjoy", "Tour", "Experience", "Magnificent", "Beautiful", "the")
  const fillerRegex = /\b(visit|explore|enjoy|tour|experience|magnificent|beautiful|the)\b/gi;
  const cleaned = rawTitle
    .replace(fillerRegex, '')
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const finalBase = cleaned.length >= 3 ? cleaned : rawTitle.trim();

  if (finalBase.toLowerCase().includes('egypt')) {
    return finalBase;
  }
  return `${finalBase} Egypt`;
}

/**
 * Generates a 3-level cascading search terms array for an activity:
 * - Term 1 (Highly Specific): Exact cleaned title + " Egypt"
 * - Term 2 (Category/Type): Extracted core noun + " Egypt" (e.g., Obelisk Egypt, Museum Egypt, Temple Egypt)
 * - Term 3 (Location/Vibe): Extracted city / location + " Egypt Landmark"
 */
export function generateSearchTerms(title: string, cityName: string = 'Cairo'): string[] {
  const raw = (title || '').trim();
  const lower = raw.toLowerCase();

  // 1. Term 1 (Highly Specific): exact title cleaned + " Egypt"
  let term1 = optimizeImageQuery(raw);
  if (!term1.toLowerCase().includes('egypt')) {
    term1 = `${term1} Egypt`;
  }

  // 2. Term 2 (Category/Type): core noun (Temple, Museum, Mosque, Beach, Tomb, Oasis, Market, Obelisk) + " Egypt"
  let term2 = `${cityName || 'Egypt'} Landmark`;
  if (lower.includes('obelisk')) {
    term2 = 'Obelisk Egypt';
  } else if (lower.includes('catacomb')) {
    term2 = 'Ancient Catacombs Tomb Egypt';
  } else if (lower.includes('museum') || lower.includes('mummif') || lower.includes('antiquit') || lower.includes('artifact')) {
    term2 = 'Museum Egypt';
  } else if (lower.includes('temple') || lower.includes('karnak') || lower.includes('luxor') || lower.includes('abu simbel')) {
    term2 = 'Ancient Egyptian Temple';
  } else if (lower.includes('mosque') || lower.includes('citadel') || lower.includes('islamic')) {
    term2 = 'Cairo Mosque Egypt';
  } else if (lower.includes('tomb') || lower.includes('pyramid') || lower.includes('mastaba') || lower.includes('sphinx')) {
    term2 = 'Ancient Egyptian Tomb';
  } else if (lower.includes('beach') || lower.includes('snorkeling') || lower.includes('diving') || lower.includes('reef') || lower.includes('sea')) {
    term2 = 'Red Sea Beach Egypt';
  } else if (lower.includes('wadi') || lower.includes('oasis') || lower.includes('desert') || lower.includes('safari') || lower.includes('dune') || lower.includes('quad')) {
    term2 = 'Egypt Desert Oasis';
  } else if (lower.includes('market') || lower.includes('bazaar') || lower.includes('souk') || lower.includes('souq') || lower.includes('shopping')) {
    term2 = 'Egyptian Bazaar Market';
  } else if (lower.includes('nile') || lower.includes('cruise') || lower.includes('boat') || lower.includes('felucca')) {
    term2 = 'Nile River Boat Egypt';
  } else if (lower.includes('dinner') || lower.includes('lunch') || lower.includes('food') || lower.includes('restaurant') || lower.includes('feast')) {
    term2 = 'Egyptian Cuisine Food';
  }

  // 3. Term 3 (Location/Vibe): city + " Landmark" (e.g. "Aswan Egypt Landmark")
  const knownCities = ['cairo', 'aswan', 'luxor', 'alexandria', 'fayoum', 'giza', 'hurghada', 'sharm', 'dahab', 'siwa', 'saqqara'];
  let matchedCity = '';
  for (const c of knownCities) {
    if (lower.includes(c)) {
      matchedCity = c.charAt(0).toUpperCase() + c.slice(1);
      break;
    }
  }
  if (!matchedCity) {
    matchedCity = cityName || 'Egypt';
  }
  const term3 = `${matchedCity} Egypt Landmark`;

  // Return unique terms
  return Array.from(new Set([term1, term2, term3])).filter(Boolean);
}

/**
 * Strips out filler words/verbs from AI-generated activity titles
 * to extract the core historical landmark or entity name for Wikipedia Action API queries.
 */
export function cleanEntityTitle(rawTitle: string): string {
  if (!rawTitle) return '';

  const cleaned = rawTitle
    .replace(/^(visit|explore|enjoy|tour|experience|discover|see)\s+(the\s+|a\s+|an\s+)?/i, '')
    .replace(/^the\s+/i, '')
    .replace(/\s+(tour|visit|experience|trip|excursion)$/i, '')
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned || rawTitle.trim();
}
