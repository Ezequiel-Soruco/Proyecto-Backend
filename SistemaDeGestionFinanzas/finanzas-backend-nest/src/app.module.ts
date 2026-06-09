import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RolesModule } from './roles/roles.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { AuthModule } from './auth/auth.module';
import { CategoriasModule } from './categorias/categorias.module';
import { CuentasModule } from './cuentas/cuentas.module';
import { TransaccionesModule } from './transacciones/transacciones.module';
import { TransferenciasModule } from './transferencias/transferencias.module';
import { ReportesModule } from './reportes/reportes.module';
import { PresupuestosModule } from './presupuestos/presupuestos.module';
import { MetasAhorroModule } from './metas-ahorro/metas-ahorro.module';
import { AuditoriaCambiosModule } from './auditoria-cambios/auditoria-cambios.module';
import { AgenteModule } from './agente/agente.module';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AuditInterceptor } from './common/audit.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: '127.0.0.1',
      port: 3307,
      username: 'root',
      password: '',
      database: 'finanzas',
      autoLoadEntities: true,
      synchronize: true,
    }),
    RolesModule,
    UsuariosModule,
    AuthModule,
    CategoriasModule,
    CuentasModule,
    TransaccionesModule,
    TransferenciasModule,
    ReportesModule,
    PresupuestosModule,
    MetasAhorroModule,
    AuditoriaCambiosModule,
    AgenteModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    }
  ],
})
export class AppModule { }
