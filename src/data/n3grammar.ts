import type { Question } from './types'
import { scramble } from './n4more'

// ---------------------------------------------------------------------------
// N3 文法 — 文法形式の判断 / 文の組み立て ★ / 文章の文法.
// Same rich format as the N4 extras: correct answer first, the grammar point,
// a translation, and why each wrong choice fails. All sentences are original.
// ---------------------------------------------------------------------------

interface F {
  p: string
  c: [string, string, string, string]
  x: string
  en: string
  why?: Record<string, string>
}

const FORM: F[] = [
  // ---- cause / reason ----
  {
    p: '台風の（　）、電車が止まってしまった。', c: ['せいで', 'おかげで', 'ために', 'ことで'],
    x: 'Noun ＋ のせいで = because of (something bad, blaming it).',
    en: 'The trains stopped because of the typhoon.',
    why: { おかげで: 'おかげで is for good results (thanks to).', ために: 'のために can mean "because of", but it is formal and neutral; with てしまった (a bad result) せいで is the natural choice.', ことで: 'ことで doesn’t follow の.' },
  },
  {
    p: '先生が丁寧に教えてくださった（　）、試験に合格できました。', c: ['おかげで', 'せいで', 'ように', 'ところで'],
    x: '～おかげで = thanks to (a good result).',
    en: 'Thanks to my teacher explaining things so carefully, I passed the exam.',
    why: { せいで: 'せいで blames something for a bad result.', ように: 'ように = so that / like.', ところで: 'ところで = by the way (changes topic).' },
  },
  {
    p: '大雪の（　）、今日の試合は中止になりました。', c: ['ため', 'まま', 'うち', 'ほど'],
    x: 'Noun ＋ のため（に） = because of (formal, used in announcements).',
    en: 'Today’s match has been cancelled due to heavy snow.',
    why: { まま: 'のまま = as it is (unchanged).', うち: 'のうちに = while / before something changes.', ほど: 'ほど = to the extent.' },
  },
  {
    p: '熱がある（　）、今日は会社を休むことにした。', c: ['ものだから', 'ものなら', 'ものの', 'ものか'],
    x: '～ものだから = because (giving an excuse / personal reason).',
    en: 'I have a fever, so I decided to take the day off work.',
    why: { ものなら: 'ものなら = if (something hard) were possible.', ものの: 'ものの = although.', ものか: 'ものか = no way I’ll…' },
  },
  {
    p: '日本に住んでいる（　）、日本語が話せるようになりたい。', c: ['からには', 'ことには', 'わりには', 'うえで'],
    x: '～からには = since / now that (so naturally I should…).',
    en: 'Since I live in Japan, I want to become able to speak Japanese.',
    why: { ことには: '～ないことには = unless.', わりには: 'わりには = considering (contrary to expectation).', うえで: 'うえで = after / when doing.' },
  },
  // ---- contrast / concession ----
  {
    p: 'この店は値段が安い（　）、料理がとてもおいしい。', c: ['わりに', 'ために', 'とおりに', 'たびに'],
    x: '～わりに(は) = considering / for (better or worse than expected).',
    en: 'For such low prices, the food at this place is really good.',
    why: { ために: 'ために = in order to / because.', とおりに: 'とおりに = exactly as.', たびに: 'たびに = every time.' },
  },
  {
    p: '新しいパソコンを買った（　）、使い方がよく分からない。', c: ['ものの', 'ものだから', 'ものなら', 'もので'],
    x: '～ものの = although (I did X, the expected result didn’t follow).',
    en: 'Although I bought a new computer, I don’t really know how to use it.',
    why: { ものだから: 'ものだから = because.', ものなら: 'ものなら = if it were possible.', もので: 'もので = because (excuse).' },
  },
  {
    p: '雨が降っている（　）、子どもたちは外で元気に遊んでいる。', c: ['にもかかわらず', 'にとって', 'によって', 'において'],
    x: '～にもかかわらず = despite / even though.',
    en: 'Even though it’s raining, the children are playing happily outside.',
    why: { にとって: 'にとって = for / from the point of view of.', によって: 'によって = by / depending on.', において: 'において = in / at (formal place).' },
  },
  {
    p: '頭では分かっている。（　）、やめられないのだ。', c: ['それなのに', 'それで', 'そのうえ', 'そこで'],
    x: 'それなのに = and yet / despite that (frustration).',
    en: 'I understand it in my head. And yet I can’t stop.',
    why: { それで: 'それで = so / and then (result).', そのうえ: 'そのうえ = besides, on top of that.', そこで: 'そこで = so (taking action).' },
  },
  {
    p: '彼は（　）口では「大丈夫」と言うが、本当は困っているようだ。', c: ['いつも', 'たとえ', 'まるで', 'せっかく'],
    x: 'いつも口では～が = he always says ~, but…',
    en: 'He always says "I’m fine," but it seems he’s actually struggling.',
    why: { たとえ: 'たとえ needs ～ても (even if).', まるで: 'まるで needs ～ようだ (as if).', せっかく: 'せっかく = having gone to the trouble (needs のに / から).' },
  },
  // ---- conditions ----
  {
    p: 'たとえ両親に反対（　）、わたしは留学するつもりだ。', c: ['されても', 'されたら', 'されれば', 'されると'],
    x: 'たとえ～ても = even if.',
    en: 'Even if my parents are against it, I intend to study abroad.',
    why: { されたら: 'たとえ pairs with ～ても, not ～たら.', されれば: 'ば = if (condition), not "even if".', されると: 'と = whenever / when.' },
  },
  {
    p: '実際に使ってみない（　）、いいかどうか分からない。', c: ['ことには', 'からには', 'ばかりに', 'ことだから'],
    x: '～ないことには = unless you (do X), (you can’t…).',
    en: 'Unless you actually try using it, you can’t tell whether it’s good.',
    why: { からには: 'からには = since (so naturally).', ばかりに: 'ばかりに = simply because (regret).', ことだから: '(person)のことだから = knowing (that person).' },
  },
  {
    p: 'もし宝くじが（　）、世界一周旅行をしたい。', c: ['当たったら', '当たると', '当たるのに', '当たっても'],
    x: '～たら = if/when (hypothetical, followed by a wish).',
    en: 'If I won the lottery, I’d like to travel around the world.',
    why: { 当たると: 'と can’t be followed by a wish (～たい).', 当たるのに: 'のに = although.', 当たっても: 'ても = even if.' },
  },
  {
    p: '駅に着き（　）、電話してください。', c: ['しだい', 'ながら', 'かけ', 'ぬき'],
    x: 'ます-stem ＋ しだい = as soon as (formal request).',
    en: 'Please call as soon as you arrive at the station.',
    why: { ながら: 'ながら = while doing.', かけ: 'かけ = half-done.', ぬき: 'ぬき = without.' },
  },
  {
    p: '天気（　）、明日のハイキングは中止になるかもしれない。', c: ['によっては', 'について', 'に対して', 'にとって'],
    x: '～によっては = depending on (in some cases).',
    en: 'Depending on the weather, tomorrow’s hike might be cancelled.',
    why: { について: 'について = about.', に対して: 'に対して = toward / in contrast to.', にとって: 'にとって = for (someone).' },
  },
  // ---- time ----
  {
    p: '温かい（　）、どうぞ召し上がってください。', c: ['うちに', 'あいだ', 'まえに', 'とたんに'],
    x: '～うちに = while (still) — do it before the state changes.',
    en: 'Please eat it while it’s still warm.',
    why: { あいだ: 'あいだ = during the whole time.', まえに: 'まえに follows a verb (before doing).', とたんに: 'とたんに follows た-form (the moment that).' },
  },
  {
    p: 'ドアを開けた（　）、猫が外へ飛び出した。', c: ['とたんに', 'うちに', 'あいだに', 'ばかりに'],
    x: 'た-form ＋ とたん(に) = the moment that… (sudden, unexpected).',
    en: 'The moment I opened the door, the cat dashed outside.',
    why: { うちに: 'うちに doesn’t follow た-form here.', あいだに: 'あいだに = during.', ばかりに: 'ばかりに = simply because (regret).' },
  },
  {
    p: 'この写真を見る（　）、子どものころを思い出す。', c: ['たびに', 'ように', 'とおりに', 'ほどに'],
    x: 'Dictionary form ＋ たびに = every time.',
    en: 'Every time I look at this photo, I remember my childhood.',
    why: { ように: 'ように = so that / like.', とおりに: 'とおりに = in the way that.', ほどに: 'ほど = to the extent.' },
  },
  {
    p: '日本に来た（　）のころは、毎日が大変だった。', c: ['ばかり', 'だけ', 'ほど', 'しか'],
    x: 'た-form ＋ ばかり = just did (not long ago).',
    en: 'When I had only just come to Japan, every day was hard.',
    why: { だけ: 'だけ = only (limit), not "just did".', ほど: 'ほど = about / to the extent.', しか: 'しか must be followed by a negative.' },
  },
  {
    p: '大学を卒業して（　）、ずっとこの会社で働いている。', c: ['以来', '以上', '以外', '以下'],
    x: 'て-form ＋ 以来 = ever since.',
    en: 'Ever since I graduated from university, I’ve worked at this company.',
    why: { 以上: '以上 = since (therefore) / more than.', 以外: '以外 = except.', 以下: '以下 = below / the following.' },
  },
  {
    p: '会議の（　）、携帯電話の電源を切ってください。', c: ['最中は', '途中で', '間に合って', 'うちで'],
    x: 'Noun ＋ の最中 = right in the middle of.',
    en: 'Please switch off your phones during the meeting.',
    why: { 途中で: '途中で = partway through (then something happens).', 間に合って: '間に合う = be in time.', うちで: 'うちで = at home / among.' },
  },
  {
    p: '電車に乗ろうとした（　）、ドアが閉まってしまった。', c: ['ところ', 'ばかり', 'まま', 'はず'],
    x: '～ようとしたところ(で) = just as I was about to…',
    en: 'Just as I was about to get on the train, the doors closed.',
    why: { ばかり: 'ようとしたばかり is not used.', まま: 'まま = unchanged state.', はず: 'はず = should be.' },
  },
  // ---- appearance / hearsay / guess ----
  {
    p: '空が暗くなってきた。今にも雨が（　）だ。', c: ['降りそう', '降るそう', '降ったよう', '降るらしい'],
    x: 'ます-stem ＋ そうだ = looks like it’s about to (what you see).',
    en: 'The sky is getting dark. It looks like it’s going to rain any moment.',
    why: { 降るそう: 'Dictionary form ＋ そうだ = I heard that (hearsay).', 降ったよう: 'ようだ with past = it seems it rained (not about to).', 降るらしい: 'らしい = apparently (based on info), not 今にも.' },
  },
  {
    p: 'ニュースによると、来月から電車の料金が上がる（　）。', c: ['そうだ', 'ようだ', 'みたいだ', 'らしいだ'],
    x: '～によると～そうだ = according to ~, I hear that (hearsay).',
    en: 'According to the news, train fares are going up from next month.',
    why: { ようだ: 'ようだ = it seems (your own judgment); によると asks for hearsay そうだ.', みたいだ: 'みたいだ is casual ようだ (own judgment).', らしいだ: 'らしい never takes だ.' },
  },
  {
    p: '田中さんの部屋の電気が消えている。もう寝た（　）。', c: ['らしい', 'そうだ', 'ようにする', 'つもりだ'],
    x: '～らしい = it seems / apparently (a guess from evidence).',
    en: 'The light in Tanaka’s room is off. It seems he’s already gone to bed.',
    why: { そうだ: '寝たそうだ = I heard he went to bed (hearsay), not guessed from the light.', ようにする: 'ようにする = make an effort to.', つもりだ: 'つもり = your own intention.' },
  },
  {
    p: '彼女は（　）何も知らないかのように話していた。', c: ['まるで', 'たとえ', 'もし', 'どうも'],
    x: 'まるで～かのように / ようだ = just as if.',
    en: 'She talked as if she knew nothing at all.',
    why: { たとえ: 'たとえ needs ～ても.', もし: 'もし needs a condition (たら / ば).', どうも: 'どうも = somehow / it seems.' },
  },
  {
    p: 'あの人は先生（　）、学生には見えない。', c: ['らしくて', 'みたいで', 'ようで', 'そうで'],
    x: 'Noun ＋ らしい = typical of / just like a (true) ~.',
    en: 'That person is so teacher-like that he doesn’t look like a student.',
    why: { みたいで: 'みたい = resembles (but isn’t).', ようで: 'のようで would be needed after a noun.', そうで: 'Nouns don’t take appearance そう directly.' },
  },
  // ---- obligation / necessity / advice ----
  {
    p: '約束した（　）、守らなければならない。', c: ['以上は', '以外は', '以下は', '以内は'],
    x: '～以上(は) = now that / since (so you must…).',
    en: 'Now that you’ve promised, you have to keep it.',
    why: { 以外は: '以外 = except.', 以下は: '以下 = below.', 以内は: '以内 = within (a limit).' },
  },
  {
    p: '健康のために、毎日少しでも歩く（　）だ。', c: ['べき', 'はず', 'わけ', 'ところ'],
    x: 'Dictionary form ＋ べきだ = should (it’s the right thing).',
    en: 'For your health, you should walk at least a little every day.',
    why: { はず: 'はず = it’s expected to be (logical), not advice.', わけ: 'わけ = that’s why / it means.', ところ: 'ところ = about to / just now.' },
  },
  {
    p: '分からないことがあったら、遠慮しないで聞く（　）です。', c: ['こと', 'もの', 'ところ', 'はず'],
    x: 'Dictionary form ＋ ことだ = you should (advice).',
    en: 'If there’s anything you don’t understand, you should just ask.',
    why: { もの: 'ものだ = that’s how it is (general truth).', ところ: 'ところ = moment / place.', はず: 'はず = should be (expectation).' },
  },
  {
    p: 'この仕事は今日中に（　）わけにはいかない。', c: ['終わらせない', '終わらせる', '終わらせた', '終わらせよう'],
    x: '～ないわけにはいかない = I have no choice but to / I must.',
    en: 'I can’t not finish this job today (I have to finish it).',
    why: { 終わらせる: 'るわけにはいかない = I can’t (for social reasons) — the opposite meaning.', 終わらせた: 'わけにはいかない doesn’t follow た-form.', 終わらせよう: 'Volitional doesn’t connect here.' },
  },
  {
    p: '明日は試験だから、勉強（　）。', c: ['せざるを得ない', 'しないで済む', 'するまでもない', 'しようがない'],
    x: '～ざるを得ない = have no choice but to. (する → せざるを得ない)',
    en: 'There’s an exam tomorrow, so I have no choice but to study.',
    why: { しないで済む: 'しないで済む = get away without doing.', するまでもない: 'するまでもない = no need to.', しようがない: 'しようがない = there’s no way to do it.' },
  },
  // ---- purpose / means ----
  {
    p: '試験に合格する（　）、毎日三時間勉強している。', c: ['ために', 'ように', 'ので', 'のに'],
    x: 'Volitional verb ＋ ために = in order to.',
    en: 'I study three hours every day in order to pass the exam.',
    why: { ように: 'ように is used with non-volitional verbs (potential / ない), e.g. 合格できるように.', ので: 'ので = because.', のに: 'のに = although.' },
  },
  {
    p: '後ろの席の人にも聞こえる（　）、大きな声で話してください。', c: ['ように', 'ために', 'ことに', 'ばかりに'],
    x: 'Potential / non-volitional verb ＋ ように = so that.',
    en: 'Please speak loudly so that people in the back can hear too.',
    why: { ために: '聞こえる is non-volitional, so ために doesn’t fit.', ことに: 'ことに = (I am) surprisingly ~.', ばかりに: 'ばかりに = simply because (regret).' },
  },
  {
    p: 'インターネット（　）、世界中の人と話せるようになった。', c: ['を通じて', 'に比べて', 'に代わって', 'に反して'],
    x: '～を通じて / を通して = through / by means of.',
    en: 'Through the internet, we’ve become able to talk with people all over the world.',
    why: { に比べて: 'に比べて = compared with.', に代わって: 'に代わって = in place of.', に反して: 'に反して = contrary to.' },
  },
  // ---- topic / standpoint ----
  {
    p: 'わたし（　）、家族がいちばん大切です。', c: ['にとって', 'によって', 'について', 'に対して'],
    x: '～にとって = for (someone) / from (someone’s) point of view.',
    en: 'For me, family is the most important thing.',
    why: { によって: 'によって = by / depending on.', について: 'について = about.', に対して: 'に対して = toward / against.' },
  },
  {
    p: '日本の文化（　）レポートを書いています。', c: ['について', 'にとって', 'として', 'にしては'],
    x: '～について = about / concerning.',
    en: 'I’m writing a report about Japanese culture.',
    why: { にとって: 'にとって = for (someone).', として: 'として = as (a role).', にしては: 'にしては = for (contrary to expectation).' },
  },
  {
    p: '先生は学生の質問（　）丁寧に答えてくれた。', c: ['に対して', 'について', 'によると', 'として'],
    x: '～に対して = to / toward (a response directed at something).',
    en: 'The teacher answered the students’ questions carefully.',
    why: { について: 'について = about (topic), not the thing being responded to.', によると: 'によると = according to.', として: 'として = as (a role).' },
  },
  {
    p: '彼は留学生（　）この大学に来た。', c: ['として', 'にとって', 'にしては', 'に対して'],
    x: '～として = as (in the role / capacity of).',
    en: 'He came to this university as an international student.',
    why: { にとって: 'にとって = for (someone).', にしては: 'にしては = for (unexpectedly).', に対して: 'に対して = toward.' },
  },
  {
    p: '初めて作った（　）、このケーキはよくできている。', c: ['にしては', 'として', 'にとって', 'について'],
    x: '～にしては = for (considering it is X, surprisingly…).',
    en: 'For a first attempt, this cake turned out really well.',
    why: { として: 'として = as (a role).', にとって: 'にとって = for (someone’s view).', について: 'について = about.' },
  },
  {
    p: '国（　）、あいさつのしかたが違う。', c: ['によって', 'にとって', 'について', 'として'],
    x: '～によって = depending on (varies by).',
    en: 'The way people greet each other differs from country to country.',
    why: { にとって: 'にとって = for (someone).', について: 'について = about.', として: 'として = as.' },
  },
  {
    p: 'この建物は有名な建築家（　）設計された。', c: ['によって', 'にとって', 'に対して', 'について'],
    x: 'Passive ＋ によって = by (the doer, formal).',
    en: 'This building was designed by a famous architect.',
    why: { にとって: 'にとって = for.', に対して: 'に対して = toward.', について: 'について = about.' },
  },
  // ---- change / tendency ----
  {
    p: '最近、忙しくて、料理をしない（　）になった。', c: ['よう', 'こと', 'ため', 'はず'],
    x: '～ないようになる = come to not do (a change in habit).',
    en: 'Lately I’ve been busy and have stopped cooking.',
    why: { こと: 'ないことになる = it’s been decided not to.', ため: 'ためになる = be beneficial.', はず: 'はずになる is not used.' },
  },
  {
    p: '会議は来週の月曜日に行う（　）になりました。', c: ['こと', 'よう', 'はず', 'もの'],
    x: '～ことになる = it has been decided (by others / circumstances).',
    en: 'It’s been decided that the meeting will be held next Monday.',
    why: { よう: 'ようになる = a gradual change in ability/habit.', はず: 'はずになる is not used.', もの: 'ものになる = become useful/skilled.' },
  },
  {
    p: '年を取る（　）、体が弱くなる。', c: ['につれて', 'に対して', 'について', 'にとって'],
    x: '～につれて = as (one thing changes, another changes too).',
    en: 'As you get older, your body gets weaker.',
    why: { に対して: 'に対して = toward.', について: 'について = about.', にとって: 'にとって = for.' },
  },
  {
    p: '彼は最近、仕事を休み（　）だ。', c: ['がち', 'っぽい', 'ぎみ', 'らしい'],
    x: 'ます-stem ＋ がち = tend to (often something bad).',
    en: 'He’s been tending to take days off work recently.',
    why: { っぽい: 'っぽい = -ish, seems like (休みっぽい is unnatural).', ぎみ: 'ぎみ = a slight touch of (風邪ぎみ, 疲れぎみ).', らしい: '休みらしい = apparently it’s a day off.' },
  },
  {
    p: '最近ちょっと疲れ（　）なので、早く寝るようにしている。', c: ['ぎみ', 'がち', 'だらけ', 'っぽさ'],
    x: 'ます-stem / noun ＋ 気味（ぎみ） = a little, a touch of.',
    en: 'I’m feeling a bit tired lately, so I try to go to bed early.',
    why: { がち: '疲れがち = often get tired (frequency, not "a bit").', だらけ: 'だらけ = covered in / full of (nouns: 間違いだらけ).', っぽさ: 'っぽさ is a noun (-ishness).' },
  },
  {
    p: 'この作文は間違い（　）だ。もう一度書き直しなさい。', c: ['だらけ', 'ぎみ', 'がち', 'っぽい'],
    x: 'Noun ＋ だらけ = full of / covered in (bad).',
    en: 'This essay is full of mistakes. Rewrite it.',
    why: { ぎみ: 'ぎみ = a slight touch of.', がち: 'がち = tends to.', っぽい: 'っぽい = -ish.' },
  },
  {
    p: '彼は子ども（　）ところがあって、すぐに怒る。', c: ['っぽい', 'らしい', 'だらけの', 'がちな'],
    x: 'Noun ＋ っぽい = -ish, like (not actually a child).',
    en: 'He’s a bit childish — he gets angry easily.',
    why: { らしい: '子どもらしい = (for a real child) childlike in a good way.', だらけの: 'だらけ = covered in.', がちな: 'がち follows verbs (tend to).' },
  },
  // ---- extent / comparison ----
  {
    p: '今日は立っていられない（　）暑い。', c: ['ほど', 'ばかり', 'だけ', 'しか'],
    x: '～ほど = so (much) that.',
    en: 'It’s so hot today I can hardly stand.',
    why: { ばかり: 'ばかり = only / just.', だけ: 'だけ = only.', しか: 'しか needs a negative verb right after.' },
  },
  {
    p: '練習すれば（　）、上手になります。', c: ['するほど', 'したほど', 'するまで', 'したまで'],
    x: '～ば～ほど = the more…, the more….',
    en: 'The more you practice, the better you get.',
    why: { したほど: 'The pattern repeats the dictionary form: すればするほど.', するまで: 'まで = until.', したまで: 'まで = until.' },
  },
  {
    p: '東京ほど人が多い町は、ほか（　）。', c: ['にない', 'にある', 'でない', 'もある'],
    x: '～ほど～はない = there’s nothing as ~ as.',
    en: 'There’s no other city with as many people as Tokyo.',
    why: { にある: 'The ほど comparison needs a negative.', でない: 'ほかでない is not natural.', もある: 'Would mean "there are others too".' },
  },
  {
    p: 'この問題は子ども（　）分かるほど簡単だ。', c: ['でも', 'こそ', 'しか', 'まで'],
    x: 'Noun ＋ でも = even (an example of the extreme case).',
    en: 'This problem is so easy that even a child could understand it.',
    why: { こそ: 'こそ = precisely this one (emphasis).', しか: 'しか needs a negative.', まで: 'まで = until / even (to that extent), not natural here.' },
  },
  {
    p: '忙しくて、昼ご飯を食べる時間（　）なかった。', c: ['さえ', 'こそ', 'ほど', 'だけ'],
    x: '～さえ～ない = not even.',
    en: 'I was so busy I didn’t even have time to eat lunch.',
    why: { こそ: 'こそ = precisely (emphasis), not "not even".', ほど: 'ほど = to the extent.', だけ: 'だけなかった is ungrammatical.' },
  },
  {
    p: '時間（　）あれば、もっと練習できるのに。', c: ['さえ', 'しか', 'だけ', 'ばかり'],
    x: '～さえ～ば = if only (that one thing).',
    en: 'If only I had the time, I could practice more.',
    why: { しか: 'しか needs a negative.', だけ: 'だけあれば = if there were only (that much).', ばかり: 'ばかり = nothing but.' },
  },
  {
    p: '弟はゲーム（　）していて、全然勉強しない。', c: ['ばかり', 'しか', 'さえ', 'ほど'],
    x: 'Noun ＋ ばかり = nothing but / always.',
    en: 'My little brother does nothing but play games and never studies.',
    why: { しか: 'しか needs a negative verb.', さえ: 'さえ = even.', ほど: 'ほど = to the extent.' },
  },
  // ---- giving / keigo ----
  {
    p: '部長、この資料を（　）いただけませんか。', c: ['見て', '見せて', '拝見して', 'ご覧して'],
    x: 'て-form ＋ いただけませんか = could you please (polite).',
    en: 'Manager, could you please look at these materials?',
    why: { 見せて: '見せていただけませんか = could you show me — the wrong direction here.', 拝見して: '拝見する is humble — for your own looking, not the boss’s.', ご覧して: 'The honorific is ご覧になる, not ご覧する.' },
  },
  {
    p: 'お客様、こちらで少々（　）ください。', c: ['お待ち', 'お待ちして', '待たれて', 'お待ちされて'],
    x: 'お＋ます-stem＋ください = polite request.',
    en: 'Please wait here a moment, sir/madam.',
    why: { お待ちして: 'お～する is humble (for yourself).', 待たれて: 'Honorific passive doesn’t take ください.', お待ちされて: 'Not a correct keigo form.' },
  },
  {
    p: '先生は何時ごろ（　）か。', c: ['いらっしゃいます', 'まいります', 'うかがいます', 'おります'],
    x: 'Honorific of 来る / 行く / いる: いらっしゃる.',
    en: 'Around what time will you be coming, Professor?',
    why: { まいります: 'まいる is humble (for yourself).', うかがいます: 'うかがう is humble (visit).', おります: 'おる is humble (be).' },
  },
  {
    p: '明日、わたしが資料を（　）。', c: ['お持ちします', 'お持ちになります', 'お持ちください', '持たれます'],
    x: 'Humble: お＋ます-stem＋する.',
    en: 'I will bring the materials tomorrow.',
    why: { お持ちになります: 'お～になる is honorific (for others).', お持ちください: 'That’s a request.', 持たれます: 'Honorific passive (for others).' },
  },
  {
    p: '社長はもう（　）か。', c: ['お帰りになりました', 'お帰りしました', '帰らせました', 'お帰りいたしました'],
    x: 'Honorific: お＋ます-stem＋になる.',
    en: 'Has the company president already gone home?',
    why: { お帰りしました: 'お～する is humble; can’t be used for the president.', 帰らせました: 'Causative = made someone go home.', お帰りいたしました: 'Humble いたす.' },
  },
  {
    p: '昨日、先生のお宅に（　）。', c: ['うかがいました', 'いらっしゃいました', 'おいでになりました', 'お越しになりました'],
    x: 'Humble 訪ねる / 行く: うかがう.',
    en: 'Yesterday I visited my teacher’s home.',
    why: { いらっしゃいました: 'Honorific — for the teacher, not yourself.', おいでになりました: 'Honorific.', お越しになりました: 'Honorific.' },
  },
  {
    p: '駅まで車で（　）あげましょうか。', c: ['送って', '送られて', '送らせて', '送り'],
    x: 'て-form ＋ あげる = do something for someone.',
    en: 'Shall I drive you to the station?',
    why: { 送られて: 'Passive doesn’t fit.', 送らせて: 'Causative = let/make someone send.', 送り: 'ます-stem doesn’t connect to あげる.' },
  },
  {
    p: '子どものころ、よく母に宿題を（　）。', c: ['手伝ってもらった', '手伝ってあげた', '手伝ってくれた', '手伝わせた'],
    x: '（人）に～てもらう = have someone do something for you.',
    en: 'When I was a child, my mother often helped me with my homework.',
    why: { 手伝ってあげた: 'あげた = I helped (her).', 手伝ってくれた: 'くれる would need 母が.', 手伝わせた: 'Causative = I made her help.' },
  },
  // ---- passive / causative ----
  {
    p: '電車の中で足を（　）、とても痛かった。', c: ['踏まれて', '踏ませて', '踏んで', '踏まれさせて'],
    x: 'Suffering passive: （人）に～される.',
    en: 'Someone stepped on my foot on the train and it really hurt.',
    why: { 踏ませて: 'Causative = made someone step.', 踏んで: 'Active — then you stepped on (your own) foot.', 踏まれさせて: 'Not a real form.' },
  },
  {
    p: '子どものころ、毎日ピアノを（　）。', c: ['練習させられた', '練習させた', '練習された', '練習してもらった'],
    x: 'Causative-passive: be made to do.',
    en: 'As a child, I was made to practice the piano every day.',
    why: { 練習させた: 'Causative = I made someone practice.', 練習された: 'Passive of 練習する.', 練習してもらった: 'Someone practiced for me.' },
  },
  {
    p: '体の具合が悪いので、今日は早く（　）いただけませんか。', c: ['帰らせて', '帰られて', '帰って', '帰らされて'],
    x: '～させていただけませんか = please let me (polite permission).',
    en: 'I’m not feeling well — could you let me go home early today?',
    why: { 帰られて: 'Passive.', 帰って: '帰っていただけませんか = could you go home.', 帰らされて: 'Causative-passive (be made to go home).' },
  },
  // ---- explanation / judgment ----
  {
    p: 'あんなに練習したのだから、合格できた（　）だ。', c: ['わけ', 'はず', 'べき', 'ところ'],
    x: '～わけだ = no wonder / that explains it.',
    en: 'He practiced that much — no wonder he passed.',
    why: { はず: 'できたはず = should have been able to (uncertain).', べき: 'べき doesn’t follow た-form like this.', ところ: 'ところ = just did.' },
  },
  {
    p: 'あの店がいつも込んでいる（　）ではない。週末だけだ。', c: ['わけ', 'はず', 'こと', 'もの'],
    x: '～わけではない = it’s not (necessarily) the case that.',
    en: 'It’s not that that shop is always crowded — only on weekends.',
    why: { はず: 'はずではない = shouldn’t be (expectation).', こと: 'ことではない sounds unnatural here.', もの: 'ものではない = one shouldn’t (general rule).' },
  },
  {
    p: 'こんなに難しい問題、わたしに分かる（　）がない。', c: ['わけ', 'もの', 'ところ', 'ため'],
    x: '～わけがない = there’s no way that.',
    en: 'There’s no way I could understand a problem this hard.',
    why: { もの: 'ものがない = there is no thing (not a judgment).', ところ: 'ところがない is not a pattern.', ため: 'ためがない is ungrammatical.' },
  },
  {
    p: '昨日送ったから、荷物はもう着いている（　）です。', c: ['はず', 'わけ', 'べき', 'つもり'],
    x: '～はずだ = should be (logical expectation).',
    en: 'I sent it yesterday, so the parcel should have arrived by now.',
    why: { わけ: 'わけだ = that’s why (explanation).', べき: 'べき = ought to (moral).', つもり: 'つもり = intention.' },
  },
  {
    p: '子どもは外で元気に遊ぶ（　）だ。', c: ['もの', 'こと', 'わけ', 'はず'],
    x: '～ものだ = that’s how it is / naturally (general truth).',
    en: 'Kids naturally love to play outside.',
    why: { こと: 'ことだ = you should (advice to someone).', わけ: 'わけだ = no wonder.', はず: 'はずだ = should be (specific expectation).' },
  },
  {
    p: '学生のころは、よく友だちと夜遅くまで話した（　）だ。', c: ['もの', 'こと', 'はず', 'わけ'],
    x: 'た-form ＋ ものだ = used to (nostalgic).',
    en: 'When I was a student, I used to talk with friends until late at night.',
    why: { こと: 'ことだ = advice.', はず: 'はず = expectation.', わけ: 'わけ = explanation.' },
  },
  // ---- various N3 patterns ----
  {
    p: '電気を（　）まま、寝てしまった。', c: ['つけた', 'つける', 'つけて', 'つけ'],
    x: 'た-form ＋ まま = leaving it as it was.',
    en: 'I fell asleep with the lights left on.',
    why: { つける: 'まま follows た-form (or ない-form) for a state.', つけて: 'て-form doesn’t connect to まま.', つけ: 'ます-stem doesn’t connect.' },
  },
  {
    p: '昨日買ったばかりの傘をなくして、本当に（　）。', c: ['くやしい', 'うらやましい', 'なつかしい', 'まぶしい'],
    x: '悔しい（くやしい） = frustrating; annoyed at a loss.',
    en: 'I lost the umbrella I bought only yesterday — so frustrating.',
    why: { うらやましい: 'うらやましい = envious.', なつかしい: 'なつかしい = nostalgic.', まぶしい: 'まぶしい = dazzling.' },
  },
  {
    p: 'このレポートは、明日（　）出してください。', c: ['までに', 'まで', 'うちに', 'ころ'],
    x: '～までに = by (a deadline). まで = until (continuous).',
    en: 'Please hand in this report by tomorrow.',
    why: { まで: 'まで = until (keep doing).', うちに: 'うちに = while (still).', ころ: 'ころ = around (time).' },
  },
  {
    p: '仕事が忙しくて、休み（　）休みがない。', c: ['らしい', 'っぽい', 'がちな', 'だらけの'],
    x: 'Noun ＋ らしい ＋ noun = a proper / real (休みらしい休み = a real day off).',
    en: 'Work is so busy I haven’t had a proper day off.',
    why: { っぽい: '休みっぽい = sort of like a day off.', がちな: 'がち follows verbs.', だらけの: 'だらけ = full of.' },
  },
  {
    p: 'せっかく料理を作った（　）、だれも食べてくれなかった。', c: ['のに', 'ので', 'から', 'し'],
    x: 'せっかく～のに = went to all that trouble, and yet…',
    en: 'I went to the trouble of cooking, and yet nobody ate any.',
    why: { ので: 'ので = because.', から: 'から = because.', し: 'し = and also (listing reasons).' },
  },
  {
    p: '雨（　）風も強くなってきた。', c: ['だけでなく', 'だけしか', 'ばかりで', 'さえも'],
    x: '～だけでなく～も = not only… but also.',
    en: 'Not only the rain but the wind has picked up too.',
    why: { だけしか: 'だけしか needs a negative.', ばかりで: 'ばかりで = nothing but (and so…).', さえも: 'さえも = even.' },
  },
  {
    p: '駅前に新しいスーパーができた（　）、買い物が便利になった。', c: ['おかげで', 'くせに', 'わりに', 'とたんに'],
    x: '～おかげで = thanks to.',
    en: 'Thanks to the new supermarket by the station, shopping has become convenient.',
    why: { くせに: 'くせに = even though (criticizing someone).', わりに: 'わりに = considering.', とたんに: 'とたんに = the moment that.' },
  },
  {
    p: '知っている（　）、教えてくれなかった。', c: ['くせに', 'ために', 'おかげで', 'ように'],
    x: '～くせに = even though (criticism / complaint).',
    en: 'Even though he knew, he didn’t tell me.',
    why: { ために: 'ために = in order to / because.', おかげで: 'おかげで = thanks to.', ように: 'ように = so that.' },
  },
  {
    p: '父に（　）、母はいつも明るく笑っている。', c: ['比べて', 'ついて', 'よって', 'とって'],
    x: '～に比べて = compared with.',
    en: 'Compared with my father, my mother is always cheerful and laughing.',
    why: { ついて: 'について = about.', よって: 'によって = depending on.', とって: 'にとって = for.' },
  },
  {
    p: '地図（　）行ったのに、道に迷ってしまった。', c: ['のとおりに', 'のように', 'のために', 'のままで'],
    x: 'Noun ＋ のとおりに = exactly as / following.',
    en: 'I went exactly as the map showed, but I still got lost.',
    why: { のように: 'のように = like (similar to).', のために: 'のために = for / because of.', のままで: 'のまま = unchanged.' },
  },
  {
    p: '一度（　）、なかなか止められない。', c: ['始めると', '始めるなら', '始めても', '始めるのに'],
    x: '～と = once / whenever (natural result).',
    en: 'Once you start, it’s hard to stop.',
    why: { 始めるなら: 'なら = if you’re going to.', 始めても: 'ても = even if.', 始めるのに: 'のに = although / for.' },
  },
  {
    p: '彼女は歌（　）、ダンスも上手だ。', c: ['ばかりでなく', 'ばかりに', 'ばかりも', 'ばかりで'],
    x: '～ばかりでなく～も = not only… but also.',
    en: 'She’s good not only at singing but at dancing too.',
    why: { ばかりに: 'ばかりに = simply because (regret).', ばかりも: 'ばかりも is not a pattern.', ばかりで: 'ばかりで = nothing but.' },
  },
  {
    p: 'その話を聞いて、（　）泣きそうになった。', c: ['思わず', 'わざと', 'せっかく', 'ようやく'],
    x: '思わず = involuntarily, without meaning to.',
    en: 'Hearing that story, I nearly cried without meaning to.',
    why: { わざと: 'わざと = on purpose.', せっかく: 'せっかく = going to the trouble.', ようやく: 'ようやく = finally.' },
  },
  {
    p: '三回目の挑戦で、（　）合格できた。', c: ['ようやく', 'まさか', 'たしか', 'まったく'],
    x: 'ようやく = finally (after effort / waiting).',
    en: 'On my third attempt, I finally passed.',
    why: { まさか: 'まさか = surely not.', たしか: 'たしか = if I remember correctly.', まったく: 'まったく = entirely.' },
  },
  {
    p: '（　）あの人が犯人だとは思わなかった。', c: ['まさか', 'ぜひ', 'ちっとも', 'きっと'],
    x: 'まさか = never imagined; surely not.',
    en: 'I never imagined that person was the culprit.',
    why: { ぜひ: 'ぜひ = by all means (requests/wishes).', ちっとも: 'ちっとも～ない = not at all (fine in grammar, but means something else here).', きっと: 'きっと = surely (positive guess).' },
  },
  {
    p: '夜遅くに電話する（　）、メールにしたほうがいい。', c: ['くらいなら', 'ことなら', 'うちなら', 'ほどなら'],
    x: '～くらいなら = rather than (do something undesirable).',
    en: 'Rather than phoning so late at night, you’d better send an email.',
    why: { ことなら: 'できることなら = if at all possible (different).', うちなら: 'うちなら is not a pattern.', ほどなら: 'ほどなら is not a pattern.' },
  },
  {
    p: 'このかばんは、軽い（　）、丈夫だ。', c: ['うえに', 'うちに', 'ところに', 'ほどに'],
    x: '～うえ(に) = on top of being / besides.',
    en: 'This bag is light, and on top of that it’s sturdy.',
    why: { うちに: 'うちに = while.', ところに: 'ところに = just when.', ほどに: 'ほどに = to the extent.' },
  },
  {
    p: 'よく考えた（　）、決めてください。', c: ['うえで', 'うえに', 'うちに', 'ところで'],
    x: 'た-form ＋ うえで = after (doing X properly), then…',
    en: 'Please decide after thinking it over carefully.',
    why: { うえに: 'うえに = on top of.', うちに: 'うちに = while.', ところで: 'ところで = even if (it’s no use).' },
  },
  {
    p: '今さら謝った（　）、もう遅い。', c: ['ところで', 'うえで', 'ばかりに', 'からには'],
    x: 'た-form ＋ ところで = even if (it won’t help).',
    en: 'Even if you apologize now, it’s too late.',
    why: { うえで: 'うえで = after doing.', ばかりに: 'ばかりに = simply because.', からには: 'からには = since (so naturally).' },
  },
  {
    p: '一言（　）言ってくれればよかったのに。', c: ['ぐらい', 'まで', 'ほど', 'しか'],
    x: '～ぐらい = at least (a small amount).',
    en: 'You could have at least said a word.',
    why: { まで: 'まで = until / even (going that far) — not "at least".', ほど: 'ほど = to the extent.', しか: 'しか needs a negative.' },
  },
  {
    p: '昨日は友だちに映画に誘われた（　）、断ってしまった。', c: ['のに', 'ので', 'から', 'と'],
    x: '～のに = even though (regret / disappointment).',
    en: 'Even though my friend invited me to a movie yesterday, I turned it down.',
    why: { ので: 'ので = because.', から: 'から = because.', と: 'と = when / if.' },
  },
  {
    p: 'このお菓子は、外国のお客さん（　）人気がある。', c: ['にも', 'でも', 'とも', 'へも'],
    x: '（人）に人気がある = be popular with. ＋も = also.',
    en: 'These sweets are popular with foreign visitors too.',
    why: { でも: 'でも = even / or something.', とも: 'とも = with (together).', へも: 'へ = toward (direction).' },
  },
  {
    p: 'わたしの国では、お正月に家族が集まる（　）になっている。', c: ['こと', 'よう', 'もの', 'わけ'],
    x: '～ことになっている = it’s the custom / rule.',
    en: 'In my country, it’s customary for families to get together at New Year.',
    why: { よう: 'ようになっている = (a mechanism) is set up so that.', もの: 'ものになる = become skilled.', わけ: 'わけになる is not a pattern.' },
  },
  {
    p: '先生（　）、生徒はみんな黙ってしまった。', c: ['に注意されて', 'に注意して', 'を注意されて', 'が注意させて'],
    x: '（人）に～される = be (scolded / warned) by someone.',
    en: 'When the teacher warned them, all the students fell silent.',
    why: { に注意して: 'Active: paid attention to the teacher.', を注意されて: 'The doer takes に, not を.', が注意させて: 'Causative = the teacher made someone warn.' },
  },
  {
    p: 'A「この仕事、明日までにできる？」\nB「ええ、明日までなら（　）。」', c: ['なんとかなります', 'どうにもなりません', 'なんでもありません', 'どうしようもありません'],
    x: 'なんとかなる = it’ll work out somehow / I can manage.',
    en: '"Can you get this done by tomorrow?" "Yes, by tomorrow I can manage."',
    why: { どうにもなりません: '= nothing can be done (negative).', なんでもありません: '= it’s nothing (no problem at all, as a reply to "are you OK?").', どうしようもありません: '= it’s hopeless.' },
  },
  {
    p: '雨が降り（　）、出かけるのはやめよう。', c: ['そうだから', 'そうなのに', 'そうでも', 'ような'],
    x: 'ます-stem ＋ そうだ (looks like) ＋ から = since it looks like…',
    en: 'It looks like it’s going to rain, so let’s not go out.',
    why: { そうなのに: 'のに = although (contradicts the decision).', そうでも: 'でも = even if.', ような: 'Grammatically incomplete here.' },
  },
  {
    p: '自分で決めた（　）、最後までがんばりなさい。', c: ['以上', '以外', '以来', '以内'],
    x: '～以上(は) = since / now that.',
    en: 'Since you decided it yourself, stick with it to the end.',
    why: { 以外: '以外 = except.', 以来: '以来 = ever since (time).', 以内: '以内 = within.' },
  },
  {
    p: 'あの二人は、会う（　）けんかしている。', c: ['たびに', 'うちに', 'ほどに', 'までに'],
    x: '～たびに = every time.',
    en: 'Those two argue every time they meet.',
    why: { うちに: 'うちに = while.', ほどに: 'ほど = to the extent.', までに: 'までに = by (deadline).' },
  },
  {
    p: '彼は「すぐ戻る」と言った（　）、まだ帰ってこない。', c: ['きり', 'だけ', 'ほど', 'しか'],
    x: 'た-form ＋ きり = since (did X), nothing more has happened.',
    en: 'He said "I’ll be right back," and that’s the last we’ve seen of him.',
    why: { だけ: '言っただけ = only said.', ほど: 'ほど = to the extent.', しか: 'しか needs a negative right after.' },
  },
  {
    p: '新しい仕事は大変だが、やりがい（　）。', c: ['がある', 'になる', 'をする', 'にする'],
    x: 'やりがいがある = (the work) is worth doing / rewarding.',
    en: 'The new job is tough, but it’s rewarding.',
    why: { になる: 'やりがいになる is unnatural.', をする: 'Not a collocation.', にする: 'Not a collocation.' },
  },
]

