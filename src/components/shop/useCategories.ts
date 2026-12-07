import { type Department, useShopQuery } from '../../lib/shopApi'

/** The category tree (only categories with products in the shop), plus a slug lookup. */
export function useCategories() {
  const tree = useShopQuery<{ departments: Department[] }>('/category')
  const departments = tree.data?.departments ?? []
  const bySlug = new Map<string, { name: string; slug: string; product_count: number; parent?: Department }>()
  for (const d of departments) {
    bySlug.set(d.slug, d)
    for (const c of d.children) bySlug.set(c.slug, { ...c, parent: d })
  }
  return { ...tree, departments, bySlug }
}
