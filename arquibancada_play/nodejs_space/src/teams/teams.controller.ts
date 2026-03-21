import { Controller, Get, Param, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { TeamsService } from './teams.service';

@ApiTags('Torcidas')
@Controller('teams')
export class TeamsController {
  private readonly logger = new Logger(TeamsController.name);

  constructor(private teamsService: TeamsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todas as torcidas' })
  @ApiResponse({ status: 200, description: 'Lista de torcidas retornada' })
  async findAll() {
    this.logger.log('Listando todas as torcidas');
    return this.teamsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter detalhes de uma torcida' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Detalhes da torcida retornados' })
  @ApiResponse({ status: 404, description: 'Torcida não encontrada' })
  async findOne(@Param('id') id: string) {
    this.logger.log(`Buscando torcida: ${id}`);
    return this.teamsService.findOne(id);
  }

  @Get(':id/songs')
  @ApiOperation({ summary: 'Listar músicas de uma torcida' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Lista de músicas retornada' })
  @ApiResponse({ status: 404, description: 'Torcida não encontrada' })
  async getTeamSongs(@Param('id') id: string) {
    this.logger.log(`Listando músicas da torcida: ${id}`);
    return this.teamsService.getTeamSongs(id);
  }

  @Get(':id/directors')
  @ApiOperation({ summary: 'Listar diretoria de uma torcida' })
  @ApiParam({ name: 'id', type: 'string' })
  @ApiResponse({ status: 200, description: 'Lista de diretores retornada' })
  @ApiResponse({ status: 404, description: 'Torcida não encontrada' })
  async getTeamDirectors(@Param('id') id: string) {
    this.logger.log(`Listando diretoria da torcida: ${id}`);
    return this.teamsService.getTeamDirectors(id);
  }
}
