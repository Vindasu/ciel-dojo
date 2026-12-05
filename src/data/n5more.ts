import { scramble } from './n4more'
import type { Kind, Line, Question } from './types'

// ---------------------------------------------------------------------------
// Extra N5 items in the style of the N5 paper: only N5-list kanji, everything else
// in kana, short everyday sentences. Covers every N5 問題 type:
//  文字・語彙: 漢字読み, 表記 (incl. katakana), 文脈規定, 言い換え類義
//  文法: 文法形式, ★ 文の組み立て, 文章の文法
//  読解: 短文, 中文, 情報検索
//  聴解: 課題理解, ポイント理解, 発話表現, 即時応答
// All sentences are original.
// ---------------------------------------------------------------------------

// 文法形式 — [prompt, choices (correct first), point, translation]
type F = [string, string[], string, string]
const FORM: F[] = [
  ['わたしは　まいあさ　パン（　）たべます。', ['を', 'に', 'が', 'で'], 'Object of a verb → を.', 'I eat bread every morning.'],
  ['きのう　ともだち（　）えいがを　見ました。', ['と', 'を', 'へ', 'が'], 'と = with (someone).', 'Yesterday I watched a movie with a friend.'],
  ['この　ペンは　だれ（　）ですか。', ['の', 'が', 'を', 'に'], 'だれの = whose.', 'Whose pen is this?'],
  ['にちようびに　デパート（　）かいものに　行きました。', ['へ', 'を', 'が', 'の'], 'Direction of going → へ (or に).', 'On Sunday I went shopping at the department store.'],
  ['この　レストランは　やすくて（　）。', ['おいしいです', 'おいしくです', 'おいしかったです', 'おいしいでした'], 'Adjective ＋ くて ＋ adjective: cheap and tasty.', 'This restaurant is cheap and tasty.'],
  ['きのうは　あまり　さむく（　）。', ['なかったです', 'ないです', 'ありました', 'でした'], 'Past negative of an い-adjective: さむくなかった.', 'It wasn’t very cold yesterday.'],
  ['へやが　くらいですから、でんきを（　）ください。', ['つけて', 'つけ', 'つける', 'つけた'], 'Request: て-form ＋ ください.', 'The room is dark, so please turn on the light.'],
  ['ここで　しゃしんを　とっては（　）。', ['いけません', 'いいです', 'ください', 'あります'], '～てはいけません = must not.', 'You must not take photos here.'],
  ['A「いっしょに　おちゃを　のみ（　）。」\nB「ええ、のみましょう。」', ['ませんか', 'ましたか', 'ません', 'ました'], '～ませんか = won’t you…? (invitation).', '"Shall we have some tea together?" "Yes, let’s."'],
  ['わたしは　本を　よむ（　）が　すきです。', ['の', 'を', 'に', 'で'], 'Dictionary form ＋ の turns a verb into a noun: よむのがすき.', 'I like reading books.'],
  ['まいばん　ねる（　）に、シャワーを　あびます。', ['まえ', 'あと', 'とき', 'ながら'], 'Dictionary form ＋ まえに = before doing.', 'Every night I shower before going to bed.'],
  ['ごはんを　たべた（　）で、はを　みがきます。', ['あと', 'まえ', 'から', 'まで'], 'た-form ＋ あとで = after doing.', 'I brush my teeth after eating.'],
  ['あした　えいがを　見に　行き（　）です。', ['たい', 'たく', 'て', 'ます'], 'ます-stem ＋ たい = want to.', 'I want to go and see a movie tomorrow.'],
  ['この　かばんは　あの　かばん（　）　小さいです。', ['より', 'ほど', 'から', 'まで'], 'A は B より ＋ adj = A is more ~ than B.', 'This bag is smaller than that bag.'],
  ['くだものの　中で　何（　）いちばん　すきですか。', ['が', 'を', 'に', 'は'], 'Question word ＋ が (question words never take は).', 'Which fruit do you like best?'],
  ['わたしの　へやに　テレビが　二つ（　）。', ['あります', 'います', 'です', 'します'], 'Things exist: あります (people/animals: います).', 'There are two TVs in my room.'],
  ['こうえんに　子どもが　たくさん（　）。', ['います', 'あります', 'です', 'なります'], 'People exist: います.', 'There are lots of children in the park.'],
  ['きょうは　いそがしいですから、パーティーに　行き（　）。', ['ません', 'ませんか', 'ましょう', 'たいです'], 'Busy → I won’t go: ～ません.', 'I’m busy today, so I won’t go to the party.'],
  ['A「なつやすみは　どこか　行きましたか。」\nB「いいえ、どこ（　）行きませんでした。」', ['にも', 'でも', 'かも', 'がも'], 'どこにも ＋ negative = nowhere.', '"Did you go anywhere for the summer holidays?" "No, I didn’t go anywhere."'],
  ['テストは　９時（　）１２時までです。', ['から', 'まで', 'に', 'で'], 'から～まで = from ~ until ~.', 'The test is from 9 to 12.'],
  ['山田さんは　いま　でんわを　かけて（　）。', ['います', 'あります', 'です', 'ます'], 'て-form ＋ います = is doing right now.', 'Yamada is on the phone right now.'],
  ['まどが　あいて（　）。', ['います', 'あいます', 'です', 'ました'], 'Intransitive て ＋ いる = state: the window is open.', 'The window is open.'],
  ['この　へやは　しずか（　）、ひろいです。', ['で', 'くて', 'に', 'な'], 'な-adjective connects with で: しずかで.', 'This room is quiet and spacious.'],
  ['どうぞ、たくさん　たべて（　）。', ['ください', 'います', 'あります', 'みます'], 'どうぞ～てください = please (go ahead and) do.', 'Please, eat a lot.'],
  ['あには　大学で　フランスごを　べんきょう（　）います。', ['して', 'し', 'する', 'した'], 'する → して ＋ いる.', 'My older brother is studying French at university.'],
  ['A「すみません、いま　何時ですか。」\nB「３時（　）です。」', ['ごろ', 'ぐらい', 'ずつ', 'しか'], 'Time ＋ ごろ = about (a point in time). ぐらい is for amounts/durations.', '"Excuse me, what time is it?" "About three."'],
  ['えきまで　バスで　２０分（　）かかります。', ['ぐらい', 'ごろ', 'から', 'に'], 'Amount/duration ＋ ぐらい = about.', 'It takes about 20 minutes by bus to the station.'],
  ['この　りんごは　一つ（　）１００円です。', ['で', 'を', 'が', 'の'], 'Counting a set price: 一つで = for one.', 'These apples are 100 yen each.'],
  ['あした　雨が　ふる（　）しれません。', ['かも', 'でも', 'から', 'のに'], '～かもしれません = might.', 'It might rain tomorrow.'],
  ['やさいは　きらいですが、トマト（　）たべます。', ['は', 'を', 'が', 'に'], 'Contrast は: I dislike vegetables, but tomatoes I do eat.', 'I don’t like vegetables, but I eat tomatoes.'],
  ['わたしは　まだ　なっとうを　たべた　ことが（　）。', ['ありません', 'いません', 'しません', 'できません'], 'た-form ＋ ことがない = have never done.', 'I’ve never eaten natto yet.'],
  ['のどが　かわきましたね。何か　のみ（　）か。', ['ましょう', 'ました', 'ません', 'ます'], '～ましょうか = shall we…? (suggestion).', 'I’m thirsty. Shall we drink something?'],
  ['A「この　ケーキ、おいしいですね。」\nB「そうですね。もう　一つ（　）？」', ['どうですか', 'どこですか', 'だれですか', 'いつですか'], 'Offering: もう一つどうですか = how about another?', '"This cake is tasty." "Isn’t it. How about another one?"'],
  ['しゅくだいが　おわって（　）、あそびに　行きます。', ['から', 'まで', 'ので', 'でも'], 'て-form ＋ から = after (doing first).', 'I’ll go and play after my homework is done.'],
  ['この　ふくは　ちょっと　大きいです。もう　少し　小さい（　）は　ありませんか。', ['の', 'が', 'を', 'も'], 'の replaces a noun already mentioned: 小さいの = a smaller one.', 'These clothes are a bit big. Don’t you have a smaller one?'],
  ['A「にほんごの　べんきょうは　どうですか。」\nB「むずかしいです（　）、たのしいです。」', ['が', 'から', 'と', 'て'], 'が = but.', '"How is studying Japanese?" "It’s hard, but fun."'],
]

