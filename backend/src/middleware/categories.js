export const CATEGORIES = [
  {
    category: 'plumber',
    type: 'service',
    icon: 'Wrench',
    description: 'Expert plumbing repairs and installations',
  },
  {
    category: 'electrician',
    type: 'service',
    icon: 'Zap',
    description: 'Safe and reliable electrical services',
  },
  {
    category: 'carpenter',
    type: 'service',
    icon: 'Hammer',
    description: 'Custom woodwork and furniture repair',
  },
  {
    category: 'grocery',
    type: 'product',
    icon: 'ShoppingBasket',
    description: 'Fresh groceries delivered fast',
  },
  {
    category: 'medicine',
    type: 'product',
    icon: 'Pill',
    description: 'Pharmacy and health essentials',
  },
  {
    category: 'food',
    type: 'product',
    icon: 'UtensilsCrossed',
    description: 'Delicious meals from local restaurants',
  },
];

const categoryLookup = new Map(
  CATEGORIES.map((category) => [category.category, category]),
);

export function getCategoryMeta(category) {
  if (!category) {
    return null;
  }

  return categoryLookup.get(String(category).trim().toLowerCase()) || null;
}

export function getCategoryType(category) {
  return getCategoryMeta(category)?.type || null;
}

export function isProductCategory(category) {
  return getCategoryType(category) === 'product';
}

export function isServiceCategory(category) {
  return getCategoryType(category) === 'service';
}
