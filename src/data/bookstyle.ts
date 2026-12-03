import { scramble } from './n4more'
import type { Kind, Level, Line, Question } from './types'

// ---------------------------------------------------------------------------
// Original N4 reading / listening / passage-grammar items built on the official
// practice book's patterns:
//  • 読解: memos and emails asking "what must X do / tell?", essays with ①② underlined
//    phrases, notices with a table and ※ footnote traps.
//  • 聴解: the narrator sets the scene and asks the question first; the dialogue changes
//    plans part-way (一人都合が悪くなった…), distractor details, "男の人です" emphasis;
//    発話表現 / 即時応答 with three spoken replies.
// ---------------------------------------------------------------------------

interface RQ {
  q: string
  c: string[] // correct first
  x: string
}
interface Passage {
  level: Level
  kind: Kind
  intro?: string
  title: string
  text: string
  qs: RQ[]
}

const PASSAGES: Passage[] = [
  // ---------------- 内容理解（短文） ----------------
  {
    level: 4, kind: 'reading-short', title: 'メール',
    intro: 'これは、ゆいさんからマリアさんに届いたメールです。',
    text: `マリアさん

あしたの買い物ですが、雨の予報なので、デパートの中だけにしませんか。
駅の前で10時に会う約束でしたが、デパートの１階の入り口で10時半に会いましょう。
もし、ほかに行きたいところがあったら、今日の夜までに教えてください。

ゆい`,
    qs: [
      {
        q: 'マリアさんは、ゆいさんに何を知らせなければなりませんか。',
        c: ['デパートのほかに行きたいところがあるかどうか', 'あした駅の前に何時に行くか', 'デパートの１階に何時に着くか', 'あした雨が降るかどうか'],
        x: '「ほかに行きたいところがあったら、今日の夜までに教えてください」— that is the only thing Maria has to tell her. The meeting time and place were already decided by Yui.',
      },
    ],
  },
  {
    level: 4, kind: 'reading-short', title: 'メモ',
    intro: '会社で、キムさんの机の上に、このメモがあります。',
    text: `キムさん

さっき、ABC会社の山下さんから電話がありました。
来週の打ち合わせは、水曜日ではなく木曜日にしてほしいそうです。
時間は同じ２時です。
キムさんの都合がよければ、会議室の予約を木曜日に変えておいてください。
山下さんには、わたしから返事をします。

中村　11月２日　15:20`,
    qs: [
      {
        q: 'キムさんは、このメモを読んで、まず何をしますか。',
        c: ['会議室の予約を木曜日に変える。', '山下さんに電話をかける。', '中村さんに打ち合わせの時間を聞く。', '会議室の予約を水曜日にする。'],
        x: '「会議室の予約を木曜日に変えておいてください」. Nakamura will reply to Yamashita (わたしから返事をします), and the time stays 2:00.',
      },
    ],
  },
  {
    level: 4, kind: 'reading-short', title: 'お知らせ',
    intro: 'アパートの入り口に、このお知らせがはってあります。',
    text: `ごみの出し方が変わります

４月から、ごみの出し方が変わります。
燃えるごみは、月曜日と木曜日の朝８時までに出してください。
びんとかんは、これまで水曜日でしたが、４月からは第２・第４土曜日になります。
古い新聞や雑誌は、ひもでしばって、金曜日に出してください。

さくらアパート管理人`,
    qs: [
      {
        q: '４月から、びんはいつ出しますか。',
        c: ['第２土曜日と第４土曜日', '毎週水曜日', '月曜日と木曜日', '毎週金曜日'],
        x: '「びんとかんは…４月からは第２・第４土曜日」. 水曜日 was the old day (これまで).',
      },
    ],
  },
  {
    level: 4, kind: 'reading-short', title: '日記',
    text: `　きのうは友だちの誕生日だったので、ケーキを作りました。作り方は本を見て覚えましたが、作るのは初めてでした。少し形が悪くなってしまいましたが、友だちは「おいしい、おいしい。」と言って、全部食べてくれました。来年はもっと上手に作りたいです。`,
    qs: [
      {
        q: '「わたし」について、正しいものはどれですか。',
        c: ['ケーキを作ったのは、きのうが初めてだった。', '友だちといっしょにケーキを作った。', 'ケーキの形がとてもきれいにできた。', '友だちはケーキを少しだけ食べた。'],
        x: '「作るのは初めてでした」. The shape came out a little bad, and the friend ate all of it.',
      },
    ],
  },
  {
    level: 4, kind: 'reading-short', title: 'メール',
    intro: 'これは、田中先生から学生に届いたメールです。',
    text: `みなさん

来週の月曜日のテストは、教室ではなく、３階の大きい部屋でします。
始まる時間は９時で、いつもより30分早いので、気をつけてください。
辞書は使ってもいいですが、ケータイの辞書は使えません。

田中`,
    qs: [
      {
        q: '学生は、月曜日にどうしなければなりませんか。',
        c: ['９時までに３階の部屋に行く。', '９時半までに教室に行く。', 'ケータイの辞書を持って行く。', '辞書を持って行かないようにする。'],
        x: 'The test is in the big room on the 3rd floor at 9:00 (30 minutes earlier than usual). Paper dictionaries are OK; phone dictionaries are not.',
      },
    ],
  },
  {
    level: 4, kind: 'reading-short', title: 'メモ',
    intro: 'ホストファミリーのお母さんから、トムさんにメモがあります。',
    text: `トムさんへ

おばあちゃんが入院したので、病院に行ってきます。
晩ご飯は冷蔵庫にカレーがあるので、電子レンジで温めて食べてください。
７時ごろ、宅配便が来ます。受け取って、玄関に置いておいてください。
帰りは９時ごろになると思います。

母`,
    qs: [
      {
        q: 'トムさんは、７時ごろ何をしますか。',
        c: ['宅配便の荷物を受け取る。', '病院に行く。', 'カレーを作る。', 'お母さんをむかえに行く。'],
        x: '「７時ごろ、宅配便が来ます。受け取って…」. The curry is already made — he only heats it up.',
      },
    ],
  },
  // ---------------- 内容理解（中文） ----------------
  {
    level: 4, kind: 'reading-mid', title: 'はじめての富士山',
    text: `　先月、会社の人たちと富士山に登りました。わたしは山に登るのがあまり好きではありません。でも、みんなが「一度は登ったほうがいいよ。」と言うので、行くことにしました。
　夜の10時に山の下から歩き始めて、朝の５時ごろ、やっと上に着きました。とても寒くて、足も痛くなりました。何度も「①もう帰りたい。」と思いましたが、みんなが「がんばれ。」と声をかけてくれました。
　上に着くと、ちょうど太陽が出てきました。空が少しずつ赤くなって、とてもきれいでした。疲れていたことも忘れてしまいました。
　山を下りてから、みんなで温泉に入りました。②今は、来年もまた登りたいと思っています。`,
    qs: [
      {
        q: 'どうして富士山に登ることにしましたか。',
        c: ['会社の人たちに、一度は登ったほうがいいと言われたから', '山に登るのが好きだから', '太陽が出るところを見たことがなかったから', '温泉に入りたかったから'],
        x: '「みんなが『一度は登ったほうがいいよ。』と言うので、行くことにしました」. The writer doesn’t like climbing.',
      },
      {
        q: '①「もう帰りたい」と思ったのは、どうしてですか。',
        c: ['寒くて、足が痛かったから', '朝になってしまったから', 'みんなが先に行ってしまったから', '太陽が見えなかったから'],
        x: 'Right before it: 「とても寒くて、足も痛くなりました」.',
      },
      {
        q: '②今、「わたし」は富士山についてどう思っていますか。',
        c: ['また登りたい。', 'もう登りたくない。', '一人で登りたい。', '温泉だけ行きたい。'],
        x: '「来年もまた登りたいと思っています」 — the opposite of how they felt at the start.',
      },
    ],
  },
  {
    level: 4, kind: 'reading-mid', title: 'わたしの町の図書館',
    text: `　わたしの家の近くに、新しい図書館ができました。前の図書館は駅から遠くて、バスで行かなければなりませんでしたが、新しい図書館は駅のすぐ前にあります。それに、夜９時まで開いているので、仕事の帰りにも行くことができます。
　この図書館には、①おもしろいところがあります。２階に、話してもいい部屋があるのです。図書館では静かにしなければなりませんが、この部屋では、友だちと話しながら勉強ができます。わたしはよく、日本人の友だちとここで日本語の勉強をしています。
　ただ、新しい図書館には、まだ本が少ないです。読みたい本がないときは、前の図書館から送ってもらわなければなりません。②それには３日ぐらいかかります。`,
    qs: [
      {
        q: '新しい図書館について、正しいものはどれですか。',
        c: ['駅の前にあって、夜も開いている。', '駅から遠いので、バスで行く。', '前の図書館より本が多い。', '夜は早く閉まる。'],
        x: '「駅のすぐ前にあります」「夜９時まで開いている」. It has FEWER books (まだ本が少ない).',
      },
      {
        q: '①おもしろいところとは、何ですか。',
        c: ['話しながら勉強できる部屋があること', '日本人の友だちがたくさんいること', '夜９時まで開いていること', '前の図書館から本を送ってもらえること'],
        x: 'The next sentence explains it: ２階に、話してもいい部屋があるのです.',
      },
      {
        q: '②それとは、何ですか。',
        c: ['前の図書館から本を送ってもらうこと', '新しい図書館に行くこと', '日本語の勉強をすること', '読みたい本をさがすこと'],
        x: 'それ points back to the previous sentence: 前の図書館から送ってもらわなければなりません.',
      },
    ],
  },
  // ---------------- 情報検索 ----------------
  {
    level: 4, kind: 'info-search', title: 'みどり市　市民まつり',
    text: `みどり市　市民まつり
10月８日（土）・９日（日）　9:00〜16:00　みどり公園

・おどり大会　　８日 10:00〜12:00　　ステージ　　　参加：無料
・料理教室　　　８日・９日 13:00〜15:00　さくらホール　参加：500円（材料代）
・子どもサッカー教室　９日 9:30〜11:30　グラウンド　参加：無料
・フリーマーケット　８日・９日 9:00〜16:00　広場　お店を出す人：1,000円

※ 料理教室は、10月１日までに電話で申し込んでください。（先着20人）
※ 子どもサッカー教室は小学生だけです。くつは自分で持ってきてください。
※ フリーマーケットでお店を出す人は、当日 8:30 までに広場の受付に来てください。`,
    qs: [
      {
        q: 'リーさんは、日曜日の午後に何かに参加したいです。どれに参加できますか。',
        c: ['料理教室', 'おどり大会', '子どもサッカー教室', 'どれにも参加できない'],
        x: 'Sunday (９日) afternoon: only the cooking class (８日・９日 13:00〜15:00). The dance is Saturday morning; children’s soccer is Sunday morning.',
      },
      {
        q: 'フリーマーケットでお店を出したい人は、まずどうしなければなりませんか。',
        c: ['当日の8:30までに広場の受付に行く。', '10月１日までに電話で申し込む。', '当日の9:00に広場に行く。', '受付で500円をはらう。'],
        x: '※「当日 8:30 までに広場の受付に来てください」. The phone booking is for the cooking class.',
      },
    ],
  },
  {
    level: 4, kind: 'info-search', title: 'ひかり美術館　入館料',
    text: `ひかり美術館
開館時間　9:30〜17:00（入館は16:30まで）　休館日：月曜日（月曜日が休みの日のときは、次の日）

入館料　　　　　　　　１人　　　　20人以上のグループ（１人）
大人　　　　　　　　　1,200円　　1,000円
大学生・高校生　　　　　800円　　　600円
中学生・小学生　　　　　400円　　　300円
小学生より小さい子ども　ただ

※ 毎月第１日曜日は、中学生・小学生はただです。
※ 学生の人は、学生証を見せてください。`,
    qs: [
      {
        q: '大学生のアンさんは、第１日曜日に、小学生の弟と二人で美術館に行きます。二人でいくらはらいますか。',
        c: ['800円', '1,200円', '1,000円', 'ただ'],
        x: 'University student 800円; on the first Sunday, elementary-school children are free → 800円.',
      },
      {
        q: 'この美術館について、正しいものはどれですか。',
        c: ['４時半を過ぎると、中に入れない。', '月曜日はいつも開いている。', '20人以上のグループは、全員ただになる。', '学生はだれでもただで入れる。'],
        x: '「入館は16:30まで」. It is closed on Mondays; groups get a discount, not free entry.',
      },
    ],
  },
]

