import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SongsService {
  private readonly logger = new Logger(SongsService.name);

  constructor(private prisma: PrismaService) {}

  async findAll(teamId?: string, limit = 50, offset = 0, search?: string) {
    try {
      const where: any = {};
      
      if (teamId) {
        where.team_id = teamId;
      }

      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { artist: { contains: search, mode: 'insensitive' } },
          { composer: { contains: search, mode: 'insensitive' } },
        ];
      }

      const [songs, total] = await Promise.all([
        this.prisma.song.findMany({
          where,
          select: {
            id: true,
            title: true,
            artist: true,
            composer: true,
            duration: true,
            audio_url: true,
            cover_url: true,
            youtube_url: true,
            plays_count: true,
            team: {
              select: {
                id: true,
                name: true,
                shield_url: true,
              },
            },
          },
          orderBy: { created_at: 'desc' },
          take: limit,
          skip: offset,
        }),
        this.prisma.song.count({ where }),
      ]);

      return { songs, total };
    } catch (error) {
      this.logger.error('Erro ao buscar músicas', error);
      throw error;
    }
  }

  async findOne(id: string) {
    try {
      const song = await this.prisma.song.findUnique({
        where: { id },
        select: {
          id: true,
          title: true,
          artist: true,
          composer: true,
          duration: true,
          audio_url: true,
          cover_url: true,
          youtube_url: true,
          plays_count: true,
          team: {
            select: {
              id: true,
              name: true,
              city: true,
              state: true,
              shield_url: true,
            },
          },
        },
      });

      if (!song) {
        throw new NotFoundException('Música não encontrada');
      }

      return song;
    } catch (error) {
      this.logger.error(`Erro ao buscar música ${id}`, error);
      throw error;
    }
  }

  async registerPlay(songId: string, userId: string) {
    try {
      const song = await this.prisma.song.findUnique({ where: { id: songId } });

      if (!song) {
        throw new NotFoundException('Música não encontrada');
      }

      await Promise.all([
        this.prisma.song.update({
          where: { id: songId },
          data: { plays_count: { increment: 1 } },
        }),
        this.prisma.play_history.create({
          data: {
            user_id: userId,
            song_id: songId,
          },
        }),
      ]);

      return { success: true };
    } catch (error) {
      this.logger.error(`Erro ao registrar reprodução da música ${songId}`, error);
      throw error;
    }
  }

  async getTopSongs(limit = 10) {
    try {
      const songs = await this.prisma.song.findMany({
        select: {
          id: true,
          title: true,
          artist: true,
          composer: true,
          duration: true,
          audio_url: true,
          cover_url: true,
          youtube_url: true,
          plays_count: true,
          team: {
            select: {
              id: true,
              name: true,
              shield_url: true,
            },
          },
        },
        orderBy: { plays_count: 'desc' },
        take: limit,
      });

      return songs.map(song => ({
        song,
        playsCount: song.plays_count,
      }));
    } catch (error) {
      this.logger.error('Erro ao buscar top músicas', error);
      throw error;
    }
  }
}
