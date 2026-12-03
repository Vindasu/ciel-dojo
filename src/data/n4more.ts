import type { Level, Question } from './types'

// ---------------------------------------------------------------------------
// Extra N4 items, written to match the style of the official-format N4 workbook:
// A/B dialogues, compound particles, adverbs, giving/receiving, keigo, and vocab
// questions whose wrong answers come from the same category (着る/はく/かぶる/かける).
// All original sentences. Kanji outside the N5/N4 lists are written in kana, as on the test.
// ---------------------------------------------------------------------------

interface F {
  l: Level
  p: string
  c: [string, string, string, string] // correct answer first
  x: string // grammar point
  en: string
  why?: Record<string, string>
}

const FORM: F[] = [
  {
    l: 4, p: 'A「宿題、もう終わった？」\nB「うん、今（　）ところだよ。」', c: ['終わった', '終わる', '終わって', '終わり'],
    x: 'た-form ＋ ところだ = have just (this moment) finished.',
    en: '"Have you finished your homework?" "Yeah, I just finished right now."',
    why: { 終わる: 'る ＋ ところ = about to finish — but B says うん (already done).', 終わって: 'ところ never follows the bare て-form (～ているところ = in the middle of).', 終わり: 'The ます-stem doesn’t connect to ところ.' },
  },
  {
    l: 4, p: 'これから出かける（　）なので、あとで電話します。', c: ['ところ', 'ばかり', 'はず', 'まま'],
    x: 'Dictionary form ＋ ところだ = just about to do.',
    en: 'I’m just about to go out, so I’ll call you later.',
    why: { ばかり: 'ばかり follows the た-form (= just did), not the dictionary form.', はず: 'はず = should be (expectation), not "about to".', まま: 'まま = leaving something in the same state.' },
  },
  {
    l: 4, p: '先月日本に来た（　）なので、まだ何も分かりません。', c: ['ばかり', 'ところ', 'まま', 'あと'],
    x: 'た-form ＋ ばかり = only just did (it still feels recent — 先月 is fine). たところ is only for "this very moment".',
    en: 'I only came to Japan last month, so I don’t understand anything yet.',
    why: { ところ: 'たところ = the moment just after; it doesn’t fit 先月 (a month ago).', まま: '来たまま = still in the state of having come — not the meaning here.', あと: 'あと needs で here (来たあとで = after coming) and doesn’t fit なので.' },
  },
  {
    l: 4, p: 'くつを（　）まま、部屋に入らないでください。', c: ['はいた', 'はいて', 'はく', 'はか'],
    x: 'た-form ＋ まま = (do something) with the state left unchanged.',
    en: 'Please don’t come into the room with your shoes still on.',
    why: { はいて: 'まま follows the た-form, not the て-form.', はく: 'The dictionary form isn’t used before まま for this meaning.', はか: 'The negative needs ない: はかないまま.' },
  },
  {
    l: 4, p: 'A「会議は何時ごろ終わりますか。」\nB「４時（　）終わると思いますよ。」', c: ['までには', 'までは', 'からは', 'からも'],
    x: 'までに(は) = by (a deadline). 終わる happens once, so it needs までに, not まで.',
    en: '"About what time will the meeting end?" "I think it’ll be over by 4."',
    why: { までは: 'まで(は) = until — needs something that continues (４時までは会議です).', からは: 'からは = from then on.', からも: 'からも = from … as well.' },
  },
  {
    l: 4, p: 'この仕事は一人（　）できないので、手伝ってください。', c: ['では', 'には', 'とは', 'へは'],
    x: '一人で = by oneself; ～では ＋ negative = can’t (do it) that way.',
    en: 'I can’t do this job on my own, so please help me.',
    why: { には: '一人には doesn’t express "by myself".', とは: 'とは = with / "as for being".', へは: 'へ marks direction.' },
  },
  {
    l: 4, p: '３時間も待って、（　）バスが来ました。', c: ['やっと', 'きっと', 'もっと', 'ずっと'],
    x: 'やっと = at last (after waiting or effort), with something that has happened.',
    en: 'After waiting three whole hours, the bus finally came.',
    why: { きっと: 'きっと = surely (a confident guess, usually about the future).', もっと: 'もっと = more.', ずっと: 'ずっと = the whole time / by far.' },
  },
  {
    l: 4, p: 'あしたは（　）晴れると思いますよ。', c: ['きっと', 'やっと', 'ずっと', 'もっと'],
    x: 'きっと = surely / I bet — a strong guess, often with ～と思う・～でしょう.',
    en: 'I’m sure it’ll be sunny tomorrow.',
    why: { やっと: 'やっと = finally — for something that already happened after waiting.', ずっと: 'ずっと = continuously / by far.', もっと: 'もっと = more.' },
  },
  {
    l: 4, p: 'A「ここから駅まで遠いですか。」\nB「いいえ、歩いて５分（　）ですよ。」', c: ['ぐらい', 'ごろ', 'ばかり', 'まで'],
    x: 'ぐらい = about (an amount or length of time). ごろ is only for a point in time (３時ごろ).',
    en: '"Is it far from here to the station?" "No, it’s about five minutes on foot."',
    why: { ごろ: 'ごろ = around a point in time, not a length of time.', ばかり: 'ばかり = nothing but / just did.', まで: '５分まで = up until 5 minutes.' },
  },
  {
    l: 4, p: 'A「すみません、これは（　）意味ですか。」\nB「『入ってはいけない』という意味です。」', c: ['どういう', 'どんなに', 'どうして', 'どれ'],
    x: 'どういう ＋ noun = what kind of / what (meaning). どういう意味ですか = What does it mean?',
    en: '"Excuse me, what does this mean?" "It means \'do not enter\'."',
    why: { どんなに: 'どんなに = however (much).', どうして: 'どうして = why.', どれ: 'どれ = which one — it can’t come before a noun (that’s どの).' },
  },
  {
    l: 4, p: 'A「引っこしを手伝って（　）、ありがとう。」\nB「どういたしまして。」', c: ['くれて', 'あげて', 'もらって', 'やって'],
    x: '～てくれてありがとう = thank you for doing (it for me). The listener did the favor → くれる.',
    en: '"Thanks for helping me move." "You’re welcome."',
    why: { あげて: 'あげる = I do something for someone else.', もらって: 'The set phrase is ～てくれてありがとう (the doer is the listener).', やって: 'やる = give/do for someone lower (animals, plants).' },
  },
  {
    l: 4, p: '田中さんに辞書を（　）が、まだ返していません。', c: ['借りました', '貸しました', '貸してあげました', '借りてくれました'],
    x: 'XにYを借りる = borrow Y from X. The speaker hasn’t returned it, so the speaker borrowed it.',
    en: 'I borrowed a dictionary from Tanaka, but I haven’t given it back yet.',
    why: { 貸しました: '貸す = lend — then Tanaka would be the one to return it.', 貸してあげました: '= I lent it to Tanaka (as a favor).', 借りてくれました: '= someone borrowed it for me — the subject doesn’t match.' },
  },
  {
    l: 4, p: 'この時計は祖父にもらった物なので、大切に（　）。', c: ['しています', 'なっています', 'あります', 'いきます'],
    x: '大切にする = take good care of / treasure (something).',
    en: 'This watch was given to me by my grandfather, so I take good care of it.',
    why: { なっています: 'な-adjective ＋ になる = become — "it has become precious" doesn’t fit with taking care.', あります: '大切にある is not a pattern.', いきます: '大切にいく is not a pattern.' },
  },
  {
    l: 4, p: 'A「あの映画、もう見た？」\nB「ううん、まだ（　）。」', c: ['見ていない', '見なかった', '見ない', '見た'],
    x: 'まだ ～ていない = haven’t done it yet.',
    en: '"Have you seen that movie yet?" "No, not yet."',
    why: { 見なかった: '見なかった = didn’t watch (a closed past event); it doesn’t go with まだ.', 見ない: '見ない = don’t / won’t watch.', 見た: 'Contradicts ううん.' },
  },
  {
    l: 4, p: '雨が（　）、サッカーの試合はあります。', c: ['降っても', '降ったら', '降るなら', '降れば'],
    x: '～ても = even if.',
    en: 'The soccer match will go ahead even if it rains.',
    why: { 降ったら: 'たら = if/when — "if it rains, there is a match" doesn’t make sense.', 降るなら: 'なら = if that’s the case (for advice/opinions).', 降れば: 'ば = if (a condition that leads to the result).' },
  },
  {
    l: 4, p: 'この漢字の読み方が分からないので、先生に（　）みます。', c: ['聞いて', '聞き', '聞く', '聞いた'],
    x: 'て-form ＋ みる = try doing (and see).',
    en: 'I don’t know how to read this kanji, so I’ll try asking the teacher.',
    why: { 聞き: 'みる attaches to the て-form.', 聞く: 'The dictionary form doesn’t connect to みる.', 聞いた: 'The た-form doesn’t connect to みる.' },
  },
  {
    l: 4, p: '子どもには、野菜をもっと食べて（　）です。', c: ['ほしい', 'たい', 'くれたい', 'あげたい'],
    x: '～てほしい = want someone else to do.',
    en: 'I want my children to eat more vegetables.',
    why: { たい: '～たい attaches to the ます-stem and is for your own actions.', くれたい: 'Not a form — くれる can’t take たい.', あげたい: '= want to do it for them; it doesn’t fit "eat".' },
  },
  {
    l: 4, p: '妹は新しいゲームをほし（　）います。', c: ['がって', 'そうで', 'たくて', 'くて'],
    x: 'Talking about someone else’s feelings: ～がる. ほしがっている = (she) wants it.',
    en: 'My little sister wants the new game.',
    why: { そうで: 'ほしそうです = looks like she wants it — but it can’t be followed by います.', たくて: 'ほしたい is not a word.', くて: 'ほしくています is not a form.' },
  },
  {
    l: 4, p: '医者にお酒を飲まない（　）言われました。', c: ['ように', 'ために', 'ことに', 'そうに'],
    x: '～ように言う = tell someone to (do / not do). Reported orders and requests take ように.',
    en: 'The doctor told me not to drink alcohol.',
    why: { ために: 'ために = in order to / because of.', ことに: 'ことにする = decide to.', そうに: 'そう = looks like.' },
  },
  {
    l: 4, p: '夏休みに北海道へ行こう（　）思っています。', c: ['と', 'を', 'が', 'に'],
    x: 'Volitional form ＋ と思っている = I’m thinking of doing (a plan).',
    en: 'I’m thinking of going to Hokkaido during summer vacation.',
  },
  {
    l: 4, p: '電車は１０時に東京駅に着く（　）です。', c: ['よてい', 'つもり', 'ほう', 'ところ'],
    x: 'Dictionary form ＋ 予定（よてい）だ = is scheduled to.',
    en: 'The train is scheduled to arrive at Tokyo Station at 10:00.',
    why: { つもり: 'つもり is a person’s intention — trains don’t have intentions.', ほう: 'ほう = side / "it’s better to".', ところ: '着くところ = just about to arrive (right now).' },
  },
  {
    l: 4, p: 'この店は安い（　）、おいしいし、いつもこんでいます。', c: ['し', 'から', 'のに', 'けど'],
    x: '～し、～し = A and also B (listing reasons).',
    en: 'This place is cheap and tasty, so it’s always crowded.',
    why: { から: 'から gives one reason; it doesn’t pair with the second し.', のに: 'のに = even though.', けど: 'けど = but.' },
  },
  {
    l: 4, p: 'ゆうべは大雨でした。（　）、試合は中止になりました。', c: ['それで', 'それに', 'それでも', 'でも'],
    x: 'それで = and so (what happened as a result).',
    en: 'It rained hard last night. So the game was called off.',
    why: { それに: 'それに = besides / on top of that.', それでも: 'それでも = even so.', でも: 'でも = but.' },
  },
  {
    l: 4, p: 'このアパートは駅から近いです。（　）、やちんも安いです。', c: ['それに', 'それで', 'それでも', 'だから'],
    x: 'それに = besides / on top of that (adds another good point).',
    en: 'This apartment is close to the station. On top of that, the rent is cheap too.',
    why: { それで: 'それで = and so (a result).', それでも: 'それでも = even so.', だから: 'だから = therefore — being close doesn’t cause cheap rent.' },
  },
  {
    l: 4, p: '毎日れんしゅうしました。（　）、しあいにまけてしまいました。', c: ['それでも', 'それに', 'それで', 'だから'],
    x: 'それでも = even so / despite that (an unexpected result).',
    en: 'I practiced every day. Even so, I lost the match.',
    why: { それに: 'それに = besides.', それで: 'それで = and so — losing isn’t the result of practicing.', だから: 'だから = therefore.' },
  },
  {
    l: 4, p: '社長はもうお帰り（　）。', c: ['になりました', 'しました', 'いたしました', 'もうしました'],
    x: 'Honorific (尊敬語): お＋ます-stem＋になる — for actions of someone above you.',
    en: 'The company president has already gone home.',
    why: { しました: 'お～する is humble — for your own actions.', いたしました: 'お～いたす is extra-humble, for yourself.', もうしました: '申す = humble "say".' },
  },
  {
    l: 4, p: 'すみません、もう一度ゆっくり話して（　）。', c: ['いただけませんか', 'いただきませんか', 'さしあげませんか', 'いたしませんか'],
    x: '～ていただけませんか = could you please … (very polite request; potential form of いただく).',
    en: 'Excuse me, could you please say it again slowly?',
    why: { いただきませんか: 'Needs the potential form: いただけませんか.', さしあげませんか: 'さしあげる = (humbly) give to someone above you.', いたしませんか: 'いたす = humble "do".' },
  },
  {
    l: 4, p: 'あついので、なるべく水をたくさん（　）ようにしてください。', c: ['飲む', '飲んで', '飲んだ', '飲み'],
    x: 'Dictionary form ＋ ようにする = make an effort to / make a habit of.',
    en: 'It’s hot, so try to drink as much water as you can.',
    why: { 飲んで: 'ように follows the dictionary or ない-form.', 飲んだ: 'The た-form isn’t used before ようにする.', 飲み: 'The ます-stem doesn’t connect to ように.' },
  },
  {
    l: 4, p: '大事なしょるいなので、なくさない（　）気をつけてください。', c: ['ように', 'ために', 'ことに', 'のに'],
    x: '～ないように = so that (something) doesn’t happen.',
    en: 'These are important papers, so be careful not to lose them.',
    why: { ために: 'ために needs a deliberate action (なくす isn’t something you aim for).', ことに: 'ことに = (decide) to.', のに: 'のに = even though.' },
  },
  {
    l: 4, p: '日本語を勉強する（　）、日本へ来ました。', c: ['ために', 'ように', 'のに', 'ところ'],
    x: 'Deliberate action (勉強する) ＋ ために = in order to. Non-deliberate goals (話せる, 分かる) take ように.',
    en: 'I came to Japan in order to study Japanese.',
    why: { ように: 'ように is for goals you can’t directly control (話せるように).', のに: 'のに = even though.', ところ: 'ところ = just about to.' },
  },
  {
    l: 4, p: '急に雨が降り（　）ので、近くの店に入りました。', c: ['だした', 'おわった', 'すぎた', 'やすかった'],
    x: 'ます-stem ＋ だす = suddenly start (unexpectedly).',
    en: 'It suddenly started raining, so I went into a nearby shop.',
    why: { おわった: '降りおわる = finish raining.', すぎた: '降りすぎる = rain too much.', やすかった: '降りやすい = tends to rain — doesn’t fit 急に.' },
  },
  {
    l: 4, p: 'この本はとてもおもしろくて、一日で読み（　）しまいました。', c: ['おわって', 'はじめて', 'だして', 'つづけて'],
    x: 'ます-stem ＋ おわる = finish doing. 一日で = within one day.',
    en: 'This book was so interesting that I finished it in one day.',
    why: { はじめて: '読みはじめる = start reading — doesn’t fit 一日で.', だして: '読みだす = suddenly start reading.', つづけて: '読みつづける = keep reading.' },
  },
  {
    l: 4, p: '作文にまちがいがたくさんあったので、書き（　）ました。', c: ['なおし', 'すぎ', 'だし', 'おわり'],
    x: 'ます-stem ＋ なおす = redo (to fix it).',
    en: 'There were lots of mistakes in my essay, so I rewrote it.',
    why: { すぎ: '書きすぎる = write too much.', だし: '書きだす = start writing.', おわり: '書きおわる = finish writing — doesn’t fix mistakes.' },
  },
  {
    l: 4, p: 'このくすりはにがくて、飲み（　）です。', c: ['にくい', 'やすい', 'たい', 'すぎ'],
    x: 'ます-stem ＋ にくい = hard to do.',
    en: 'This medicine is bitter and hard to swallow.',
    why: { やすい: 'やすい = easy to — but にがくて gives a problem.', たい: 'Wanting to drink bitter medicine doesn’t fit.', すぎ: '飲みすぎです = drinking too much.' },
  },
  {
    l: 4, p: 'となりの部屋からピアノの音が（　）。', c: ['聞こえます', '聞けます', '聞きます', '聞かれます'],
    x: '聞こえる = can be heard (reaches your ears by itself). 聞ける = am able to listen (by choice).',
    en: 'I can hear a piano from the next room.',
    why: { 聞けます: '聞ける = able to listen (e.g. 無料で聞ける) — needs を, not が.', 聞きます: '聞く = listen (on purpose) — needs を.', 聞かれます: 'Passive: be asked / be heard by someone.' },
  },
  {
    l: 4, p: 'このスープはへんな味が（　）。', c: ['します', 'あります', 'なります', 'できます'],
    x: '味・におい・音・声 ＋ がする = (a taste / smell / sound) is noticed.',
    en: 'This soup tastes strange.',
    why: { あります: '味がある = has flavor (it\'s tasty) — へんな味があります isn’t natural.', なります: 'なる = become.', できます: 'できる = can do / be made.' },
  },
  {
    l: 4, p: 'あのくもを見て。犬（　）かたちだね。', c: ['みたいな', 'みたいに', 'らしい', 'そうな'],
    x: 'Noun ＋ みたいな ＋ noun = like a ~ (resembling).',
    en: 'Look at that cloud. It’s shaped like a dog.',
    why: { みたいに: 'みたいに modifies a verb or adjective, not a noun (かたち).', らしい: '犬らしい = typical of a dog.', そうな: 'A noun can’t take そうな.' },
  },
  {
    l: 4, p: 'もう８時だよ。早く起き（　）。学校におくれるよ。', c: ['なさい', 'ください', 'ましょう', 'たい'],
    x: 'ます-stem ＋ なさい = a command (parent → child, teacher → student).',
    en: 'It’s already 8! Get up now — you’ll be late for school.',
    why: { ください: 'ください needs the て-form: 起きてください.', ましょう: '起きましょう = let’s get up (including the speaker).', たい: '起きたい = I want to get up.' },
  },
  {
    l: 4, p: 'A「パソコンを買いたいんですが……。」\nB「パソコンを買う（　）、駅前の店が安いですよ。」', c: ['なら', 'と', 'ば', 'たら'],
    x: '～なら = if that’s your plan — advice that applies before the action.',
    en: '"I want to buy a computer…" "If you’re going to buy one, the shop in front of the station is cheap."',
    why: { と: 'と = whenever / automatic result.', ば: 'ば needs the ば-form (買えば).', たら: '買ったら = after you buy it — but the advice is for before buying.' },
  },
  {
    l: 4, p: 'もっと早く家を（　）よかった。', c: ['出れば', '出ると', '出るなら', '出ても'],
    x: '～ばよかった = I should have … (regret).',
    en: 'I should have left home earlier.',
    why: { 出ると: '～とよかった is not a pattern.', 出るなら: '～ならよかった doesn’t express regret about an action.', 出ても: '～てもよかった = it would have been OK to.' },
  },
  {
    l: 4, p: 'きのうはいそがしくて、３時間（　）ねられませんでした。', c: ['しか', 'だけ', 'も', 'ばかり'],
    x: 'しか ＋ negative = only (less than hoped).',
    en: 'I was so busy yesterday that I could only sleep three hours.',
    why: { だけ: 'だけ = only, but with a positive verb (３時間だけねました).', も: '３時間も = as much as 3 hours (stresses a lot).', ばかり: 'ばかり = nothing but.' },
  },
  {
    l: 4, p: 'このパンはとてもおいしかったので、５つ（　）食べてしまいました。', c: ['も', 'しか', 'だけ', 'まで'],
    x: 'Number ＋ も = as many as (more than expected).',
    en: 'This bread was so good that I ate five of them!',
    why: { しか: 'しか needs a negative verb.', だけ: '５つだけ = only five — doesn’t fit てしまいました (did too much).', まで: '５つまで = up to five.' },
  },
  {
    l: 4, p: 'わたしがかいた絵を、先生に（　）。', c: ['ほめられました', 'ほめさせました', 'ほめました', 'ほめてあげました'],
    x: 'Passive: 先生に ほめられる = be praised by the teacher.',
    en: 'My teacher praised the picture I drew.',
    why: { ほめさせました: 'Causative: made the teacher praise it.', ほめました: '= I praised (the teacher did nothing).', ほめてあげました: '= I praised (someone) as a favor.' },
  },
  {
    l: 4, p: '駅で知らない人に道を（　）。', c: ['聞かれました', '聞かせました', '聞こえました', '聞けました'],
    x: 'Passive: (someone) に 聞かれる = be asked by someone.',
    en: 'A stranger asked me for directions at the station.',
    why: { 聞かせました: 'Causative: made / let someone listen.', 聞こえました: '聞こえる = be audible.', 聞けました: '聞ける = was able to ask.' },
  },
  {
    l: 4, p: 'A「すみません、トイレはどこですか。」\nB「あちらで（　）。」', c: ['ございます', 'いらっしゃいます', 'おります', 'まいります'],
    x: '～でございます = very polite です (shop / hotel staff).',
    en: '"Excuse me, where is the restroom?" "It’s over there."',
    why: { いらっしゃいます: 'Honorific いる/来る/行く — for people, not places.', おります: 'Humble いる — for yourself.', まいります: 'Humble 行く/来る.' },
  },
  {
    l: 4, p: 'だれ（　）来たみたいです。ドアの音がしました。', c: ['か', 'も', 'が', 'に'],
    x: 'Question word ＋ か = some-(one / thing / where). だれか = someone.',
    en: 'It seems someone came — I heard the door.',
    why: { も: 'だれも ＋ negative = no one.', が: 'だれが = who? (a question).', に: 'だれに = to whom.' },
  },
  {
    l: 4, p: '田中さんは今アメリカにいるから、ここにいる（　）。', c: ['はずがありません', 'はずです', 'つもりです', 'ことです'],
    x: '～はずがない = can’t possibly be (logically impossible).',
    en: 'Tanaka is in America now, so there’s no way he’s here.',
    why: { はずです: 'はずです = should be — the opposite of the logic.', つもりです: 'つもり = intention.', ことです: 'ことです doesn’t express a conclusion.' },
  },
  {
    l: 4, p: 'あ、電気が（　）。だれかが消したのかな。', c: ['きえた', 'けした', 'きえさせた', 'けして'],
    x: 'Intransitive (自動詞) 消える with が: the light went out. Transitive 消す needs を.',
    en: 'Oh, the light went off. I wonder if someone switched it off.',
    why: { けした: '消す is transitive — it needs を (電気をけした).', きえさせた: 'Causative — not used for this.', けして: 'The て-form can’t end the sentence here.' },
  },
  {
    l: 4, p: '一週間（　）一回、ジムで運動しています。', c: ['に', 'で', 'を', 'から'],
    x: 'Period ＋ に ＋ number = (number) times per (period).',
    en: 'I work out at the gym once a week.',
  },
  {
    l: 4, p: 'わたしのゆめは、医者に（　）ことです。', c: ['なる', 'なった', 'なって', 'なり'],
    x: 'Dictionary form ＋ こと turns a verb into a noun ("to become").',
    en: 'My dream is to become a doctor.',
    why: { なった: 'A dream is about the future — use the dictionary form.', なって: 'The て-form doesn’t connect to こと.', なり: 'The ます-stem doesn’t connect to こと.' },
  },
  {
    l: 4, p: 'このカメラは高すぎて、わたし（　）買えません。', c: ['には', 'では', 'とは', 'からは'],
    x: 'Person ＋ には = for (that person) — with ability or difficulty.',
    en: 'This camera is too expensive for me to buy.',
    why: { では: 'では marks means / place.', とは: 'とは = with / "as for".', からは: 'からは = from.' },
  },
  {
    l: 4, p: 'A「どうしてきのう休んだんですか。」\nB「ねつが（　）んです。」', c: ['あった', 'あって', 'ある', 'あり'],
    x: 'Plain form ＋ んです gives an explanation. The fever was yesterday → past: あったんです.',
    en: '"Why were you off yesterday?" "I had a fever."',
    why: { あって: 'んです follows a plain form, not the て-form.', ある: 'Present tense — but the fever was yesterday.', あり: 'The ます-stem doesn’t connect to んです.' },
  },
  {
    l: 4, p: 'この料理は、作り方を知っていれば、だれ（　）作れます。', c: ['でも', 'にも', 'かも', 'とも'],
    x: 'Question word ＋ でも = any-(one / thing / time). だれでも = anyone.',
    en: 'Anyone can make this dish if they know how.',
    why: { にも: 'だれにも ＋ negative = (not) to anyone.', かも: 'かも(しれない) = might.', とも: 'だれとも ＋ negative = (not) with anyone.' },
  },
  {
    l: 4, p: 'A「来週の旅行、楽しみだね。」\nB「うん。でも、天気が悪かったら（　）。」', c: ['どうしよう', 'どうした', 'どうして', 'どうも'],
    x: 'どうしよう = what should I do? (worry). Volitional form of どうする.',
    en: '"Can’t wait for next week’s trip!" "Me too. But what’ll we do if the weather’s bad?"',
    why: { どうした: 'どうした = what happened?', どうして: 'どうして = why.', どうも: 'どうも = thanks / somehow.' },
  },
  {
    l: 4, p: '日本へ（　）とき、空港でカメラを買いました。', c: ['行く', '行った', '行って', '行こう'],
    x: 'Dictionary form ＋ とき = when (before / on the way to) doing. The camera was bought at the airport before leaving → 行くとき.',
    en: 'When I was going to Japan, I bought a camera at the airport (before leaving).',
    why: { 行った: '行ったとき = when I had gone — the camera would be bought in Japan, but this is the departure airport.', 行って: 'とき doesn’t follow the て-form.', 行こう: 'The volitional form doesn’t connect to とき.' },
  },
  {
    l: 4, p: '日本に（　）とき、友だちが空港まで迎えに来てくれました。', c: ['着いた', '着く', '着いて', '着き'],
    x: 'た-form ＋ とき = when (after) it happened. The friend met me after arriving → 着いたとき.',
    en: 'When I arrived in Japan, a friend came to pick me up at the airport.',
    why: { 着く: '着くとき = just before arriving — a friend can’t meet you before you land.', 着いて: 'とき doesn’t follow the て-form.', 着き: 'The ます-stem doesn’t connect to とき.' },
  },
  {
    l: 4, p: 'これから、もっとさむくなって（　）でしょう。', c: ['いく', 'くる', 'おく', 'みる'],
    x: '～ていく = a change continuing from now into the future. ～てくる = a change up to now.',
    en: 'From now on, it’ll probably keep getting colder.',
    why: { くる: '～てくる = has been changing up to now — doesn’t fit これから.', おく: 'ておく = do in advance.', みる: 'てみる = try.' },
  },
  {
    l: 4, p: '最近、日本語がだんだんおもしろくなって（　）。', c: ['きました', 'いきました', 'おきました', 'しまいました'],
    x: '～てくる = a change that has built up until now. 最近 (recently) points back to the present.',
    en: 'Recently Japanese has gradually become more and more interesting.',
    why: { いきました: '～ていく looks forward from now (これから).', おきました: 'ておく = did in advance.', しまいました: 'てしまう = finished / regret.' },
  },
  {
    l: 4, p: 'けさは朝ご飯を（　）、学校へ来ました。', c: ['食べないで', '食べなくて', '食べずに来て', '食べなければ'],
    x: '～ないで = without doing (then did the next action).',
    en: 'I came to school this morning without eating breakfast.',
    why: { 食べなくて: '～なくて gives a reason (食べなくて、おなかがすいた) — not "without".', 食べずに来て: 'Doubles 来る — the sentence already ends with 来ました.', 食べなければ: '= if I don’t eat.' },
  },
  {
    l: 4, p: '子どもが熱を出して、学校に（　）、心配しました。', c: ['行けなくて', '行けないで', '行かないで', '行けないと'],
    x: '～なくて = because (something) didn’t / couldn’t happen → a feeling. ～ないで = without doing.',
    en: 'My child got a fever and couldn’t go to school, so I was worried.',
    why: { 行けないで: '～ないで means "without doing", not a reason.', 行かないで: '= (please) don’t go / without going.', 行けないと: '～ないと = if not (a condition).' },
  },
  {
    l: 4, p: 'A「おそく（　）すみません。」\nB「いいえ、わたしも今来たところです。」', c: ['なって', 'なる', 'なった', 'なり'],
    x: '～てすみません = sorry for doing. おそくなってすみません = sorry I’m late.',
    en: '"Sorry I’m late." "No problem, I just got here myself."',
    why: { なる: 'すみません follows the て-form when giving the reason for the apology.', なった: 'The た-form doesn’t connect directly to すみません.', なり: 'The ます-stem doesn’t connect to すみません.' },
  },
  {
    l: 4, p: '道にある「とまれ」は、「（　）」という意味です。', c: ['止まりなさい', '止まってもいい', '止まらなくてもいい', '止まるな'],
    x: '命令形 (imperative): とまれ = Stop! (止まる → 止まれ). ～な after the dictionary form = Don’t!',
    en: 'The 「とまれ」 sign on the road means "Stop!"',
    why: { 止まってもいい: '= you may stop (permission, not an order).', 止まらなくてもいい: '= you don’t have to stop.', 止まるな: '止まるな = Don’t stop! — the opposite.' },
  },
  {
    l: 4, p: 'A「肉と魚と、（　）が好きですか。」\nB「魚のほうが好きです。」', c: ['どちら', 'どれ', 'なに', 'どこ'],
    x: 'AとBと、どちらが～ = which of the two (A or B)? Answer with ～のほうが.',
    en: '"Which do you like better, meat or fish?" "I prefer fish."',
    why: { どれ: 'どれ = which one of three or more.', なに: 'なに = what.', どこ: 'どこ = where.' },
  },
  {
    l: 4, p: 'わたしの趣味は、写真を（　）ことです。', c: ['とる', 'とって', 'とり', 'とった'],
    x: 'Dictionary form ＋ こと = the act of doing (a noun). 趣味は～ことです = my hobby is doing ~.',
    en: 'My hobby is taking photos.',
    why: { とって: 'こと doesn’t follow the て-form.', とり: 'The ます-stem doesn’t connect to こと.', とった: 'A hobby is ongoing — the dictionary form is used.' },
  },
  {
    l: 4, p: '妹が友だちにプレゼントを（　）。', c: ['あげました', 'くれました', 'さしあげました', 'いただきました'],
    x: 'Giving between two other people (my sister → her friend): あげる. くれる is only used when the receiver is me or my family.',
    en: 'My little sister gave a present to her friend.',
    why: { くれました: 'くれる means the receiver is me / my side — here the receiver is an outsider.', さしあげました: 'さしあげる is humble giving to a superior.', いただきました: 'いただく = receive (humble).' },
  },
  // ---------------- N5 ----------------
  {
    l: 5, p: 'あそこにはだれ（　）いません。', c: ['も', 'か', 'が', 'を'],
    x: 'Question word ＋ も ＋ negative = no one / nothing.',
    en: 'There’s no one over there.',
    why: { か: 'だれか = someone — doesn’t go with いません.', が: 'だれが = who? (a question).', を: 'いる doesn’t take を.' },
  },
  {
    l: 5, p: 'A「いっしょに映画を見に（　）。」\nB「いいですね。行きましょう。」', c: ['行きませんか', '行きましたか', '行きたいですか', '行ってください'],
    x: '～ませんか = won’t you…? (an invitation).',
    en: '"Would you like to go and see a movie with me?" "Sounds good. Let’s go."',
    why: { 行きましたか: 'Did you go? — past question, not an invitation.', 行きたいですか: 'Asking someone’s wishes directly is rude/odd as an invitation.', 行ってください: 'A request, not an invitation — and B’s answer doesn’t fit.' },
  },
  {
    l: 5, p: 'しゅくだいをして（　）、テレビを見ます。', c: ['から', 'まえに', 'あとで', 'ながら'],
    x: 'て-form ＋ から = after doing (first A, then B).',
    en: 'I’ll watch TV after doing my homework.',
    why: { まえに: 'まえに follows the dictionary form (するまえに).', あとで: 'あとで follows the た-form (したあとで).', ながら: 'ながら follows the ます-stem (しながら).' },
  },
]