// 文章の文法 — a composition with five blanks
interface TB {
  c: string[]
  x: string
}
const TEXT: { level: Level; title: string; intro: string; text: string; blanks: TB[] }[] = [
  {
    level: 4,
    title: '日本のコンビニ',
    intro: '下の文章は、留学生が書いた作文です。',
    text: '　わたしは日本に来て、コンビニの多さに驚きました。わたしのアパートの近く［１］、歩いて５分のところに三つもあります。\n　日本のコンビニでは、食べ物や飲み物を買う［２］、いろいろなことができます。電気代をはらったり、荷物を送ったりすることもできます。\n　［３］、夜中でも開いているので、とても便利です。わたしはよく、夜おそくまで勉強したあとで、おにぎりを買いに行きます。\n　国に帰ったら、日本のコンビニが［４］と思います。それで、今のうちに、たくさん［５］つもりです。',
    blanks: [
      { c: ['にも', 'では', 'から', 'まで'], x: '近くにも = even near (my apartment) there are three. も adds surprise ("even").' },
      { c: ['だけでなく', 'だけなら', 'ばかりで', 'しかなく'], x: '～だけでなく = not only ~ (but also) — it introduces other things you can do.' },
      { c: ['それに', 'それで', 'でも', 'たとえば'], x: 'それに = on top of that — adds another good point.' },
      { c: ['なつかしくなる', 'なつかしかった', 'なつかしくした', 'なつかしがっている'], x: 'A future feeling after going home: なつかしくなる (will come to miss).' },
      { c: ['使っておく', '使ってある', '使ってしまった', '使っていた'], x: '～ておく = do in advance (while I still can). つもり needs the dictionary form.' },
    ],
  },
  {
    level: 4,
    title: 'わたしの好きな季節',
    intro: '下の文章は、「季節」についての作文です。',
    text: '　わたしは春が一番好きです。冬は寒くて外に出たくありません［１］、春になると、毎日散歩に行きたくなります。\n　日本の春といえば、桜です。わたしの国には桜がない［２］、去年はじめて見たときは、本当に感動しました。\n　４月には、クラスのみんなと公園で花見を［３］。先生がおべんとうを作って［４］、みんなで食べました。\n　今年の春も、また桜を見に［５］と思っています。',
    blanks: [
      { c: ['が', 'から', 'ので', 'と'], x: 'Contrast: winter → don’t want to go out, BUT spring → want to go for walks. が = but.' },
      { c: ['ので', 'のに', 'けど', 'ても'], x: 'Reason: no cherry trees back home, so it was moving to see them. ので = because.' },
      { c: ['しました', 'しています', 'するつもりです', 'したいです'], x: 'A past event (４月 last year) → した.' },
      { c: ['きてくださって', 'いただいて', 'さしあげて', 'もらって'], x: 'The teacher (a superior) did something for us → ～てくださる. ～てきてくださって = brought it for us.' },
      { c: ['行こう', '行った', '行って', '行く'], x: 'Volitional ＋ と思っている = I’m thinking of (going).' },
    ],
  },
]

