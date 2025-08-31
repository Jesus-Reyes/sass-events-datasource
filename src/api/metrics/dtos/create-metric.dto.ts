import { IsUUID, IsDateString, IsNumber, IsInt, IsString, Min, Max } from 'class-validator';

export class CreateMetricDto {
  @IsUUID()
  incidenciaId: string;

  @IsDateString()
  timestamp: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  transaccionesExitosas: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  transaccionesConError: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  transaccionesTotal: number;

  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0)
  tiempoRespuestaPromedio: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  porcentajeExito: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  porcentajeError: number;

  @IsInt()
  @Min(1)
  canalId: number;

  @IsString()
  sistemaAfectado: string;
}
