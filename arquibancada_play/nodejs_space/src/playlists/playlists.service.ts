import { Injectable, NotFoundException, ForbiddenException, ConflictException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePlaylistDto } from './dto/create-playlist.dto';
import { UpdatePlaylistDto } from './dto/update-playlist.dto';

@Injectable()
export class PlaylistsService {
  private readonly logger = new Logger(PlaylistsService.name);

  constructor(private prisma: PrismaService) {}

  async findAllByUser(userId: string) {
    try {
      const playlists = await this.prisma.playlist.findMany({
        where: { user_id: userId },
        include: {
          songs: {
            include: {
              song: true,
            },
          },
        },
        orderBy: { created_at: 'desc' },
      });

      return playlists.map(playlist => ({
        id: playlist.id,
        name: playlist.name,
        description: playlist.description,
        coverUrl: playlist.cover_url,
        songsCount: playlist.songs.length,
        createdAt: playlist.created_at,
      }));
    } catch (error) {
      this.logger.error('Erro ao buscar playlists', error);
      throw error;
    }
  }

  async create(userId: string, createPlaylistDto: CreatePlaylistDto) {
    try {
      const playlist = await this.prisma.playlist.create({
        data: {
          user_id: userId,
          name: createPlaylistDto.name,
          description: createPlaylistDto.description,
          cover_url: createPlaylistDto.coverUrl,
        },
      });

      return {
        id: playlist.id,
        name: playlist.name,
        description: playlist.description,
        coverUrl: playlist.cover_url,
        createdAt: playlist.created_at,
      };
    } catch (error) {
      this.logger.error('Erro ao criar playlist', error);
      throw error;
    }
  }

  async findOne(id: string, userId: string) {
    try {
      const playlist = await this.prisma.playlist.findUnique({
        where: { id },
        include: {
          songs: {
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
            orderBy: { position: 'asc' },
          },
        },
      });

      if (!playlist) {
        throw new NotFoundException('Playlist não encontrada');
      }

      if (playlist.user_id !== userId) {
        throw new ForbiddenException('Acesso negado a esta playlist');
      }

      return {
        id: playlist.id,
        name: playlist.name,
        description: playlist.description,
        coverUrl: playlist.cover_url,
        songs: playlist.songs.map(ps => ({
          id: ps.song.id,
          title: ps.song.title,
          artist: ps.song.artist,
          composer: ps.song.composer,
          duration: ps.song.duration,
          audioUrl: ps.song.audio_url,
          coverUrl: ps.song.cover_url,
          playsCount: ps.song.plays_count,
          team: ps.song.team,
          position: ps.position,
        })),
        createdAt: playlist.created_at,
      };
    } catch (error) {
      this.logger.error(`Erro ao buscar playlist ${id}`, error);
      throw error;
    }
  }

  async update(id: string, userId: string, updatePlaylistDto: UpdatePlaylistDto) {
    try {
      const playlist = await this.prisma.playlist.findUnique({ where: { id } });

      if (!playlist) {
        throw new NotFoundException('Playlist não encontrada');
      }

      if (playlist.user_id !== userId) {
        throw new ForbiddenException('Acesso negado a esta playlist');
      }

      const updated = await this.prisma.playlist.update({
        where: { id },
        data: {
          name: updatePlaylistDto.name,
          description: updatePlaylistDto.description,
          cover_url: updatePlaylistDto.coverUrl,
        },
      });

      return {
        playlist: {
          id: updated.id,
          name: updated.name,
          description: updated.description,
          coverUrl: updated.cover_url,
          createdAt: updated.created_at,
        },
      };
    } catch (error) {
      this.logger.error(`Erro ao atualizar playlist ${id}`, error);
      throw error;
    }
  }

  async remove(id: string, userId: string) {
    try {
      const playlist = await this.prisma.playlist.findUnique({ where: { id } });

      if (!playlist) {
        throw new NotFoundException('Playlist não encontrada');
      }

      if (playlist.user_id !== userId) {
        throw new ForbiddenException('Acesso negado a esta playlist');
      }

      await this.prisma.playlist.delete({ where: { id } });

      return { success: true };
    } catch (error) {
      this.logger.error(`Erro ao deletar playlist ${id}`, error);
      throw error;
    }
  }

  async addSong(playlistId: string, songId: string, userId: string) {
    try {
      const playlist = await this.prisma.playlist.findUnique({ where: { id: playlistId } });

      if (!playlist) {
        throw new NotFoundException('Playlist não encontrada');
      }

      if (playlist.user_id !== userId) {
        throw new ForbiddenException('Acesso negado a esta playlist');
      }

      const song = await this.prisma.song.findUnique({ where: { id: songId } });

      if (!song) {
        throw new NotFoundException('Música não encontrada');
      }

      const existingSong = await this.prisma.playlist_song.findUnique({
        where: {
          playlist_id_song_id: {
            playlist_id: playlistId,
            song_id: songId,
          },
        },
      });

      if (existingSong) {
        throw new ConflictException('Música já está na playlist');
      }

      const songsCount = await this.prisma.playlist_song.count({
        where: { playlist_id: playlistId },
      });

      await this.prisma.playlist_song.create({
        data: {
          playlist_id: playlistId,
          song_id: songId,
          position: songsCount + 1,
        },
      });

      return { success: true };
    } catch (error) {
      this.logger.error(`Erro ao adicionar música à playlist ${playlistId}`, error);
      throw error;
    }
  }

  async removeSong(playlistId: string, songId: string, userId: string) {
    try {
      const playlist = await this.prisma.playlist.findUnique({ where: { id: playlistId } });

      if (!playlist) {
        throw new NotFoundException('Playlist não encontrada');
      }

      if (playlist.user_id !== userId) {
        throw new ForbiddenException('Acesso negado a esta playlist');
      }

      const playlistSong = await this.prisma.playlist_song.findUnique({
        where: {
          playlist_id_song_id: {
            playlist_id: playlistId,
            song_id: songId,
          },
        },
      });

      if (!playlistSong) {
        throw new NotFoundException('Música não encontrada na playlist');
      }

      await this.prisma.playlist_song.delete({
        where: {
          playlist_id_song_id: {
            playlist_id: playlistId,
            song_id: songId,
          },
        },
      });

      return { success: true };
    } catch (error) {
      this.logger.error(`Erro ao remover música da playlist ${playlistId}`, error);
      throw error;
    }
  }
}
