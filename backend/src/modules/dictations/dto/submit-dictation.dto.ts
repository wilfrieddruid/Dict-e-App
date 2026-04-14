// src/modules/dictations/dto/submit-dictation.dto.ts
import { IsString, IsInt, IsNumber, Min, Max, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SubmitDictationDto {
  @ApiProperty({ 
    example: 'Le chat dort sur le canapé.',
    description: 'Texte saisi par l\'utilisateur'
  })
  @IsString()
  userText: string;

  @ApiProperty({ 
    example: 45,
    description: 'Temps de saisie en secondes'
  })
  @IsInt()
  @Min(1)
  timeTakenSeconds: number;

  @ApiProperty({ 
    example: 0,
    description: 'Nombre d\'indices utilisés (0 à 3)'
  })
  @IsInt()
  @Min(0)
  @Max(3)
  hintsUsed: number;

  @ApiProperty({ 
    example: 1.0,
    description: 'Vitesse TTS utilisée'
  })
  @IsNumber()
  @IsOptional()
  ttsSpeedUsed?: number;
}