// 問題2 ★ — [level, before, pieces in correct order, star position, after, translation]
type C = [Level, string, string[], number, string, string]
const COMP: C[] = [
  [4, 'A「すみません、駅はどこですか。」\nB「この道を', ['まっすぐ', '行って', '二つ目の', 'かどを'], 3, '右にまがってください。」', 'Go straight along this road and turn right at the second corner.'],
  [4, 'A「旅行はどうでしたか。」\nB「天気が', ['悪くて', 'どこにも', '行けなかった', 'ので'], 3, '、ざんねんでした。」', 'The weather was bad and we couldn’t go anywhere, so it was a shame.'],
  [4, 'ここは', ['タバコを', 'すっては', 'いけない', 'ことに'], 3, 'なっています。', 'Smoking isn’t allowed here (that’s the rule).'],
  [4, 'A「いつ国へ帰りますか。」\nB「大学を', ['そつぎょう', 'したら', '帰る', 'つもり'], 3, 'です。」', 'I plan to go home after I graduate from university.'],
  [4, 'A「このケーキ、だれが作ったの？」\nB「', ['姉が', 'わたしの', 'たんじょうびに', '作って'], 3, 'くれたんだ。」', 'My big sister made it for my birthday.'],
  [4, '雨が', ['降っても', 'しあいは', '中止に', 'ならない'], 3, 'そうです。', 'I heard the match won’t be called off even if it rains.'],
  [4, 'わたしは', ['日本の', 'アニメを', 'じまくなしで', '見られる'], 3, 'ように、日本語を勉強しています。', 'I’m studying Japanese so that I can watch Japanese anime without subtitles.'],
  [4, 'A「どうしたの？」\nB「', ['きのう', '買った', 'ばかりの', 'かさを'], 3, 'なくしてしまったんだ。」', 'I lost the umbrella I only bought yesterday.'],
  [4, '先生に', ['この', '本を', '読む', 'ように'], 3, '言われました。', 'My teacher told me to read this book.'],
  [4, 'A「日曜日は何をしましたか。」\nB「部屋の', ['そうじを', 'したり', '買い物に', '行ったり'], 3, 'しました。」', 'I did things like clean my room and go shopping.'],
]

