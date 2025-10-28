import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';

import { AuthModule } from './auth/auth.module';
import { ForecastingModule } from './forecasting/forecasting.module';
import { MrpModule } from './mrp/mrp.module';
import { CapacityModule } from './capacity/capacity.module';
import { SchedulingModule } from './scheduling/scheduling.module';
import { InventoryModule } from './inventory/inventory.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { ProcurementModule } from './procurement/procurement.module';
import { QualityModule } from './quality/quality.module';
import { CostingModule } from './costing/costing.module';
import { AiModule } from './ai/ai.module';
import { IotModule } from './iot/iot.module';
import { OptimizerModule } from './optimizer/optimizer.module';
import { NetworkModule } from './network/network.module';
import { HealthModule } from './health/health.module';
import { MetricsModule } from './metrics/metrics.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),

    // Database
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'oracle',
        host: configService.get('DB_HOST'),
        port: configService.get('DB_PORT', 1521),
        sid: configService.get('DB_SERVICE_NAME'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: false, // Never use in production
        logging: configService.get('NODE_ENV') === 'development',
        extra: {
          poolMin: configService.get('DB_POOL_MIN', 2),
          poolMax: configService.get('DB_POOL_MAX', 10),
          poolIncrement: configService.get('DB_POOL_INCREMENT', 1),
        },
      }),
      inject: [ConfigService],
    }),

    // GraphQL
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: true,
      context: ({ req, res }) => ({ req, res }),
    }),

    // Rate limiting
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        ttl: configService.get('THROTTLE_TTL', 60),
        limit: configService.get('THROTTLE_LIMIT', 100),
      }),
      inject: [ConfigService],
    }),

    // Scheduled tasks
    ScheduleModule.forRoot(),

    // Application modules - Phase 1
    AuthModule,
    ForecastingModule,
    MrpModule,
    CapacityModule,
    SchedulingModule,
    InventoryModule,
    AnalyticsModule,

    // Application modules - Phase 2 (stubs)
    ProcurementModule,
    QualityModule,
    CostingModule,
    AiModule,

    // Application modules - Phase 3 (stubs)
    IotModule,
    OptimizerModule,
    NetworkModule,

    // Infrastructure
    HealthModule,
    MetricsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
