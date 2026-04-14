export class EventToken {
  constructor(
    public readonly token: string,
    public readonly eventName: string,
    public readonly payloadHash: string,
    public status: 'PENDING' | 'PROCESSED' | 'FAILED',
    public readonly createdAt: Date = new Date(),
    public processedAt?: Date,
  ) {}

  markProcessed() {
    this.status = 'PROCESSED';
    this.processedAt = new Date();
  }

  markFailed() {
    this.status = 'FAILED';
    this.processedAt = new Date();
  }
}
