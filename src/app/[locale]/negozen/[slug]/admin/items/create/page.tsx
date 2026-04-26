import { ItemCreateView } from "@/features/items/components/item-create-view"
import { queryItemBrands, queryItemCategories } from "@/features/items/queries"

export default async function () {
  const [categories, brands] = await Promise.all([queryItemCategories(), queryItemBrands()])

  return <ItemCreateView brands={brands} categories={categories} />
}
