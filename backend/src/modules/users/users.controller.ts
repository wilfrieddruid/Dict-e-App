// src/modules/users/users.controller.ts
import {
  Controller, Get, Put, Patch,
  Body, Param, Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation,
  ApiBearerAuth, ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateAvatarDto } from './dto/update-avatar.dto';

@ApiTags('👤 Utilisateurs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Mon profil complet' })
  getMe(@CurrentUser() user: any) {
    return this.usersService.getMe(user.userId);
  }

  @Put('me')
  @ApiOperation({ summary: 'Modifier mon profil' })
  updateMe(
    @CurrentUser() user: any,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateMe(user.userId, dto);
  }

  @Patch('me/avatar')
  @ApiOperation({ summary: 'Changer mon avatar' })
  updateAvatar(
    @CurrentUser() user: any,
    @Body() dto: UpdateAvatarDto,
  ) {
    return this.usersService.updateAvatar(user.userId, dto);
  }

  @Get('me/statistics')
  @ApiOperation({ summary: 'Mes statistiques détaillées' })
  getMyStatistics(@CurrentUser() user: any) {
    return this.usersService.getMyStatistics(user.userId);
  }

  @Get('me/history')
  @ApiOperation({ summary: 'Mon historique de dictées' })
  @ApiQuery({ name: 'page',  required: false, example: 1  })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  getMyHistory(
    @CurrentUser() user: any,
    @Query('page')  page  = '1',
    @Query('limit') limit = '20',
  ) {
    return this.usersService.getMyHistory(
      user.userId,
      parseInt(page),
      parseInt(limit),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Profil public d\'un utilisateur' })
  getPublicProfile(@Param('id') id: string) {
    return this.usersService.getPublicProfile(id);
  }
}