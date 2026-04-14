import { Module } from '@nestjs/common';
import { AiService } from './services/ai.service';
import { ProfileModule } from '../profile/profile.module';
import { OrderModule } from '../order/order.module';
import { CatalogModule } from '../catalog/catalog.module';

@Module({
  imports: [ProfileModule, OrderModule, CatalogModule],
  providers: [AiService],
  controllers: [],
  exports: [AiService],
})
export class AiModule {}