// ★ — [before, pieces in order, star (1-4), after, translation]
type C = [string, string[], number, string, string]
const COMP: C[] = [
  ['A「きのうは　何を　しましたか。」\nB「ともだちと', ['こうえん', 'で', 'テニス', 'を'], 3, 'しました。」', 'I played tennis in the park with a friend.'],
  ['わたしの', ['うち', 'から', 'えき', 'まで'], 3, 'あるいて　１０分です。', 'It’s a ten-minute walk from my house to the station.'],
  ['A「あの　人は　だれですか。」\nB「あの', ['めがね', 'を', 'かけて', 'いる'], 3, '人ですか。山田さんです。」', 'The person wearing glasses? That’s Yamada.'],
  ['つくえの', ['上', 'に', 'ある', '本'], 3, 'は　わたしのです。', 'The book on the desk is mine.'],
  ['A「なつやすみに　どこへ　行きますか。」\nB「かぞく', ['と', 'いっしょに', 'ほっかいどう', 'へ'], 3, '行きます。」', 'I’m going to Hokkaido with my family.'],
  ['きのう', ['かった', 'くつ', 'は', 'とても'], 3, 'たかかったです。', 'The shoes I bought yesterday were very expensive.'],
  ['わたしは', ['まいにち', 'あさ', 'ごはん', 'を'], 3, 'たべます。', 'I eat breakfast every day.'],
  ['A「おなかが　すきましたね。」\nB「そうですね。', ['あの', 'みせ', 'で', 'ラーメン'], 3, 'を　たべませんか。」', 'Shall we eat ramen at that shop?'],
  ['この', ['かばん', 'は', 'かるくて', 'べんり'], 3, 'です。', 'This bag is light and handy.'],
  ['父は', ['しんぶん', 'を', 'よみながら', 'あさ'], 3, 'ごはんを　たべます。', 'My father eats breakfast while reading the newspaper.'],
]

