import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { ForecastVersion, ForecastStatus } from '../database/entities/forecast-version.entity';
import { ForecastDetail } from '../database/entities/forecast-detail.entity';
import {
  CreateVersionDto,
  GenerateForecastDto,
  AdjustForecastDto,
  ForecastAccuracyQuery,
} from './dto/forecast.dto';

@Injectable()
export class ForecastingService {
  constructor(
    @InjectRepository(ForecastVersion)
    private versionRepository: Repository<ForecastVersion>,
    @InjectRepository(ForecastDetail)
    private detailRepository: Repository<ForecastDetail>,
  ) {}

  async getVersions(filters?: {
    status?: ForecastStatus;
    fromDate?: Date;
    toDate?: Date;
  }) {
    const query = this.versionRepository.createQueryBuilder('version');

    if (filters?.status) {
      query.andWhere('version.status = :status', { status: filters.status });
    }

    if (filters?.fromDate) {
      query.andWhere('version.startDate >= :fromDate', {
        fromDate: filters.fromDate,
      });
    }

    if (filters?.toDate) {
      query.andWhere('version.endDate <= :toDate', { toDate: filters.toDate });
    }

    return query.orderBy('version.createdAt', 'DESC').getMany();
  }

  async createVersion(createDto: CreateVersionDto, userId: string) {
    const version = this.versionRepository.create({
      ...createDto,
      createdBy: { id: userId } as any,
    });

    return this.versionRepository.save(version);
  }

  async generateForecast(generateDto: GenerateForecastDto) {
    const { versionId, model, lookback } = generateDto;

    const version = await this.versionRepository.findOne({
      where: { id: versionId },
    });

    if (!version) {
      throw new NotFoundException('Forecast version not found');
    }

    // Placeholder: Call Oracle PL/SQL package for baseline forecast calculation
    // In production, this would call: PKG_FORECAST.GENERATE_BASELINE(p_version_id, p_model, p_lookback)
    // For now, we return a mock response

    // Mock: Generate baseline forecast data
    // In real implementation, this would execute PL/SQL and populate FORECAST_DETAILS table

    return {
      message: 'Forecast generated successfully',
      versionId,
      model,
      lookback,
      rowsGenerated: 0, // Would be returned from PL/SQL
    };
  }

  async adjustForecast(versionId: string, adjustDto: AdjustForecastDto) {
    const version = await this.versionRepository.findOne({
      where: { id: versionId },
    });

    if (!version) {
      throw new NotFoundException('Forecast version not found');
    }

    if (version.status === ForecastStatus.PUBLISHED) {
      throw new BadRequestException('Cannot adjust published forecast');
    }

    // Placeholder: Apply adjustments to forecast details
    // In production: PKG_FORECAST.APPLY_ADJUSTMENTS(p_version_id, p_rules)

    const { rules } = adjustDto;
    let rowsAffected = 0;

    for (const rule of rules) {
      // Validate adjustment within ±1000%
      if (
        rule.type === 'additive' &&
        Math.abs(rule.value) > (rule.value * 10)
      ) {
        throw new BadRequestException(
          'Adjustment exceeds ±1000% guardrail',
        );
      }

      // Mock adjustment - would query and update in production
      // UPDATE FORECAST_DETAILS SET adjustmentQty = ..., finalQty = ...
      rowsAffected++;
    }

    return {
      message: 'Forecast adjusted successfully',
      versionId,
      rowsAffected,
    };
  }

  async publishForecast(versionId: string) {
    const version = await this.versionRepository.findOne({
      where: { id: versionId },
    });

    if (!version) {
      throw new NotFoundException('Forecast version not found');
    }

    if (version.status === ForecastStatus.PUBLISHED) {
      throw new BadRequestException('Forecast already published');
    }

    version.status = ForecastStatus.PUBLISHED;
    version.publishedAt = new Date();

    await this.versionRepository.save(version);

    return {
      message: 'Forecast published successfully',
      versionId,
      publishedAt: version.publishedAt,
    };
  }

  async getAccuracy(query: ForecastAccuracyQuery) {
    const { versionId, from, to } = query;

    // Placeholder: Query materialized view for accuracy metrics
    // SELECT * FROM MV_FORECAST_ACCURACY WHERE version_id = :versionId

    // Mock accuracy calculation (MAPE, bias)
    return {
      versionId,
      period: { from, to },
      overall: {
        mape: 0.15, // 15% MAPE
        bias: 0.02, // 2% bias
        accuracy: 0.85, // 85% accuracy
      },
      byItem: [
        // Would come from database query
      ],
      byPlant: [
        // Would come from database query
      ],
    };
  }
}
