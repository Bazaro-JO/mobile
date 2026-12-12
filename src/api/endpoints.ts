import { apiClient, unwrapData } from './client';
import type {
  Brand,
  Category,
  CurrencyOption,
  HomeBanner,
  Order,
  Product,
  ReviewItem,
  Shop,
  UserProfile,
} from './types';

export const homeApi = {
  getBanners: async (): Promise<HomeBanner[]> => {
    const res = await apiClient.get('/home/home-banners');
    const data = unwrapData<HomeBanner[] | { slides?: HomeBanner[] }>(res.data);
    return Array.isArray(data) ? data : data?.slides || [];
  },
  getCategories: async (): Promise<Category[]> => {
    const res = await apiClient.get('/home/categories');
    return unwrapData<Category[]>(res.data) || [];
  },
  getFeaturedProducts: async (): Promise<Product[]> => {
    const res = await apiClient.get('/home/products/featured');
    return unwrapData<Product[]>(res.data) || [];
  },
  getBestSellingProducts: async (): Promise<Product[]> => {
    const res = await apiClient.get('/home/products/best-selling');
    return unwrapData<Product[]>(res.data) || [];
  },
  getTopProducts: async (): Promise<Product[]> => {
    const res = await apiClient.get('/home/products/top');
    return unwrapData<Product[]>(res.data) || [];
  },
  getBrands: async (): Promise<Brand[]> => {
    const res = await apiClient.get('/home/brands');
    return unwrapData<Brand[]>(res.data) || [];
  },
};

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  category?: string;
  subcategory?: string;
  childcategory?: string;
  brand?: string;
  shop?: string;
  isFeatured?: string;
  prices?: string;
  name?: string;
  top?: string;
  date?: string;
  price?: string;
  [key: string]: string | number | undefined;
}

export const catalogApi = {
  getProducts: async (
    params: ProductQueryParams = {}
  ): Promise<{ data: Product[]; total: number; count: number }> => {
    const res = await apiClient.get('/products', { params });
    const unwrapped = unwrapData<any>(res.data);
    if (Array.isArray(unwrapped)) {
      return { data: unwrapped, total: unwrapped.length, count: unwrapped.length };
    }
    return {
      data: unwrapped?.data || [],
      total: unwrapped?.total || 0,
      count: unwrapped?.count || 0,
    };
  },
  getProductBySlug: async (
    slug: string
  ): Promise<{ data: Product; totalReviews: number; totalRating: number }> => {
    const res = await apiClient.get(`/products/${slug}`);
    return unwrapData(res.data);
  },
  getRelatedProducts: async (pid: string): Promise<Product[]> => {
    const res = await apiClient.get(`/related-products/${pid}`);
    return unwrapData<Product[]>(res.data) || [];
  },
  getFilters: async (): Promise<any> => {
    const res = await apiClient.get('/products/filters');
    return unwrapData(res.data);
  },
  getAllCategories: async (): Promise<Category[]> => {
    const res = await apiClient.get('/all-categories');
    const result = unwrapData<Category[] | { data: Category[] }>(res.data);
    return Array.isArray(result) ? result : result.data;
  },
  searchProducts: async (payload: {
    query: string;
    shop?: string;
    category?: string;
    subCategory?: string;
  }): Promise<Product[]> => {
    const res = await apiClient.post('/search', payload);
    const unwrapped = unwrapData<any>(res.data);
    return Array.isArray(unwrapped) ? unwrapped : unwrapped?.products || [];
  },
  getSearchFilters: async (): Promise<{ categories: Category[]; shops: Shop[] }> => {
    const res = await apiClient.get('/search-filters');
    return unwrapData(res.data);
  },
};

export const shopApi = {
  getShops: async (page = 1, limit = 20): Promise<{ data: Shop[]; total?: number }> => {
    const res = await apiClient.get('/shops', { params: { page, limit } });
    const unwrapped = unwrapData<any>(res.data);
    if (Array.isArray(unwrapped)) return { data: unwrapped };
    return { data: unwrapped?.data || unwrapped?.shops || [], total: unwrapped?.total };
  },
  getShopBySlug: async (slug: string): Promise<Shop> => {
    const res = await apiClient.get(`/shops/${slug}`);
    return unwrapData<Shop>(res.data);
  },
};

