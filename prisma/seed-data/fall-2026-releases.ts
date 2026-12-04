import type { AnimeFormat, AnimeStatus } from "../../src/generated/prisma/client";
import { prisma } from "../../src/lib/prisma";

interface Release {
  slug: string;
  title: string;
  japaneseTitle: string;
  date: string;
  format: AnimeFormat;
  status: AnimeStatus;
  episodeCount?: number;
  studio: string;
  genres: string[];
  synopsis: string;
  sourceMaterial: string;
  sourceName: string;
  sourceUrl: string;
  artworkUrl?: string;
  artworkCredit?: string;
}

const releaseStudios = [
  { slug: "enishiya", name: "ENISHIYA" },
  { slug: "eh-production", name: "E&H production" },
  { slug: "100studio", name: "100studio" },
  { slug: "nichicaline", name: "NICHICALINE" },
];

const releases: Release[] = [
  {
    slug: "apothecary-diaries-season-3",
    title: "The Apothecary Diaries Season 3",
    japaneseTitle: "薬屋のひとりごと 第3期",
    date: "2026-10-02",
    format: "TV",
    status: "AIRING",
    studio: "toho-animation-studio",
    genres: ["historical", "mystery", "drama"],
    synopsis: "A clue in her breakfast draws Maomao into a new investigation. As Jinshi takes on greater imperial responsibilities, their search reaches beyond the palace and toward a neighboring country.",
    sourceMaterial: "Light novel by Natsu Hyuuga",
    sourceName: "The Apothecary Diaries official website",
    sourceUrl: "https://kusuriyanohitorigoto.jp/news/2623/",
    artworkUrl: "https://kusuriyanohitorigoto.jp/kh/wp-content/uploads/2026/08/%E3%83%AA%E3%82%B5%E3%82%A4%E3%82%BA%E3%80%90%E8%96%AC%E5%B1%8B%E3%80%913%E6%9C%9FKV%E3%83%9D%E3%82%B9%E3%82%BF%E3%83%BC-283x400.jpg",
  },
  {
    slug: "black-clover-season-2",
    title: "Black Clover Season 2",
    japaneseTitle: "ブラッククローバー 2nd Season",
    date: "2026-10-03",
    format: "TV",
    status: "AIRING",
    studio: "studio-pierrot",
    genres: ["action", "adventure", "fantasy"],
    synopsis: "The Dark Triad throws the Clover Kingdom into turmoil and captures Magic Knight captains. Asta and his allies set out to bring them back.",
    sourceMaterial: "Manga by Yuki Tabata",
    sourceName: "Black Clover official website",
    sourceUrl: "https://bclover.jp/",
    artworkUrl: "https://bclover.jp/assets/img/top/visual/visual2.jpg",
  },
  {
    slug: "dragon-ball-super-beerus",
    title: "Dragon Ball Super: Beerus",
    japaneseTitle: "ドラゴンボール超 ビルス",
    date: "2026-10-11",
    format: "TV",
    status: "AIRING",
    studio: "toei-animation",
    genres: ["action", "adventure", "fantasy"],
    synopsis: "Beerus, the God of Destruction, searches for a rival known as the Super Saiyan God. His arrival puts Goku at the center of a revised telling of the opening Dragon Ball Super arc.",
    sourceMaterial: "Story and character designs by Akira Toriyama",
    sourceName: "Dragon Ball Super: Beerus official website",
    sourceUrl: "https://dragonball-super.com/en/updates/20260903-1.html",
    artworkUrl: "https://dragonball-super.com/en/updates/img/20260903-1.jpg",
  },
  {
    slug: "cyberpunk-edgerunners-2",
    title: "Cyberpunk: Edgerunners 2",
    japaneseTitle: "サイバーパンク エッジランナーズ2",
    date: "2026-10-20",
    format: "ONA",
    status: "FINISHED",
    episodeCount: 10,
    studio: "trigger",
    genres: ["action", "science-fiction", "drama"],
    synopsis: "A new crew of mercenaries pursues revenge and redemption in Night City. Their standalone story returns to the world of Cyberpunk 2077.",
    sourceMaterial: "Cyberpunk 2077 video game universe",
    sourceName: "Netflix Tudum",
    sourceUrl: "https://www.netflix.com/tudum/articles/cyberpunk-edgerunners-2-release-date-news",
    artworkUrl: "https://static.animecorner.me/2026/10/1791978953-2f20c7f262b4c1fea3531765b5eaa135-819x1024.jpeg",
  },
  {
    slug: "fool-night",
    title: "Fool Night",
    japaneseTitle: "フールナイト",
    date: "2026-11-26",
    format: "ONA",
    status: "FINISHED",
    episodeCount: 12,
    studio: "sunrise",
    genres: ["science-fiction", "psychological", "mystery"],
    synopsis: "In a sunless world short on oxygen, Toshiro Kamiya undergoes a procedure that will turn him into a plant. His ability to hear others who have already transformed draws him into a murder investigation.",
    sourceMaterial: "Manga by Kasumi Yasuda",
    sourceName: "Netflix Media Center",
    sourceUrl: "https://media.netflix.com/en/only-on-netflix/81991076",
    artworkUrl: "https://www.foolnight.com/assets/webp/sp/home/img_kv_02.webp",
  },
  {
    slug: "takopis-original-sin-thank-you-see-you-tomorrow",
    title: "Takopi’s Original Sin The Movie: Thank You, See You Tomorrow",
    japaneseTitle: "タコピーの原罪 -ありがとう、また明日-",
    date: "2026-11-27",
    format: "MOVIE",
    status: "FINISHED",
    episodeCount: 1,
    studio: "enishiya",
    genres: ["drama", "psychological", "science-fiction"],
    synopsis: "An optimistic alien tries to help a lonely schoolgirl named Shizuka, but misunderstands the trouble she faces. The theatrical version edits the six streaming episodes into a single film and adds new scenes.",
    sourceMaterial: "Manga by Taizan 5",
    sourceName: "TBS Television",
    sourceUrl: "https://www.tbs.co.jp/anime/takopi_project/news/news20260818.html",
    artworkUrl: "https://www.tbs.co.jp/anime/takopi_project/__media__/11914.jpg",
  },
  {
    slug: "ranma-half-season-3",
    title: "Ranma ½ Season 3",
    japaneseTitle: "らんま1/2 第3期",
    date: "2026-10-03",
    format: "TV",
    status: "AIRING",
    studio: "mappa",
    genres: ["comedy", "romance", "martial-arts"],
    synopsis: "Ranma Saotome’s engagement to Akane Tendo gets more complicated as new rivals enter their orbit. A curse that changes Ranma’s form with a splash of cold water keeps everyday life unpredictable.",
    sourceMaterial: "Manga by Rumiko Takahashi",
    sourceName: "Ranma ½ official website",
    sourceUrl: "https://ranma-pr.com/news/2467/",
    artworkUrl: "https://ranma-pr.com/wp/wp-content/uploads/2026/07/ranma3_KV_logo_cmini.jpg",
  },
  {
    slug: "aoashi-season-2",
    title: "Aoashi Season 2",
    japaneseTitle: "アオアシ Season2",
    date: "2026-10-04",
    format: "TV",
    status: "AIRING",
    studio: "tms-entertainment",
    genres: ["sports", "drama"],
    synopsis: "Ashito Aoi makes it onto Tokyo City Esperion Youth’s A team. Playing alongside the club’s strongest prospects forces him to rethink how he reads the pitch and works with his teammates.",
    sourceMaterial: "Manga by Yugo Kobayashi",
    sourceName: "Aoashi official website",
    sourceUrl: "https://aoashi-pr.com/onair/",
    artworkUrl: "https://aoashi-pr.com/wp/wp-content/themes/aoashi-honban-theme-2/img/season2/kv02r.webp",
  },
  {
    slug: "magic-knight-rayearth-2026",
    title: "Magic Knight Rayearth (2026)",
    japaneseTitle: "魔法騎士レイアース",
    date: "2026-10-07",
    format: "TV",
    status: "AIRING",
    studio: "eh-production",
    genres: ["fantasy", "adventure", "mecha"],
    synopsis: "During a school trip to Tokyo Tower, Hikaru, Umi, and Fuu are summoned to the world of Cephiro. To return home, they must become Magic Knights and rescue Princess Emeraude.",
    sourceMaterial: "Manga by CLAMP",
    sourceName: "Magic Knight Rayearth official website",
    sourceUrl: "https://rayearth-anime.com/onair/",
  },
  {
    slug: "firefly-wedding",
    title: "Firefly Wedding",
    japaneseTitle: "ホタルの嫁入り",
    date: "2026-10-09",
    format: "TV",
    status: "AIRING",
    studio: "david-production",
    genres: ["romance", "historical", "thriller"],
    synopsis: "In Meiji-era Japan, a young woman named Satoko proposes marriage to an assassin to escape a kidnapping. Shinpei takes her offer seriously and proves harder to leave behind than she expected.",
    sourceMaterial: "Manga by Oreco Tachibana",
    sourceName: "Firefly Wedding official website",
    sourceUrl: "https://hotaru-anime.com/onair/",
    artworkUrl: "https://static.animecorner.me/2026/09/1788826683-54993dbb9ed86f17eaab52455e1e4ea0-725x1024.png",
  },
  {
    slug: "the-vermilion-mask",
    title: "The Vermilion Mask",
    japaneseTitle: "朱色の仮面",
    date: "2026-10-10",
    format: "TV",
    status: "AIRING",
    studio: "100studio",
    genres: ["action", "adventure", "dark-fantasy"],
    synopsis: "After a mask takes control of him and causes a tragedy, Peru sets out to destroy the powerful masks his master made. Each encounter tests what he is prepared to do to make amends.",
    sourceMaterial: "Manga by Dr. Poro and Nabana Naba",
    sourceName: "The Vermilion Mask official website",
    sourceUrl: "https://the-vermilion-mask.com/en/news/contents/article_l8njwjhk7pkt85jr.html",
    artworkUrl: "https://the-vermilion-mask.com/images/top/mv_img02.jpg",
  },
  {
    slug: "bang-dream-ave-mujica-prima-aurora",
    title: "BanG Dream! Ave Mujica prima aurora",
    japaneseTitle: "BanG Dream! Ave Mujica prima aurora",
    date: "2026-10-16",
    format: "MOVIE",
    status: "FINISHED",
    episodeCount: 1,
    studio: "nichicaline",
    genres: ["drama"],
    synopsis: "More than six months after Ave Mujica’s return, the band and its members are enjoying new success. Sakiko proposes a private masquerade for their next performance, with plans of her own for the evening.",
    sourceMaterial: "Original story in the BanG Dream! project",
    sourceName: "Bushiroad",
    sourceUrl: "https://prtimes.jp/main/html/rd/p/000009657.000014827.html",
    artworkUrl: "https://img.cinematoday.jp/a/T0032548/_size_640x/_v_1792051634/posters/1.jpg",
    artworkCredit: "©BanG Dream! Project",
  },
];

