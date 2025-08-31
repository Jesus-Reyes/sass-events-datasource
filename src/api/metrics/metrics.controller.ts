import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete, 
  Query, 
  ParseUUIDPipe,
  HttpCode,
  HttpStatus 
} from '@nestjs/common';
import { MetricsService } from './metrics.service';
import { CreateMetricDto } from './dtos/create-metric.dto';
import { UpdateMetricDto } from './dtos/update-metric.dto';
import { MetricQueryDto } from './dtos/metric-query.dto';

@Controller('metrics')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Post()
  create(@Body() createMetricDto: CreateMetricDto) {
    return this.metricsService.create(createMetricDto);
  }

  @Get()
  findAll(@Query() query: MetricQueryDto) {
    return this.metricsService.findAll(query);
  }

  @Get('stats')
  getGlobalStats() {
    return this.metricsService.getGlobalStats();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.metricsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string, 
    @Body() updateMetricDto: UpdateMetricDto
  ) {
    return this.metricsService.update(id, updateMetricDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.metricsService.remove(id);
  }

  /**
   * Genera métricas simuladas para una incidencia específica
   */
  @Post('simulate/:incidenciaId')
  async generateSimulatedMetrics(
    @Param('incidenciaId', ParseUUIDPipe) incidenciaId: string,
    @Body() body: { intervalos?: number } = {}
  ) {
    const { intervalos = 50 } = body;
    const metrics = await this.metricsService.generateSimulatedMetrics(incidenciaId, intervalos);
    
    return {
      message: `Se generaron ${metrics.length} puntos de métricas para la incidencia`,
      incidenciaId,
      totalMetrics: metrics.length,
      data: metrics
    };
  }

  /**
   * Obtiene series de tiempo para una incidencia
   */
  @Get('time-series/:incidenciaId')
  getTimeSeries(
    @Param('incidenciaId', ParseUUIDPipe) incidenciaId: string,
    @Query('intervalos') intervalos?: number
  ) {
    return this.metricsService.getMetricsTimeSeries(incidenciaId, intervalos);
  }

  /**
   * Limpia las métricas de una incidencia específica
   */
  @Delete('incidencia/:incidenciaId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async clearMetricsForIncidencia(
    @Param('incidenciaId', ParseUUIDPipe) incidenciaId: string
  ) {
    await this.metricsService.clearMetricsForIncidencia(incidenciaId);
    return {
      message: `Métricas eliminadas para la incidencia ${incidenciaId}`
    };
  }
}
