import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { faker } from '@faker-js/faker';
import { Incidencia } from '../entities/incidencia.entity';


@Injectable()
export class IncidenciaSeed {
  constructor(
    @InjectRepository(Incidencia)
    private incidenciaRepository: Repository<Incidencia>,
  ) { }

  // Datos predefinidos para mayor realismo
  private readonly severidades = ['Critica', 'Alta', 'Media', 'Baja', 'Informativa'];

  private readonly canales = [
    { id: 1, nombre: 'Portal Web' },
    { id: 2, nombre: 'Aplicación Móvil' },
    { id: 3, nombre: 'Call Center' },
    { id: 4, nombre: 'Email' },
    { id: 5, nombre: 'Chat' },
    { id: 6, nombre: 'Redes Sociales' },
    { id: 7, nombre: 'WhatsApp Business' },
  ];

  private readonly businessUnits = [
    { id: 1, nombre: 'Banca Digital' },
    { id: 2, nombre: 'Banca Empresarial' },
    { id: 3, nombre: 'Tarjetas de Crédito' },
    { id: 4, nombre: 'Seguros' },
    { id: 5, nombre: 'Inversiones' },
    { id: 6, nombre: 'Créditos Hipotecarios' },
    { id: 7, nombre: 'Banca Personal' },
    { id: 8, nombre: 'Cajeros Automáticos' },
  ];

  private readonly sistemas = [
    'Sistema Core Bancario',
    'Plataforma Digital',
    'API Gateway',
    'Sistema de Pagos',
    'Módulo de Seguridad',
    'Base de Datos Principal',
    'Sistema de Notificaciones',
    'Servicio de Autenticación',
    'Sistema de Reportes',
    'Plataforma Mobile',
  ];

  private readonly tiposIncidencia = [
    'Error de conectividad',
    'Fallo en transacción',
    'Problema de autenticación',
    'Lentitud del sistema',
    'Error de validación',
    'Caída del servicio',
    'Problema de integración',
    'Error de base de datos',
    'Fallo de seguridad',
    'Problema de interfaz',
    'Error de configuración',
    'Timeout de conexión',
  ];

  async run(count: number = 500) {
    console.log(`🚀 Iniciando seed de ${count} incidencias...`);

    // Verificar si ya existen datos
    const existingIncidencias = await this.incidenciaRepository.count();
    if (existingIncidencias > 0) {
      console.log(`⚠️  Ya existen ${existingIncidencias} incidencias. Limpiando tabla...`);
      await this.incidenciaRepository.clear();
    }

    const incidencias : Partial<Incidencia>[] = [];
    const foliosUsados = new Set<string>();

    for (let i = 0; i < count; i++) {
      // Generar folio único
      let folio: string;
      do {
        folio = this.generateFolio();
      } while (foliosUsados.has(folio));
      foliosUsados.add(folio);

      // Seleccionar datos aleatorios
      const canal = faker.helpers.arrayElement(this.canales);
      const bu = faker.helpers.arrayElement(this.businessUnits);
      const tipoIncidencia = faker.helpers.arrayElement(this.tiposIncidencia);
      const sistema = faker.helpers.arrayElement(this.sistemas);

      // Generar fechas de impacto lógicas
      const impactoInicio = faker.date.between({
        from: new Date(2024, 0, 1), // Enero 2024
        to: new Date(), // Ahora
      });

      // El fin del impacto puede ser después del inicio o null si aún está activo
      const impactoFin = faker.datatype.boolean(0.7)
        ? faker.date.between({
          from: impactoInicio,
          to: new Date(impactoInicio.getTime() + (24 * 60 * 60 * 1000 * 30)), // Máximo 30 días después
        })
        : faker.date.between({
          from: impactoInicio,
          to: new Date(impactoInicio.getTime() + (60 * 60 * 1000 * 8)), // Máximo 8 horas después
        });

      const incidencia = {
        folio,
        titulo: `${tipoIncidencia} en ${sistema}`,
        descripcion: this.generateDescripcion(tipoIncidencia, sistema, canal.nombre),
        severidadExterna: faker.helpers.arrayElement(this.severidades),
        canalCfsId: canal.id,
        canalCfsNombre: canal.nombre,
        buId: bu.id,
        buNombre: bu.nombre,
        impactoInicio,
        impactoFin,
        fuenteSistema: sistema,
        fuenteVersion: this.generateVersion(),
        fuenteUltimaActualizacion: faker.date.recent({ days: 30 }).toISOString(),
      };

      incidencias.push(incidencia);
    }

    // Insertar en lotes para mejor rendimiento
    const batchSize = 50;
    let insertedCount = 0;

    for (let i = 0; i < incidencias.length; i += batchSize) {
      const batch = incidencias.slice(i, i + batchSize);

      try {
        const incidenciaEntities = this.incidenciaRepository.create(batch);
        await this.incidenciaRepository.save(incidenciaEntities);
        insertedCount += batch.length;

        // Mostrar progreso
        const progress = Math.round((insertedCount / count) * 100);
        console.log(`📊 Progreso: ${insertedCount}/${count} (${progress}%)`);

      } catch (error) {
        console.error(`❌ Error insertando lote ${i}-${i + batchSize}:`, error);
      }
    }

    console.log(`✅ Seed completado: ${insertedCount} incidencias creadas`);

    // Mostrar estadísticas
    await this.showStatistics();
  }

  private generateFolio(): string {
    const prefix = 'INC';
    const year = new Date().getFullYear();
    const number = faker.number.int({ min: 100000, max: 999999 });
    return `${prefix}-${year}-${number}`;
  }

  private generateVersion(): string {
    const major = faker.number.int({ min: 1, max: 5 });
    const minor = faker.number.int({ min: 0, max: 20 });
    const patch = faker.number.int({ min: 0, max: 50 });
    return `${major}.${minor}.${patch}`;
  }

  private generateDescripcion(tipo: string, sistema: string, canal: string): string {
    const descripciones = [
      `Se reporta ${tipo.toLowerCase()} en el ${sistema} a través del canal ${canal}. Los usuarios experimentan dificultades para completar sus operaciones.`,
      `Incidencia identificada en ${sistema}: ${tipo.toLowerCase()}. Impacta a usuarios que acceden vía ${canal}. Se requiere atención inmediata.`,
      `Fallo detectado en ${sistema} reportado por canal ${canal}. ${tipo} afecta la operatividad normal del servicio.`,
      `${tipo} registrado en ${sistema}. Los clientes que utilizan ${canal} reportan inconvenientes en el proceso.`,
      `Se ha identificado un ${tipo.toLowerCase()} en el ${sistema}, afectando específicamente a usuarios del canal ${canal}.`,
    ];

    return faker.helpers.arrayElement(descripciones);
  }

  private async showStatistics() {
    const total = await this.incidenciaRepository.count();

    console.log('\n📈 Estadísticas generadas:');
    console.log(`Total de incidencias: ${total}`);

    // Estadísticas por severidad
    for (const severidad of this.severidades) {
      const count = await this.incidenciaRepository.count({
        where: { severidadExterna: severidad }
      });
      console.log(`  • ${severidad}: ${count}`);
    }
  }

  // Método adicional para limpiar todas las incidencias
  async clear() {
    console.log('🧹 Limpiando tabla de incidencias...');
    await this.incidenciaRepository.clear();
    console.log('✅ Tabla limpiada');
  }
}