export const authApi = {
  signIn: async (payload: {
    email: string;
    password: string;
    remember?: boolean;
  }): Promise<{ token: string; user: UserProfile; message?: string }> => {
    const res = await apiClient.post('/auth/sign-in', {
      ...payload,
      remember: payload.remember ?? true,
    });
    return res.data;
  },
  signUp: async (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone: string;
    gender: string;
  }): Promise<{ token: string; user: UserProfile; otp?: string; message?: string }> => {
    const res = await apiClient.post('/auth/sign-up', payload);
    return res.data;
  },
  verifyOtp: async (payload: { email: string; otp: string }) => {
    const res = await apiClient.post('/auth/verify-otp', payload);
    return res.data;
  },
  resendOtp: async (payload: { email: string }) => {
    const res = await apiClient.post('/auth/resend-otp', payload);
    return res.data;
  },
  forgetPassword: async (payload: { email: string; origin: string }) => {
    const res = await apiClient.post('/auth/forget-password', payload);
    return res.data;
  },
};

export const userApi = {
  getProfile: async (): Promise<UserProfile> => {
    const res = await apiClient.get('/users/profile');
    return unwrapData<UserProfile>(res.data);
  },
  updateProfile: async (payload: Partial<UserProfile>): Promise<UserProfile> => {
    const res = await apiClient.put('/users/profile', payload);
    return unwrapData<UserProfile>(res.data);
  },
  getWishlist: async (): Promise<Product[]> => {
    const res = await apiClient.get('/wishlist');
    return unwrapData<Product[]>(res.data) || [];
  },
  toggleWishlist: async (
    pid: string
  ): Promise<{ data: string[]; type: 'pushed' | 'pulled' }> => {
    const res = await apiClient.post('/wishlist', { pid });
    return res.data;
  },
  getOrders: async (
    page = 1,
    limit = 15
  ): Promise<{ data: Order[]; total?: number; count?: number }> => {
    const res = await apiClient.get('/users/invoice', { params: { page, limit } });
    const unwrapped = unwrapData<any>(res.data);
    if (Array.isArray(unwrapped)) return { data: unwrapped };
    return { data: unwrapped?.data || [], total: unwrapped?.total, count: unwrapped?.count };
  },
  getOrderById: async (id: string): Promise<Order> => {
    const res = await apiClient.get(`/orders/${id}`);
    const value = unwrapData<Order | {data: Order}>(res.data);
    return 'data' in value ? value.data : value;
  },
  getReviews: async (
    pid: string
  ): Promise<{ reviews: ReviewItem[]; reviewsSummery?: any }> => {
    const res = await apiClient.get(`/reviews/${pid}`);
    return unwrapData(res.data);
  },
  postReview: async (payload: { pid: string; rating: number; review: string }) => {
    const res = await apiClient.post('/reviews', payload);
    return unwrapData(res.data);
  },
};

export const checkoutApi = {
  validateCoupon: async (code: string): Promise<{
    code: string;
    discount: number;
    type: 'percent' | 'fixed';
    expire?: string;
  }> => {
    const res = await apiClient.get(`/coupon-codes/${encodeURIComponent(code)}`);
    return unwrapData(res.data);
  },
  createPaymentIntent: async (payload: {
    amount: number;
    currency: string;
  }): Promise<{ client_secret: string }> => {
    const res = await apiClient.post('/payment-intents', payload);
    return unwrapData(res.data);
  },
  createOrder: async (payload: {
    items: {
      pid: string;
      variantId?: string;
      quantity: number;
      sku?: string;
      image?: string;
      subtotal?: number;
    }[];
    user: {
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
    currency: string;
    conversionRate: number;
    paymentMethod: 'COD' | 'Stripe' | 'PayPal';
    paymentId?: string;
    couponCode?: string;
    totalItems: number;
    shipping: number;
    description?: string;
  }): Promise<{ orderId: string; orderNo: string }> => {
    const res = await apiClient.post('/orders', payload);
    return unwrapData(res.data);
  },
};

export const settingsApi = {
  getBranding: async (): Promise<any> => {
    const res = await apiClient.get('/settings/branding');
    return unwrapData(res.data);
  },
  getCurrencies: async (): Promise<CurrencyOption[]> => {
    const res = await apiClient.get('/currencies');
    return unwrapData<CurrencyOption[]>(res.data) || [];
  },
};
