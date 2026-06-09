import { IsString, IsNotEmpty, IsEmail, MinLength, Matches } from 'class-validator';

export class RegisterUsuarioDto {
    @IsString()
    @IsNotEmpty()
    nombres_usuario: string;

    @IsString()
    @IsNotEmpty()
    apellidos_usuario: string;

    @IsEmail()
    @IsNotEmpty()
    correo_electronico: string;

    @IsString()
    @IsNotEmpty()
    nombre_usuario: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
    // Esta expresión regular la usaremos de base pero la validación real la haremos en el servicio
    contrasena: string;
}
