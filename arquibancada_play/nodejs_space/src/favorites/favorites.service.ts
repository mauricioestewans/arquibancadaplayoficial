import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FavoritesService {
  private readonly logger = new Logger(FavoritesService.name);

  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    try {
      const favorites = await this.prisma.favorite.findMany({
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
        orderBy: { created_at: 'desc' },
      });

      return favorites.map(fav => ({
        song: {
          id: fav.song.id,
          title: fav.song.title,
          artist: fav.song.artist,
          composer: fav.song.composer,
          duration: fav.song.duration,
          audioUrl: fav.song.audio_url,
          coverUrl: fav.song.cover_url,
          playsCount: fav.song.plays_count,
          team: fav.song.team,
        },
        createdAt: fav.created_at,
      }));
    } catch (error) {
      this.logger.error('Erro ao buscar favoritos', error);
      throw error;
    }
  }

  async addFavorite(userId: string, songId: string) {
    try {
      const song = await this.prisma.song.findUnique({ where: { id: songId } });

      if (!song) {
        throw new NotFoundException('Música não encontrada');
      }

      const existingFavorite = await this.prisma.favorite.findUnique({
        where: {
          user_id_song_id: {
            user_id: userId,
            song_id: songId,
          },
        },
      });

      if (existingFavorite) {
        throw new ConflictException('Música já está nos favoritos');
      }

      await this.prisma.favorite.create({
        data: {
          user_id: userId,
          song_id: songId,
        },
      });

      return { success: true };
    } catch (error) {
      this.logger.error(`Erro ao adicionar favorito ${songId}`, error);
      throw error;
    }
  }

  async removeFavorite(userId: string, songId: string) {
    try {
      const favorite = await this.prisma.favorite.findUnique({
        where: {
          user_id_song_id: {
            user_id: userId,
            song_id: songId,
          },
        },
      });

      if (!favorite) {
        throw new NotFoundException('Favorito não encontrado');
      }

      await this.prisma.favorite.delete({
        where: {
          user_id_song_id: {
            user_id: userId,
            song_id: songId,
          },
        },
      });

      return { success: true };
    } catch (error) {
      this.logger.error(`Erro ao remover favorito ${songId}`, error);
      throw error;
    }
  }

  async checkFavorite(userId: string, songId: string) {
    try {
      const favorite = await this.prisma.favorite.findUnique({
        where: {
          user_id_song_id: {
            user_id: userId,
            song_id: songId,
          },
        },
      });

      return { isFavorite: !!favorite };
    } catch (error) {
      this.logger.error(`Erro ao verificar favorito ${songId}`, error);
      throw error;
    }
  }
}
