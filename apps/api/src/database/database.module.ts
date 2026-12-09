import { DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EntityClassOrSchema } from '@nestjs/typeorm/dist/interfaces/entity-class-or-schema.type';

export function optionalTypeOrmFeature(
  entities: EntityClassOrSchema[],
): DynamicModule[] {
  return process.env.DATABASE_URL ? [TypeOrmModule.forFeature(entities)] : [];
}

@Module({})
export class DatabaseModule {
  static forRoot(): DynamicModule {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      if (process.env.NODE_ENV !== 'test' && !process.env.JEST_WORKER_ID) {
        throw new Error(
          'DATABASE_URL is required to start LabOdc API with PostgreSQL + TypeORM.',
        );
      }
      return {
        module: DatabaseModule,
      };
    }

    return {
      module: DatabaseModule,
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          url: databaseUrl,
          autoLoadEntities: true,
          synchronize: process.env.DB_SYNCHRONIZE !== 'false',
          logging: process.env.DB_LOGGING === 'true',
        }),
      ],
      exports: [TypeOrmModule],
    };
  }
}
