import React from 'react';
import prisma from '@/lib/prisma';
import CatalogClient from '@/components/CatalogClient';
import { ProductCondition } from '@prisma/client';

export const dynamic = 'force-dynamic';

interface CatalogProps {
  searchParams: {
    category?: string;
    brand?: string;
    condition?: string;
    compat?: string;
    q?: string;
  };
}

export default async function CatalogPage({ searchParams }: CatalogProps) {
  const { category, brand, condition, compat, q } = searchParams;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = {};
  if (category) where.category = { slug: category };
  if (brand) where.brand = { slug: brand };
  if (compat) where.compatibility = { has: compat };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { brand: { name: { contains: q, mode: 'insensitive' } } },
    ];
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const variantWhere: any = {};
  if (condition) {
    variantWhere.condition = condition as ProductCondition;
  }

  const [products, categories, brands] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: true,
        brand: true,
        variants: {
          where: variantWhere,
          orderBy: { price: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.category.findMany(),
    prisma.brand.findMany(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 relative z-10">
      {/* Catalog Title Header */}
      <div className="mb-8 border-b border-slate-800/80 pb-5">
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          {category
            ? categories.find((c) => c.slug === category)?.name || 'Product Catalog'
            : 'Certified Product Catalog'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          {products.length} certified electronics &amp; accessories • 32-point tested with 6-month replacement warranty.
        </p>
      </div>

      <CatalogClient
        initialProducts={products}
        categories={categories}
        brands={brands}
        selectedCategory={category}
        selectedBrand={brand}
        selectedCondition={condition}
      />
    </div>
  );
}
