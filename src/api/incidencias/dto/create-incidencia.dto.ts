import {
  IsString,
  IsNotEmpty,
  IsUUID,
  ValidateNested,
  IsDateString,
  IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';

class CanalDto {
  @IsNumber()
  cfsId: number;

  @IsString()
  @IsNotEmpty()
  cfsNombre: string;
}

class BuDto {
  @IsNumber()
  buId: number;

  @IsString()
  @IsNotEmpty()
  buNombre: string;
}

class ImpactoDto {
  @IsDateString()
  inicioImpacto: string;

  @IsDateString()
  finImpacto: string;
}

class FuenteDto {
  @IsString()
  sistema: string;

  @IsString()
  version: string;

  @IsString()
  ultima_actualizacion: string;
}

export class CreateIncidenciaDto {
  @IsString()
  @IsUUID()
  id: string;

  @IsString()
  @IsNotEmpty()
  folio: string;

  @IsString()
  @IsNotEmpty()
  titulo: string;

  @IsString()
  @IsNotEmpty()
  descripcion: string;

  @IsString()
  @IsNotEmpty()
  severidadExterna: string;

  @ValidateNested()
  @Type(() => CanalDto)
  canal: CanalDto;

  @ValidateNested()
  @Type(() => BuDto)
  bu: BuDto;

  @ValidateNested()
  @Type(() => ImpactoDto)
  impacto: ImpactoDto;

  @ValidateNested()
  @Type(() => FuenteDto)
  fuente: FuenteDto;
}