// 文脈規定 — [prompt, choices (correct first), note, translation]
type Ctx = [string, string[], string, string]
const CONTEXT: Ctx[] = [
  ['テレビの　（　）が　大きいですから、小さく　して　ください。', ['おと', 'こえ', 'いろ', 'え'], '音（おと）= sound (of things). 声（こえ）= voice.', 'The TV is loud, so please turn it down.'],
  ['この　にもつは　（　）ですから、ふたりで　もちましょう。', ['おもい', 'かるい', 'ほそい', 'うすい'], '重い（おもい）= heavy.', 'This luggage is heavy, so let’s carry it together.'],
  ['ゆうびんきょくで　きってを　５まい　（　）。', ['かいました', 'うりました', 'とりました', 'もちました'], '切手を買う = buy stamps.', 'I bought five stamps at the post office.'],
  ['さむいですから、（　）を　きて　出かけます。', ['コート', 'くつした', 'ぼうし', 'めがね'], 'You wear (きる) a coat. Socks: はく. Hat: かぶる. Glasses: かける.', 'It’s cold, so I’ll wear a coat when I go out.'],
  ['あさ　おきて、まず　かおを　（　）。', ['あらいます', 'みがきます', 'はいります', 'かけます'], '顔を洗う = wash your face. はをみがく = brush teeth.', 'When I get up in the morning, I wash my face first.'],
  ['わからない　ことばは　じしょで　（　）ください。', ['しらべて', 'おしえて', 'ならって', 'かして'], '調べる（しらべる）= look up.', 'Please look up words you don’t know in the dictionary.'],
  ['きょうは　かぜが　（　）ですね。', ['つよい', 'たかい', 'ながい', 'おおい'], '風が強い = windy.', 'It’s windy today, isn’t it.'],
  ['この　みちを　まっすぐ　行って、つぎの　かどを　みぎに　（　）ください。', ['まがって', 'わたって', 'あるいて', 'とまって'], '角を曲がる = turn at the corner.', 'Go straight along this road and turn right at the next corner.'],
  ['かいだんを　（　）、２かいへ　行きます。', ['のぼって', 'はいって', 'とんで', 'のって'], '階段を上る（のぼる）= go up the stairs.', 'I go up the stairs to the second floor.'],
  ['わたしは　まいばん　１１時に　（　）。', ['ねます', 'おきます', 'すわります', 'たちます'], '寝る（ねる）= go to bed.', 'I go to bed at 11 every night.'],
  ['ぎんこうで　お金を　（　）。', ['おろしました', 'はらいました', 'つくりました', 'あけました'], 'お金をおろす = withdraw money.', 'I took money out at the bank.'],
  ['この　ラーメンは　（　）ですから、お水を　ください。', ['からい', 'あまい', 'ひくい', 'くらい'], '辛い（からい）= spicy.', 'This ramen is spicy, so water, please.'],
  ['でんしゃに　かさを　（　）しまいました。', ['わすれて', 'おぼえて', 'なくして', 'すてて'], '忘れる = leave something behind. (なくす = lose, with を — but you “forget” it on the train.)', 'I left my umbrella on the train.'],
  ['あたまが　いたいので、（　）を　のみました。', ['くすり', 'ごはん', 'おさけ', 'たばこ'], '薬を飲む = take medicine.', 'I had a headache, so I took some medicine.'],
  ['（　）が　ふって、さむいです。', ['ゆき', 'そら', 'くも', 'かぜ'], '雪が降る = it snows.', 'It’s snowing and cold.'],
]

// 言い換え類義 — [prompt with [[x]], choices (correct first), note]
type Para = [string, string[], string]
const PARA: Para[] = [
  ['この　まちは　[[ゆうめいです]]。', ['この　まちは　みんなが　しって　います。', 'この　まちは　ひとが　すくないです。', 'この　まちは　あたらしいです。', 'この　まちは　にぎやかでは　ありません。'], '有名 = everyone knows it.'],
  ['わたしは　[[りょうしん]]と　すんで　います。', ['わたしは　ちちと　ははと　すんで　います。', 'わたしは　あにと　あねと　すんで　います。', 'わたしは　ともだちと　すんで　います。', 'わたしは　そふと　そぼと　すんで　います。'], '両親（りょうしん）= father and mother.'],
  ['[[おととい]]　えいがを　見ました。', ['ふつか　まえに　えいがを　見ました。', 'きのう　えいがを　見ました。', 'きょう　えいがを　見ました。', 'あさって　えいがを　見ます。'], 'おととい = the day before yesterday (2 days ago).'],
  ['この　へやは　[[きれいじゃ　ありません]]。', ['この　へやは　きたないです。', 'この　へやは　ひろいです。', 'この　へやは　あかるいです。', 'この　へやは　しずかです。'], 'not clean = 汚い（きたない）.'],
  ['田中さんは　[[りょうりを　つくって　います]]。', ['田中さんは　だいどころに　います。', '田中さんは　にわに　います。', '田中さんは　げんかんに　います。', '田中さんは　としょかんに　います。'], 'Cooking → in the kitchen (台所 だいどころ).'],
  ['あの　人は　[[せが　たかいです]]。', ['あの　人は　大きいです。', 'あの　人は　小さいです。', 'あの　人は　わかいです。', 'あの　人は　げんきです。'], '背が高い = tall.'],
  ['きのう　[[しゅくだいを　しませんでした]]。', ['きのう　しゅくだいを　わすれました。', 'きのう　しゅくだいが　おわりました。', 'きのう　しゅくだいが　たくさん　ありました。', 'きのう　しゅくだいを　だしました。'], 'Didn’t do the homework ≈ forgot it.'],
  ['この　しごとは　[[かんたんです]]。', ['この　しごとは　やさしいです。', 'この　しごとは　むずかしいです。', 'この　しごとは　たのしいです。', 'この　しごとは　いそがしいです。'], '簡単（かんたん）= やさしい (easy).'],
  ['[[まいあさ]]　さんぽを　します。', ['あさは　いつも　さんぽを　します。', 'あさは　ときどき　さんぽを　します。', 'よるは　いつも　さんぽを　します。', 'あさは　あまり　さんぽを　しません。'], '毎朝 = every morning = あさはいつも.'],
  ['山田さんは　[[おしゃべりです]]。', ['山田さんは　よく　はなします。', '山田さんは　あまり　はなしません。', '山田さんは　よく　ねます。', '山田さんは　よく　たべます。'], 'おしゃべり = talkative.'],
]

