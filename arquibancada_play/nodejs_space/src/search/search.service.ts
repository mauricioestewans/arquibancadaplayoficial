import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);

  constructor(private prisma: PrismaService) {}

  async search(query: string) {
    try {
      const songs = await this.prisma.song.findMany({
        where: {
          OR: [
            { title: { contains: query } },
            { artist: { contains: query } },
            { composer: { contains: query } },
          ],
        },
        include: {
          team: {
            select: {
              id: true,
              name: true,
              shield_url: true,
            },
          },
        },
        take: 20,
        orderBy: { plays_count: 'desc' },
      });

      return {
        songs: songs.map(song => ({
          id: song.id,
          title: song.title,
          artist: song.artist,
          composer: song.composer,
          duration: song.duration,
          audioUrl: song.audio_url,
          coverUrl: song.cover_url,
          playsCount: song.plays_count,
          team: song.team,
        })),
      };
    } catch (error) {
      this.logger.error('Erro ao buscar músicas', error);
      throw error;
    }
  }
}