// ---------------- 聴解 ----------------
const M = (t: string): Line => ({ s: 'M', t })
const F = (t: string): Line => ({ s: 'F', t })
const N = (t: string): Line => ({ s: 'N', t })

interface LItem {
  kind: 'task' | 'point' | 'utterance' | 'response'
  /** narrator's scene line before the question (〜が話しています。) */
  intro?: string
  question?: string
  scene?: string
  lines: Line[]
  c: string[] // correct first
  x: string
}

const LISTEN: LItem[] = [
  // ---- 課題理解: listen for the final decision ----
  {
    kind: 'task', intro: '男の人と女の人が電話で話しています。', question: '女の人は、何を買って帰りますか。',
    lines: [
      F('もしもし、今スーパーにいるんだけど、何か買って帰ろうか。'),
      M('ありがとう。じゃあ、たまごをお願い。'),
      F('たまごね。パンは？　まだある？'),
      M('パンはけさ買ったから大丈夫。あ、そうだ、牛乳がもうないんだ。'),
      F('牛乳ね。2本？'),
      M('1本でいいよ。'),
    ],
    c: ['たまごと牛乳1本', 'たまごとパン', 'たまごと牛乳2本', 'パンと牛乳1本'],
    x: 'Eggs, and only one carton of milk (1本でいいよ). Bread was bought this morning.',
  },
  {
    kind: 'task', intro: '会社で女の人と男の人が話しています。', question: '男の人は、このあとまず何をしますか。',
    lines: [
      F('田中さん、あしたの会議の資料、もうできた？'),
      M('はい、できました。今からコピーします。'),
      F('あ、コピーの前に、部長に一度見てもらってくれる？'),
      M('わかりました。部長は今、席にいらっしゃいますか。'),
      F('今、お客さんと話しているから、30分ぐらいあとね。その間に、会議室のいすを並べておいて。'),
      M('はい。'),
    ],
    c: ['会議室のいすを並べる', '資料をコピーする', '部長に資料を見てもらう', 'お客さんと話す'],
    x: 'The boss is busy for 30 minutes — その間に set out the chairs. Showing the boss comes after; copying comes last.',
  },
  {
    kind: 'task', intro: '男の人と女の人が話しています。', question: '二人は、何時に駅で会いますか。',
    lines: [
      M('あしたのコンサート、７時からだよね。'),
      F('うん。駅から歩いて15分だから、６時半に駅で会わない？'),
      M('でも、その前にご飯を食べたいな。'),
      F('じゃあ、５時半にしようか。'),
      M('うーん、ぼく、５時まで仕事なんだ。６時でもいい？'),
      F('いいよ。じゃ、６時ね。'),
    ],
    c: ['６時', '５時半', '６時半', '７時'],
    x: 'They change 6:30 → 5:30 → finally 6:00 because he works until 5.',
  },
  {
    kind: 'task', intro: '教室で先生が話しています。', question: '学生は、あした何を持ってこなければなりませんか。',
    lines: [
      M('あしたは、みんなで工場の見学に行きます。工場の中は寒いので、上着を持ってきてください。'),
      M('おべんとうは工場で出ますから、持ってこなくてもいいです。'),
      M('それから、ノートとペンも忘れないでください。カメラは、中では使えませんから、持ってこないでください。'),
    ],
    c: ['上着とノートとペン', '上着とおべんとう', 'ノートとペンとカメラ', 'おべんとうとカメラ'],
    x: 'Jacket (it’s cold), notebook and pen. Lunch is provided; cameras are not allowed.',
  },
  {
    kind: 'task', intro: '店で女の人と店の人が話しています。', question: '女の人は、どのかばんを買いますか。',
    lines: [
      F('すみません、仕事で使うかばんをさがしているんですが。'),
      M('こちらの黒いかばんはいかがですか。大きくて、パソコンも入りますよ。'),
      F('いいですね。でも、ちょっと重いですね。'),
      M('では、こちらの茶色のはどうですか。軽いですよ。パソコンも入ります。'),
      F('あ、本当に軽い。でも、色が……。黒で、同じ形のはありますか。'),
      M('はい、ございます。'),
      F('じゃ、それをください。'),
    ],
    c: ['軽くて、パソコンが入る、黒いかばん', '大きくて重い、黒いかばん', '軽くて、パソコンが入る、茶色のかばん', '小さくて軽い、黒いかばん'],
    x: 'She likes the light brown bag but wants it in black → the light bag (fits a laptop) in black.',
  },
  {
    kind: 'task', intro: '男の学生と女の学生が話しています。', question: '女の学生は、レポートをいつまでに出しますか。',
    lines: [
      M('日本の文化のレポート、もう書いた？'),
      F('ううん、まだ。金曜日までだよね。'),
      M('あれ、聞いてない？　先生が出張に行くから、木曜日までになったんだよ。'),
      F('え、本当？　じゃあ、あと２日しかない。'),
      M('でも、メールで出すなら、金曜日の朝でもいいって。'),
      F('よかった。じゃあ、メールで金曜日の朝に出すね。'),
    ],
    c: ['金曜日の朝', '木曜日', '金曜日の夜', '水曜日'],
    x: 'The deadline moved to Thursday, but by email Friday morning is OK — and she chooses email.',
  },
  // ---- ポイント理解: reason / detail, ignore the distractors ----
  {
    kind: 'point', intro: '女の人と男の人が話しています。', question: '男の人は、どうして引っこしをしますか。',
    lines: [
      F('また引っこすんですか。今のアパート、駅から近くて便利でしょう？'),
      M('ええ、便利なんですけど、となりの部屋の人がうるさくて、夜、寝られないんです。'),
      F('それは大変ですね。部屋はせまくないですか。'),
      M('せまいですけど、一人ですから大丈夫です。家賃も安いし。'),
    ],
    c: ['となりの人がうるさいから', '駅から遠いから', '部屋がせまいから', '家賃が高いから'],
    x: '「となりの部屋の人がうるさくて、夜、寝られない」. The station is close, the small room is fine, the rent is cheap.',
  },
  {
    kind: 'point', intro: '男の人と女の人が話しています。', question: '女の人は、週に何回プールに行っていますか。女の人です。',
    lines: [
      M('鈴木さん、最近元気そうですね。'),
      F('ええ、半年前から水泳を始めたんです。毎週、月曜日と木曜日に行っています。'),
      M('へえ、すごいですね。ぼくも行きたいんですが、時間がなくて。週に１回ぐらいなら行けるかな。'),
      F('最初はそれでいいと思いますよ。わたしも最初は週に１回でした。'),
    ],
    c: ['２回', '１回', '３回', '４回'],
    x: 'Now: Monday and Thursday = twice a week. 週に１回 was her start, and the man’s plan.',
  },
  {
    kind: 'point', intro: '天気予報を聞いています。', question: 'あしたの午後は、どんな天気ですか。',
    lines: [
      N('あしたの天気です。あしたは、朝から晴れて、気温も上がるでしょう。'),
      N('しかし、昼過ぎから雲が多くなり、午後は雨が降るでしょう。夜には、雨はやんで、くもりになるでしょう。'),
    ],
    c: ['雨', '晴れ', 'くもり', '雪'],
    x: 'Morning sunny, afternoon rain (午後は雨が降るでしょう), evening cloudy.',
  },
  {
    kind: 'point', intro: '女の学生と男の学生が話しています。', question: '女の学生は、夏休みに何をしましたか。',
    lines: [
      M('夏休み、どうだった？　国に帰ったの？'),
      F('帰るつもりだったんだけど、飛行機のチケットが高くて、やめたんだ。'),
      M('そう。じゃあ、ずっと東京にいたの？'),
      F('ううん、友だちと北海道を旅行したよ。すずしくて、よかった。'),
      M('いいなあ。ぼくはずっとアルバイトだったよ。'),
    ],
    c: ['北海道を旅行した', '国に帰った', 'ずっとアルバイトをした', '東京にいた'],
    x: 'She cancelled going home (tickets too expensive) and travelled to Hokkaido. The part-time job was the man.',
  },
  {
    kind: 'point', intro: '駅のホームで案内を聞いています。', question: '次の東京行きの電車は、何時に出ますか。',
    lines: [
      N('お知らせします。10時15分発の東京行きは、雪のため、20分おくれています。'),
      N('この電車は、10時35分に出発します。お急ぎのところ、ご迷惑をおかけします。'),
    ],
    c: ['10時35分', '10時15分', '10時20分', '10時55分'],
    x: '10:15 + 20 minutes late = 10:35 (they also say 10時35分に出発します).',
  },
  {
    kind: 'point', intro: '男の人と女の人が話しています。', question: '女の人は、子どものとき、何がしたかったですか。女の人です。',
    lines: [
      M('山田さんは、どうして看護師になったんですか。'),
      F('母が看護師だったからです。でも、子どものときは、歌手になりたかったんですよ。'),
      M('へえ、歌が好きだったんですね。ぼくは子どものとき、サッカーの選手になりたかったです。'),
      F('そうですか。今もサッカー、しますか。'),
    ],
    c: ['歌手になりたかった', '看護師になりたかった', 'サッカーの選手になりたかった', '先生になりたかった'],
    x: '「子どものときは、歌手になりたかった」. Nurse is her job now; the soccer player was the man’s dream.',
  },
  // ---- 発話表現: what do you say? (3 spoken choices) ----
  {
    kind: 'utterance', scene: '友だちの家で、トイレを使いたいです。何と言いますか。',
    lines: [],
    c: ['トイレ、使ってもいい？', 'トイレ、使ってあげようか。', 'トイレ、使ったらどう？'],
    x: '～てもいい？ asks permission. ～てあげようか offers a favor; ～たらどう suggests.',
  },
  {
    kind: 'utterance', scene: '先生の荷物が重そうです。何と言いますか。',
    lines: [],
    c: ['お持ちしましょうか。', 'お持ちになりますか。', '持っていただけますか。'],
    x: 'Humble offer to a teacher: お持ちしましょうか. お持ちになりますか asks if HE will carry it; 持っていただけますか asks him to carry it.',
  },
  {
    kind: 'utterance', scene: '会社を先に帰ります。何と言いますか。',
    lines: [],
    c: ['お先に失礼します。', 'お帰りなさい。', 'いってらっしゃい。'],
    x: 'Leaving before colleagues: お先に失礼します.',
  },
  {
    kind: 'utterance', scene: '友だちが試験に合格しました。何と言いますか。',
    lines: [],
    c: ['おめでとう。よかったね。', 'ざんねんだったね。', 'おだいじに。'],
    x: 'Congratulations: おめでとう. おだいじに is for someone who is sick.',
  },
  {
    kind: 'utterance', scene: '店で、くつをはいてみたいです。店の人に何と言いますか。',
    lines: [],
    c: ['これ、はいてみてもいいですか。', 'これ、はいてみてください。', 'これ、はいてみましょうか。'],
    x: 'Asking permission to try them on: ～てみてもいいですか.',
  },
  // ---- 即時応答: reply to one line (3 spoken choices) ----
  {
    kind: 'response',
    lines: [F('このケーキ、食べてもいいですか。')],
    c: ['ええ、どうぞ。', 'いいえ、いただきます。', 'はい、ごちそうさまでした。'],
    x: 'Giving permission: ええ、どうぞ.',
  },
  {
    kind: 'response',
    lines: [M('すみません、この席、空いていますか。')],
    c: ['ええ、空いていますよ。', 'いいえ、どういたしまして。', 'はい、空いてきました。'],
    x: 'Answering about the seat: ええ、空いていますよ.',
  },
  {
    kind: 'response',
    lines: [F('週末、何をするつもりですか。')],
    c: ['友だちと映画を見に行こうと思っています。', '友だちと映画を見に行きました。', '映画はおもしろかったです。'],
    x: 'つもり asks about a plan → ～ようと思っています. 2 and 3 are past.',
  },
  {
    kind: 'response',
    lines: [M('かぜをひいたので、あした休んでもいいですか。')],
    c: ['ええ、おだいじに。', 'ええ、いってらっしゃい。', 'ええ、おかげさまで。'],
    x: 'To someone sick: おだいじに (take care).',
  },
  {
    kind: 'response',
    lines: [F('田中さん、もう帰ったんですか。')],
    c: ['ええ、さっき帰りましたよ。', 'ええ、もうすぐ帰ってきました。', 'ええ、帰ってもいいですよ。'],
    x: 'Answering whether he has gone home: さっき帰りましたよ.',
  },
  {
    kind: 'response',
    lines: [M('このコピー、10部お願いできますか。')],
    c: ['はい、すぐやります。', 'はい、お願いします。', 'はい、コピーしてもらいました。'],
    x: 'Accepting a request: はい、すぐやります.',
  },
  {
    kind: 'response',
    lines: [F('駅までどのぐらいかかりますか。')],
    c: ['歩いて10分ぐらいです。', '10時ごろです。', '200円ぐらいです。'],
    x: 'どのぐらいかかりますか asks how long → 10分ぐらい. ごろ is a time point; 200円 is price.',
  },
  {
    kind: 'response',
    lines: [M('あ、雨が降ってきましたね。')],
    c: ['かさ、持っていますか。', '晴れてよかったですね。', '降ったらいいですね。'],
    x: 'Natural reply to sudden rain: asking if they have an umbrella.',
  },
]


