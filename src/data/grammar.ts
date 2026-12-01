import { NOTES, TEXT_NOTES } from './notes'
import type { Level, Question } from './types'

// ---------------------------------------------------------------------------
// 問題1 文法形式の判断 — choose the form that fits （　）.
// g(level, prompt, [4 choices], correct (1-4), explanation)
// ---------------------------------------------------------------------------
type G = [Level, string, string[], number, string]

const FORM: G[] = [
  // ---------------- N4 ----------------
  [4, '宿題を全部（　）、遊びに行ってもいいよ。', ['やってしまったら', 'やってしまうと', 'やってしまいながら', 'やってしまうので'], 1, '～てしまったら = once you have completely finished. Permission (～てもいい) after a completed condition takes たら.'],
  [4, '電車の中にかさを（　）しまいました。', ['忘れて', '忘れた', '忘れる', '忘れ'], 1, 'Verb て-form ＋ しまう = did something regrettable/accidentally. 忘れてしまいました = I (accidentally) left it.'],
  [4, 'パーティーの前に、飲み物を買って（　）ください。', ['おいて', 'あって', 'いて', 'みて'], 1, '～ておく = do in advance / to prepare. 買っておいてください = please buy them ahead of time.'],
  [4, '窓が開けて（　）。だれが開けたのでしょう。', ['あります', 'います', 'おきます', 'しまいます'], 1, 'Transitive verb ＋ てある describes a state someone intentionally caused. 開けてあります = has been (left) opened.'],
  [4, '日本へ行った（　）ありますか。', ['ことが', 'ものが', 'ほうが', 'ところが'], 1, 'た-form ＋ ことがある = have experience of doing.'],
  [4, '熱があるなら、今日は早く（　）ほうがいいですよ。', ['寝た', '寝ます', '寝て', '寝ない'], 1, 'Advice: た-form ＋ ほうがいい ("you\'d better ..."). The negative uses ない-form: 寝ないほうがいい.'],
  [4, '毎日野菜を食べる（　）しています。', ['ように', 'ために', 'ことが', 'そうに'], 1, '～ようにする = make an effort / make a habit of doing.'],
  [4, '日本に来て一年たって、日本語が話せる（　）なりました。', ['ように', 'ことに', 'ために', 'そうに'], 1, 'Potential/dictionary form ＋ ようになる = came to be able to / a change in ability or habit.'],
  [4, 'いろいろ考えて、来年留学する（　）しました。', ['ことに', 'ように', 'ことが', 'ものに'], 1, '～ことにする = decide (by yourself) to do.'],
  [4, '来月から大阪の支店で働く（　）なりました。', ['ことに', 'ように', 'ために', 'ところに'], 1, '～ことになる = it has been decided (by others / circumstances).'],
  [4, '夏休みは国へ帰る（　）です。', ['つもり', 'はず', 'まま', 'ところ'], 1, '～つもり = intend to.'],
  [4, '空が暗くなってきました。雨が（　）そうです。', ['降り', '降る', '降った', '降って'], 1, 'ます-stem ＋ そうだ = "looks like it is about to" (appearance). 降りそうです.'],
  [4, '天気予報によると、明日は雨が（　）そうです。', ['降る', '降り', '降って', '降ろう'], 1, 'Plain form ＋ そうだ = hearsay ("I heard that ..."). With ～によると it is always hearsay.'],
  [4, 'このケーキはとても（　）そうですね。', ['おいし', 'おいしい', 'おいしく', 'おいしいの'], 1, 'い-adjective: drop い ＋ そう = looks ~. おいしそう. (Exception: いい → よさそう)'],
  [4, '田中さんは今日休みです。かぜを（　）らしいです。', ['ひいた', 'ひき', 'ひいて', 'ひけ'], 1, 'Plain form ＋ らしい = apparently / I hear that (based on information).'],
  [4, 'あの店はいつも人がたくさん並んでいます。おいしい（　）です。', ['よう', 'そう', 'こと', 'もの'], 1, 'Plain form ＋ ようだ = it seems (based on what I observe). い-adj ＋ よう: おいしいようです.'],
  [4, 'メールを送りましたから、山田さんはもう知っている（　）です。', ['はず', 'つもり', 'ため', 'こと'], 1, '～はずだ = should be (logical expectation).'],
  [4, 'もしかしたら、明日は雪が降る（　）。', ['かもしれません', 'はずです', 'つもりです', 'ことです'], 1, 'もしかしたら pairs with ～かもしれない (might).'],
  [4, 'このボタンを（　）、ドアが開きます。', ['押すと', '押しても', '押すのに', '押しながら'], 1, '～と = whenever / automatically (a natural or mechanical result).'],
  [4, '安ければ（　）ほど、たくさん売れます。', ['安い', '安く', '安くて', '安かった'], 1, '～ば～ほど = the more ..., the more. 安ければ安いほど.'],
  [4, 'もし宝くじが（　）、世界旅行をしたいです。', ['当たったら', '当たると', '当たるなら', '当たるので'], 1, 'Hypothetical "if X happens" + a wish → たら.'],
  [4, '京都へ行く（　）、新幹線が便利ですよ。', ['なら', 'たら', 'と', 'ても'], 1, '～なら = "if (it\'s the case that) you\'re going to..." used for advice based on the listener\'s plan.'],
  [4, 'たくさん勉強した（　）、試験に落ちてしまった。', ['のに', 'ので', 'から', 'ために'], 1, '～のに = "even though" with disappointment/surprise.'],
  [4, '音楽を聞き（　）、勉強します。', ['ながら', 'たり', 'ても', 'のに'], 1, 'ます-stem ＋ ながら = while doing (same person, two actions at once).'],
  [4, '日曜日は掃除をし（　）、洗濯をしたりします。', ['たり', 'ながら', 'て', 'ても'], 1, '～たり～たりする = do things like A and B.'],
  [4, 'このカレーは辛（　）、食べられません。', ['すぎて', 'すぎで', 'すぎに', 'すぎると'], 1, 'い-adj stem ＋ すぎる = too ~. て-form gives the reason: 辛すぎて.'],
  [4, 'このペンはとても書き（　）です。', ['やすい', 'ながら', 'すぎ', 'たり'], 1, 'ます-stem ＋ やすい = easy to do.'],
  [4, 'すみません、この機械の使い（　）を教えてください。', ['方', '事', '所', '物'], 1, 'ます-stem ＋ 方 (かた) = how to / way of doing.'],
  [4, '母は私に部屋を掃除（　）。', ['させました', 'されました', 'させられました', 'しました'], 1, 'Causative: X は Y に ～させる = X makes/lets Y do.'],
  [4, '私は子どものころ、母に野菜を食べ（　）。', ['させられました', 'させました', 'られました', 'ました'], 1, 'Causative-passive: I was made to eat (by mother). 食べさせられる.'],
  [4, '電車の中でだれかに足を（　）。', ['ふまれました', 'ふませました', 'ふみました', 'ふまさせました'], 1, 'Passive of suffering: 足をふまれた = (someone) stepped on my foot.'],
  [4, 'この本は世界中で（　）います。', ['読まれて', '読ませて', '読んで', '読めて'], 1, 'Passive: 読まれている = is (being) read.'],
  [4, '友だちが誕生日にケーキを作って（　）。', ['くれました', 'あげました', 'もらいました', 'やりました'], 1, 'Someone does something for me (the speaker) → ～てくれる.'],
  [4, '私は田中さんに駅まで送って（　）。', ['もらいました', 'くれました', 'あげました', 'させました'], 1, '私は X に ～てもらう = I had X do it for me.'],
  [4, '私は妹にお菓子を買って（　）。とても喜んでいました。', ['あげました', 'くれました', 'もらいました', 'いただきました'], 1, 'I do something for someone else → ～てあげる.'],
  [4, '先生に作文を見て（　）。', ['いただきました', 'くださいました', 'さしあげました', 'あげました'], 1, 'Humble version of ～てもらう when receiving from a superior: ～ていただく.'],
  [4, '社長が明日のパーティーに（　）そうです。', ['いらっしゃる', 'まいる', 'うかがう', 'おる'], 1, 'Honorific (尊敬語) for 来る/行く/いる: いらっしゃる. まいる/うかがう/おる are humble.'],
  [4, '先生、どうぞこちらで少し（　）ください。', ['お待ち', 'お待って', '待ち', 'お待ちして'], 1, 'Honorific request: お＋ます-stem＋ください → お待ちください.'],
  [4, '「お名前は何と（　）か。」「田中と申します。」', ['おっしゃいます', '申します', 'いたします', '参ります'], 1, 'おっしゃる is honorific for 言う (about the listener). 申す is humble (about yourself).'],
  [4, '先生の作品を（　）。とてもすばらしかったです。', ['拝見しました', 'ご覧になりました', '見られました', 'お見えになりました'], 1, 'Humble for 見る: 拝見する. ご覧になる is honorific (for others).'],
  [4, '重そうですね。荷物をお（　）しましょうか。', ['持ち', '持って', '持つ', '持た'], 1, 'Humble offer: お＋ます-stem＋する. お持ちしましょうか = Shall I carry it for you?'],
  [4, '明日は早く起き（　）。', ['なければなりません', 'なくてもいいです', 'てはいけません', 'たことがあります'], 1, '～なければならない = must.'],
  [4, '明日は休みだから、早く（　）もいいです。', ['起きなくて', '起きないで', '起きなければ', '起きず'], 1, '～なくてもいい = don\'t have to.'],
  [4, 'ここで写真を（　）はいけません。', ['とって', 'とった', 'とる', 'とり'], 1, '～てはいけない = must not.'],
  [4, '私はピアノを（　）ことができます。', ['ひく', 'ひいた', 'ひいて', 'ひき'], 1, 'Dictionary form ＋ ことができる = can do.'],
  [4, '明日のパーティーに来られる（　）、教えてください。', ['かどうか', 'ことか', 'のか', 'ようか'], 1, 'Embedded yes/no question: ～かどうか = whether or not.'],
  [4, 'このレポートは金曜日（　）出してください。', ['までに', 'まで', 'から', 'ごろ'], 1, 'までに = by (a deadline). まで = until (continuous action).'],
  [4, '夏休みの（　）、ずっとアルバイトをしていました。', ['間', '間に', 'うちに', 'ために'], 1, '間 (あいだ) = throughout the whole period, with a continuous action. 間に = at some point during.'],
  [4, '私が留守の（　）、だれか来ましたか。', ['間に', '間', 'までに', 'ころ'], 1, '間に = at some point within the period (a one-time event: 来る).'],
  [4, '日本に来た（　）なので、まだ日本語がよく分かりません。', ['ばかり', 'ところ', 'まま', 'だけ'], 1, 'た-form ＋ ばかり = just did (feels recent to the speaker).'],
  [4, '「もしもし、今どこ？」「今、駅に着いた（　）だよ。」', ['ところ', 'まで', 'まま', 'はず'], 1, 'た-form ＋ ところ = have just (this very moment) done.'],
  [4, '今から晩ご飯を作る（　）です。', ['ところ', 'ばかり', 'はず', 'まま'], 1, 'Dictionary form ＋ ところ = just about to do.'],
  [4, '雨が（　）、サッカーの練習をします。', ['降っても', '降るのに', '降ったので', '降りながら'], 1, '～ても = even if.'],
  [4, '駅から海が（　）。', ['見えます', '見られます', '見ます', '見せます'], 1, '見える = be visible (naturally). 見られる = can see (by effort/opportunity).'],
  [4, '隣の部屋から変な音が（　）。', ['します', 'あります', 'なります', 'できます'], 1, 'Sounds/smells/tastes: 音がする, においがする, 味がする.'],
  [4, '急に雨が降り（　）。', ['出しました', '終わりました', '続けました', 'すぎました'], 1, 'ます-stem ＋ 出す = suddenly start. 降り出す.'],
  [4, '試験に合格する（　）、毎日三時間勉強しています。', ['ために', 'ように', 'ことに', 'のに'], 1, 'Volitional verb ＋ ために = in order to (a goal you control).'],
  [4, '後ろの人にも聞こえる（　）、大きい声で話してください。', ['ように', 'ために', 'ことに', 'そうに'], 1, 'Potential / non-volitional verb ＋ ように = so that.'],
  [4, '財布の中に百円（　）ありません。', ['しか', 'だけ', 'も', 'ばかり'], 1, 'しか always pairs with a negative: only ~ (and that\'s not enough).'],
  [4, 'のどがかわきましたね。お茶（　）飲みませんか。', ['でも', 'しか', 'だけ', 'ばかり'], 1, 'Noun ＋ でも = "... or something" (soft suggestion).'],
  [4, 'このお菓子、おいしいかどうか、ちょっと食べて（　）。', ['みます', 'おきます', 'あります', 'しまいます'], 1, '～てみる = try doing (to see what it\'s like).'],
  [4, '少し寒くなって（　）ね。', ['きました', 'いきました', 'おきました', 'みました'], 1, '～てくる = a change that has been happening up to now.'],
  [4, '先生は学生に、教室で走ら（　）言いました。', ['ないように', 'ないで', 'なくて', 'ずに'], 1, 'Indirect command: ～ように言う / ～ないように言う.'],
  [4, '危ないですから、ここで遊ぶ（　）。', ['な', 'よ', 'ね', 'か'], 1, 'Dictionary form ＋ な = prohibitive command ("don\'t!"). Common on signs and in N4 listening.'],
  [4, 'この山の（　）は3,000メートルぐらいです。', ['高さ', '高い', '高く', '高くて'], 1, 'Adjective stem ＋ さ makes a noun: 高さ (height), 大きさ (size), 重さ (weight).'],
  [4, '母はいつも「早く寝なさい」と（　）。', ['言います', 'なります', '申します', 'いたします'], 1, 'Quotation ＋ と言う. 申す is humble and is not used for your mother\'s speech.'],
  [4, '天気予報（　）、明日は雪だそうです。', ['によると', 'について', 'によって', 'にとって'], 1, '～によると (according to) is the fixed partner of hearsay ～そうだ.'],
  [4, '弟は甘いもの（　）食べています。', ['ばかり', 'しか', 'まで', 'でも'], 1, 'Noun ＋ ばかり = nothing but.'],
  [4, '昨日は疲れていたので、電気を（　）まま寝てしまった。', ['つけた', 'つける', 'つけて', 'つけ'], 1, 'た-form ＋ まま = leaving it as it is (with the light on).'],
  [4, 'この漢字の読み方が分からないので、田中さんに（　）。', ['聞いてみます', '聞いてあります', '聞いています', '聞いてしまいました'], 1, '～てみる = try doing.'],
  [4, '「この荷物、どうしましょうか。」「あ、そこに置いて（　）。」', ['おいてください', 'あってください', 'いてください', 'しまってください'], 1, 'Request to leave something in place for later: 置いておいてください.'],
  // ---------------- N5 ----------------
  [5, '私は毎朝パン（　）食べます。', ['を', 'が', 'に', 'で'], 1, 'Direct object of 食べる takes を.'],
  [5, '駅（　）友だちに会いました。', ['で', 'に', 'を', 'へ'], 1, 'Place where an action happens: で.'],
  [5, 'つくえの上に本（　）あります。', ['が', 'を', 'で', 'へ'], 1, 'Existence: X に Y が ある.'],
  [5, 'バス（　）学校へ行きます。', ['で', 'に', 'を', 'が'], 1, 'Means of transport: で.'],
  [5, '日曜日、デパート（　）行きました。', ['へ', 'を', 'で', 'が'], 1, 'Destination: へ (or に).'],
  [5, '私は犬（　）好きです。', ['が', 'を', 'に', 'で'], 1, '好き takes が: X が好きです.'],
  [5, '毎朝7時（　）起きます。', ['に', 'で', 'を', 'が'], 1, 'Specific time: に.'],
  [5, 'このかばんは（　）ですか。…山田さんのです。', ['だれの', 'どれ', 'どの', 'なん'], 1, 'Whose → だれの.'],
  [5, '「（　）国から来ましたか。」「アメリカです。」', ['どこの', 'だれの', 'いつ', 'なに'], 1, 'どこの国 = which country.'],
  [5, '「休みの日は（　）をしますか。」「テニスをします。」', ['何', 'どこ', 'だれ', 'いつ'], 1, '何をしますか = what do you do?'],
  [5, '昨日は（　）でした。', ['ひま', 'ひまな', 'ひまだ', 'ひまに'], 1, 'な-adjective ＋ でした: ひまでした.'],
  [5, 'この部屋は（　）くないです。', ['広', '広い', '広く', '広くて'], 1, 'い-adjective negative: 広くない (stem ＋ くない).'],
  [5, '昨日のテストは（　）。', ['やさしかったです', 'やさしいでした', 'やさしだったです', 'やさしくでした'], 1, 'い-adjective past polite: やさしかったです (never ～いでした).'],
  [5, 'この店は（　）、安いです。', ['きれいで', 'きれくて', 'きれいて', 'きれいくて'], 1, 'きれい is a な-adjective (despite ending in い), so て-form is きれいで.'],
  [5, 'このりんごは大きくて、（　）です。', ['おいしい', 'おいしくて', 'おいしいの', 'おいしく'], 1, 'Linking adjectives: 大きくて、おいしいです.'],
  [5, '雨が降っていますから、窓を（　）ください。', ['閉めて', '閉める', '閉めた', '閉め'], 1, 'Request: て-form ＋ ください.'],
  [5, '今、田中さんは電話を（　）います。', ['かけて', 'かける', 'かけた', 'かけ'], 1, 'Ongoing action: て-form ＋ いる.'],
  [5, 'ここでたばこを（　）ください。', ['すわないで', 'すわなくて', 'すわない', 'すわず'], 1, 'Negative request: ない-form ＋ でください.'],
  [5, '映画を見（　）行きませんか。', ['に', 'へ', 'を', 'で'], 1, 'Purpose of going: ます-stem ＋ に行く.'],
  [5, '新しいくつが（　）です。', ['ほしい', 'ほしがる', 'たい', 'したい'], 1, 'Want a thing: N が ほしい.'],
  [5, '冷たいジュースが（　）たいです。', ['飲み', '飲む', '飲んで', '飲ま'], 1, 'Want to do: ます-stem ＋ たい.'],
  [5, '手を洗って（　）、ご飯を食べます。', ['から', 'まで', 'ので', 'のに'], 1, 'て-form ＋ から = after doing.'],
  [5, '寝る（　）に、歯をみがきます。', ['まえ', 'あと', 'ので', 'から'], 1, 'Dictionary form ＋ まえに = before doing.'],
  [5, '晩ご飯を食べた（　）で、散歩をします。', ['あと', 'まえ', 'から', 'とき'], 1, 'た-form ＋ あとで = after doing.'],
  [5, '子どもの（　）、よく川で遊びました。', ['とき', 'まえ', 'あと', 'ほう'], 1, 'Noun ＋ の ＋ とき = when (I was) a child.'],
  [5, '私の部屋はあまり（　）。', ['広くないです', '広いです', '広かったです', '広いでした'], 1, 'あまり always takes a negative: not very.'],
  [5, '「いっしょに昼ご飯を食べ（　）。」「ええ、食べましょう。」', ['ませんか', 'ますか', 'ましたか', 'ないですか'], 1, 'Invitation: ～ませんか ("won\'t you...?").'],
  [5, '外は寒いです（　）、コートを着て行きます。', ['から', 'が', 'でも', 'や'], 1, 'Reason: ～から = because.'],
  [5, '日本語は難しいです（　）、おもしろいです。', ['が', 'から', 'ので', 'と'], 1, '～が = but.'],
  [5, '机の上にペンやノート（　）があります。', ['など', 'しか', 'だけ', 'ばかり'], 1, 'A や B など = A, B, and so on.'],
  [5, '弟は私（　）背が高いです。', ['より', 'ほど', 'から', 'まで'], 1, 'Comparison: A は B より ～ = A is more ~ than B.'],
  [5, '果物の中で、りんご（　）いちばん好きです。', ['が', 'を', 'に', 'は'], 1, 'Superlative: ～の中で X が いちばん.'],
  [5, '「もう昼ご飯を食べましたか。」「いいえ、（　）です。」', ['まだ', 'もう', 'すぐ', 'よく'], 1, 'いいえ、まだです = not yet.'],
  [5, '駅まで歩いて10分（　）かかります。', ['ぐらい', 'ごろ', 'など', 'しか'], 1, 'Approximate amount: ぐらい. Approximate point in time: ごろ.'],
  [5, '3時（　）に来てください。', ['ごろ', 'しか', 'など', 'ずつ'], 1, 'Approximate point in time: ごろ.'],
]

