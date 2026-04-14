import { Module } from '@nestjs/common';
import { SeedService } from './seed.service';
import { AuthModule } from '@application/auth/auth.module';
import { CatalogModule } from '@application/catalog/catalog.module';
import { OrderModule } from '@application/order/order.module';
import { ReviewModule } from '@application/review/review.module';
import { DatabaseModule } from '@infrastructure/database/database.module';
import { modelProviders } from '@infrastructure/models';

@Module({
  imports: [AuthModule, CatalogModule, OrderModule, ReviewModule, DatabaseModule],
  providers: [SeedService, ...modelProviders],
  exports: [SeedService],
})
export class SeedModule {}
