import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { PlaylistsService } from './playlists.service';
import { CreatePlaylistDto } from './dto/create-playlist.dto';
import { UpdatePlaylistDto } from './dto/update-playlist.dto';
import { AddSongDto } from './dto/add-song.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Playlists')
@Controller('playlists')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PlaylistsController {
  private readonly logger = new Logger(PlaylistsController.name);

  constructor(private playlistsService: PlaylistsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar playlists do usuário' })
  @ApiResponse({ status: 200, description: 'Lista de playlists retornada' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async findAll(@CurrentUser() user: any) {
    this.logger.log(`Listando playlists do usuário ${user.userId}`);
    return this.playlistsService.findAllByUser(user.userId);
  }

  @Post()
  @ApiOperation({ summary: 'Criar nova playlist' })
  @ApiResponse({ status: 201, description: 'Playlist criada com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async create(@CurrentUser() user: any, @Body() createPlaylistDto: CreatePlaylistDto) {
    this.logger.log(`Criando playlist para usuário ${user.userId}`);
    return this.playlistsService.create(user.userId, createPlaylistDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter detalhes de uma playlist' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Detalhes da playlist retornados' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 403, description: 'Acesso negado' })
  @ApiResponse({ status: 404, description: 'Playlist não encontrada' })
  async findOne(@Param('id') id: string, @CurrentUser() user: any) {
    this.logger.log(`Buscando playlist ${id}`);
    return this.playlistsService.findOne(id, user.userId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Atualizar playlist' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Playlist atualizada com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 403, description: 'Acesso negado' })
  @ApiResponse({ status: 404, description: 'Playlist não encontrada' })
  async update(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updatePlaylistDto: UpdatePlaylistDto,
  ) {
    this.logger.log(`Atualizando playlist ${id}`);
    return this.playlistsService.update(id, user.userId, updatePlaylistDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Deletar playlist' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Playlist deletada com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 403, description: 'Acesso negado' })
  @ApiResponse({ status: 404, description: 'Playlist não encontrada' })
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    this.logger.log(`Deletando playlist ${id}`);
    return this.playlistsService.remove(id, user.userId);
  }

  @Post(':id/songs')
  @ApiOperation({ summary: 'Adicionar música à playlist' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Música adicionada com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 403, description: 'Acesso negado' })
  @ApiResponse({ status: 404, description: 'Playlist ou música não encontrada' })
  @ApiResponse({ status: 409, description: 'Música já está na playlist' })
  async addSong(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() addSongDto: AddSongDto,
  ) {
    this.logger.log(`Adicionando música ${addSongDto.songId} à playlist ${id}`);
    return this.playlistsService.addSong(id, addSongDto.songId, user.userId);
  }

  @Delete(':id/songs/:songId')
  @ApiOperation({ summary: 'Remover música da playlist' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiParam({ name: 'songId', type: 'string' })
  @ApiResponse({ status: 200, description: 'Música removida com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 403, description: 'Acesso negado' })
  @ApiResponse({ status: 404, description: 'Playlist ou música não encontrada' })
  async removeSong(
    @Param('id') id: string,
    @Param('songId') songId: string,
    @CurrentUser() user: any,
  ) {
    this.logger.log(`Removendo música ${songId} da playlist ${id}`);
    return this.playlistsService.removeSong(id, songId, user.userId);
  }
}
