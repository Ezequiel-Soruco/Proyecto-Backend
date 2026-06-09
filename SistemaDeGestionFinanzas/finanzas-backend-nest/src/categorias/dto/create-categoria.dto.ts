import { IsString, IsNotEmpty, IsEnum, IsHexColor, IsOptional } from 'class-validator';

export class CreateCategoriaDto {
    @IsString()
    @IsNotEmpty()
    nombre_categoria: string;

    @IsEnum(['ingreso', 'gasto'])
    @IsNotEmpty()
    tipo_categoria: string;

    @IsHexColor()
    @IsOptional()
    color_hex_categoria?: string;
}
