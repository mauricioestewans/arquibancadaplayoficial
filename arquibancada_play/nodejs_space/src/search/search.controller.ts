import { Controller, Get, Query, UseGuards, Logger, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('Busca')
@Controller('search')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SearchController {
  private readonly logger = new Logger(SearchController.name);

  constructor(private searchService: SearchService) {}

  @Get()
  @ApiOperation({ summary: 'Buscar músicas' })
  @ApiQuery({ name: 'q', type: 'string', description: 'Termo de busca' })
  @ApiResponse({ status: 200, description: 'Resultados da busca retornados' })
  @ApiResponse({ status: 400, description: 'Parâmetro de busca obrigatório' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async search(@Query('q') query: string) {
    if (!query) {
      throw new BadRequestException('Parâmetro de busca "q" é obrigatório');
    }

    this.logger.log(`Buscando: ${query}`);
    return this.searchService.search(query);
  }
}
