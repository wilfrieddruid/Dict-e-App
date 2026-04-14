// src/modules/auth/dto/register.dto.ts
import { 
  IsEmail, 
  IsString, 
  MinLength, 
  MaxLength, 
  Matches 
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'jean@example.com' })
  @IsEmail({}, { message: 'Email invalide' })
  email: string;

  @ApiProperty({ example: 'jean_dupont' })
  @IsString()
  @MinLength(3, { message: 'Username trop court (min 3 caractères)' })
  @MaxLength(50, { message: 'Username trop long (max 50 caractères)' })
  @Matches(/^[a-zA-Z0-9_]+$/, { 
    message: 'Username : lettres, chiffres et _ uniquement' 
  })
  username: string;

  @ApiProperty({ example: 'MonMotDePasse123!' })
  @IsString()
  @MinLength(8, { message: 'Mot de passe trop court (min 8 caractères)' })
  @MaxLength(100)
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    { message: 'Le mot de passe doit contenir minuscule, majuscule et chiffre' }
  )
  password: string;
}