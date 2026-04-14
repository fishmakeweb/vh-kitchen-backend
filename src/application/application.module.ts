import { AuthModule } from '@application/auth/auth.module';
import { ProfileModule } from '@application/profile/profile.module';
import { CatalogModule } from '@application/catalog/catalog.module';
import { OrderModule } from '@application/order/order.module';
import { FlashSaleModule } from '@application/flash-sale/flash-sale.module';
import { DatabaseModule } from '@infrastructure/database/database.module';
import { UploadModule } from './services/upload/upload.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { ReviewModule } from './review/review.module';
import { SeedModule } from './seed/seed.module';
import { modelProviders } from '@infrastructure/models';
import { Module } from '@nestjs/common';

@Module({
  imports: [AuthModule, ProfileModule, CatalogModule, OrderModule, DatabaseModule, FlashSaleModule, UploadModule, AnalyticsModule, ReviewModule, SeedModule],
  providers: [
    ...modelProviders,
  ],
  exports: [AuthModule, ProfileModule, CatalogModule, OrderModule, FlashSaleModule, UploadModule, AnalyticsModule, ReviewModule, SeedModule],
})
export class ApplicationModule {} 