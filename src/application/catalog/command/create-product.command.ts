export class CreateProductCommand {
  constructor(
    public readonly name: string,
    public readonly price: number,
    public readonly category: string,
    public readonly description?: string,
    public readonly image?: string,
    public readonly calories?: number,
    public readonly ingredients?: string[],
    public readonly tags?: string[],
  ) {}
}
