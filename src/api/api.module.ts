import { Module } from '@nestjs/common';
import { AuthController } from '@api/controllers/auth.controller';
import { ProfileController } from '@api/controllers/profile.controller';
import { HelloController } from '@api/controllers/hello.controller';
import { CatalogController } from '@api/controllers/catalog.controller';
import { OrderController } from '@api/controllers/order.controller';
import { AiController } from '@api/controllers/ai.controller';
import { FlashSaleController } from '@api/controllers/flash-sale.controller';
import { AnalyticsController } from '@api/controllers/analytics.controller';
import { ReviewController } from '@api/controllers/review.controller';
import { SeedController } from '@api/controllers/seed.controller';
import { UploadController } from '@api/controllers/upload/upload.controller';
import { ApplicationModule } from '@application/application.module';
import { ResponseService } from '@application/services/response.service';
import { ResponseInterceptor } from '@application/interceptors/response.interceptor';
import { OrderGateway } from './gateways/order.gateway';
import { CqrsModule } from '@nestjs/cqrs';
import { AiModule } from '@application/ai/ai.module';
import { ReviewModule } from '@application/review/review.module';

@Module({
  imports: [ApplicationModule, CqrsModule, AiModule, ReviewModule],
  controllers: [AuthController, ProfileController, HelloController, CatalogController, OrderController, AiController, FlashSaleController, UploadController, AnalyticsController, ReviewController, SeedController],
  providers: [ResponseService, ResponseInterceptor, OrderGateway],
})
export class ApiModule {}