export async function addFall2026Releases() {
  return prisma.$transaction(async (tx) => {
    const era = await tx.era.findUniqueOrThrow({ where: { slug: "modern-anime" } });
    await tx.studio.createMany({ data: releaseStudios, skipDuplicates: true });

    let added = 0;
    for (const release of releases) {
      const { date, studio, genres, sourceName, sourceUrl, artworkUrl, artworkCredit, ...anime } = release;
      const releaseDate = new Date(date);
      const year = releaseDate.getUTCFullYear();
      const studioRecord = await tx.studio.findUniqueOrThrow({ where: { slug: studio } });
      const [created] = await tx.anime.createManyAndReturn({
        data: {
          ...anime,
          releaseDate,
          year,
          decade: Math.floor(year / 10) * 10,
          officialWebsite: sourceUrl,
          coverUrl: artworkUrl ? `/anime-cards/${anime.slug}.webp` : null,
          studioId: studioRecord.id,
          eraId: era.id,
          isDemoData: false,
        },
        select: { id: true },
        skipDuplicates: true,
      });
      if (!created) continue;

      await tx.anime.update({
        where: { id: created.id },
        data: { genres: { connect: genres.map((slug) => ({ slug })) } },
      });
      const sources = [{ sourceName, sourceTitle: "Official release information", sourceUrl }];
      if (artworkUrl) {
        sources.push({
          sourceName: artworkCredit ?? anime.title,
          sourceTitle: "Official promotional artwork",
          sourceUrl: artworkUrl,
        });
      }
      await tx.source.createMany({
        data: sources.map((source) => ({
          ...source,
          entityType: "anime",
          entityId: created.id,
          verificationStatus: "VERIFIED" as const,
          verificationDate: new Date("2026-12-04"),
        })),
      });
      added++;
    }
    return added;
  });
}
