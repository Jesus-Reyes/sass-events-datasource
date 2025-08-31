import { IsOptional, IsDateString, IsNumber, IsString, IsEnum, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export class BaselineQueryDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value as string))
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Transform(({ value }) => parseInt(value as string))
  @IsNumber()
  @Min(1)
  limit?: number = 10;

  @IsOptional()
  @IsDateString()
  fechaInicio?: string;

  @IsOptional()
  @IsDateString()
  fechaFin?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value as string))
  @IsNumber()
  canalId?: number;

  @IsOptional()
  @IsString()
  sistemaAfectado?: string;

  @IsOptional()
  @IsEnum(['weekday', 'weekend', 'holiday'])
  tipoDia?: string;

  @IsOptional()
  @IsEnum(['peak', 'normal', 'low'])
  cargaOperacional?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value as string))
  @IsNumber()
  buId?: number;
}

export class ComparisonQueryDto {
  @IsDateString()
  fechaIncidencia: string;

  @IsString()
  horaInicioIncidencia: string; // HH:mm

  @IsString()
  horaFinIncidencia: string; // HH:mm

  @IsNumber()
  @Transform(({ value }) => parseInt(value as string))
  canalId: number;

  @IsString()
  sistemaAfectado: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value as string))
  @IsNumber()
  @Min(1)
  diasComparacion?: number = 7; // Cuántos días hacia atrás comparar

  @IsOptional()
  @IsEnum(['same_weekday', 'previous_days', 'all'])
  tipoComparacion?: string = 'same_weekday';
}