// 漢字読み — [sentence with [[target]], choices (correct first), note]
const READ: [string, string[], string][] = [
  ['あそこに　[[白い]]　くるまが　あります。', ['しろい', 'くろい', 'あかい', 'あおい'], '白い（しろい）= white.'],
  ['[[毎日]]　にほんごを　べんきょうします。', ['まいにち', 'まいひ', 'まいび', 'まいじつ'], '毎日（まいにち）= every day.'],
  ['この　[[川]]は　とても　きれいです。', ['かわ', 'やま', 'うみ', 'いけ'], '川（かわ）= river.'],
  ['[[父]]は　かいしゃいんです。', ['ちち', 'はは', 'あに', 'あね'], '父（ちち）= (my) father.'],
  ['[[左]]の　ドアから　はいって　ください。', ['ひだり', 'みぎ', 'うしろ', 'となり'], '左（ひだり）= left.'],
  ['きょうは　[[天気]]が　いいですね。', ['てんき', 'でんき', 'てんぎ', 'げんき'], '天気（てんき）= weather. 電気 でんき = electricity.'],
  ['[[午後]]　ともだちに　あいます。', ['ごご', 'ごぜん', 'ごこう', 'ごうご'], '午後（ごご）= afternoon / p.m.'],
  ['[[外国]]へ　行った　ことが　ありますか。', ['がいこく', 'かいこく', 'がいごく', 'そとこく'], '外国（がいこく）= foreign country.'],
  ['きょうしつに　学生が　[[六人]]　います。', ['ろくにん', 'むにん', 'ろっにん', 'ろくじん'], '六人（ろくにん）.'],
  ['[[名前]]を　ここに　かいて　ください。', ['なまえ', 'なまい', 'めいぜん', 'なばえ'], '名前（なまえ）= name.'],
  ['[[先週]]の　どようびは　いそがしかったです。', ['せんしゅう', 'らいしゅう', 'こんしゅう', 'まいしゅう'], '先週（せんしゅう）= last week.'],
  ['その　[[電車]]は　はやいです。', ['でんしゃ', 'てんしゃ', 'でんじゃ', 'でんしや'], '電車（でんしゃ）= train.'],
  ['ここから　うみが　[[見えます]]。', ['みえます', 'きえます', 'いえます', 'もえます'], '見える（みえる）= can be seen.'],
  ['[[半分]]　たべて　ください。', ['はんぶん', 'はんふん', 'はぶん', 'はんぷん'], '半分（はんぶん）= half.'],
  ['この　[[雨]]は　あしたまで　ふるでしょう。', ['あめ', 'ゆき', 'かぜ', 'くも'], '雨（あめ）= rain.'],
  ['[[今年]]の　なつは　とても　あついです。', ['ことし', 'こんねん', 'いまとし', 'きょねん'], '今年（ことし）= this year — a special reading.'],
]

// 表記 — [sentence with [[kana]], choices (correct first), note]. N5 includes katakana words.
const WRITE: [string, string[], string][] = [
  ['[[テレビ]]を　見ます。', ['テレビ', 'テレビー', 'テルビ', 'デレビ'], 'テレビ. Watch for extra ー and dakuten.'],
  ['あさは　[[コーヒー]]を　のみます。', ['コーヒー', 'コーヒ', 'コヒー', 'ユーヒー'], 'コーヒー — two long vowels.'],
  ['[[ノート]]に　かいて　ください。', ['ノート', 'ノト', 'ソート', 'ノーナ'], 'ノート — ノ, not ソ; ト, not ナ.'],
  ['[[スーパー]]で　やさいを　かいます。', ['スーパー', 'ヌーパー', 'スーパ', 'スパー'], 'スーパー — ス vs ヌ.'],
  ['[[シャツ]]を　あらいました。', ['シャツ', 'ツャシ', 'シャシ', 'ツャツ'], 'シャツ — シ (strokes go up) vs ツ (strokes go down).'],
  ['あの　[[やま]]に　のぼりたいです。', ['山', '出', '川', '止'], '山（やま）= mountain.'],
  ['[[やすみ]]の　日に　なにを　しますか。', ['休み', '体み', '休すみ', '木み'], '休み（やすみ）— 亻 + 木.'],
  ['[[きた]]の　ほうに　山が　あります。', ['北', '比', '化', '此'], '北（きた）= north.'],
  ['[[たかい]]　ビルですね。', ['高い', '髙かい', '高かい', '京い'], '高い — okurigana is い only.'],
  ['ともだちと　[[はなし]]を　しました。', ['話', '語', '読', '詰'], '話（はなし）= talk. 語 = language, 読 = read.'],
  ['[[ひがし]]の　まどから　ひが　はいります。', ['東', '車', '束', '果'], '東（ひがし）= east. 車 = car.'],
]

