import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HomeService {
  private readonly logger = new Logger(HomeService.name);

  constructor(private prisma: PrismaService) {}

  async getHomeData() {
    try {
      const [banners, featuredSongs, topSongs] = await Promise.all([
        this.prisma.banner.findMany({
          where: { active: true },
          orderBy: { order: 'asc' },
        }),
        this.prisma.song.findMany({
          take: 10,
          orderBy: { created_at: 'desc' },
          include: {
            team: {
              select: {
                id: true,
                name: true,
                shield_url: true,
              },
            },
          },
        }),
        this.prisma.song.findMany({
          take: 10,
          orderBy: { plays_count: 'desc' },
          include: {
            team: {
              select: {
                id: true,
                name: true,
                shield_url: true,
              },
            },
          },
        }),
      ]);

      return {
        banners: banners.map(b => ({
          id: b.id,
          imageUrl: b.image_url,
          title: b.title,
          link: b.link,
          order: b.order,
        })),
        featuredSongs: featuredSongs.map(song => ({
          id: song.id,
          title: song.title,
          artist: song.artist,
          composer: song.composer,
          duration: song.duration,
          audio_url: song.audio_url,
          cover_url: song.cover_url,
          youtube_url: song.youtube_url,
          plays_count: song.plays_count,
          team: song.team,
        })),
        topSongs: topSongs.map(song => ({
          id: song.id,
          title: song.title,
          artist: song.artist,
          composer: song.composer,
          duration: song.duration,
          audio_url: song.audio_url,
          cover_url: song.cover_url,
          youtube_url: song.youtube_url,
          plays_count: song.plays_count,
          team: song.team,
        })),
        nextMatch: {
          date: '2026-03-01T16:00:00Z',
          opponent: 'Remo',
          location: 'Estádio da Curuzu',
        },
      };
    } catch (error) {
      this.logger.error('Erro ao buscar dados da home', error);
      throw error;
    }
  }
}
