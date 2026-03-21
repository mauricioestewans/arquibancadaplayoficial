import { Controller, Get, UseGuards, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { HomeService } from './home.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('Home')
@Controller('home')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class HomeController {
  private readonly logger = new Logger(HomeController.name);

  constructor(private homeService: HomeService) {}

  @Get()
  @ApiOperation({ summary: 'Obter dados da tela inicial' })
  @ApiResponse({ status: 200, description: 'Dados da home retornados' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async getHomeData() {
    this.logger.log('Buscando dados da home');
    return this.homeService.getHomeData();
  }
}