// 問題3 文脈規定 — [level, prompt, choices (correct first), explanation, translation]
type Ctx = [Level, string, string[], string, string]
const CONTEXT: Ctx[] = [
  [4, 'せんたくものがよく（　）いるので、たたみましょう。', ['かわいて', 'ぬれて', 'よごれて', 'やけて'], 'かわく = get dry.', 'The laundry is nice and dry, so let’s fold it.'],
  [4, '弟は（　）に勉強して、大学にごうかくしました。', ['ねっしん', 'ふくざつ', 'ざんねん', 'ひつよう'], '熱心（ねっしん）に = eagerly, hard.', 'My little brother studied hard and got into university.'],
  [4, 'わたしは日本のれきしに（　）があります。', ['きょうみ', 'しゅみ', 'いけん', 'けいけん'], '～にきょうみがある = be interested in ~.', 'I’m interested in Japanese history.'],
  [4, 'パーティーの前に、料理や飲み物の（　）をします。', ['じゅんび', 'しょうかい', 'せつめい', 'けんぶつ'], '準備（じゅんび） = preparation(s).', 'Before the party, I’ll get the food and drinks ready.'],
  [4, 'こまったことがあったら、先生に（　）してください。', ['そうだん', 'しょうたい', 'よやく', 'えんりょ'], '相談（そうだん）する = ask for advice, consult.', 'If you have a problem, talk to your teacher about it.'],
  [4, 'このはこは重いので、二人で（　）ましょう。', ['はこび', 'ひろい', 'おくり', 'ひらき'], '運ぶ（はこぶ） = carry.', 'This box is heavy, so let’s carry it together.'],
  [4, 'この川はふかくて（　）ですから、およがないでください。', ['きけん', 'あんぜん', 'ふべん', 'じゆう'], '危険（きけん） = dangerous.', 'This river is deep and dangerous, so please don’t swim.'],
  [4, '雨で服が（　）しまいました。', ['ぬれて', 'かわいて', 'やけて', 'われて'], 'ぬれる = get wet.', 'My clothes got wet in the rain.'],
  [4, 'メールで田中さんに会議の時間を（　）しました。', ['れんらく', 'しつもん', 'ほうそう', 'けんきゅう'], '連絡（れんらく）する = let someone know, contact.', 'I let Tanaka know the meeting time by email.'],
  [4, 'すみません、このシャツをちょっと（　）みてもいいですか。', ['きて', 'はいて', 'かぶって', 'かけて'], 'Shirts, jackets: 着る（きる）. Shoes, pants: はく. Hats: かぶる. Glasses: かける.', 'Excuse me, may I try this shirt on?'],
  [4, 'さむいので、ぼうしを（　）出かけましょう。', ['かぶって', 'きて', 'はいて', 'しめて'], 'Hats: かぶる.', 'It’s cold, so let’s wear hats when we go out.'],
  [4, 'めがねを（　）いる人が田中さんです。', ['かけて', 'きて', 'かぶって', 'はいて'], 'Glasses: かける.', 'The person wearing glasses is Tanaka.'],
  [4, 'くつを（　）から、部屋に入ってください。', ['ぬいで', 'とって', 'けして', 'おろして'], '脱ぐ（ぬぐ） = take off (clothes, shoes).', 'Please take your shoes off before coming into the room.'],
  [4, 'テストで１００点をとって、先生に（　）ました。', ['ほめられ', 'しかられ', 'おこられ', 'わらわれ'], 'ほめる = praise. しかる・おこる = scold, get angry.', 'I got 100 on the test and the teacher praised me.'],
  [4, 'あのレストランはいつもこんでいるので、（　）をしておいたほうがいいですよ。', ['よやく', 'よてい', 'ようい', 'ようじ'], '予約（よやく） = reservation. 予定 = plan, 用意 = preparation, 用事 = errand.', 'That restaurant is always crowded, so you’d better make a reservation.'],
  [4, 'わたしの（　）は、映画を見ることです。', ['しゅみ', 'きょうみ', 'つもり', 'よてい'], '趣味（しゅみ） = hobby.', 'My hobby is watching movies.'],
  [4, 'のどが（　）ので、水をください。', ['かわいた', 'すいた', 'こんだ', 'ひえた'], 'のどがかわく = be thirsty. おなかがすく = be hungry.', 'I’m thirsty — water, please.'],
  [4, 'おなかが（　）ので、何か食べたいです。', ['すいた', 'かわいた', 'あいた', 'こんだ'], 'おなかがすく = be hungry.', 'I’m hungry, so I want to eat something.'],
  [4, 'この荷物を国に（　）たいんですが、いくらですか。', ['おくり', 'とどき', 'もらい', 'かえり'], '送る（おくる） = send. 届く = (something) arrives.', 'I’d like to send this parcel to my country — how much is it?'],
  [4, '駅の前で友だちと（　）をしています。', ['まちあわせ', 'みおくり', 'おみまい', 'おつり'], '待ち合わせ（まちあわせ） = arranging to meet.', 'I’ve arranged to meet a friend in front of the station.'],
  [4, '田中さんはいつも約束の時間を（　）ので、みんなにしんようされています。', ['まもる', 'やぶる', 'わすれる', 'おくれる'], '約束をまもる = keep a promise.', 'Tanaka always sticks to agreed times, so everyone trusts him.'],
  [5, 'さむいですから、まどを（　）ください。', ['しめて', 'あけて', 'つけて', 'おいて'], '閉める（しめる） = close.', 'It’s cold, so please close the window.'],
  [5, 'へやが（　）ので、電気をつけました。', ['くらかった', 'あかるかった', 'ひろかった', 'あたらしかった'], '暗い（くらい） = dark.', 'The room was dark, so I turned on the light.'],
  [5, 'えきまで（　）で１０分です。', ['あるいて', 'はしって', 'のって', 'およいで'], '歩いて = on foot.', 'It’s ten minutes on foot to the station.'],
]

