export type CategoryId =
  | 'all'
  | 'men'
  | 'women'
  | 'kids'
  | 'office'
  | 'casual'
  | 'streetwear';

export type GarmentSilhouette =
  | 'blazer'
  | 'trench'
  | 'hoodie'
  | 'kurta'
  | 'trousers'
  | 'bomber'
  | 'overshirt'
  | 'knit';

export type GarmentModelType = 'blazer' | 'hoodie' | 'kurta' | 'trousers';

export type FabricFinish = 'cotton' | 'wool' | 'silk';

export type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'rating-desc'
  | 'discount-desc';

export interface ColorOption {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  tags: Exclude<CategoryId, 'all'>[];
  pricePkr: number;
  originalPricePkr: number;
  rating: number;
  reviewCount: number;
  colors: ColorOption[];
  sizes: string[];
  image?: string;
  silhouette: GarmentSilhouette;
  fabric: string;
  fit: string;
  description: string;
  isTrending?: boolean;
  isNewArrival?: boolean;
  model3dType?: GarmentModelType;
}

export interface CategoryInfo {
  id: Exclude<CategoryId, 'all'>;
  title: string;
  subtitle: string;
  itemCount: number;
  image?: string;
  silhouette: GarmentSilhouette;
  accentHex: string;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  pricePkr: number;
  color: ColorOption;
  size: string;
  quantity: number;
  image?: string;
  silhouette: GarmentSilhouette;
}

export interface CustomerReview {
  id: string;
  name: string;
  initials: string;
  city: string;
  role: string;
  rating: number;
  garmentPurchased: string;
  quote: string;
}