// ★ — [before, pieces in correct order, star position (1-4), after, translation]
type C = [string, string[], number, string, string]
const COMP: C[] = [
  ['この町は', ['昔', 'に比べて', 'ずいぶん', 'にぎやかに'], 3, 'なった。', 'Compared with the old days, this town has become much livelier.'],
  ['A「どうして遅れたの？」\nB「', ['家を', '出よう', 'とした', 'ところに'], 3, '電話がかかってきたんだ。」', 'Just as I was about to leave home, I got a phone call.'],
  ['この本は', ['子ども', 'にも', '分かる', 'ように'], 3, '書かれている。', 'This book is written so that even children can understand it.'],
  ['先生に', ['言われた', 'とおりに', '作った', 'のに'], 3, '、うまくできなかった。', 'I made it exactly as the teacher told me, but it didn’t turn out well.'],
  ['日本語が', ['上手に', 'なれば', 'なる', 'ほど'], 3, '、日本の生活が楽しくなる。', 'The better your Japanese gets, the more you enjoy life in Japan.'],
  ['この', ['仕事は', '経験が', 'ない', '人には'], 2, '難しいと思います。', 'I think this job is hard for people without experience.'],
  ['A「旅行、どうだった？」\nB「雨', ['の', 'せいで', 'どこにも', '行けなかった'], 3, 'よ。」', 'Because of the rain, we couldn’t go anywhere.'],
  ['父は', ['医者', 'に', 'たばこを', 'やめる'], 3, 'ように言われた。', 'My father was told by his doctor to quit smoking.'],
  ['試験の', ['結果', 'が', '分かり', 'しだい'], 3, '、お知らせします。', 'We’ll let you know as soon as the exam results are out.'],
  ['この料理は', ['見た目', 'の', 'わりに', 'それほど'], 3, '辛くない。', 'For how it looks, this dish isn’t that spicy.'],
  ['わたしは', ['子どものころ', '母に', '野菜を', '食べさせられた'], 3, 'ものだ。', 'When I was a child, my mother used to make me eat vegetables.'],
  ['彼女は', ['何も', '聞いて', 'いない', 'かのように'], 4, 'ふるまった。', 'She acted as if she hadn’t heard anything.'],
  ['留学する', ['からには', '日本語', 'だけでなく', '文化も'], 3, '学びたい。', 'Since I’m studying abroad, I want to learn not just the language but the culture too.'],
  ['この', ['薬を', '飲んだ', 'とたんに', '眠く'], 3, 'なった。', 'The moment I took this medicine, I got sleepy.'],
  ['大切な', ['書類', 'なので', 'なくさない', 'ように'], 3, '気をつけてください。', 'It’s an important document, so please be careful not to lose it.'],
  ['A「この仕事、一人でできる？」\nB「やってみない', ['ことには', '分からない', 'けど', 'がんばって'], 2, 'みるよ。」', 'I won’t know unless I try, but I’ll give it a go.'],
  ['新しいスマホは', ['便利な', 'うえに', '値段も', '安い'], 2, 'ので、人気がある。', 'The new smartphone is convenient and cheap too, so it’s popular.'],
  ['年を', ['取る', 'につれて', '体力が', '落ちて'], 2, 'きた。', 'As I’ve gotten older, my stamina has declined.'],
  ['外国', ['で', '生活して', 'みて', '初めて'], 3, '自分の国のよさが分かった。', 'Only after living abroad did I understand what’s good about my own country.'],
  ['兄は', ['料理', 'が', '苦手な', 'くせに'], 4, '、いつも文句ばかり言う。', 'My older brother is bad at cooking, yet he’s always complaining.'],
  ['せっかく', ['早起きした', 'のに', '電車が', '止まって'], 3, 'いた。', 'I went to the trouble of getting up early, but the trains had stopped.'],
  ['この', ['写真を', '見る', 'たびに', '楽しかった'], 3, '旅行を思い出す。', 'Every time I see this photo, I remember that fun trip.'],
  ['あの', ['店は', '人気が', 'ある', 'らしく'], 4, '、いつも行列ができている。', 'That shop seems to be popular — there’s always a line.'],
  ['わたし', ['に', 'とって', 'いちばん', '大切な'], 3, 'のは家族です。', 'For me, the most important thing is my family.'],
  ['電気を', ['つけた', 'まま', '出かけて', 'しまった'], 2, 'ことに気がついた。', 'I realized I’d gone out with the lights still on.'],
]

