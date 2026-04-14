// src/modules/levels/levels.controller.ts
import {
  Controller, Get, Post,
  Param, UseGuards,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation, ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { LevelsService } from './levels.service';

@ApiTags('🏆 Niveaux')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('levels')
export class LevelsController {
  constructor(private levelsService: LevelsService) {}

  @Get()
  @ApiOperation({ summary: 'Tous les niveaux avec ma progression' })
  findAll(@CurrentUser() user: any) {
    return this.levelsService.findAll(user.userId);
  }

  @Get('me/progress')
  @ApiOperation({ summary: 'Ma progression globale' })
  getMyProgress(@CurrentUser() user: any) {
    return this.levelsService.getMyProgress(user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Détail d\'un niveau' })
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.levelsService.findOne(id, user.userId);
  }

  @Get(':id/dictations')
  @ApiOperation({ summary: 'Dictées d\'un niveau + ma progression' })
  findDictations(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.levelsService.findDictations(id, user.userId);
  }

  @Post(':id/claim-reward')
  @ApiOperation({ summary: 'Réclamer la récompense d\'un niveau complété' })
  claimReward(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.levelsService.claimReward(id, user.userId);
  }
}