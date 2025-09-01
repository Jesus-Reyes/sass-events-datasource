import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseUUIDPipe } from '@nestjs/common';
import { BaselineService } from './baseline.service';
import { CreateBaselineDto } from './dtos/create-baseline.dto';
import { UpdateBaselineDto } from './dtos/update-baseline.dto';
import { BaselineQueryDto, ComparisonQueryDto } from './dtos/baseline-query.dto';

@Controller('baseline')
export class BaselineController {
  constructor(private readonly baselineService: BaselineService) {}

  @Post()
  create(@Body() createBaselineDto: CreateBaselineDto) {
    return this.baselineService.create(createBaselineDto);
  }

  @Get()
  findAll(@Query() query: BaselineQueryDto) {
    return this.baselineService.findAll(query);
  }

  @Get('stats')
  getGlobalStats() {
    return this.baselineService.getGlobalBaselineStats();
  }

  @Get('incidencia/:incidenciaId')
  findByIncidenciaId(
    @Param('incidenciaId', ParseUUIDPipe) incidenciaId: string,
    @Query() query?: BaselineQueryDto
  ) {
    return this.baselineService.findByIncidenciaId(incidenciaId, query);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.baselineService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateBaselineDto: UpdateBaselineDto) {
    return this.baselineService.update(id, updateBaselineDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.baselineService.remove(id);
  }

  // Endpoints especializados

  @Post('generate')
  generateBaselineData(@Body() body: {
    fechaInicio: string;
    fechaFin: string;
    canales: number[];
    sistemas: string[];
    busIds: number[];
  }) {
    const { fechaInicio, fechaFin, canales, sistemas, busIds } = body;
    return this.baselineService.generateBaselineData(
      new Date(fechaInicio),
      new Date(fechaFin),
      canales,
      sistemas,
      busIds
    );
  }

  @Post('compare/incidencia/:incidenciaId')
  compareWithBaseline(
    @Param('incidenciaId', ParseUUIDPipe) incidenciaId: string,
    @Body() comparisonQuery?: Partial<ComparisonQueryDto>
  ) {
    return this.baselineService.compareWithBaseline(incidenciaId, comparisonQuery);
  }

  @Post('compare/analysis')
  getComparisonAnalysis(@Body() query: ComparisonQueryDto) {
    return this.baselineService.getComparisonAnalysis(query);
  }

  @Delete('clear/range')
  clearBaselineData(@Body() body: { fechaInicio: string; fechaFin: string }) {
    const { fechaInicio, fechaFin } = body;
    return this.baselineService.clearBaselineData(new Date(fechaInicio), new Date(fechaFin));
  }
}
