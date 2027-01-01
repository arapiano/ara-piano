import {visibleSongs,visibleArrangements,visibleListings,type Locale} from "@/lib/sheet-music";
import {tagsFor} from "@/lib/category-tags";
import {normalize} from "@/lib/repertoire";
import LibraryHeader from "./LibraryHeader";
import LearningPath from "./LearningPath";
import "./learning.css";

// Display translations for entries whose English fields still repeat the Japanese.
const english:Record<string,[string,string]>={
  "3azYjR0Moa4":["Air on the G String","J. S. Bach"],
  uK6UMBGv3tw:["Ave Maria","Giulio Caccini"],
  "ka0rESh7-uI":["Ave Maria","Franz Schubert"],
  "HjaxOXWQpQQ":["Polovtsian Dances","Alexander Borodin"],
  "_kyxPq-CMBo":["Passacaglia","Handel / Halvorsen"],
  rjxtZYHZTm0:["Canon in D","Johann Pachelbel"],
  cSXUJkXcEqM:["Canon in D","Johann Pachelbel"],
  VF39zc6MDHY:["Boléro","Maurice Ravel"],
  ree21pWFrIY:["Salut d’amour","Edward Elgar"],
  "GxVgZFbpi3Y":["Waltz of the Flowers","P. I. Tchaikovsky"],
  YAcmAmzkHhk:["Symphony No. 7, I","Ludwig van Beethoven"],
  "4ucVjJ0R1ak":["Spring from The Four Seasons","Antonio Vivaldi"],
  X2bCBW9yIoo:["Jesu, Joy of Man’s Desiring","J. S. Bach"],
  "0fKfLssjjyY":["Jupiter from The Planets","Gustav Holst"],
  "3ogBO1_YThw":["Prelude from Cello Suite No. 1","J. S. Bach"],
  "2v4DVkuVgH0":["Detective Conan Main Theme", "Katsuo Ohno"],
  "hwIOUfq2_SE":["Butter-Fly", "Hidenori Chiwata"],
  "pF_REOMviPw":["Cry Baby", "Satoshi Fujihara"],
  "0R79t6b3ZNM":["departure!", "Hitoshi Haba"],
  "y9AUQpX-x5A":["energy flow", "Ryuichi Sakamoto"],
  "pu9C3liuHsw":["First Love", "Hikaru Utada"],
  "v7DbjCZLuIQ":["Flavor of Life (Ballad Version)", "Hikaru Utada"],
  "ZILvUJCBS4E":["I Do", "Yoko Kanno"],
  "AjwgolIvVqc":["Il Porco Rosso", "Joe Hisaishi"],
  "0tJ5fDPLIKk":["Secret of My Heart", "Aika Ohno"],
  "D95TtoOPwx8":["Time After Time (Hana Mau Machi de)", "Aika Ohno"],
  "YNy24szRkeU":["The Legend of Ashitaka", "Joe Hisaishi"],
  "M99FRjeoyrU":["Ashitaka and San", "Joe Hisaishi"],
  "nHpndje9tYI":["One Summer’s Day", "Joe Hisaishi"],
  "yARtdfaMkbc":["Ano Yume wo Nazotte", "Ayase"],
  "qAwd2DRKxfk":["Anpanman’s March", "Takashi Miki"],
  "EHWgI6lhljY":["Always with Me", "Yumi Kimura"],
  "WvLhCSL58-w":["Kirari", "Fujii Kaze"],
  "7PBCjWsTako":["Christmas Eve", "Tatsuro Yamashita"],
  "o5z4UULYjDE":["Chronostasis", "Motoo Fujiwara"],
  "P5yp9H9JOGg":["Satokibi Batake", "Naohiko Terashima"],
  "SxpnoKHpJKw":["Suteki na Holiday", "Mariya Takeuchi"],
  "3HIj15kQJ_0":["Sparkle", "Yojiro Noda"],
  "v2minKkUCMQ":["Tashika na Koto", "Kazumasa Oda"],
  "5u7tlgyOdBY":["Teru’s Song", "Aoi Teshima"],
  "iLZdoX_MxSM":["My Neighbor Totoro", "Azumi Inoue"],
  "9Mec8Z23NU0":["Dry Flower", "Yuuri"],
  "qvpHjloSZPM":["Doraemon no Uta", "Shunsuke Kikuchi"],
  "9L04kS4WNzc":["Hanamizuki", "Tatsuro Mashiko"],
  "OH7DxoRbHlY":["Hitorigotsu (Band Version)", "Shugo Tokumaru"],
  "6ouj107iEow":["Marigold", "Aimyon"],
  "Ygdp0VWxFdA":["Moonlight Densetsu", "Tetsuya Komoro"],
  "7hepEDXP0sg":["Princess Mononoke", "Joe Hisaishi"],
  "O12S9Z5o054":["Yasashisa ni Tsutsumareta Nara", "Yumi Arai"],
  "ui0rYD-mvwY":["Rouge no Dengon", "Yumi Arai"],
  "txv-ke2ZmDw":["Theme from Lupin III ’80", "Yuji Ohno"],
  "opXj7WjOcwI":["Robinson", "Masamune Kusano"],
  "BcXv7VJiqLs":["Ai no Hana", "Aimyon"],
  "Wgu1gy-KkN8":["Aitakute Ima", "Jun Sasaki"],
  "7PnDnkCFZgw":["Homura", "LiSA"],
  "ZriPwpBAK1k":["Hana no Na", "Motoo Fujiwara"],
  "6WifxaPeAI8":["Hana wa Saku", "Yoko Kanno"],
  "qpQb9TWaTT4":["Ponyo on the Cliff by the Sea", "Fujioka Fujimaki & Nozomi Ohashi"],
  "9uiCN4bfHiI":["Marunouchi Sadistic", "Sheena Ringo"],
  "LkU9_DJyJX4":["Carrying You", "Joe Hisaishi"],
  "ULtOpdlbWb4":["Gunjou", "Ayase"],
  "vQoCcuecZ_A":["Gekkouka", "YASU"],
  "YRYxQAJfsNA":["A Cruel Angel’s Thesis", "Yoko Takahashi"],
  "gw3QbUsjcw8":["A Cruel Angel’s Thesis", "Yoko Takahashi"],
  "W_kfqHZ7VTI":["Ito", "Miyuki Nakajima"],
  "8ytzV1-Q0WY":["Haru no Uta", "Masamune Kusano"],
  "mxo0ED_K5-Y":["Haru yo, Koi", "Yumi Matsutoya"],
  "KSrVdGP5FNE":["Haru Dorobou", "Yorushika"],
  "NXh_UR33VSY":["Merry-Go-Round of Life", "Joe Hisaishi"],
  "Bg6Hpbw7YWo":["The Promise of the World", "Yumi Kimura"],
  "OMFE5YvpEQA":["Seikai", "Yojiro Noda"],
  "PjqFbPeS8Us":["Soushi Souai", "aiko"],
  "V2hrD08hxaI":["Uchiage Hanabi", "DAOKO × Kenshi Yonezu"],
  "VDqJTD3Q4t0":["Neko", "DISH"],
  "T0inq0D3AqQ":["Hakujitsu", "King Gnu"],
  "1jaHNKV_a5w":["Utsukushii Hire", "Masamune Kusano"],
  "-fMGPVfFY9s":["Kaede", "Spitz"],
  "46-X-gzZVto":["Kaze ni Naru", "Ayano Tsuji"],
  "trKYU6sGJHI":["Konayuki", "Ryota Fujimaki"],
  "PW_dy9_gJiY":["Michite Yuku", "Fujii Kaze"],
  "0rkcyipK-9Y":["Yume wo Kanaete Doraemon", "mao"],
  "dNUckHXL0t8":["Yume wo Kanaete Doraemon", "mao"],
  "rbTYx8jdU9Y":["Mugen", "MY FIRST STORY"],
  "cDNXI7n59Dg":["Detective Conan Main Theme", "Katsuo Ohno Band"],
  "8qZuf_p-xl4":["Tsubasa wo Kudasai", "Kunihiko Murai"],
  "vkh1QGa5nSY":["Kamado Tanjiro no Uta", "Go Shiina"],
};

export default function LearningPage({locale}:{locale:Locale}){
  const pieces=visibleSongs(locale).flatMap(song=>visibleArrangements(locale,song).flatMap(a=>{
    const tags=tagsFor(a.id);
    if(!a.youtubeId || !a.stars || a.stars>6 || a.arrangement!=="solo" ||
      !tags.some(g=>["classical","jpop","anime","ghibli"].includes(g))) return [];
    const translated=locale==="en" ? english[a.youtubeId] : undefined;
    const artist=translated?.[1] || song.artist[locale] || song.artist.ja;
    return [{
      id:a.id, song:song.id, identity:normalize(song.title.ja)+"/"+normalize(song.artist.ja),
      title:translated?.[0] || (song.title[locale] || song.title.ja).replace(/ [(]初[.]{3}$/, ""),
      artist:/^(未確認|unconfirmed)$/i.test(artist)?"":artist,
      stars:a.stars, keys:a.keys, video:a.youtubeId, tags, links:visibleListings(locale,a)
    }];
  }));
  return <main className="library-page" lang={locale}>
    <LibraryHeader locale={locale} alternatePath={locale==="ja"?"/en/learning-path":"/learning-path"}/>
    <LearningPath pieces={pieces} locale={locale}/>
  </main>;
}
