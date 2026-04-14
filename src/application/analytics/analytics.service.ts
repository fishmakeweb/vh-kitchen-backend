import { Injectable } from '@nestjs/common';

@Injectable()
export class AnalyticsService {
  private totalSales: number = 0;
  private totalOrders: number = 0;

  async recordSale(amount: number): Promise<void> {
    this.totalSales += amount;
    this.totalOrders += 1;
  }

  async getDashboardMetrics() {
    return {
      totalSales: this.totalSales,
      totalOrders: this.totalOrders,
      averageOrderValue: this.totalOrders > 0 ? this.totalSales / this.totalOrders : 0,
      activeUsers: 15, // Mock data
    };
  }
}
