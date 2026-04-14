// src/modules/dictations/dictations.controller.ts
import {
  Controller, Get, Post, Body,
  Param, Query, UseGuards,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation,
  ApiBearerAuth, ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { DictationsService } from './dictations.service';
import { SubmitDictationDto } from './dto/submit-dictation.dto';

@ApiTags('Dictées')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dictations')
export class DictationsController {
  constructor(private dictationsService: DictationsService) {}

  @Get()
  @ApiOperation({ summary: 'Liste des dictées' })
  @ApiQuery({ name: 'levelId',    required: false })
  @ApiQuery({ name: 'difficulty', required: false })
  findAll(
    @Query('levelId')    levelId?: string,
    @Query('difficulty') difficulty?: string,
  ) {
    return this.dictationsService.findAll({ levelId, difficulty });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Détail d\'une dictée' })
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.dictationsService.findOne(id, user.userId);
  }

  @Post(':id/submit')
  @ApiOperation({ summary: 'Soumettre une réponse' })
  submit(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() dto: SubmitDictationDto,
  ) {
    return this.dictationsService.submit(id, user.userId, dto);
  }

  @Get(':id/hint/:hintNumber')
  @ApiOperation({ summary: 'Obtenir un indice' })
  getHint(
    @Param('id') id: string,
    @Param('hintNumber') hintNumber: number,
  ) {
    return this.dictationsService.getHint(id, +hintNumber);
  }
}