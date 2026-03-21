import { Controller, Get, Post, Delete, Param, Body, UseGuards, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { FavoritesService } from './favorites.service';
import { AddFavoriteDto } from './dto/add-favorite.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Favoritos')
@Controller('favorites')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FavoritesController {
  private readonly logger = new Logger(FavoritesController.name);

  constructor(private favoritesService: FavoritesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar favoritos do usuário' })
  @ApiResponse({ status: 200, description: 'Lista de favoritos retornada' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async findAll(@CurrentUser() user: any) {
    this.logger.log(`Listando favoritos do usuário ${user.userId}`);
    return this.favoritesService.findAll(user.userId);
  }

  @Post()
  @ApiOperation({ summary: 'Adicionar música aos favoritos' })
  @ApiResponse({ status: 200, description: 'Favorito adicionado com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 404, description: 'Música não encontrada' })
  @ApiResponse({ status: 409, description: 'Música já está nos favoritos' })
  async addFavorite(@CurrentUser() user: any, @Body() addFavoriteDto: AddFavoriteDto) {
    this.logger.log(`Adicionando favorito ${addFavoriteDto.songId} para usuário ${user.userId}`);
    return this.favoritesService.addFavorite(user.userId, addFavoriteDto.songId);
  }

  @Delete(':songId')
  @ApiOperation({ summary: 'Remover música dos favoritos' })
  @ApiParam({ name: 'songId', type: 'string' })
  @ApiResponse({ status: 200, description: 'Favorito removido com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 404, description: 'Favorito não encontrado' })
  async removeFavorite(@CurrentUser() user: any, @Param('songId') songId: string) {
    this.logger.log(`Removendo favorito ${songId} para usuário ${user.userId}`);
    return this.favoritesService.removeFavorite(user.userId, songId);
  }

  @Get('check/:songId')
  @ApiOperation({ summary: 'Verificar se música está nos favoritos' })
  @ApiParam({ name: 'songId', type: 'string' })
  @ApiResponse({ status: 200, description: 'Status do favorito retornado' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async checkFavorite(@CurrentUser() user: any, @Param('songId') songId: string) {
    return this.favoritesService.checkFavorite(user.userId, songId);
  }
}