// ---------------------------------------------------------------------------
// 問題2 文の組み立て — arrange 4 pieces; which one lands on ★ ?
// [level, before, pieces in correct order, star position (1-4), after, translation]
// ---------------------------------------------------------------------------
type C = [Level, string, string[], number, string, string]

const COMP: C[] = [
  [4, 'A「その本、おもしろいですか。」\nB「ええ、', ['先週', '友だちに', '貸して', 'もらった'], 3, '本ですが、とてもおもしろいですよ。」', 'Yes — it\'s a book a friend lent me last week, and it\'s really interesting.'],
  [4, '日本に', ['来て', 'から', '日本語が', '話せる'], 3, 'ようになりました。', 'Since coming to Japan, I\'ve become able to speak Japanese.'],
  [4, '弟は', ['テレビを', '見', 'ながら', 'ご飯を'], 3, '食べています。', 'My little brother is eating while watching TV.'],
  [4, 'この', ['かばんは', '軽くて', '使い', 'やすい'], 3, 'です。', 'This bag is light and easy to use.'],
  [4, 'A「どうしたんですか。」\nB「財布を', ['家に', '忘れて', 'きて', 'しまった'], 3, 'んです。」', 'I ended up leaving my wallet at home (and came out without it).'],
  [4, '明日は', ['テストが', 'ある', 'ので', '早く'], 3, '寝ます。', 'I have a test tomorrow, so I\'ll go to bed early.'],
  [4, '母に', ['部屋を', 'きれいに', '掃除', 'させられ'], 3, 'ました。', 'I was made by my mother to clean my room.'],
  [4, '先生に', ['私が', '書いた', '作文を', '見て'], 3, 'いただきました。', 'I had the teacher look at the essay I wrote.'],
  [4, '雨が', ['降って', 'いる', 'のに', '傘を'], 4, '持たずに出かけた。', 'Even though it was raining, (he) went out without an umbrella.'],
  [4, 'この', ['川で', '泳いでは', 'いけない', 'と'], 2, '書いてあります。', 'It says you must not swim in this river.'],
  [4, '駅に', ['着いた', 'ら', '電話を', 'して'], 3, 'ください。', 'Please call when you arrive at the station.'],
  [4, '来年', ['アメリカに', '留学', 'する', 'ことに'], 4, 'しました。', 'I decided to study abroad in America next year.'],
  [4, 'すみません、', ['この', '漢字の', '読み方を', '教えて'], 3, 'くださいませんか。', 'Excuse me, could you tell me how to read this kanji?'],
  [4, 'A「何を探しているんですか。」\nB「きのう', ['買った', 'ばかり', 'の', 'かさ'], 2, 'です。」', 'The umbrella I just bought yesterday.'],
  [4, '窓が', ['開いて', 'いる', 'ので', '寒い'], 4, 'です。', 'The window is open, so it\'s cold.'],
  [5, 'わたしは', ['きのう', 'デパートで', 'くつを', '買い'], 3, 'ました。', 'Yesterday I bought shoes at the department store.'],
  [5, 'あそこに', ['いる', '人は', '田中さんの', 'お兄さん'], 3, 'です。', 'The person over there is Mr. Tanaka\'s older brother.'],
  [5, '休みの日は', ['友だちと', '映画を', '見に', '行き'], 3, 'ます。', 'On my day off I go to see a movie with friends.'],
  [5, 'つくえの', ['上に', '赤い', 'ペンが', 'あり'], 3, 'ます。', 'There is a red pen on the desk.'],
  [5, 'この', ['りんごは', '大きくて', 'とても', 'おいしい'], 3, 'です。', 'This apple is big and very tasty.'],
  [5, 'ここで', ['写真を', 'とらないで', 'ください', 'と'], 2, '言われました。', 'I was told "please don\'t take photos here."'],
]