// ---------------- 漢字読み / 表記, hand-made like the book ----------------
// [sentence with [[target]], choices (correct first), note]
const READ: [string, string[], string][] = [
  ['この[[町]]はしずかで、すみやすいです。', ['まち', 'むら', 'しま', 'みち'], '町（まち）= town. Same-category distractors: 村 むら, 島 しま, 道 みち.'],
  ['[[春]]になると、さくらがさきます。', ['はる', 'なつ', 'あき', 'ふゆ'], '春（はる）= spring.'],
  ['[[兄]]は銀行で働いています。', ['あに', 'あね', 'おとうと', 'いもうと'], '兄（あに）= (my) older brother.'],
  ['[[黒い]]かばんを買いました。', ['くろい', 'しろい', 'あかい', 'あおい'], '黒い（くろい）= black.'],
  ['駅の[[近く]]にコンビニがあります。', ['ちかく', 'ちがく', 'しかく', 'ちかぐ'], '近く（ちかく）= nearby. Watch the dakuten traps.'],
  ['[[食堂]]で昼ご飯を食べました。', ['しょくどう', 'しょくど', 'しょうくどう', 'しょくとう'], '食堂（しょくどう）= cafeteria. Long vowel and dakuten traps.'],
  ['[[試験]]は来週の月曜日です。', ['しけん', 'しっけん', 'じけん', 'しげん'], '試験（しけん）= exam.'],
  ['[[病気]]で学校を休みました。', ['びょうき', 'びょき', 'ぴょうき', 'びょうぎ'], '病気（びょうき）= illness.'],
  ['[[質問]]があったら、手をあげてください。', ['しつもん', 'しつもう', 'しもん', 'しっもん'], '質問（しつもん）= question.'],
  ['[[去年]]、日本に来ました。', ['きょねん', 'きょうねん', 'こねん', 'ごねん'], '去年（きょねん）= last year — short きょ, no う.'],
  ['[[妹]]といっしょに買い物に行きました。', ['いもうと', 'おとうと', 'あね', 'あに'], '妹（いもうと）= (my) younger sister.'],
  ['[[夕方]]、雨が降りはじめました。', ['ゆうがた', 'ゆうほう', 'ゆがた', 'ゆうかた'], '夕方（ゆうがた）= evening. 方 reads がた here, not ほう.'],
  ['[[映画]]を見に行きませんか。', ['えいが', 'えが', 'えいか', 'ええが'], '映画（えいが）= movie.'],
  ['[[世界]]でいちばん高い山はどこですか。', ['せかい', 'せいかい', 'せっかい', 'せがい'], '世界（せかい）= the world.'],
  ['[[牛肉]]を300グラムください。', ['ぎゅうにく', 'ぎゅにく', 'ぎゅうにぐ', 'ぎょうにく'], '牛肉（ぎゅうにく）= beef.'],
  ['[[空]]が青くて、きれいです。', ['そら', 'うみ', 'やま', 'かわ'], '空（そら）= sky.'],
  ['田中さんは車の[[運転]]が上手です。', ['うんてん', 'うんでん', 'うてん', 'うんて'], '運転（うんてん）= driving.'],
  ['[[洋服]]を買いにデパートへ行きます。', ['ようふく', 'ようぶく', 'よふく', 'ようふぐ'], '洋服（ようふく）= (Western) clothes.'],
  ['父は毎朝早く[[起きます]]。', ['おきます', 'いきます', 'できます', 'あきます'], '起きる（おきる）= get up.'],
  ['[[秋]]は食べ物がおいしい季節です。', ['あき', 'はる', 'なつ', 'ふゆ'], '秋（あき）= autumn.'],
  ['[[鳥]]が木の上で鳴いています。', ['とり', 'むし', 'いぬ', 'うし'], '鳥（とり）= bird.'],
  ['大学で日本の歴史を[[研究]]しています。', ['けんきゅう', 'けんきゅ', 'けっきゅう', 'げんきゅう'], '研究（けんきゅう）= research.'],
  ['この[[品物]]は、とても高いです。', ['しなもの', 'ひんもの', 'しなぶつ', 'ひんぶつ'], '品物（しなもの）= goods — both kanji use their kun reading.'],
  ['[[音楽]]を聞きながら、勉強します。', ['おんがく', 'おんらく', 'おがく', 'おんかく'], '音楽（おんがく）= music. 楽 is がく here, not らく.'],
]

