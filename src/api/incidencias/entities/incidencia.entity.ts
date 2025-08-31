import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';


@Entity('incidencias')
export class Incidencia {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  folio: string;

  @Column()
  titulo: string;

  @Column('text')
  descripcion: string;

  @Column()
  severidadExterna: string;

  // Canal
  @Column()
  canalCfsId: number;

  @Column()
  canalCfsNombre: string;

  // Bu
  @Column()
  buId: number;

  @Column()
  buNombre: string;

  // Impacto
  @Column('timestamp')
  impactoInicio: Date;

  @Column('timestamp')
  impactoFin: Date;

  // Fuente
  @Column()
  fuenteSistema: string;

  @Column()
  fuenteVersion: string;

  @Column()
  fuenteUltimaActualizacion: string;
}
