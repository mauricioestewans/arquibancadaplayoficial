import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TeamsService {
  private readonly logger = new Logger(TeamsService.name);

  constructor(private prisma: PrismaService) {}

  async findAll() {
    try {
      return await this.prisma.team.findMany({
        select: {
          id: true,
          name: true,
          city: true,
          state: true,
          shield_url: true,
        },
      });
    } catch (error) {
      this.logger.error('Erro ao buscar torcidas', error);
      throw error;
    }
  }

  async findOne(id: string) {
    try {
      const team = await this.prisma.team.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          city: true,
          state: true,
          shield_url: true,
          description: true,
          history: true,
          mission: true,
          foundation_year: true,
          members_count: true,
        },
      });

      if (!team) {
        throw new NotFoundException('Torcida não encontrada');
      }

      return team;
    } catch (error) {
      this.logger.error(`Erro ao buscar torcida ${id}`, error);
      throw error;
    }
  }

  async getTeamSongs(id: string) {
    try {
      const team = await this.prisma.team.findUnique({ where: { id } });

      if (!team) {
        throw new NotFoundException('Torcida não encontrada');
      }

      return await this.prisma.song.findMany({
        where: { team_id: id },
        select: {
          id: true,
          title: true,
          artist: true,
          composer: true,
          duration: true,
          audio_url: true,
          cover_url: true,
          plays_count: true,
        },
        orderBy: { created_at: 'desc' },
      });
    } catch (error) {
      this.logger.error(`Erro ao buscar músicas da torcida ${id}`, error);
      throw error;
    }
  }

  async getTeamDirectors(id: string) {
    try {
      const team = await this.prisma.team.findUnique({ where: { id } });

      if (!team) {
        throw new NotFoundException('Torcida não encontrada');
      }

      return await this.prisma.director.findMany({
        where: { team_id: id },
        select: {
          id: true,
          name: true,
          position: true,
          order: true,
        },
        orderBy: { order: 'asc' },
      });
    } catch (error) {
      this.logger.error(`Erro ao buscar diretoria da torcida ${id}`, error);
      throw error;
    }
  }
}
