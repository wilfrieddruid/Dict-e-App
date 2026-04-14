// src/modules/users/dto/update-profile.dto.ts
import {
  IsString, IsOptional,
  MinLength, MaxLength, Matches,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'jean_dupont' })
  @IsString()
  @IsOptional()
  @MinLength(3,  { message: 'Username trop court (min 3 caractères)' })
  @MaxLength(50, { message: 'Username trop long (max 50 caractères)' })
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'Username : lettres, chiffres et _ uniquement',
  })
  username?: string;

  @ApiPropertyOptional({ example: 'fr' })
  @IsString()
  @IsOptional()
  @Matches(/^[a-z]{2}$/, {
    message: 'Langue invalide (ex: fr, en)',
  })
  preferredLanguage?: string;
}