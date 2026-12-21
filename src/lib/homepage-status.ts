/** Live homepage status copy. Counts must come from the database. */
export function vaultStatusLabel(stats: { approvedReviews: number; products: number }): string {
  const { approvedReviews, products } = stats;
  if (approvedReviews <= 0) return "No approved reviews in The Vault yet";
  const reviewWord = approvedReviews === 1 ? "review" : "reviews";
  const productWord = products === 1 ? "product" : "products";
  return `${approvedReviews} approved ${reviewWord} · ${products} ${productWord} in The Vault`;
}
