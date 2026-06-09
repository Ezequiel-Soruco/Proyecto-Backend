import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MetasAhorroService } from './metas-ahorro.service';
import { MetasAhorroController } from './metas-ahorro.controller';
import { MetaAhorro } from './entities/meta-ahorro.entity';

@Module({
    imports: [TypeOrmModule.forFeature([MetaAhorro])],
    controllers: [MetasAhorroController],
    providers: [MetasAhorroService],
})
export class MetasAhorroModule { }
