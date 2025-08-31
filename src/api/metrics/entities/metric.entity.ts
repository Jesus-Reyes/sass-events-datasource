import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Incidencia } from '../../incidencias/entities/incidencia.entity';

@Entity('metrics')
@Index(['incidenciaId', 'timestamp']) // Índice para consultas por incidencia y tiempo
export class Metric {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  incidenciaId: string;

  @ManyToOne(() => Incidencia)
  @JoinColumn({ name: 'incidenciaId' })
  incidencia: Incidencia;

  @Column('timestamp')
  timestamp: Date;

  // Métricas de transacciones
  @Column('decimal', { precision: 10, scale: 2 })
  transaccionesExitosas: number;

  @Column('decimal', { precision: 10, scale: 2 })
  transaccionesConError: number;

  @Column('decimal', { precision: 10, scale: 2 })
  transaccionesTotal: number;

  // Métricas de rendimiento
  @Column('decimal', { precision: 10, scale: 3 })
  tiempoRespuestaPromedio: number; // en segundos

  @Column('decimal', { precision: 5, scale: 2 })
  porcentajeExito: number;

  @Column('decimal', { precision: 5, scale: 2 })
  porcentajeError: number;

  // Información adicional
  @Column()
  canalId: number;

  @Column()
  sistemaAfectado: string;

  @Column('timestamp', { default: () => 'CURRENT_TIMESTAMP' })
  fechaCreacion: Date;
}