interface RQ {
  q: string
  c: string[]
  x: string
}
interface Passage {
  kind: Kind
  title: string
  intro?: string
  text: string
  qs: RQ[]
}
const PASSAGES: Passage[] = [
  {
    kind: 'reading-short', title: 'メモ', intro: 'リーさんの　つくえの　上に　この　メモが　あります。',
    text: `リーさん

あしたの　クラスは　９時からでは　なくて、１０時からです。
きょうしつも　かわります。２０１では　なくて、３０２です。
じしょを　もって　きて　ください。

たなか`,
    qs: [{ q: 'リーさんは　あした　何時に　どこへ　行きますか。', c: ['１０時に　３０２へ　行きます。', '９時に　３０２へ　行きます。', '１０時に　２０１へ　行きます。', '９時に　２０１へ　行きます。'], x: 'Both things changed: 9→10時, 201→302.' }],
  },
  {
    kind: 'reading-short', title: 'てがみ',
    text: `わたしの　へやは　えきから　あるいて　５分です。へやは　あまり　ひろく　ありませんが、まどが　大きくて　あかるいです。へやの　近くに　スーパーと　こうえんが　あります。こうえんは　しずかで、よく　本を　よみに　行きます。`,
    qs: [{ q: 'この　人の　へやは　どんな　へやですか。', c: ['あかるい　へや', 'ひろい　へや', 'えきから　とおい　へや', 'しずかな　へや'], x: 'まどが大きくてあかるい. It is NOT spacious (あまりひろくありません), and the park — not the room — is quiet.' }],
  },
  {
    kind: 'reading-short', title: 'おしらせ', intro: 'がっこうに　この　おしらせが　あります。',
    text: `りゅうがくせいの　みなさんへ

１２月１５日（金）に　パーティーを　します。
じかん：午後６時から　８時まで
ばしょ：１かいの　しょくどう
のみものは　がっこうに　あります。たべものを　一つ　もって　きて　ください。

がっこうの　じむしょ`,
    qs: [{ q: 'パーティーに　何を　もって　いきますか。', c: ['たべもの', 'のみもの', 'たべものと　のみもの', '何も　もって　いきません'], x: 'のみものはがっこうにあります — just bring one food item.' }],
  },
  {
    kind: 'reading-short', title: 'メール', intro: 'マリアさんが　やまださんに　メールを　かきました。',
    text: `やまださん

あしたの　えいがですが、わたしは　午前中　しごとが　あります。
１時の　えいがは　見られませんから、４時のに　しませんか。
えいがかんの　前で　３時半に　あいましょう。

マリア`,
    qs: [{ q: 'ふたりは　何時に　あいますか。', c: ['３時半', '１時', '４時', '午前中'], x: 'They meet at 3:30 in front of the cinema; the movie is at 4.' }],
  },
  {
    kind: 'reading-short', title: 'にっき',
    text: `きょうは　あさから　雨でした。ともだちと　こうえんで　テニスを　する　やくそくでしたが、できませんでした。それで、ふたりで　わたしの　うちで　ゲームを　しました。そのあと、近くの　みせで　ラーメンを　たべました。`,
    qs: [{ q: 'この　人は　きょう　何を　しましたか。', c: ['うちで　ゲームを　しました。', 'こうえんで　テニスを　しました。', 'ともだちの　うちへ　行きました。', 'うちで　ラーメンを　つくりました。'], x: 'Tennis was cancelled by rain; they played games at the writer’s house, then ate ramen at a shop nearby.' }],
  },
  {
    kind: 'reading-mid', title: 'さくぶん「わたしの　日よう日」',
    text: `　わたしは　日よう日の　あさ、いつも　８時ごろ　おきます。それから　いぬと　さんぽに　行きます。こうえんを　一かい　あるいて、うちに　かえります。
　ひるごはんの　あと、ときどき　ともだちと　かいものに　行きます。でも、先週の　日よう日は　ともだちが　かぜを　ひいて、いっしょに　行けませんでした。わたしは　ひとりで　としょかんへ　行って、本を　３さつ　かりました。
　よるは　かぞくと　いっしょに　ごはんを　たべます。日よう日の　ばんごはんは　いつも　父が　つくります。父の　カレーは　とても　おいしいです。`,
    qs: [
      { q: 'この　人は　日よう日の　あさ、何を　しますか。', c: ['いぬと　さんぽを　します。', 'ともだちと　かいものに　行きます。', 'としょかんへ　行きます。', 'ばんごはんを　つくります。'], x: '８時ごろおきます。それからいぬとさんぽに行きます。' },
      { q: '先週の　日よう日、この　人は　何を　しましたか。', c: ['ひとりで　本を　かりに　行きました。', 'ともだちと　かいものに　行きました。', 'かぜを　ひいて、うちで　ねました。', '父と　カレーを　つくりました。'], x: 'Her friend caught a cold, so she went to the library alone and borrowed three books.' },
    ],
  },
  {
    kind: 'reading-mid', title: 'さくぶん「日本の　でんしゃ」',
    text: `　わたしは　先月　日本へ　きました。日本の　でんしゃは　とても　べんりです。じかんどおりに　きますし、えきも　きれいです。
　でも、あさの　でんしゃは　人が　とても　おおいです。わたしは　はじめて　あさ　８時の　でんしゃに　のった　とき、とても　びっくりしました。それで、いまは　７時に　うちを　出て、すいて　いる　でんしゃに　のります。
　学校に　はやく　つきますから、きょうしつで　にほんごの　しゅくだいを　します。`,
    qs: [
      { q: 'この　人は　どうして　びっくりしましたか。', c: ['あさの　でんしゃに　人が　おおかったから', 'でんしゃが　じかんどおりに　こなかったから', 'えきが　きたなかったから', 'でんしゃが　すいて　いたから'], x: 'あさのでんしゃは人がとてもおおい — that surprised her the first time.' },
      { q: 'この　人は　いま　学校に　ついてから　何を　しますか。', c: ['しゅくだいを　します。', 'でんしゃに　のります。', 'あさごはんを　たべます。', 'ともだちと　はなします。'], x: '学校にはやくつきますから、きょうしつでしゅくだいをします。' },
    ],
  },
  {
    kind: 'info-search', title: 'プールの　あんない',
    intro: 'ジョンさんは　プールに　行きたいです。土よう日の　午後に　行きます。おとなです。',
    text: `【市民プール】
　　　　　　　　　月～金　　　　　　土・日
あいて　いる　じかん　９:００～２０:００　　１０:００～１８:００
おとな　　　　　　　４００円　　　　　５００円
子ども（１２さいまで）　２００円　　　　　２５０円

※ 火よう日は　やすみです。
※ ぼうしを　かぶって　ください。ぼうしは　１００円で　かえます。`,
    qs: [{ q: 'ジョンさんは　ぼうしを　もって　いません。ぜんぶで　いくら　はらいますか。', c: ['６００円', '５００円', '４００円', '５００円と　ぼうし'], x: 'Saturday adult = ５００円, plus a cap at １００円 (※ caps are required) = ６００円.' }],
  },
  {
    kind: 'info-search', title: 'としょかんの　おしらせ',
    intro: 'アンナさんは　日本の　えほんを　かりたいです。にちようびしか　ひまが　ありません。',
    text: `【さくら　としょかん】
・あいて　いる　日：火よう日～日よう日（月よう日は　やすみ）
・じかん：午前１０時～午後６時（日よう日は　午後５時まで）
・本は　一人　５さつまで　２しゅうかん　かりられます。
・はじめて　かりる　人は、カードを　つくります。カードを　つくる　とき、なまえと　じゅうしょが　わかる　ものを　もって　きて　ください。`,
    qs: [{ q: 'アンナさんは　はじめて　本を　かります。何時までに　としょかんへ　行かなければ　なりませんか。', c: ['午後５時', '午後６時', '午前１０時', '月よう日は　やすみです'], x: 'She can only go on Sunday, and on Sundays it closes at 5 p.m. (She also needs ID for the card.)' }],
  },
]

