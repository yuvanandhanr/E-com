export interface ProductItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  compatibility?: string[];
  brand?: { name: string; slug?: string } | null;
  category?: { name: string; slug?: string } | null;
  variants: Array<{
    id: string;
    title: string;
    condition: string;
    price: number;
    compareAtPrice?: number | null;
    images: string[];
    stock: number;
  }>;
}

export interface CatalogFilterState {
  viewMode: 'grid' | 'list';
  searchQuery: string;
  activeCategory: string;
  activeBrand: string;
  activeCondition: string;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'discount';
  maxPrice: number;
  onlyInStock: boolean;
}
