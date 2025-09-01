import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Incidencia } from '../../incidencias/entities/incidencia.entity';

@Entity('baseline_metrics')
@Index(['incidenciaId', 'fecha', 'hora', 'canalId', 'sistemaAfectado'], { unique: true })
@Index(['incidenciaId'])
@Index(['fecha'])
@Index(['canalId'])
@Index(['sistemaAfectado'])
@Index(['hora'])
@Index(['buId'])
export class BaselineMetric {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Relación con la incidencia para la cual se genera este baseline
  @ManyToOne(() => Incidencia)
  @JoinColumn({ name: 'incidenciaId' })
  incidencia: Incidencia;

  @Column('uuid')
  incidenciaId: string;

  @Column('date')
  fecha: Date;

  @Column('time')
  hora: string; // HH:mm format para facilitar comparaciones por hora

  @Column()
  canalId: number;

  @Column()
  sistemaAfectado: string;

  // Métricas de transacciones
  @Column('decimal', { precision: 12, scale: 2 })
  transaccionesExitosas: number;

  @Column('decimal', { precision: 12, scale: 2 })
  transaccionesConError: number;

  @Column('decimal', { precision: 12, scale: 2 })
  transaccionesTotal: number;

  // Métricas de rendimiento
  @Column('decimal', { precision: 8, scale: 3 })
  tiempoRespuestaPromedio: number;

  @Column('decimal', { precision: 8, scale: 3 })
  tiempoRespuestaP95: number;

  @Column('decimal', { precision: 8, scale: 3 })
  tiempoRespuestaP99: number;

  // Porcentajes calculados
  @Column('decimal', { precision: 5, scale: 2 })
  porcentajeExito: number;

  @Column('decimal', { precision: 5, scale: 2 })
  porcentajeError: number;

  // Métricas adicionales de operación normal
  @Column('decimal', { precision: 8, scale: 2 })
  cpuUtilization: number;

  @Column('decimal', { precision: 8, scale: 2 })
  memoryUtilization: number;

  @Column('decimal', { precision: 8, scale: 2 })
  diskUtilization: number;

  // Información de contexto
  @Column({
    type: 'enum',
    enum: ['weekday', 'weekend', 'holiday'],
    default: 'weekday'
  })
  tipoDia: string;

  @Column({
    type: 'enum',
    enum: ['peak', 'normal', 'low'],
    default: 'normal'
  })
  cargaOperacional: string;

  // Información de business unit
  @Column()
  buId: number;

  @CreateDateColumn()
  createdAt: Date;
}