// 文章の文法
interface TB { choices: [string, string, string, string]; explain: string }
const TEXT: { title: string; passage: string; blanks: TB[] }[] = [
  {
    title: '日本のコンビニ',
    passage:
      '　わたしが日本に来て驚いたことの一つは、コンビニの便利さだ。食べ物や飲み物を買える［１］、荷物を送ったり、料金を払ったりすることもできる。\n　わたしの国にも小さい店はあるが、夜は早く閉まってしまう。［２］、日本のコンビニは二十四時間開いているところが多い。仕事で帰りが遅くなっても、困ることはない。\n　しかし、最近、働く人が足りないために、夜の営業をやめる店も［３］という。便利な生活は、多くの人の努力に支えられているのだ。\n　これからは、わたしもコンビニで働く人たちに［４］気持ちを忘れないようにしたいと思う。',
    blanks: [
      { choices: ['だけでなく', 'だけしか', 'ばかりに', 'うちに'], explain: '～だけでなく～も = not only… but also.' },
      { choices: ['それに対して', 'そのうえ', 'それで', 'そのため'], explain: 'Contrast between her country (closes early) and Japan (24 h): それに対して.' },
      { choices: ['増えている', '増やしている', '増えさせている', '増えていく'], explain: 'Intransitive 増える in the progressive: the number of such shops is increasing.' },
      { choices: ['感謝する', '感謝させる', '感謝される', '感謝しよう'], explain: 'Plain form modifying 気持ち: 感謝する気持ち = a feeling of gratitude.' },
    ],
  },
  {
    title: 'ボランティア',
    passage:
      '　去年の夏、わたしは初めてボランティアに参加した。川の近くのごみを拾う活動だ。［１］は、暑い中でごみを拾うのは大変だろうと思っていた。\n　ところが、実際にやってみると、思っていた［２］楽しかった。いっしょに参加した人たちと話しながら作業をしたので、時間がたつのも忘れてしまった。\n　活動が終わったあと、川がきれいになったのを見て、とても気持ちがよかった。［３］、地域の人から「ありがとう」と言われて、うれしくなった。\n　これからも、時間がある［４］、こういう活動に参加したいと思っている。',
    blanks: [
      { choices: ['参加する前', '参加したあと', '参加している間', '参加したとたん'], explain: 'Before taking part she expected it to be hard: 参加する前は.' },
      { choices: ['よりずっと', 'ほどずっと', 'だけずっと', 'ばかりずっと'], explain: '思っていたより = more than I had expected.' },
      { choices: ['そのうえ', 'それなのに', 'ところで', 'つまり'], explain: 'Adding another good thing: そのうえ (on top of that).' },
      { choices: ['かぎり', 'ばかり', 'ところ', 'わけ'], explain: '～かぎり = as long as (I have time).' },
    ],
  },
  {
    title: '手紙のよさ',
    passage:
      '　最近はメールやSNSで簡単に連絡ができるので、手紙を書く人は少なくなった。わたしも、ふだんは手紙を書くことはほとんど［１］。\n　しかし、先月、祖母から手紙が届いた。そこには、ていねいな字で、わたしの体を心配する言葉が書かれていた。読んでいるうちに、［２］涙が出てきた。\n　メールなら、すぐに送れるし、すぐに返事ももらえる。［３］、手紙には、書いた人の気持ちが字からも伝わってくるというよさがある。\n　わたしも祖母に返事を書くことにした。下手な字だが、気持ちが伝わる［４］、一字ずつていねいに書いた。',
    blanks: [
      { choices: ['ない', 'ある', 'あった', 'なかった'], explain: 'ほとんど＋negative, present habit: ほとんどない.' },
      { choices: ['思わず', 'わざと', 'せっかく', 'ちっとも'], explain: '思わず = involuntarily (tears came).' },
      { choices: ['一方', 'そのため', 'それで', 'たとえば'], explain: '一方 = on the other hand (contrast email vs letters).' },
      { choices: ['ように', 'ために', 'ほどに', 'ままに'], explain: 'Non-volitional 伝わる ＋ ように = so that it gets across.' },
    ],
  },
  {
    title: '朝の時間',
    passage:
      '　わたしは以前、夜遅くまで起きていることが多かった。そのせいで、朝はいつも時間が［１］、朝ご飯を食べずに家を出ていた。\n　ある日、本で「朝の一時間は夜の三時間に当たる」という言葉を読んだ。本当かどうか分からないが、試しに早く寝て、早く起きる［２］。\n　初めの一週間はとてもつらかった。［３］、二週間ほどたつと、体が慣れてきて、朝の静かな時間に勉強ができるようになった。\n　今では、早起きはわたしにとって［４］習慣になっている。',
    blanks: [
      { choices: ['なくて', 'なくても', 'ないで', 'ないなら'], explain: 'Reason connective: 時間がなくて (because there was no time).' },
      { choices: ['ようにした', 'ようになった', 'ことになった', 'はずだった'], explain: '～ようにする = make an effort to (a deliberate choice).' },
      { choices: ['しかし', 'だから', 'それに', 'たとえば'], explain: 'Contrast: hard at first, but… → しかし.' },
      { choices: ['欠かせない', '欠けている', '欠かない', '欠けさせる'], explain: '欠かせない = indispensable.' },
    ],
  },
]

