import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

type SongType = { id: string; title: string; artist: string; composer: string; team_id: string; duration: number; audio_url: string; cover_url: string; plays_count: number; created_at: Date };

const prisma = new PrismaClient();

const songTitles = ['Hino do Papão','Bicolor de Coração','Curuzu Sagrado','Lobo Guerreiro','Paysandu Campeão','Terror nas Arquibancadas','Azul e Branco é Minha Vida','Grito de Guerra','Fiel Torcida','Papão da Curuzu','Sangue Bicolor','Leão do Norte','Torcida Organizada','Vamos Papão','Arquibancada em Festa','Paixão Paraense','Bicolor Eterno','Força Lobo','Camisa 12','Glória Bicolor'];
const composers = ['Terror Bicolor','João Silva','Carlos Mendes','Rafael Santos','Pedro Oliveira'];

async function main() {
  console.log('Iniciando seed...');
  await prisma.play_history.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.playlist_song.deleteMany();
  await prisma.playlist.deleteMany();
  await prisma.song.deleteMany();
  await prisma.director.deleteMany();
  await prisma.banner.deleteMany();
  await prisma.user.deleteMany();
  await prisma.team.deleteMany();
  console.log('Dados antigos removidos');

  const terrorBicolor = await prisma.team.create({
    data: {
      name: 'Terror Bicolor',
      city: 'Belém',
      state: 'PA',
      shield_url: 'https://placehold.co/300x300/0047AB/FFFFFF/png?text=Terror+Bicolor',
      description: 'A maior torcida organizada do Paysandu Sport Club',
      history: 'Fundada em 1997, a Terror Bicolor é uma das maiores torcidas do Paysandu.',
      mission: 'Apoiar o Paysandu Sport Club em todos os momentos.',
      foundation_year: 1997,
      members_count: 15000,
    },
  });

  await prisma.director.createMany({
    data: [
      { team_id: terrorBicolor.id, name: 'João Silva', position: 'Presidente', order: 1 },
      { team_id: terrorBicolor.id, name: 'Maria Santos', position: 'Vice-Presidente', order: 2 },
      { team_id: terrorBicolor.id, name: 'Pedro Oliveira', position: 'Diretor de Comunicação', order: 3 },
      { team_id: terrorBicolor.id, name: 'Ana Costa', position: 'Diretor de Eventos', order: 4 },
    ],
  });

  const songs: SongType[] = [];

  for (let i = 0; i < songTitles.length; i++) {
    const duration = Math.floor(Math.random() * (270 - 150 + 1)) + 150;
    const playsCount = Math.floor(Math.random() * (50000 - 1000 + 1)) + 1000;
    const composer = composers[Math.floor(Math.random() * composers.length)];
    const song = await prisma.song.create({
      data: {
        title: songTitles[i],
        artist: 'Terror Bicolor',
        composer: composer,
        team_id: terrorBicolor.id,
        duration: duration,
        audio_url: `https://placehold.co/1x1/0047AB/0047AB/png?text=audio_${i + 1}`,
        cover_url: `https://placehold.co/500x500/0047AB/FFFFFF/png?text=${encodeURIComponent(songTitles[i])}`,
        plays_count: playsCount,
      },
    });
    songs.push(song);
  }
  console.log('20 músicas criadas');

  await prisma.banner.createMany({
    data: [
      { image_url: 'https://placehold.co/1200x400/0047AB/FFFFFF/png?text=Bem-vindo+ao+Arquibancada+Play', title: 'Bem-vindo ao Arquibancada Play', link: null, order: 1, active: true },
      { image_url: 'https://placehold.co/1200x400/1E90FF/FFFFFF/png?text=Terror+Bicolor', title: 'Terror Bicolor - A Voz do Papão', link: null, order: 2, active: true },
      { image_url: 'https://placehold.co/1200x400/4169E1/FFFFFF/png?text=Ouca+os+Maiores+Sucessos', title: 'Ouça os Maiores Sucessos', link: null, order: 3, active: true },
      { image_url: 'https://placehold.co/1200x400/00008B/FFFFFF/png?text=Proximo+Jogo', title: 'Próximo Jogo: Paysandu x Remo', link: null, order: 4, active: true },
    ],
  });

  const hashedPassword = await bcrypt.hash('teste123', 10);
  const testUser = await prisma.user.create({
    data: {
      name: 'Torcedor Teste',
      email: 'teste@arquibancada.com',
      password_hash: hashedPassword,
      favorite_team_id: terrorBicolor.id,
    },
  });

  await prisma.favorite.createMany({
    data: [
      { user_id: testUser.id, song_id: songs[0].id },
      { user_id: testUser.id, song_id: songs[1].id },
      { user_id: testUser.id, song_id: songs[4].id },
    ],
  });

  await prisma.play_history.createMany({
    data: [
      { user_id: testUser.id, song_id: songs[0].id },
      { user_id: testUser.id, song_id: songs[2].id },
      { user_id: testUser.id, song_id: songs[1].id },
      { user_id: testUser.id, song_id: songs[5].id },
    ],
  });

  console.log('✅ Seed concluído!');
  console.log('Email: teste@arquibancada.com | Senha: teste123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
