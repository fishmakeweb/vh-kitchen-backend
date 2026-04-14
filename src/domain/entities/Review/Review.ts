export class Review {
  constructor(
    public readonly id: string,
    public readonly entityType: string, // e.g., 'MENU_PARSED', 'USER_FEEDBACK'
    public readonly entityId: string,
    public readonly content: any,
    public status: 'PENDING' | 'APPROVED' | 'REJECTED',
    public readonly requestedBy: string,
    public reviewedBy?: string,
    public reviewNotes?: string,
    public readonly createdAt: Date = new Date(),
    public updatedAt: Date = new Date(),
  ) {}

  approve(adminId: string, notes?: string) {
    this.status = 'APPROVED';
    this.reviewedBy = adminId;
    this.reviewNotes = notes;
    this.updatedAt = new Date();
  }

  reject(adminId: string, notes?: string) {
    this.status = 'REJECTED';
    this.reviewedBy = adminId;
    this.reviewNotes = notes;
    this.updatedAt = new Date();
  }
}
