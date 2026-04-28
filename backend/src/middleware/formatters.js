import { getCategoryType } from './categories.js';

export function formatVendor(vendor) {
  return {
    id: String(vendor._id),
    name: vendor.name,
    category: vendor.category,
    categoryType: getCategoryType(vendor.category),
    description: vendor.description,
    rating: vendor.rating,
    reviewCount: vendor.reviewCount,
    imageUrl: vendor.imageUrl,
    location: vendor.location,
    priceRange: vendor.priceRange,
    isAvailable: vendor.isAvailable,
    tags: vendor.tags,
    createdAt: vendor.createdAt,
    updatedAt: vendor.updatedAt,
  };
}

export function formatProduct(product) {
  return {
    id: String(product._id),
    name: product.name,
    price: product.price,
    description: product.description,
    imageUrl: product.imageUrl,
    vendorId: String(product.vendorId),
    category: product.category,
    inStock: product.inStock,
    unit: product.unit,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}
