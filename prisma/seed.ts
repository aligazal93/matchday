import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PlayerPosition, PrismaClient, TeamCode, UserRole } from "../src/generated/prisma/client";

const url = new URL(process.env.DATABASE_URL ?? "");
const strictTls = url.searchParams.get("sslaccept") === "strict";
const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port || 3306),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.slice(1),
  connectionLimit: 5,
  ssl: strictTls ? { rejectUnauthorized: true } : undefined,
  allowPublicKeyRetrieval: !strictTls,
});
const prisma = new PrismaClient({ adapter });

const players: Array<{
  phone: string;
  slug: string;
  fullName: string;
  nickname: string;
  position: PlayerPosition;
  shirt: number;
  captain?: TeamCode;
}> = [
  { phone: "+201000000101", slug: "ahmed-el-saher", fullName: "أحمد الساحر", nickname: "الساحر", position: PlayerPosition.MIDFIELDER, shirt: 10, captain: TeamCode.EL_SAHER },
  { phone: "+201000000102", slug: "mahmoud-koto", fullName: "محمود كوتو", nickname: "كوتو", position: PlayerPosition.FORWARD, shirt: 9, captain: TeamCode.KOTO },
  { phone: "+201000000103", slug: "omar-hassan", fullName: "عمر حسن", nickname: "عمر", position: PlayerPosition.GOALKEEPER, shirt: 1 },
  { phone: "+201000000104", slug: "youssef-ali", fullName: "يوسف علي", nickname: "جو", position: PlayerPosition.DEFENDER, shirt: 4 },
  { phone: "+201000000105", slug: "karim-samy", fullName: "كريم سامي", nickname: "كيكو", position: PlayerPosition.MIDFIELDER, shirt: 8 },
  { phone: "+201000000106", slug: "mostafa-tarek", fullName: "مصطفى طارق", nickname: "دودو", position: PlayerPosition.FORWARD, shirt: 11 },
];

async function main() {
  const teams = await Promise.all([
    prisma.team.upsert({
      where: { code: TeamCode.EL_SAHER },
      update: { nameAr: "فريق الساحر", nameEn: "Team El Saher", primaryHex: "#10B981" },
      create: { code: TeamCode.EL_SAHER, nameAr: "فريق الساحر", nameEn: "Team El Saher", primaryHex: "#10B981" },
    }),
    prisma.team.upsert({
      where: { code: TeamCode.KOTO },
      update: { nameAr: "فريق كوتو", nameEn: "Team Koto", primaryHex: "#F59E0B" },
      create: { code: TeamCode.KOTO, nameAr: "فريق كوتو", nameEn: "Team Koto", primaryHex: "#F59E0B" },
    }),
  ]);

  for (const entry of players) {
    const user = await prisma.user.upsert({
      where: { phone: entry.phone },
      update: { isActive: true },
      create: { phone: entry.phone, role: UserRole.PLAYER },
    });
    const player = await prisma.player.upsert({
      where: { userId: user.id },
      update: { fullName: entry.fullName, nickname: entry.nickname, slug: entry.slug, preferredPosition: entry.position, shirtNumber: entry.shirt },
      create: { userId: user.id, fullName: entry.fullName, nickname: entry.nickname, slug: entry.slug, preferredPosition: entry.position, shirtNumber: entry.shirt, statistics: { create: {} } },
    });

    if (entry.captain) {
      const team = teams.find((item) => item.code === entry.captain)!;
      await prisma.captain.upsert({
        where: { teamId: team.id },
        update: { playerId: player.id },
        create: { teamId: team.id, playerId: player.id },
      });
    }
  }

  await prisma.systemSettings.upsert({
    where: { id: "global" },
    update: { timezone: "Africa/Cairo" },
    create: { id: "global", timezone: "Africa/Cairo", settings: { competitionName: "LiFA", aiGovernanceEnabled: true } },
  });

  console.log(`Seeded ${teams.length} teams and ${players.length} players.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
