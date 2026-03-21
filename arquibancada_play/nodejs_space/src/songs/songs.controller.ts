import { Controller, Get, Post, Param, Query, UseGuards, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { SongsService } from './songs.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Músicas')
@Controller('songs')
export class SongsController {
  private readonly logger = new Logger(SongsController.name);

  constructor(private songsService: SongsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar músicas' })
  @ApiQuery({ name: 'teamId', required: false, type: 'string' })
  @ApiQuery({ name: 'limit', required: false, type: 'number' })
  @ApiQuery({ name: 'offset', required: false, type: 'number' })
  @ApiQuery({ name: 'search', required: false, type: 'string' })
  @ApiResponse({ status: 200, description: 'Lista de músicas retornada' })
  async findAll(
    @Query('teamId') teamId?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
    @Query('search') search?: string,
  ) {
    this.logger.log('Listando músicas');
    return this.songsService.findAll(
      teamId,
      limit ? parseInt(limit) : 50,
      offset ? parseInt(offset) : 0,
      search,
    );
  }

  @Get('top')
  @ApiOperation({ summary: 'Listar top músicas mais tocadas' })
  @ApiQuery({ name: 'limit', required: false, type: 'number' })
  @ApiResponse({ status: 200, description: 'Top músicas retornadas' })
  async getTopSongs(@Query('limit') limit?: string) {
    this.logger.log('Buscando top músicas');
    return this.songsService.getTopSongs(limit ? parseInt(limit) : 10);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter detalhes de uma música' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Detalhes da música retornados' })
  @ApiResponse({ status: 404, description: 'Música não encontrada' })
  async findOne(@Param('id') id: string) {
    this.logger.log(`Buscando música: ${id}`);
    return this.songsService.findOne(id);
  }

  @Post(':id/play')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Registrar reprodução de uma música' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Reprodução registrada' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 404, description: 'Música não encontrada' })
  async registerPlay(@Param('id') id: string, @CurrentUser() user: any) {
    this.logger.log(`Registrando reprodução da música ${id} pelo usuário ${user.userId}`);
    return this.songsService.registerPlay(id, user.userId);
  }
}