function place(choices: string[], seed: number) {
  const k = (seed * 3 + 2) % choices.length
  const out = [...choices.slice(k), ...choices.slice(0, k)]
  return { choices: out, answer: out.indexOf(choices[0]) }
}

export function n3GrammarQuestions(): Question[] {
  const out: Question[] = []
  FORM.forEach((f, i) =>
    out.push({ id: `n3gf-${i}`, level: 3, section: 'grammar', kind: 'grammar-form', prompt: f.p, ...place(f.c, i), explain: f.x, en: f.en, why: f.why }),
  )
  COMP.forEach(([before, pieces, star, after, en], i) => {
    const blanks = pieces.map((_, j) => (j === star - 1 ? '＿★＿' : '＿＿＿')).join(' ')
    const correct = pieces[star - 1]
    const shown = scramble(pieces, correct, (i * 3 + 2) % 4, i + 3)
    out.push({
      id: `n3gc-${i}`, level: 3, section: 'grammar', kind: 'composition',
      prompt: `${before} ${blanks} ${after}`,
      choices: shown, answer: shown.indexOf(correct),
      explain: `Correct order: ${before.replace(/\n/g, ' ')}${pieces.join(' · ')}${after}`,
      en,
    })
  })
  TEXT.forEach((t, ti) =>
    t.blanks.forEach((b, bi) =>
      out.push({
        id: `n3gt-${ti}-${bi}`, level: 3, section: 'grammar', kind: 'text-grammar',
        passageTitle: t.title, passage: t.passage, group: `n3gt-${ti}`,
        prompt: `［${bi + 1}］に入るものはどれですか。`,
        ...place(b.choices, ti * 5 + bi), explain: b.explain,
      }),
    ),
  )
  return out
}
