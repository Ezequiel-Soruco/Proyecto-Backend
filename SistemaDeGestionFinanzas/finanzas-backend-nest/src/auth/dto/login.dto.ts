import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class LoginDto {
    @IsString()
    @IsNotEmpty()
    usuario: string;

    @IsString()
    @IsNotEmpty()
    contrasena: string;

    @IsString()
    @IsOptional()
    captchaToken?: string;
}
