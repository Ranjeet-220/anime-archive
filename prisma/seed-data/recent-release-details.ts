import { prisma } from "../../src/lib/prisma";
import { slugify } from "../../src/lib/utils";

type Credit = readonly [name: string, role: string];
type CastMember = readonly [character: string, voiceActor: string];

interface ReleaseDetails {
  director?: string;
  supersededDirector?: string;
  studio?: string;
  trailer: string;
  production: string;
  source: readonly [name: string, url: string];
  credits?: Credit[];
  cast: CastMember[];
  duration?: number;
  episodeCount?: number;
  cover?: { url: string; credit: string };
  earlierScreening?: { label: string; year: string; text: string };
}

const details: Record<string, ReleaseDetails> = {
  "apothecary-diaries-season-3": {
    director: "Akinori Fudesaka",
    studio: "olm",
    trailer: "9rProUQlD-I",
    production: "OLM animated the third season in two broadcast blocks. The first began in October 2026, with the second announced for April 2027. Yorushika performs the first opening theme.",
    source: ["Crunchyroll", "https://www.crunchyroll.com/id/news/latest/2026/8/15/the-apothecary-diaries-season-3-anime-premiere-date-staff-trailer"],
    credits: [["Norihiro Naganuma", "Series composition"], ["Yukiko Nakatani", "Character design"]],
    cast: [["Maomao", "Aoi Yuki"], ["Jinshi", "Takeo Otsuka"], ["Bai Niangniang", "Reina Ueda"]],
    episodeCount: 24,
  },
  "black-clover-season-2": {
    director: "Ayataka Tanemura",
    trailer: "4MYo8FfiXMA",
    production: "The second season resumes the television adaptation after the original 170-episode run. Director Ayataka Tanemura, who worked on the first season, returned to lead the new season.",
    source: ["Black Clover official website", "https://www.bclover.jp/news/detail.php?id=1133984"],
    cast: [["Asta", "Gakuto Kajiwara"], ["Yuno", "Nobunaga Shimazaki"], ["Noelle Silva", "Kana Yuki"]],
  },
  "dragon-ball-super-beerus": {
    trailer: "CFgEL7ei8VE",
    production: "Toei Animation revisited the first Dragon Ball Super arc for its 70th anniversary. The edition uses newly animated and redrawn scenes and reconstructs the story of Goku’s encounter with Beerus.",
    source: ["Dragon Ball Super: Beerus official website", "https://dragonball-super.com/en/"],
    credits: [["Matsuto Seya", "Composition and direction arrangement"], ["Tadayoshi Yamamuro", "Character design and general animation direction"]],
    cast: [["Son Goku", "Masako Nozawa"], ["Beerus", "Koichi Yamadera"]],
    earlierScreening: {
      label: "New York Comic Con screening", year: "2026-10-08",
      text: "Toei Animation screened the first episode at New York Comic Con ahead of its Japanese broadcast.",
    },
  },
  "cyberpunk-edgerunners-2": {
    director: "Kai Ikarashi",
    trailer: "uYLg76okvuY",
    production: "TRIGGER and CD PROJEKT RED made the second installment as a self-contained ten-episode story. Ikarashi previously directed the sixth episode of the original series.",
    source: ["CD PROJEKT RED", "https://www.cyberpunk.net/en/edgerunners2"],
    credits: [["Bartosz Sztybor", "Showrunner and story"], ["Ichigo Kanno", "Lead character design"]],
    cast: [["Weak Kingsley", "Kentaro Tone"], ["D", "Koki Uchiyama"], ["Roman Carax", "Momoka Terasawa"], ["Talia Yang", "Akari Kito"]],
  },
  "fool-night": {
    director: "Atsushi Yukawa",
    trailer: "2Qg_AfPF2sM",
    production: "Fool Night was the first animation collaboration between Sunrise and Shaft. Netflix released all 12 episodes together worldwide.",
    source: ["Netflix newsroom", "https://about.netflix.com/en/news/for-how-much-would-you-become-a-flower-a-netflix-series-fool-night-main-trailer-key-art-debut"],
    credits: [["Jin Tanaka", "Series composition"], ["Tatsuya Kato", "Music"]],
    cast: [["Toshiro Kamiya", "Koki Uchiyama"], ["Yomiko Horai", "Minako Kotobuki"]],
  },
  "takopis-original-sin-thank-you-see-you-tomorrow": {
    director: "Shinya Iino",
    trailer: "mnoR-kTU25E",
    duration: 153,
    production: "ENISHIYA and TBS assembled a theatrical cut from the six episodes of the 2025 streaming anime. The cut adds newly animated scenes, and Tele wrote a new theme song for the film.",
    source: ["The Klockworx", "https://klockworx.com/movies/23061/"],
    credits: [["Keita Nagahara", "Character design"], ["Yoshiaki Fujisawa", "Music"]],
    cast: [["Takopi", "Kurumi Mamiya"], ["Shizuka", "Reina Ueda"], ["Marina", "Konomi Kohara"]],
  },
  "ranma-half-season-3": {
    director: "Konosuke Uda",
    trailer: "3uLb6c-4ni0",
    production: "MAPPA continued its 2024 adaptation of Rumiko Takahashi’s manga. The season aired on Nippon TV in Japan, with Netflix streaming following the broadcast.",
    source: ["Ranma ½ official streaming guide", "https://ranma-pr.com/en/onair/"],
    cast: [["Ranma Saotome", "Kappei Yamaguchi / Megumi Hayashibara"], ["Akane Tendo", "Noriko Hidaka"], ["Ryoga Hibiki", "Koichi Yamadera"]],
  },
  "aoashi-season-2": {
    director: "Kazuki Yokoyama",
    trailer: "FwaN0d9U2gI",
    production: "TMS Entertainment took on the second season for NHK E-Tele. Kazuki Yokoyama, who worked on the first season, directed the new season.",
    source: ["Aoashi official staff and cast", "https://aoashi-pr.com/"],
    credits: [["Masahiro Yokotani", "Series composition"], ["Masaru Yokoyama", "Music"]],
    cast: [["Ashito Aoi", "Koki Osuzu"], ["Eisaku Otomo", "Tatsumaru Tachibana"], ["Soichiro Tachibana", "Seiichiro Yamashita"]],
  },
  "magic-knight-rayearth-2026": {
    director: "Yui Miura",
    trailer: "gISc0dl5R_8",
    production: "E&H production animated this new television adaptation of CLAMP’s manga, with planning and production by UNLIMITED PRODUCE by TMS. It began a two-block run on TV Asahi.",
    source: ["Magic Knight Rayearth official staff and cast", "https://rayearth-anime.com/staffcast/"],
    credits: [["Shigeru Murakoshi", "Series composition"], ["Yuki Kajiura", "Music"]],
    cast: [["Hikaru Shidou", "Ayane Sakura"], ["Umi Ryuuzaki", "Rumi Okubo"], ["Fuu Hououji", "Rie Takahashi"]],
    cover: {
      url: "https://static.animecorner.me/2026/07/1783197394-70e9bd4c7d29d30b498de6eeea4e5259-725x1024.jpg",
      credit: "©CLAMP・ST／講談社・TMS・テレビ朝日",
    },
  },
  "firefly-wedding": {
    director: "Takahiro Kamei",
    trailer: "kLfQNqd_NA0",
    production: "david production adapted Oreco Tachibana’s historical romance for Fuji TV’s Noitamina block. Yuko Kakihara handled scripts and series composition.",
    source: ["Firefly Wedding official staff and cast", "https://hotaru-anime.com/"],
    credits: [["Yuko Kakihara", "Series composition and scripts"], ["Yukiko Aikei", "Character design"]],
    cast: [["Satoko Kirigaya", "Lynn"], ["Shinpei Goto", "Koki Uchiyama"], ["Kotaro Ogawa", "Kento Ito"]],
  },
  "the-vermilion-mask": {
    director: "Tetsuaki Watanabe",
    trailer: "iX4N-Z5Hbxw",
    production: "100studio adapted the Young King OURs manga for television. MAN WITH A MISSION performs the opening theme and yutori performs the ending theme.",
    source: ["Yomiuri Telecasting", "https://www.prnewswire.com/news-releases/the-mask-comes-off-in-october-the-vermilion-mask-reveals-second-main-pv-key-visual-theme-songs-and-new-cast-302875686.html"],
    credits: [["Daisuke Ohigashi", "Series composition"], ["Hisashi Tojima", "Character design"]],
    cast: [["Peru d’Arrest", "Taihi Kimura"], ["Hien", "Kenji Nojima"], ["Lasgarl", "Aoi Koga"]],
  },
  "bang-dream-ave-mujica-prima-aurora": {
    director: "Kodai Kakimoto",
    trailer: "-dNVra3gwts",
    duration: 56,
    production: "NICHICALINE animated the original theatrical sequel to the Ave Mujica television series. The film follows the band between the television series and its next installment.",
    source: ["Eiga.com", "https://eiga.com/movie/104473/"],
    credits: [["Midori Goto", "Screenplay"], ["Akiko Waba", "Screenplay"]],
    cast: [["Sakiko Togawa", "Kanon Takao"], ["Uika Misumi", "Rico Sasaki"], ["Mutsumi Wakaba", "Yuzuki Watase"]],
  },
  "devils-crest": {
    trailer: "jvxgudW4FCs",
    production: "Production I.G adapted Reki Kawahara’s light novel for Prime Video. The streaming series was announced for two consecutive blocks, with a Japanese television run to follow in January 2027.",
    source: ["Devils’ Crest official website", "https://demonscrest-anime.com/"],
    cast: [["Yuma Ashihara", "Haruka Shiraishi"], ["Sawa Ashihara", "Konomi Inagaki"], ["Kenji Kondo", "Yuya Hirose"], ["Minagi Sano", "Satomi Amano"]],
  },
  "grotesqqque": {
    trailer: "s4dAQP5MlCs",
    duration: 104,
    production: "Atsushi Nishigori wrote and directed three shorts for the CloverWorks anthology. The segments vary in visual style and use contributions from 35 musical artists.",
    source: ["Fantasia International Film Festival", "https://fantasiafestival.com/en/film/grotesqqque"],
    credits: [["Atsushi Nishigori", "Screenplay"]],
    cast: [["Sword", "Chika Anzai"], ["Chiffon", "Miyu Tomita"]],
    earlierScreening: {
      label: "Fantasia world premiere", year: "2026-07-24",
      text: "The anthology screened in Montreal with director Atsushi Nishigori in attendance.",
    },
  },
  "resonance-from-the-heart": {
    trailer: "vHrQkINUAbk",
    production: "Toei Animation’s sequel brought back director Seiji Mizushima and screenwriter Gen Urobuchi from the 2014 film. The new cast follows Gabriel as an agent investigating the Fallen.",
    source: ["Expelled from Paradise official website", "https://rakuen-tsuiho-r.com/"],
    credits: [["NARASAKI", "Music"]],
    cast: [["Gabriel", "Ayane Sakura"], ["Arma", "Saori Hayami"], ["Danel", "Yoshino Aoyama"]],
  },
  "votoms-die-graue-hexe": {
    studio: "sunrise",
    trailer: "vh6wwh6SxN8",
    production: "Sunrise planned and produced Mamoru Oshii’s two-part film with production assistance from Production I.G. Part 1 opened during Sunrise’s 50th-anniversary year.",
    source: ["Armored Trooper VOTOMS official staff and cast", "https://www.votoms-gh.com/"],
    credits: [["Kei Yamamura", "Screenplay"], ["Kenji Kawai", "Music"]],
    cast: [["Ash Vamps", "Miyuki Sawashiro"], ["Maki Staufenberg", "Mabuki Andou"]],
  },
  "witch-on-the-holy-night": {
    director: "Masaru Takeuchi",
    supersededDirector: "masashi-takeuchi",
    trailer: "k1jyM2kSBzA",
    production: "ufotable adapted Kinoko Nasu’s TYPE-MOON visual novel, with Hikaru Kondo serving as chief director. The film retains the lead voice cast from the voiced edition of the game.",
    source: ["Aniplex of America", "https://mahoyo-movie-en.com/"],
    credits: [["Moe Tsuzuki", "Character design"]],
    cast: [["Aoko Aozaki", "Haruka Tomatsu"], ["Alice Kuonji", "Kana Hanazawa"], ["Sojuro Shizuki", "Yusuke Kobayashi"]],
  },
};

