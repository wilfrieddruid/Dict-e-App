// src/modules/users/dto/update-avatar.dto.ts
import { IsString, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateAvatarDto {
  @ApiProperty({ 
    example: 'https://example.com/avatar.png',
    description: 'URL de l\'avatar'
  })
  @IsString()
  @IsUrl({}, { message: 'URL invalide' })
  avatarUrl: string;
}