// 文章の文法 — passage with blanks
const TEXT: { title: string; intro: string; text: string; blanks: { c: string[]; x: string }[] }[] = [
  {
    title: 'わたしの　すきな　たべもの', intro: 'りゅうがくせいが　かいた　さくぶんです。',
    text: '　わたしは　すしが　すきです。日本に　くる　［１］、すしを　たべた　ことが　ありませんでした。\n　はじめて　たべた　とき、とても　おいしかったです。［２］、いまは　まいしゅう　たべに　行きます。\n　えきの　ちかくに　やすい　すしやが　［３］。こんど　くにの　かぞくが　日本に　きたら、いっしょに　［４］　つもりです。',
    blanks: [
      { c: ['まえ', 'あと', 'とき', 'まで'], x: 'Dictionary form ＋ まえ(は) = before coming to Japan.' },
      { c: ['それで', 'でも', 'しかし', 'それから'], x: 'それで = and so (result).' },
      { c: ['あります', 'います', 'です', 'します'], x: 'A shop exists → あります.' },
      { c: ['行く', '行った', '行って', '行き'], x: 'つもり follows the dictionary form.' },
    ],
  },
]

// 聴解
const M = (t: string): Line => ({ s: 'M', t })
const W = (t: string): Line => ({ s: 'F', t })
const N = (t: string): Line => ({ s: 'N', t })
interface LItem {
  kind: 'task' | 'point' | 'utterance' | 'response'
  intro?: string
  question?: string
  scene?: string
  lines: Line[]
  c: string[]
  x: string
}
const LISTEN: LItem[] = [
  {
    kind: 'task', intro: 'おんなの　ひとと　おとこの　ひとが　はなして　います。', question: 'おとこの　ひとは　なにを　かいますか。',
    lines: [W('スーパーへ　行くの？　じゃあ、たまごを　かって　きて。'), M('いいよ。ほかには？'), W('うーん、パンも。あ、パンは　まだ　あった。ぎゅうにゅうを　おねがい。'), M('わかった。たまごと　ぎゅうにゅうだね。')],
    c: ['たまごと　ぎゅうにゅう', 'たまごと　パン', 'パンと　ぎゅうにゅう', 'たまごと　パンと　ぎゅうにゅう'], x: 'Bread was crossed off (まだあった) — eggs and milk.',
  },
  {
    kind: 'task', intro: 'せんせいが　がくせいに　はなして　います。', question: 'がくせいは　あした　なにを　もって　きますか。',
    lines: [W('あしたは　こうえんで　えを　かきます。えんぴつと　かみは　わたしが　もって　いきます。'), W('みなさんは　おべんとうと　のみものを　もって　きて　ください。'), W('あ、あめが　ふったら　きょうしつで　かきますから、かさは　いりませんよ。')],
    c: ['おべんとうと　のみもの', 'えんぴつと　かみ', 'かさと　おべんとう', 'えんぴつと　のみもの'], x: 'The teacher brings pencils and paper; students bring lunch and a drink.',
  },
  {
    kind: 'task', intro: 'おとこの　ひとと　おんなの　ひとが　でんわで　はなして　います。', question: 'ふたりは　どこで　あいますか。',
    lines: [M('もしもし、いま　えきに　つきました。'), W('あ、わたしは　いま　ほんやに　います。えきの　まえの　ほんやです。'), M('じゃあ、ぼくが　そこへ　行きましょうか。'), W('いいえ、わたしが　えきへ　行きます。きっぷうりばの　まえで　まって　いて　ください。')],
    c: ['えきの　きっぷうりばの　まえ', 'ほんやの　なか', 'ほんやの　まえ', 'えきの　なか　の　みせ'], x: 'She will come to the station — wait in front of the ticket machines.',
  },
  {
    kind: 'task', intro: 'かいしゃで　おとこの　ひとと　おんなの　ひとが　はなして　います。', question: 'おんなの　ひとは　なんまい　コピーしますか。',
    lines: [M('すみません、この　しりょうを　コピーして　ください。'), W('はい、なんまいですか。'), M('かいぎに　でる　ひとは　８にんです。'), W('じゃあ、８まいですね。'), M('あ、ぼくの　ぶんは　いりません。もう　ありますから。')],
    c: ['７まい', '８まい', '９まい', '１まい'], x: '8 people, but he already has his copy → 7.',
  },
  {
    kind: 'task', intro: 'みせで　おんなの　ひとと　みせの　ひとが　はなして　います。', question: 'おんなの　ひとは　どれを　かいますか。',
    lines: [W('すみません、その　あかい　かばんを　みせて　ください。'), M('はい、どうぞ。'), W('うーん、ちょっと　大きいですね。もう　すこし　小さいのは　ありますか。'), M('あおいのなら　小さいのが　ありますよ。'), W('じゃあ、あおくて　小さいのを　ください。')],
    c: ['あおくて　小さい　かばん', 'あかくて　大きい　かばん', 'あかくて　小さい　かばん', 'あおくて　大きい　かばん'], x: 'Only the blue one comes in small — she buys that.',
  },
  {
    kind: 'task', intro: 'おとこの　ひとと　おんなの　ひとが　はなして　います。', question: 'おとこの　ひとは　なんようびに　びょういんへ　行きますか。',
    lines: [M('はが　いたいから、びょういんへ　行きたいんだけど……。'), W('えきの　ちかくの　びょういん？　あそこは　すいようびは　やすみだよ。'), M('そう。あしたは　かいしゃが　あるし……きんようびの　ごごは？'), W('きんようびは　あいて　いるよ。'), M('じゃあ、きんようびに　行くよ。')],
    c: ['きんようび', 'すいようび', 'あした', 'どようび'], x: 'Wednesday closed, tomorrow work → Friday.',
  },
  {
    kind: 'point', intro: 'おとこの　ひとと　おんなの　ひとが　はなして　います。', question: 'おんなの　ひとは　きのう　なにを　しましたか。',
    lines: [M('きのうは　なにを　しましたか。'), W('ともだちと　えいがを　みに　行く　つもりでした。でも、ともだちが　びょうきに　なって……。'), M('そうですか。じゃあ、うちに　いましたか。'), W('いいえ、ひとりで　びじゅつかんへ　行きました。')],
    c: ['ひとりで　びじゅつかんへ　行きました。', 'ともだちと　えいがを　みました。', 'うちに　いました。', 'ともだちの　おみまいに　行きました。'], x: 'The movie was cancelled; she went to the art museum alone.',
  },
  {
    kind: 'point', intro: 'おんなの　ひとが　はなして　います。', question: 'おんなの　ひとの　いえは　どれですか。',
    lines: [W('わたしの　いえは　えきから　あるいて　１０ぷんです。'), W('となりに　こうえんが　あります。'), W('いえの　まえに　大きい　木が　あります。くるまは　ありません。')],
    c: ['こうえんの　となりで、まえに　木が　ある　いえ', 'こうえんの　となりで、まえに　くるまが　ある　いえ', 'えきの　まえで、木が　ある　いえ', 'こうえんの　なかの　いえ'], x: 'Next to a park, a big tree in front, no car.',
  },
  {
    kind: 'point', intro: 'おとこの　ひとと　おんなの　ひとが　はなして　います。', question: 'おとこの　ひとは　どうして　おくれましたか。',
    lines: [W('どうしたの？　３０ぷんも　おくれて。'), M('ごめん。ねぼうじゃ　ないよ。でんしゃも　ちゃんと　きた。'), W('じゃあ、どうして？'), M('さいふを　わすれて、とちゅうで　うちに　かえったんだ。')],
    c: ['さいふを　とりに　かえったから', 'ねぼうしたから', 'でんしゃが　おくれたから', 'みちが　わからなかったから'], x: 'Not oversleeping, not the train — he went home for his wallet.',
  },
  {
    kind: 'point', intro: 'おとこの　ひとが　はなして　います。', question: 'おとこの　ひとは　なにで　かいしゃへ　行きますか。',
    lines: [M('まえは　バスで　かいしゃへ　行って　いました。'), M('でも、あさは　みちが　こんで　いて、じかんが　かかります。'), M('それで、いまは　じてんしゃで　行って　います。あめの　ひだけ　でんしゃです。')],
    c: ['じてんしゃ', 'バス', 'でんしゃ', 'あるいて'], x: 'Now by bike; train only on rainy days; bus was before.',
  },
  {
    kind: 'point', intro: 'おんなの　ひとと　おとこの　ひとが　はなして　います。', question: 'パーティーは　なんじからですか。',
    lines: [W('あしたの　パーティー、６じからですよね。'), M('いいえ、７じからに　なりました。'), W('そうですか。じゃあ、６じはんに　えきで　あいましょう。')],
    c: ['７じ', '６じ', '６じはん', '５じはん'], x: 'Changed to 7. 6:30 is when they meet at the station.',
  },
  // 発話表現 — narrator describes the scene; choices are what you say
  { kind: 'utterance', scene: 'ともだちの　いえに　つきました。なんと　いいますか。', lines: [], c: ['おじゃまします。', 'いってきます。', 'ただいま。'], x: 'Entering someone else’s home: おじゃまします. ただいま is for your own home.' },
  { kind: 'utterance', scene: 'ごはんを　たべる　まえです。なんと　いいますか。', lines: [], c: ['いただきます。', 'ごちそうさまでした。', 'おやすみなさい。'], x: 'Before eating: いただきます. After: ごちそうさまでした.' },
  { kind: 'utterance', scene: 'みちが　わかりません。なんと　いいますか。', lines: [], c: ['すみません、えきは　どこですか。', 'えきは　あそこですよ。', 'えきへ　行きませんか。'], x: 'Asking the way: すみません、～はどこですか.' },
  { kind: 'utterance', scene: 'ともだちに　ペンを　かりたいです。なんと　いいますか。', lines: [], c: ['ペンを　かして　ください。', 'ペンを　かりて　ください。', 'ペンを　あげましょうか。'], x: 'Borrowing = asking them to lend (かす): かしてください.' },
  { kind: 'utterance', scene: 'うちを　出ます。かぞくに　なんと　いいますか。', lines: [], c: ['いってきます。', 'いってらっしゃい。', 'おかえりなさい。'], x: 'The one leaving says いってきます; the family replies いってらっしゃい.' },
  // 即時応答
  { kind: 'response', lines: [W('はじめまして。どうぞ　よろしく。')], c: ['こちらこそ、よろしく　おねがいします。', 'どういたしまして。', 'では、また。'], x: 'Reply to よろしく: こちらこそ.' },
  { kind: 'response', lines: [M('おさきに　しつれいします。')], c: ['おつかれさまでした。', 'いらっしゃいませ。', 'おじゃまします。'], x: 'Someone leaving work first → おつかれさまでした.' },
  { kind: 'response', lines: [W('この　りんご、いくらですか。')], c: ['ひとつ　１５０円です。', 'あそこに　あります。', 'あかい　りんごです。'], x: 'いくら asks the price.' },
  { kind: 'response', lines: [M('きのうは　ありがとう　ございました。')], c: ['いいえ、どういたしまして。', 'はい、ありがとう　ございます。', 'いいえ、ごめんなさい。'], x: 'Reply to thanks: どういたしまして.' },
  { kind: 'response', lines: [W('いっしょに　おひるを　たべませんか。')], c: ['ええ、いいですね。', 'はい、たべませんでした。', 'いいえ、たべました。'], x: 'Accepting an invitation: いいですね.' },
  { kind: 'response', lines: [M('しゅっしんは　どちらですか。')], c: ['タイです。', 'きょうしつです。', 'あちらです。'], x: '出身 = where you’re from.' },
  { kind: 'response', lines: [W('おげんきですか。')], c: ['はい、おかげさまで。', 'はい、いただきます。', 'いいえ、けっこうです。'], x: 'How are you? → おかげさまで (I’m well, thanks).' },
]

