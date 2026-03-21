import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // Limpar dados antigos para evitar duplicatas
  await prisma.song.deleteMany({});
  await prisma.team.deleteMany({});

  // Criar um Time de Exemplo (Torcida)
  const torcida = await prisma.team.create({
    data: {
      name: "Torcida Organizada",
      city: "São Paulo",
      state: "SP",
      description: "Músicas oficiais da torcida",
    }
  });

  const musicas = [
    { title: "Música 1", youtubeUrl: "https://www.youtube.com/watch?v=cUSqomt08cM" },
    { title: "Música 2", youtubeUrl: "https://www.youtube.com/watch?v=pGXvaweUAwA" },
    { title: "Música 3", youtubeUrl: "https://www.youtube.com/watch?v=ivn7-uMa5WI" },
    { title: "Música 4", youtubeUrl: "https://www.youtube.com/watch?v=6m3aSgKOPDw" },
    { title: "Música 5", youtubeUrl: "https://www.youtube.com/watch?v=y8XtzDP4SDk" },
    { title: "Música 6", youtubeUrl: "https://www.youtube.com/watch?v=lzfG_p-a2ds" },
    { title: "Música 7", youtubeUrl: "https://www.youtube.com/watch?v=12vecB2ml-k" },
    { title: "Música 8", youtubeUrl: "https://www.youtube.com/watch?v=kGGj5iouwD4" },
  ];

  for (const m of musicas) {
    await prisma.song.create({
      data: {
        title: m.title,
        artist: "Artista Oficial",
        youtubeUrl: m.youtubeUrl,
        audioUrl: "", // Vazio pois usaremos YouTube
        duration: 180,
        teamId: torcida.id,
      }
    });
  }

  console.log("Músicas cadastradas com sucesso!");
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