// 問題4 言い換え — [level, prompt with [[x]], choices (correct first), explanation]
type Para = [Level, string, string[], string]
const PARA: Para[] = [
  [4, 'バスは８時に[[しゅっぱつしました]]。', ['バスは８時に出ました。', 'バスは８時に着きました。', 'バスは８時に止まりました。', 'バスは８時にこみました。'], '出発する = 出る (leave, depart).'],
  [4, 'もっと[[ていねいに]]書いてください。', ['もっときれいに書いてください。', 'もっとはやく書いてください。', 'もっと大きく書いてください。', 'もっとたくさん書いてください。'], 'ていねいに ≈ きれいに (carefully, neatly).'],
  [4, '兄は料理が[[うまい]]です。', ['兄は料理がじょうずです。', '兄は料理がへたです。', '兄は料理がきらいです。', '兄は料理をよくします。'], 'うまい (skill) = じょうず.'],
  [4, 'けさ、[[ねぼうしました]]。', ['けさ、おそく起きました。', 'けさ、早く起きました。', 'けさ、よくねました。', 'けさ、ねませんでした。'], '寝坊する = oversleep (get up late).'],
  [4, '田中さんは先生に[[ほめられました]]。', ['先生は田中さんに「よくできましたね」と言いました。', '先生は田中さんに「もっとがんばりなさい」と言いました。', '先生は田中さんに「ありがとう」と言いました。', '先生は田中さんに「すみません」と言いました。'], 'ほめられる = be praised.'],
  [4, 'この部屋は[[きんえん]]です。', ['この部屋でタバコをすってはいけません。', 'この部屋でタバコをすってもいいです。', 'この部屋で食べてはいけません。', 'この部屋でしずかにしてください。'], '禁煙（きんえん） = no smoking.'],
  [4, 'わたしは[[るすばん]]をしました。', ['家族が出かけているとき、家にいました。', '家族といっしょに出かけました。', '友だちの家にとまりました。', '家のそうじをしました。'], '留守番 = staying home (looking after the house) while others are out.'],
  [4, '山田さんは[[かなしそうです]]。', ['山田さんはなきそうです。', '山田さんはわらっています。', '山田さんはおこっています。', '山田さんはねむそうです。'], '悲しい = sad. なきそう = about to cry.'],
  [4, 'このきかいは[[こしょうしています]]。', ['このきかいはこわれています。', 'このきかいは新しいです。', 'このきかいはよく動きます。', 'このきかいは高いです。'], '故障している = こわれている (out of order).'],
  [4, '[[すぐに]]来てください。', ['今来てください。', 'あとで来てください。', 'ゆっくり来てください。', 'あした来てください。'], 'すぐに = right away, now.'],
  [5, 'この本は[[つまらなかったです]]。', ['この本はおもしろくなかったです。', 'この本はやさしかったです。', 'この本はたかかったです。', 'この本はみじかかったです。'], 'つまらない = boring (not interesting).'],
]