// ---------------------------------------------------------------------------
// 問題3 文章の文法 — fill blanks in a passage written by a student.
// ---------------------------------------------------------------------------
interface TextG {
  level: Level
  title: string
  passage: string
  blanks: { choices: string[]; answer: number; explain: string }[]
}

const TEXT: TextG[] = [
  {
    level: 4,
    title: 'わたしの好きな季節',
    passage:
      'わたしは日本の秋が好きです。秋は暑くも寒くもないので、とても過ごし［１］です。\n　わたしの国には秋がありません。［２］、日本に来るまで、木の葉の色が赤や黄色に変わるのを見たことがありませんでした。\n　去年の十一月、友だちと京都へ行きました。山の木がとてもきれいで、友だちとたくさん写真を［３］。\n　今年の秋も、どこかへ紅葉を見に行こうと［４］。',
    blanks: [
      { choices: ['やすい', 'にくい', 'たい', 'すぎ'], answer: 1, explain: '過ごしやすい = pleasant / easy to spend time in.' },
      { choices: ['ですから', 'でも', 'それに', 'ところで'], answer: 1, explain: 'No autumn back home → therefore (ですから) she had never seen the leaves change.' },
      { choices: ['とりました', 'とられました', 'とらせました', 'とっておきました'], answer: 1, explain: 'Simple past action: 写真をとりました.' },
      { choices: ['思っています', '思いました', '思うでしょう', '思ってください'], answer: 1, explain: '～ようと思っている = I am thinking of (a current plan).' },
    ],
  },
  {
    level: 4,
    title: 'アルバイト',
    passage:
      'わたしは先月から、駅の近くのパン屋でアルバイトをしています。朝六時に店に行かなければならないので、毎朝五時に［１］。\n　初めは、パンの名前がなかなか覚えられませんでした。でも、店長が［２］教えてくれたので、今はほとんど分かるように［３］。\n　お客さんに「ありがとう」と言われると、とてもうれしいです。これからもがんばり［４］。',
    blanks: [
      { choices: ['起きています', '起きてあります', '起きておきます', '起きてみます'], answer: 1, explain: 'Habit: 毎朝五時に起きています.' },
      { choices: ['ていねいに', 'ていねいな', 'ていねいで', 'ていねいだ'], answer: 1, explain: 'Adverb form of a な-adjective before a verb: ていねいに教える.' },
      { choices: ['なりました', 'しました', 'きました', 'いきました'], answer: 1, explain: '～ようになる = came to be able to.' },
      { choices: ['たいと思います', 'たがります', 'そうです', 'ようです'], answer: 1, explain: 'Stating her own intention: がんばりたいと思います.' },
    ],
  },
  {
    level: 5,
    title: 'わたしの家族',
    passage:
      'わたしの家族は四人です。父と母と兄とわたしです。\n　父は会社員です。毎日電車［１］会社へ行きます。母は料理が上手です。［２］、毎晩おいしいご飯を作ります。\n　兄は大学生です。兄は背が［３］、スポーツが好きです。\n　週末、家族みんなで公園へ行き［４］。',
    blanks: [
      { choices: ['で', 'に', 'を', 'が'], answer: 1, explain: 'Means: 電車で.' },
      { choices: ['それから', 'でも', 'しかし', 'じゃあ'], answer: 1, explain: 'Adds the next fact: それから (and then / also).' },
      { choices: ['高くて', '高いで', '高くで', '高いて'], answer: 1, explain: 'い-adjective て-form: 高くて.' },
      { choices: ['ました', 'ません', 'ませんでした', 'ましょうか'], answer: 1, explain: 'Narrating a past event: 行きました.' },
    ],
  },
]

