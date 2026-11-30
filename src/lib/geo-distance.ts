export interface LatLng {
  lat: number;
  lng: number;
}

export interface NavigatorPlace {
  id: string;
  nameEn: string;
  nameAr: string;
  city: string;
  category: 'landmark' | 'hotel' | 'museum' | 'market';
  lat: number;
  lng: number;
}

export interface RankedNavigatorPlace extends NavigatorPlace {
  distanceMeters: number;
}

export const EGYPT_NAVIGATOR_PLACES: NavigatorPlace[] = [
  {
    id: 'egyptian-museum-tahrir',
    nameEn: 'Egyptian Museum (Tahrir Square)',
    nameAr: 'المتحف المصري (ميدان التحرير)',
    city: 'Cairo',
    category: 'museum',
    lat: 30.0478,
    lng: 31.2336,
  },
  {
    id: 'nile-ritz-carlton',
    nameEn: 'The Nile Ritz-Carlton, Cairo',
    nameAr: 'ذا نايل ريتز كارلتون، القاهرة',
    city: 'Cairo',
    category: 'hotel',
    lat: 30.0457,
    lng: 31.2323,
  },
  {
    id: 'steigenberger-tahrir',
    nameEn: 'Steigenberger Hotel El Tahrir',
    nameAr: 'فندق شتيجنبرجر التحرير',
    city: 'Cairo',
    category: 'hotel',
    lat: 30.0459,
    lng: 31.2367,
  },
  {
    id: 'cairo-tower',
    nameEn: 'Cairo Tower (Gezira Island)',
    nameAr: 'برج القاهرة (الجزيرة)',
    city: 'Cairo',
    category: 'landmark',
    lat: 30.0459,
    lng: 31.2243,
  },
  {
    id: 'sofitel-gezirah',
    nameEn: 'Sofitel Cairo Nile El Gezirah',
    nameAr: 'سوفيتيل القاهرة النيل الجزيرة',
    city: 'Cairo',
    category: 'hotel',
    lat: 30.0398,
    lng: 31.2249,
  },
  {
    id: 'four-seasons-nile-plaza',
    nameEn: 'Four Seasons Hotel Cairo at Nile Plaza',
    nameAr: 'فورسيزونز القاهرة نايل بلازا',
    city: 'Cairo',
    category: 'hotel',
    lat: 30.0363,
    lng: 31.2295,
  },
  {
    id: 'khan-el-khalili',
    nameEn: 'Khan el-Khalili Bazaar',
    nameAr: 'بازار خان الخليلي',
    city: 'Cairo',
    category: 'market',
    lat: 30.0477,
    lng: 31.2622,
  },
  {
    id: 'citadel-of-saladin',
    nameEn: 'Citadel of Saladin',
    nameAr: 'قلعة صلاح الدين الأيوبي',
    city: 'Cairo',
    category: 'landmark',
    lat: 30.0299,
    lng: 31.2611,
  },
  {
    id: 'coptic-cairo',
    nameEn: 'Coptic Cairo & Hanging Church',
    nameAr: 'مجمع الأديان والكنيسة المعلقة',
    city: 'Cairo',
    category: 'landmark',
    lat: 30.0056,
    lng: 31.2302,
  },
  {
    id: 'giza-pyramids',
    nameEn: 'Great Pyramids of Giza & Sphinx',
    nameAr: 'أهرامات الجيزة وأبو الهول',
    city: 'Giza',
    category: 'landmark',
    lat: 29.9792,
    lng: 31.1342,
  },
  {
    id: 'marriott-mena-house',
    nameEn: 'Marriott Mena House, Giza',
    nameAr: 'ماريوت مينا هاوس، الجيزة',
    city: 'Giza',
    category: 'hotel',
    lat: 29.9854,
    lng: 31.1322,
  },
  {
    id: 'grand-egyptian-museum',
    nameEn: 'Grand Egyptian Museum (GEM)',
    nameAr: 'المتحف المصري الكبير',
    city: 'Giza',
    category: 'museum',
    lat: 29.9951,
    lng: 31.1195,
  },
  {
    id: 'luxor-temple',
    nameEn: 'Luxor Temple Corniche',
    nameAr: 'معبد الأقصر',
    city: 'Luxor',
    category: 'landmark',
    lat: 25.6996,
    lng: 32.6391,
  },
  {
    id: 'karnak-temple',
    nameEn: 'Karnak Temple Complex',
    nameAr: 'مجمع معابد الكرنك',
    city: 'Luxor',
    category: 'landmark',
    lat: 25.7188,
    lng: 32.6573,
  },
  {
    id: 'aswan-philae-marina',
    nameEn: 'Philae Temple Boat Marina (Shellal)',
    nameAr: 'مرسى معبد فيلة (الشلال)',
    city: 'Aswan',
    category: 'landmark',
    lat: 24.0258,
    lng: 32.8842,
  },
  {
    id: 'bibliotheca-alexandrina',
    nameEn: 'Bibliotheca Alexandrina',
    nameAr: 'مكتبة الإسكندرية',
    city: 'Alexandria',
    category: 'museum',
    lat: 31.2089,
    lng: 29.9092,
  },
];

export const FALLBACK_ANCHORS: Array<{ id: string; labelEn: string; labelAr: string; lat: number; lng: number }> = [
  { id: 'tahrir', labelEn: 'Tahrir Square, Cairo', labelAr: 'ميدان التحرير، القاهرة', lat: 30.0444, lng: 31.2357 },
  { id: 'giza', labelEn: 'Giza Pyramids Gate', labelAr: 'بوابة أهرامات الجيزة', lat: 29.9792, lng: 31.1342 },
  { id: 'luxor', labelEn: 'Luxor Temple Corniche', labelAr: 'كورنيش معبد الأقصر', lat: 25.6996, lng: 32.6391 },
  { id: 'aswan', labelEn: 'Aswan Corniche', labelAr: 'كورنيش أسوان', lat: 24.0889, lng: 32.8998 },
  { id: 'alexandria', labelEn: 'Alexandria Corniche', labelAr: 'كورنيش الإسكندرية', lat: 31.2089, lng: 29.9092 },
];

export function isValidLatLng(point?: Partial<LatLng> | null): point is LatLng {
  if (!point) return false;
  return (
    typeof point.lat === 'number' &&
    typeof point.lng === 'number' &&
    Number.isFinite(point.lat) &&
    Number.isFinite(point.lng) &&
    point.lat >= -90 &&
    point.lat <= 90 &&
    point.lng >= -180 &&
    point.lng <= 180
  );
}

/**
 * Computes great-circle distance in meters using the Haversine formula.
 */
export function haversineMeters(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
}

export function formatPreciseDistance(meters: number, locale?: string): string {
  const isAr = (locale || 'en').toLowerCase().startsWith('ar');
  if (!Number.isFinite(meters) || meters < 0) return '';
  if (meters < 1000) {
    const m = Math.round(meters);
    return isAr ? `على بُعد ${m} متر` : `${m} m away`;
  }
  const km = (meters / 1000).toFixed(1);
  return isAr ? `على بُعد ${km} كم` : `${km} km away`;
}

export function rankPlacesByDistance(
  origin: LatLng,
  places: NavigatorPlace[] = EGYPT_NAVIGATOR_PLACES
): RankedNavigatorPlace[] {
  return places
    .map((place) => ({
      ...place,
      distanceMeters: haversineMeters(origin, { lat: place.lat, lng: place.lng }),
    }))
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}