// 問題5 用法 — [word, sentences (correct first), explanation]
type Use = [string, string[], string]
const USAGE: Use[] = [
  ['こしょう', ['エアコンがこしょうして、部屋がとてもあついです。', 'かぜでこしょうして、学校を休みました。', '友だちとのやくそくがこしょうしました。', 'テストの点がこしょうしました。'], '故障 = (machines) break down. People get sick (病気), plans change (変わる).'],
  ['ひさしぶり', ['ひさしぶりに国の家族に会いました。', 'ひさしぶりに毎日会っています。', 'ひさしぶりにあした行きます。', 'ひさしぶりの雨がまだ降っています。'], '久しぶり = for the first time in a long while (after a long gap).'],
  ['まじめ', ['田中さんはまじめで、一度もじゅぎょうを休んだことがありません。', 'このりんごはまじめです。', 'きょうはまじめな天気です。', 'まじめに雨が降っています。'], '真面目 = serious, hard-working (about people).'],
  ['すっかり', ['やくそくをすっかりわすれていました。', 'すっかり少しだけ食べました。', 'すっかりあした来てください。', 'すっかりのお茶をください。'], 'すっかり = completely (often with forgetting / changing).'],
  ['あんしん', ['子どもがぶじに帰ってきて、あんしんしました。', 'あんしんな料理を作りました。', '電車があんしんに来ました。', 'あんしんの人に会いました。'], '安心する = feel relieved.'],
  ['おつり', ['１０００円出して、２００円のおつりをもらいました。', 'おつりに電車で行きました。', '友だちにおつりを書きました。', 'おつりがあつくて飲めません。'], 'お釣り = change (money given back).'],
  ['るす', ['友だちの家に行きましたが、るすでした。', 'るすな天気ですね。', '電車がるすに着きました。', 'このケーキはるすです。'], '留守 = (someone) being out / not at home.'],
  ['にがい', ['このコーヒーはさとうを入れないので、にがいです。', 'あの人はにがい人で、よく話します。', 'きょうはにがい天気ですね。', 'この道はにがいので、気をつけてください。'], '苦い = bitter (taste).'],
]