const WRITE: [string, string[], string][] = [
  ['[[みせ]]は10時にあきます。', ['店', '広', '床', '庄'], '店（みせ）= shop. The others share the 广 shape.'],
  ['この[[えき]]でおります。', ['駅', '馬', '験', '駐'], '駅（えき）= station. 験 is in 試験; 馬 = horse.'],
  ['[[あたらしい]]くつを買いました。', ['新しい', '親しい', '新らしい', '斬しい'], '新しい — okurigana is しい, not らしい. 親しい = close (friends).'],
  ['[[はしって]]学校へ行きました。', ['走って', '歩って', '赴って', '起って'], '走る（はしる）= run. 歩く = walk.'],
  ['[[としょかん]]で本を借ります。', ['図書館', '図書官', '図書舘', '区書館'], '図書館 — 館 (building) has the 食 radical.'],
  ['友だちに手紙を[[おくりました]]。', ['送りました', '迭りました', '逆りました', '近りました'], '送る（おくる）= send.'],
  ['みんなで[[しゃしん]]をとりましょう。', ['写真', '写貞', '字真', '写直'], '写真 = photo. 直 and 貞 look like 真.'],
  ['[[りょこう]]のじゅんびをします。', ['旅行', '族行', '旅仃', '施行'], '旅行 = trip. 族 (family) looks like 旅.'],
  ['この荷物はとても[[おもい]]です。', ['重い', '動い', '量い', '種い'], '重い（おもい）= heavy. 動 = move.'],
  ['[[ちゃいろ]]のかばんがほしいです。', ['茶色', '茶邑', '菜色', '荼色'], '茶色（ちゃいろ）= brown. 菜 = vegetable.'],
  ['毎日、日本語を[[べんきょう]]しています。', ['勉強', '勉弓', '免強', '勤強'], '勉強 = study.'],
  ['あの[[たてもの]]は何ですか。', ['建物', '健物', '建勿', '律物'], '建物（たてもの）= building. 健 = health.'],
]