// ---------------------------------------------------------------------------

function rotate<T>(arr: T[], seed: number): T[] {
  const k = seed % arr.length
  return [...arr.slice(k), ...arr.slice(0, k)]
}

/** Deterministic shuffle so the right answer isn't always choice 1. */
function placeAnswer(choices: string[], answer1: number, seed: number) {
  const correct = choices[answer1 - 1]
  const order = rotate([0, 1, 2, 3].slice(0, choices.length), (seed * 7 + 3) % choices.length)
  const out = order.map((i) => choices[i])
  return { choices: out, answer: out.indexOf(correct) }
}

export function grammarQuestions(): Question[] {
  const out: Question[] = []
  FORM.forEach(([level, prompt, choices, ans, explain], i) => {
    const p = placeAnswer(choices, ans, i)
    out.push({ id: `gf-${i}`, level, section: 'grammar', kind: 'grammar-form', prompt, ...p, explain, ...NOTES[prompt] })
  })
  COMP.forEach(([level, before, pieces, star, after, tr], i) => {
    const blanks = pieces.map((_, j) => (j === star - 1 ? '＿★＿' : '＿＿＿')).join(' ')
    const correct = pieces[star - 1]
    // Show pieces in a scrambled order, as on the test.
    const shown = rotate(pieces, i + 1).slice()
    if (i % 2) shown.reverse()
    out.push({
      id: `gc-${i}`,
      level,
      section: 'grammar',
      kind: 'composition',
      prompt: `${before} ${blanks} ${after}`,
      choices: shown,
      answer: shown.indexOf(correct),
      explain: `Correct order: ${before.replace(/\n/g, ' ')}${pieces.join(' · ')}${after}`,
      en: tr,
    })
  })
  TEXT.forEach((t, ti) => {
    t.blanks.forEach((b, bi) => {
      const p = placeAnswer(b.choices, b.answer, ti * 5 + bi)
      out.push({
        id: `gt-${ti}-${bi}`,
        level: t.level,
        section: 'grammar',
        kind: 'text-grammar',
        passageTitle: t.title,
        passage: t.passage,
        group: `gt-${ti}`,
        prompt: `［${bi + 1}］に入るものはどれですか。`,
        ...p,
        explain: b.explain,
        ...TEXT_NOTES[`${t.title}#${bi}`],
      })
    })
  })
  return out
}
