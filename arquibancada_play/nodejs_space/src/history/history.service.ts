import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HistoryService {
  private readonly logger = new Logger(HistoryService.name);

  constructor(private prisma: PrismaService) {}

  async findAll(userId: string, limit = 50, offset = 0) {
    try {
      const [history, total] = await Promise.all([
        this.prisma.play_history.findMany({
          where: { user_id: userId },
          include: {
            song: {
              include: {
                team: {
                  select: {
                    id: true,
                    name: true,
                    shield_url: true,
                  },
                },
              },
            },
          },
          orderBy: { played_at: 'desc' },
          take: limit,
          skip: offset,
        }),
        this.prisma.play_history.count({
          where: { user_id: userId },
        }),
      ]);

      return {
        history: history.map(h => ({
          song: {
            id: h.song.id,
            title: h.song.title,
            artist: h.song.artist,
            composer: h.song.composer,
            duration: h.song.duration,
            audioUrl: h.song.audio_url,
            coverUrl: h.song.cover_url,
            playsCount: h.song.plays_count,
            team: h.song.team,
          },
          playedAt: h.played_at,
        })),
        total,
      };
    } catch (error) {
      this.logger.error('Erro ao buscar histórico', error);
      throw error;
    }
  }
}