/** Scramble ★ pieces (not just rotate them, which keeps the order guessable) with the answer at slot `target`. */
export function scramble(pieces: string[], correct: string, target: number, seed: number) {
  const PERMS = [[2, 0, 3, 1], [1, 3, 0, 2], [3, 2, 0, 1], [0, 3, 1, 2], [2, 3, 1, 0], [3, 0, 2, 1], [1, 2, 3, 0]]
  const out = PERMS[seed % PERMS.length].map((j) => pieces[j])
  const at = out.indexOf(correct)
  ;[out[at], out[target]] = [out[target], out[at]]
  return out
}

/** Spread the correct answer over all four positions, stable per id. */
function place(choices: string[], seed: number) {
  const k = (seed * 3 + 1) % choices.length
  const out = [...choices.slice(k), ...choices.slice(0, k)]
  return { choices: out, answer: out.indexOf(choices[0]) }
}

export function moreQuestions(): Question[] {
  const out: Question[] = []
  FORM.forEach((f, i) =>
    out.push({ id: `gf2-${i}`, level: f.l, section: 'grammar', kind: 'grammar-form', prompt: f.p, ...place(f.c, i), explain: f.x, en: f.en, why: f.why }),
  )
  COMP.forEach(([level, before, pieces, star, after, en], i) => {
    const blanks = pieces.map((_, j) => (j === star - 1 ? '＿★＿' : '＿＿＿')).join(' ')
    const correct = pieces[star - 1]
    const shown = scramble(pieces, correct, (i * 3 + 1) % 4, i)
    out.push({
      id: `gc2-${i}`, level, section: 'grammar', kind: 'composition',
      prompt: `${before} ${blanks} ${after}`,
      choices: shown, answer: shown.indexOf(correct),
      explain: `Correct order: ${before.replace(/\n/g, ' ')}${pieces.join(' · ')}${after}`,
      en,
    })
  })
  CONTEXT.forEach(([level, prompt, ch, explain, en], i) =>
    out.push({ id: `vc2-${i}`, level, section: 'vocab', kind: 'context', prompt, ...place(ch, i + 1), explain, en }),
  )
  PARA.forEach(([level, prompt, ch, explain], i) =>
    out.push({
      id: `vp2-${i}`, level, section: 'vocab', kind: 'paraphrase',
      prompt: prompt + '\n（＿＿＿の文とだいたい同じ意味の文はどれですか。）',
      ...place(ch, i + 2), explain,
    }),
  )
  USAGE.forEach(([word, ch, explain], i) =>
    out.push({
      id: `vu2-${i}`, level: 4, section: 'vocab', kind: 'usage',
      prompt: `「${word}」の使い方として最もよいものはどれですか。`,
      display: word, ...place(ch, i + 3), explain,
    }),
  )
  return out
}
