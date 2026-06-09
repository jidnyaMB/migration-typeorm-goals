import { DynamicModule, Module } from '@nestjs/common';
import { Container } from 'typedi';
import { DataSource } from 'typeorm';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ServiceClass = new (...args: any[]) => any;

@Module({})
export class TypediModule {
  static forFeature(services: ServiceClass[]): DynamicModule {
    const providers = services.map((ServiceClass) => ({
      provide: ServiceClass,
      // Inject DataSource to ensure NestJS waits for DatabaseModule's async
      // factory (which registers all repos into TypeDI) before resolving services.
      inject: [DataSource],
      useFactory: (_dataSource: DataSource) => Container.get(ServiceClass),
    }));

    return {
      module: TypediModule,
      providers,
      exports: providers,
    };
  }
}
