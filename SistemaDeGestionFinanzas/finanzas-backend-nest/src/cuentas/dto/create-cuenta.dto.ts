import { IsString, IsNotEmpty, IsEnum, IsNumber, IsOptional } from 'class-validator';

export class CreateCuentaDto {
    @IsString()
    @IsNotEmpty()
    nombre_cuenta: string;

    @IsEnum(['banco', 'caja', 'otro', 'ahorro', 'corriente'])
    @IsNotEmpty()
    tipo_cuenta: string;

    @IsString()
    @IsOptional()
    codigo_moneda?: string;

    @IsNumber()
    saldo_inicial_cuenta: number;
}
