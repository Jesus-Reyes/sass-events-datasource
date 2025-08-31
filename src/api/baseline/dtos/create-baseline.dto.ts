import { IsDateString, IsNumber, IsOptional, IsString, IsEnum, Min, Max } from 'class-validator';

export class CreateBaselineDto {
  @IsDateString()
  fecha: string;

  @IsString()
  hora: string; // HH:mm format

  @IsNumber()
  canalId: number;

  @IsString()
  sistemaAfectado: string;

  @IsNumber()
  @Min(0)
  transaccionesExitosas: number;

  @IsNumber()
  @Min(0)
  transaccionesConError: number;

  @IsNumber()
  @Min(0)
  tiempoRespuestaPromedio: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  tiempoRespuestaP95?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  tiempoRespuestaP99?: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  cpuUtilization?: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  memoryUtilization?: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  diskUtilization?: number;

  @IsEnum(['weekday', 'weekend', 'holiday'])
  @IsOptional()
  tipoDia?: string;

  @IsEnum(['peak', 'normal', 'low'])
  @IsOptional()
  cargaOperacional?: string;

  @IsNumber()
  buId: number;
}
