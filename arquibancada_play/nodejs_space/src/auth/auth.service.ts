import { Injectable, UnauthorizedException, ConflictException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    try {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: registerDto.email },
      });

      if (existingUser) {
        throw new ConflictException('Email já cadastrado');
      }

      const hashedPassword = await bcrypt.hash(registerDto.password, 10);

      const user = await this.prisma.user.create({
        data: {
          name: registerDto.name,
          email: registerDto.email,
          password_hash: hashedPassword,
          favorite_team_id: registerDto.favoriteTeamId || null,
        },
        include: {
          favorite_team: {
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

      const token = this.generateToken(user.id, user.email);

      return {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          favoriteTeam: user.favorite_team,
        },
      };
    } catch (error) {
      this.logger.error('Erro no registro', error);
      throw error;
    }
  }

  async login(loginDto: LoginDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: loginDto.email },
        include: {
          favorite_team: {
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

      if (!user) {
        throw new UnauthorizedException('Credenciais inválidas');
      }

      const isPasswordValid = await bcrypt.compare(
        loginDto.password,
        user.password_hash,
      );

      if (!isPasswordValid) {
        throw new UnauthorizedException('Credenciais inválidas');
      }

      const token = this.generateToken(user.id, user.email);

      return {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          favoriteTeam: user.favorite_team,
        },
      };
    } catch (error) {
      this.logger.error('Erro no login', error);
      throw error;
    }
  }

  async getMe(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: {
          favorite_team: {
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

      if (!user) {
        throw new UnauthorizedException('Usuário não encontrado');
      }

      const totalPlays = await this.prisma.play_history.count({
        where: { user_id: userId },
      });

      const playHistoryWithDurations = await this.prisma.play_history.findMany({
        where: { user_id: userId },
        include: {
          song: {
            select: { duration: true },
          },
        },
      });

      const totalListeningTime = playHistoryWithDurations.reduce(
        (acc, ph) => acc + ph.song.duration,
        0,
      );

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatar_url,
        favoriteTeam: user.favorite_team,
        stats: {
          totalPlays,
          totalListeningTime,
        },
      };
    } catch (error) {
      this.logger.error('Erro ao buscar usuário', error);
      throw error;
    }
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    try {
      const user = await this.prisma.user.update({
        where: { id: userId },
        data: {
          name: updateProfileDto.name,
          avatar_url: updateProfileDto.avatarUrl,
          favorite_team_id: updateProfileDto.favoriteTeamId,
        },
        include: {
          favorite_team: {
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

      return {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          avatarUrl: user.avatar_url,
          favoriteTeam: user.favorite_team,
        },
      };
    } catch (error) {
      this.logger.error('Erro ao atualizar perfil', error);
      throw error;
    }
  }

  private generateToken(userId: string, email: string): string {
    const payload = { sub: userId, email };
    return this.jwtService.sign(payload);
  }
}
