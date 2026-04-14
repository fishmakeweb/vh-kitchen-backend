export class GetProductsQuery {
  constructor(
    public readonly category?: string,
    public readonly minPrice?: number,
    public readonly maxPrice?: number,
    public readonly page?: number,
    public readonly limit?: number,
    public readonly tags?: string[],
  ) {}
}
