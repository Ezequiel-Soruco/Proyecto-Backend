import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { Sesion } from './entities/sesion.entity';
import { AuditoriaAcceso } from './entities/auditoria-acceso.entity';
import { TokenRecuperacion } from './entities/token-recuperacion.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { JwtStrategy, JWT_SECRET } from './jwt.strategy';

@Module({
  imports: [
    TypeOrmModule.forFeature([Sesion, AuditoriaAcceso, TokenRecuperacion, Usuario]),
    PassportModule,
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: '8h' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [JwtModule],
})
export class AuthModule { }