export async function applyRecentReleaseDetails() {
  let updated = 0;
  for (const [slug, entry] of Object.entries(details)) {
    const applied = await prisma.$transaction(async (tx) => {
      const anime = await tx.anime.findUnique({
        where: { slug },
        select: { id: true, releaseDate: true, format: true, historyTimeline: true },
      });
      if (!anime) return false;

      const premiere = anime.releaseDate && {
        label: anime.format === "MOVIE" ? "Japanese theatrical release" : "Series premiere",
        year: anime.releaseDate.toISOString().slice(0, 10),
        text: anime.format === "MOVIE" ? "The film opened in Japanese theaters." : "The first episode was released.",
      };
      const timeline = Array.isArray(anime.historyTimeline) ? anime.historyTimeline : [];
      const steps = timeline.length ? timeline : premiere ? [premiere] : [];
      const earlier = entry.earlierScreening;
      const hasEarlier = earlier && steps.some(
        (step) => step && typeof step === "object" && "label" in step && step.label === earlier.label
      );
      const historyTimeline = earlier && !hasEarlier ? [earlier, ...steps] : steps;

      await tx.anime.update({
        where: { id: anime.id },
        data: {
          coverUrl: entry.cover ? `/anime-cards/${slug}.webp` : undefined,
          studio: entry.studio ? { connect: { slug: entry.studio } } : undefined,
          trailerUrl: `https://www.youtube.com/watch?v=${entry.trailer}`,
          productionHistory: entry.production,
          historyTimeline,
          duration: entry.duration,
          episodeCount: entry.episodeCount,
        },
      });

      const staff: Credit[] = [...(entry.credits ?? [])];
      if (entry.director) staff.push([entry.director, "Director"]);
      for (const [name, role] of staff) {
        const personSlug = slugify(name);
        const person = await tx.person.upsert({
          where: { slug: personSlug },
          create: { slug: personSlug, name, role },
          update: {},
          select: { id: true },
        });
        await tx.personCredit.createMany({
          data: [{ animeId: anime.id, personId: person.id, role }],
          skipDuplicates: true,
        });
        if (role === "Director") {
          await tx.anime.update({ where: { id: anime.id }, data: { directorId: person.id } });
        }
      }
      if (entry.supersededDirector) {
        await tx.personCredit.deleteMany({
          where: { animeId: anime.id, role: "Director", person: { slug: entry.supersededDirector } },
        });
      }

      for (const [name, voiceActorName] of entry.cast) {
        const charSlug = `${slug}-${slugify(name)}`;
        await tx.character.upsert({
          where: { slug: charSlug },
          create: { slug: charSlug, name, voiceActorName, animeId: anime.id },
          update: { voiceActorName },
        });
      }

      const [sourceName, sourceUrl] = entry.source;
      const sources = [{ sourceName, sourceUrl, sourceTitle: "Production and release details" }];
      if (entry.cover) {
        sources.push({
          sourceName: entry.cover.credit,
          sourceUrl: entry.cover.url,
          sourceTitle: "Official promotional artwork",
        });
      }
      for (const source of sources) {
        const where = { entityType: "anime", entityId: anime.id, sourceUrl: source.sourceUrl };
        if (await tx.source.findFirst({ where, select: { id: true } })) continue;
        await tx.source.create({
          data: { ...where, ...source, verificationDate: new Date("2026-12-04"), verificationStatus: "VERIFIED" },
        });
      }
      return true;
    });
    if (applied) updated++;
  }
  return updated;
}
