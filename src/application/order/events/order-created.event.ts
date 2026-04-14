export class OrderCreatedEvent {
  constructor(
    public readonly orderId: string,
    public readonly authId: string,
    public readonly totalAmount: number,
  ) {}
}
