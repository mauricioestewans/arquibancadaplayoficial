import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const songTitles = [
  'Hino do Papão', 'Bicolor de Coração', 'Curuzu Sagrado', 'Lobo Guerreiro',
  'Paysandu Campeão', 'Terror nas Arquibancadas', 'Azul e Branco é Minha Vida',
  'Grito de Guerra', 'Fiel Torcida', 'Papão da Curuzu', 'Sangue Bicolor',
  'Leão do Norte', 'Torcida Organizada', 'Vamos Papão', 'Arquibancada em Festa',
  'Paixão Paraense', 'Bicolor Eterno', 'Força Lobo', 'Camisa 12', 'Glória Bicolor',
];

const composers = ['Terror Bicolor', 'João Silva', 'Carlos Mendes', 'Rafael Santos', 'Pedro Oliveira'];

async function main() {
  console.log('Iniciando seed...');

  // Apaga dados antigos (ordem importante por FK)
  await prisma.playHistory.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.playlistSong.deleteMany();
  await prisma.playlist.deleteMany();
  await prisma.song.deleteMany();
  await prisma.director.deleteMany();
  await prisma.banner.deleteMany();
  await prisma.user.deleteMany();
  await prisma.team.deleteMany();

  console.log('Dados antigos removidos');

  // Cria time (Torcida Bicolor)
  const terrorBicolor = await prisma.team.create({
    data: {
      name: 'Terror Bicolor',
      city: 'Belém',
      state: 'PA',
      // Se quiser usar a imagem que você subiu, hospede em um URL público e substitua aqui.
      shieldUrl: 'https://placehold.co/300x300/0047AB/FFFFFF/png?text=Terror+Bicolor',
      description: 'A maior torcida organizada do Paysandu Sport Club',
      history: 'Fundada em 1997...',
      mission: 'Apoiar o Paysandu...',
      foundationYear: 1997,
      membersCount: 15000,
    },
  });

  console.log('Torcida criada:', terrorBicolor.name);

  // Diretoria
  await prisma.director.createMany({
    data: [
      { teamId: terrorBicolor.id, name: 'João Silva', position: 'Presidente', order: 1 },
      { teamId: terrorBicolor.id, name: 'Maria Santos', position: 'Vice-Presidente', order: 2 },
      { teamId: terrorBicolor.id, name: 'Pedro Oliveira', position: 'Diretor de Comunicação', order: 3 },
      { teamId: terrorBicolor.id, name: 'Ana Costa', position: 'Diretor de Eventos', order: 4 },
    ],
  });

  console.log('Diretoria criada');

  // Cria músicas
  const songs: { id: string }[] = [];

  for (let i = 0; i < songTitles.length; i++) {
    const duration = Math.floor(Math.random() * (270 - 150 + 1)) + 150; // entre 150 e 270s
    const playsCount = Math.floor(Math.random() * (50000 - 1000 + 1)) + 1000;
    const composer = composers[Math.floor(Math.random() * composers.length)];

    const song = await prisma.song.create({
      data: {
        title: songTitles[i],
        artist: 'Terror Bicolor',
        composer: composer,
        teamId: terrorBicolor.id,
        duration: duration,
        // Substitua por URLs reais do YouTube quando for inserir músicas concretas.
        audioUrl: `https://placehold.co/1x1/0047AB/0047AB/png?text=audio_${i + 1}`,
        coverUrl: `https://placehold.co/500x500/0047AB/FFFFFF/png?text=${encodeURIComponent(songTitles[i])}`,
        playsCount: playsCount,
      },
    });

    songs.push(song);
  }

  console.log(`${songs.length} músicas criadas`);

  // Banners
  await prisma.banner.createMany({
    data: [
      { imageUrl: 'https://placehold.co/1200x400/0047AB/FFFFFF/png?text=Bem-vindo', title: 'Bem-vindo', order: 1, active: true },
      { imageUrl: 'https://placehold.co/1200x400/1E90FF/FFFFFF/png?text=Terror', title: 'Terror', order: 2, active: true },
    ],
  });

  console.log('Banners criados');

  // Usuário de teste
  const hashedPassword = await bcrypt.hash('teste123', 10);

  const testUser = await prisma.user.create({
    data: {
      name: 'Torcedor Teste',
      email: 'teste@arquibancada.com',
      passwordHash: hashedPassword,
      favoriteTeamId: terrorBicolor.id,
    },
  });

  console.log('Usuário de teste criado:', testUser.email);

  // Favoritos (usa as músicas criadas)
  if (songs.length >= 5) {
    await prisma.favorite.createMany({
      data: [
        { userId: testUser.id, songId: songs[0].id },
        { userId: testUser.id, songId: songs[1].id },
        { userId: testUser.id, songId: songs[4].id },
      ],
    });

    console.log('Favoritos criados');
  }

  // Histórico de reprodução
  await prisma.playHistory.createMany({
    data: [
      { userId: testUser.id, songId: songs[0].id },
      { userId: testUser.id, songId: songs[2].id },
      { userId: testUser.id, songId: songs[1].id },
      { userId: testUser.id, songId: songs[5].id },
    ],
  });

  console.log('Histórico de reprodução criado');

  console.log('✅ Seed concluído!');
  console.log('Usuário: teste@arquibancada.com | Senha: teste123');
}

main()
  .catch((e) => {
    console.error('Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });