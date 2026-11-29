// Food categories and storage types
export const FOOD_CATEGORIES = [
  'Bread and Bakery',
  'Fruits and Vegetables',
  'Prepared Meals',
  'Packaged Food',
  'Canned Goods',
  'Dairy Products',
  'Other Eligible Food',
];

export const STORAGE_TYPES = [
  { id: 'Ambient', label: 'Ambient / Room Temp', icon: '🌤️' },
  { id: 'Chilled', label: 'Chilled (0°C - 4°C)', icon: '❄️' },
  { id: 'Frozen', label: 'Frozen (-18°C)', icon: '🧊' },
  { id: 'Hot-Hold', label: 'Hot-Hold (>60°C)', icon: '🔥' },
];

export const ALLERGEN_OPTIONS = ['Gluten / Wheat', 'Dairy', 'Eggs', 'Peanuts / Tree Nuts', 'Soy', 'Seafood'];

export const FOOD_IMAGE_PRESETS = [
  {
    id: 'bread',
    label: 'Assorted Pandesal & Ensaymada',
    category: 'Bread and Bakery',
    emoji: '🥖',
    bg: 'from-[#FFFBEB] to-[#FEE9E6]',
    accent: '#C88410',
  },
  {
    id: 'veggies',
    label: 'Fresh Highland Vegetables',
    category: 'Fruits and Vegetables',
    emoji: '🥬',
    bg: 'from-[#EFF6FF] to-[#DBEAFE]',
    accent: '#1E3A5F',
  },
  {
    id: 'meals',
    label: 'Packed Chicken Adobo & Rice',
    category: 'Prepared Meals',
    emoji: '🍱',
    bg: 'from-[#FFF7F5] to-[#FEF2F2]',
    accent: '#C43F32',
  },
  {
    id: 'canned',
    label: 'Assorted Canned Goods & Noodles',
    category: 'Canned Goods',
    emoji: '🥫',
    bg: 'from-[#FFFBEB] to-[#FDEBC8]',
    accent: '#A86D0C',
  },
  {
    id: 'dairy',
    label: 'Fresh Milk & Yogurt Packs',
    category: 'Dairy Products',
    emoji: '🥛',
    bg: 'from-[#EFF6FF] to-[#DBEAFE]',
    accent: '#3B6EA5',
  },
];

export const ROAD_DISTANCE_MATRIX = {
  'Makati->Makati': { km: 1.0, mins: 6 },
  'Makati->Pasay': { km: 3.2, mins: 14 },
  'Makati->Taguig': { km: 5.1, mins: 19 },
  'Makati->Mandaluyong': { km: 4.4, mins: 16 },
  'Taguig->Taguig': { km: 1.8, mins: 8 },
  'Taguig->Makati': { km: 5.1, mins: 19 },
  'Taguig->Pasay': { km: 6.4, mins: 23 },
  'Taguig->Mandaluyong': { km: 7.2, mins: 26 },
  'Pasay->Pasay': { km: 1.5, mins: 7 },
  'Pasay->Makati': { km: 3.2, mins: 14 },
  'Pasay->Taguig': { km: 6.4, mins: 23 },
  'Pasay->Mandaluyong': { km: 7.8, mins: 28 },
};
