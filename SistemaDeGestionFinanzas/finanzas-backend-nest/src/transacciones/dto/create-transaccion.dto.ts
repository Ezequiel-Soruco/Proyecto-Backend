import { IsString, IsNotEmpty, IsEnum, IsNumber, IsPositive, IsOptional, IsDateString } from 'class-validator';

export class CreateTransaccionDto {
    @IsNumber()
    @IsPositive()
    id_cuenta: number;

    @IsNumber()
    @IsPositive()
    id_categoria: number;

    @IsString()
    @IsOptional()
    referencia_transaccion?: string; // Si no se provee, la generamos

    @IsNumber()
    @IsOptional()
    id_usuario_registro?: number; // Para demo

    @IsDateString()
    @IsNotEmpty()
    fecha_transaccion: string;

    @IsString()
    @IsOptional()
    descripcion_transaccion?: string;

    @IsNumber()
    @IsPositive()
    monto_transaccion: number;

    @IsEnum(['ingreso', 'gasto'])
    @IsNotEmpty()
    tipo_transaccion: string;
}
