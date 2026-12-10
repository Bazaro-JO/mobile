export interface ApiImage {
  _id?: string;
  url: string;
  blurDataURL?: string;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  logo?: ApiImage;
}

export interface ChildCategory {
  _id: string;
  name: string;
  slug: string;
  cover?: ApiImage;
}

export interface SubCategory {
  _id: string;
  name: string;
  slug: string;
  cover?: ApiImage;
  childCategories?: ChildCategory[];
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  cover?: ApiImage;
  subCategories?: SubCategory[];
}

export interface Shop {
  _id: string;
  name?: string;
  title?: string;
  slug: string;
  description?: string;
  logo?: ApiImage;
  cover?: ApiImage;
  rating?: number;
  status?: string;
  productsCount?: number;
}

export interface ProductVariant {
  _id: string;
  name?: string;
  variant?: string;
  sku?: string;
  price: number;
  salePrice?: number;
  stockQuantity?: number;
  images?: ApiImage[];
  attributes?: Record<string, string>;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  type?: 'simple' | 'variable';
  deliveryType?: 'physical' | 'digital';
  price: number;
  salePrice?: number;
  stockQuantity?: number;
  sku?: string;
  images: ApiImage[];
  category?: Category;
  subCategory?: SubCategory;
  childCategory?: ChildCategory;
  brand?: Brand;
  shop?: Shop;
  variants?: ProductVariant[];
  averageRating?: number;
  totalReviews?: number;
  likes?: number;
  isFeatured?: boolean;
  colors?: string[];
}

export interface ReviewItem {
  _id: string;
  rating: number;
  review: string;
  isPurchased?: boolean;
  createdAt: string;
  user?: {
    firstName?: string;
    lastName?: string;
    cover?: ApiImage;
  };
  images?: ApiImage[];
}

export interface UserProfile {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  gender?: string;
  role: string;
  isVerified?: boolean;
  cover?: ApiImage;
  wishlist?: string[];
}

export interface OrderItem {
  _id?: string;
  pid: string;
  variantId?: string;
  name: string;
  slug?: string;
  sku?: string;
  image?: string;
  quantity: number;
  price?: number;
  salePrice?: number;
  subtotal?: number;
  status?: string;
  shopName?: string;
}

export interface Order {
  _id: string;
  orderNo: string;
  status: string;
  paymentMethod: 'COD' | 'Stripe' | 'PayPal';
  paymentStatus?: string;
  total: number;
  subTotal: number;
  shipping: number;
  discount?: number;
  currency: string;
  createdAt: string;
  items: OrderItem[];
  user?: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    zip?: string;
    country: string;
    state?: string;
  };
}

export interface CurrencyOption {
  _id: string;
  name: string;
  code: string;
  rate: number;
  country?: string;
}

export interface HomeBanner {
  _id?: string;
  title?: string;
  subtitle?: string;
  image?: ApiImage;
  link?: string;
}