function rot<T>(c: T[], k: number) {
  const n = ((k % c.length) + c.length) % c.length
  const out = [...c.slice(n), ...c.slice(0, n)]
  return { choices: out, answer: out.indexOf(c[0]) }
}

export function n5Questions(): Question[] {
  const out: Question[] = []
  FORM.forEach(([p, c, x, en], i) => out.push({ id: `n5f-${i}`, level: 5, section: 'grammar', kind: 'grammar-form', prompt: p, ...rot(c, i * 3 + 1), explain: x, en }))
  COMP.forEach(([before, pieces, star, after, en], i) => {
    const blanks = pieces.map((_, j) => (j === star - 1 ? '＿★＿' : '＿＿＿')).join(' ')
    const correct = pieces[star - 1]
    const shown = scramble(pieces, correct, (i * 3 + 2) % 4, i + 1)
    out.push({
      id: `n5c-${i}`, level: 5, section: 'grammar', kind: 'composition', prompt: `${before} ${blanks} ${after}`,
      choices: shown, answer: shown.indexOf(correct), explain: `Correct order: ${before.replace(/\n/g, ' ')}${pieces.join(' · ')}${after}`, en,
    })
  })
  CONTEXT.forEach(([p, c, x, en], i) => out.push({ id: `n5x-${i}`, level: 5, section: 'vocab', kind: 'context', prompt: p, ...rot(c, i * 3 + 2), explain: x, en }))
  PARA.forEach(([p, c, x], i) =>
    out.push({ id: `n5p-${i}`, level: 5, section: 'vocab', kind: 'paraphrase', prompt: p + '\n（＿＿＿の　ぶんと　だいたい　おなじ　いみの　ぶんは　どれですか。）', ...rot(c, i * 3), explain: x }),
  )
  READ.forEach(([p, c, x], i) =>
    out.push({ id: `n5k-${i}`, level: 5, section: 'vocab', kind: 'kanji-reading', prompt: `${p}\n（＿＿＿の　ことばは　ひらがなで　どう　かきますか。）`, ...rot(c, i * 3 + 1), explain: x }),
  )
  WRITE.forEach(([p, c, x], i) =>
    out.push({ id: `n5o-${i}`, level: 5, section: 'vocab', kind: 'orthography', prompt: `${p}\n（＿＿＿の　ことばは　どう　かきますか。）`, ...rot(c, i * 3 + 2), explain: x }),
  )
  PASSAGES.forEach((p, pi) =>
    p.qs.forEach((rq, qi) =>
      out.push({
        id: `n5r-${pi}-${qi}`, level: 5, section: 'reading', kind: p.kind,
        passageTitle: p.intro ? `${p.title}　—　${p.intro}` : p.title, passage: p.text, group: `n5r-${pi}`,
        prompt: rq.q, ...rot(rq.c, pi * 3 + qi * 2 + 1), explain: rq.x,
      }),
    ),
  )
  TEXT.forEach((t, ti) =>
    t.blanks.forEach((b, bi) =>
      out.push({
        id: `n5t-${ti}-${bi}`, level: 5, section: 'grammar', kind: 'text-grammar',
        passageTitle: `${t.title}　—　${t.intro}`, passage: t.text, group: `n5t-${ti}`,
        prompt: `［${bi + 1}］に　入る　ものは　どれですか。`, ...rot(b.c, ti * 5 + bi * 3 + 1), explain: b.x,
      }),
    ),
  )
  LISTEN.forEach((it, i) => {
    const spoken = it.kind === 'utterance' || it.kind === 'response'
    const audio: Line[] = spoken ? (it.scene ? [N(it.scene)] : it.lines) : [N(`${it.intro ?? ''}${it.question}`), ...it.lines, N(it.question!)]
    out.push({
      id: `n5l-${i}`, level: 5, section: 'listening', kind: it.kind,
      prompt: it.question ?? it.scene ?? 'ぶんを　きいて、1から3の　なかから、いちばん　いい　ものを　ひとつ　えらんで　ください。',
      audio, spokenChoices: spoken, ...rot(it.c, i * 2 + 1), explain: it.x,
    })
  })
  return out
}