// ★ dialogues, like the book's 問題2
type C2 = [string, string[], number, string, string]
const STAR: C2[] = [
  ['A「あしたのパーティー、行く？」\nB「うん、でも、', ['仕事が', '終わって', 'から', '行く'], 3, 'ので、少しおそくなるよ。」', 'Yes, but I’ll go after work finishes, so I’ll be a bit late.'],
  ['A「その本、もう読んだ？」\nB「ううん、', ['買った', 'けど', 'まだ', '読んで'], 3, 'いないんだ。」', 'No — I bought it, but I haven’t read it yet.'],
  ['A「日本語がじょうずですね。」\nB「いいえ、まだ', ['むずかしい', '漢字が', '読めない', 'ことも'], 3, 'たくさんあります。」', 'No, there are still lots of hard kanji I can’t read.'],
  ['A「どうしたんですか。」\nB「', ['きのう', 'ドアを', 'あけた', 'まま'], 3, 'ねてしまって、かぜをひいたんです。」', 'I fell asleep yesterday with the door left open and caught a cold.'],
]

export function bookStyleQuestions(): Question[] {
  const out: Question[] = []
  PASSAGES.forEach((p, pi) =>
    p.qs.forEach((rq, qi) => {
      const k = (pi * 3 + qi * 2 + 1) % rq.c.length
      const choices = [...rq.c.slice(k), ...rq.c.slice(0, k)]
      out.push({
        id: `rb-${pi}-${qi}`, level: p.level, section: 'reading', kind: p.kind,
        passageTitle: p.intro ? `${p.title}　—　${p.intro}` : p.title,
        passage: p.text, group: `rb-${pi}`, prompt: rq.q,
        choices, answer: choices.indexOf(rq.c[0]), explain: rq.x,
      })
    }),
  )
  TEXT.forEach((t, ti) =>
    t.blanks.forEach((b, bi) => {
      const k = (ti * 5 + bi * 3 + 1) % b.c.length
      const choices = [...b.c.slice(k), ...b.c.slice(0, k)]
      out.push({
        id: `gtb-${ti}-${bi}`, level: t.level, section: 'grammar', kind: 'text-grammar',
        passageTitle: `${t.title}　—　${t.intro}`, passage: t.text, group: `gtb-${ti}`,
        prompt: `［${bi + 1}］に入るものはどれですか。`,
        choices, answer: choices.indexOf(b.c[0]), explain: b.x,
      })
    }),
  )
  LISTEN.forEach((it, i) => {
    const spoken = it.kind === 'utterance' || it.kind === 'response'
    const k = (i * 2 + 1) % it.c.length
    const choices = [...it.c.slice(k), ...it.c.slice(0, k)]
    const audio: Line[] = spoken
      ? it.scene
        ? [N(it.scene)]
        : it.lines
      : [N(`${it.intro ?? ''}${it.question}`), ...it.lines, N(it.question!)]
    out.push({
      id: `lb-${i}`, level: 4, section: 'listening', kind: it.kind,
      prompt: it.question ?? it.scene ?? 'ぶんを　きいて、1から3の　なかから、いちばん　いい　ものを　ひとつ　えらんで　ください。',
      audio, spokenChoices: spoken, choices, answer: choices.indexOf(it.c[0]), explain: it.x,
    })
  })
  READ.forEach(([p, c, x], i) => {
    const k = (i * 3 + 1) % 4
    const choices = [...c.slice(k), ...c.slice(0, k)]
    out.push({
      id: `krb-${i}`, level: 4, section: 'vocab', kind: 'kanji-reading',
      prompt: `${p}\n（＿＿＿のことばはひらがなでどう書きますか。）`, choices, answer: choices.indexOf(c[0]), explain: x,
    })
  })
  WRITE.forEach(([p, c, x], i) => {
    const k = (i * 3 + 2) % 4
    const choices = [...c.slice(k), ...c.slice(0, k)]
    out.push({
      id: `orb-${i}`, level: 4, section: 'vocab', kind: 'orthography',
      prompt: `${p}\n（＿＿＿のことばはどう書きますか。）`, choices, answer: choices.indexOf(c[0]), explain: x,
    })
  })
  STAR.forEach(([before, pieces, star, after, en], i) => {
    const blanks = pieces.map((_, j) => (j === star - 1 ? '＿★＿' : '＿＿＿')).join(' ')
    const shown = scramble(pieces, pieces[star - 1], (i * 3 + 2) % 4, i + 3)
    out.push({
      id: `gcb-${i}`, level: 4, section: 'grammar', kind: 'composition',
      prompt: `${before} ${blanks} ${after}`, choices: shown, answer: shown.indexOf(pieces[star - 1]),
      explain: `Correct order: ${before.replace(/\n/g, ' ')}${pieces.join(' · ')}${after}`, en,
    })
  })
  return out
}
