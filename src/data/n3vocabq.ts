import type { Question } from './types'

// ---------------------------------------------------------------------------
// N3 文字・語彙 — 文脈規定 / 言い換え類義 / 用法. Correct answer first.
// Distractors come from the same category, as on the real test. Original sentences.
// ---------------------------------------------------------------------------

// 文脈規定 — [prompt, choices (correct first), explanation, translation]
type Ctx = [string, string[], string, string]
const CONTEXT: Ctx[] = [
  ['この書類に名前と住所を（　）してください。', ['記入', '記録', '記念', '記事'], '記入（きにゅう） = fill in (a form). 記録 = record, 記念 = commemoration, 記事 = article.', 'Please fill in your name and address on this form.'],
  ['会議の時間が変わったことを、みんなに（　）しておいてください。', ['連絡', '相談', '注意', '約束'], '連絡する = let people know.', 'Please let everyone know the meeting time has changed.'],
  ['彼は（　）性格で、だれとでもすぐ友だちになる。', ['明るい', '細かい', '暗い', '厳しい'], '明るい性格 = cheerful personality.', 'He has a cheerful personality and makes friends with anyone right away.'],
  ['うちの子は野菜が（　）で、なかなか食べてくれない。', ['苦手', '得意', '上手', '自慢'], '苦手 = dislike / weak at. 得意 = good at.', 'My kid doesn’t like vegetables and hardly ever eats them.'],
  ['駅前の店は、いつも人で（　）いる。', ['込んで', '空いて', '並んで', '集めて'], '込む = be crowded.', 'The shop by the station is always crowded.'],
  ['新しい仕事に、やっと（　）きた。', ['慣れて', '覚えて', '習って', '知って'], '慣れる = get used to.', 'I’ve finally gotten used to my new job.'],
  ['このお茶は（　）ので、少し冷ましてから飲んでください。', ['熱い', '暑い', '厚い', '温かい'], '熱い = hot (to touch / drink). 暑い = hot (weather). 厚い = thick.', 'This tea is hot, so let it cool a little before drinking.'],
  ['先週の試験の（　）が発表された。', ['結果', '原因', '理由', '目的'], '結果 = result.', 'Last week’s exam results were announced.'],
  ['事故の（　）は、運転手の不注意だった。', ['原因', '結果', '目的', '効果'], '原因 = cause.', 'The cause of the accident was the driver’s carelessness.'],
  ['留学の（　）は、日本の経済を学ぶことです。', ['目的', '理由', '原因', '内容'], '目的 = purpose, aim.', 'The purpose of my study abroad is to learn about Japan’s economy.'],
  ['子どもがけがをしないように、（　）なものは高い所に置いてください。', ['危険', '安全', '無理', '不便'], '危険 = dangerous.', 'Please put dangerous things up high so the kids don’t get hurt.'],
  ['この会社では、週に二日、家で仕事をすることが（　）されている。', ['許可', '禁止', '注意', '命令'], '許可 = permission.', 'At this company, working from home two days a week is permitted.'],
  ['映画の（　）で寝てしまった。', ['途中', '中心', '中止', '中身'], '途中 = partway through. 中心 = center, 中身 = contents.', 'I fell asleep partway through the movie.'],
  ['二人の意見が（　）して、話し合いが進まない。', ['対立', '対応', '反省', '変更'], '対立 = opposition, clash.', 'The two people’s opinions clash, so the discussion isn’t moving forward.'],
  ['この町は昔に比べて、ずいぶん（　）した。', ['変化', '変更', '交換', '移動'], '変化する = change (naturally). 変更 = alter (a plan).', 'Compared with the past, this town has changed a lot.'],
  ['旅行の予定を（　）して、一日早く帰ることにした。', ['変更', '変化', '交代', '反対'], '予定を変更する = change plans.', 'I changed my travel plans and decided to come back a day early.'],
  ['外は寒いから、（　）を着ていきなさい。', ['上着', '下着', '水着', '着物'], '上着 = jacket / outer layer.', 'It’s cold out, so wear a jacket.'],
  ['ずっと座っていたので、足が（　）しまった。', ['しびれて', 'ふるえて', 'ゆれて', 'まがって'], '足がしびれる = one’s legs fall asleep (go numb).', 'I was sitting for so long my legs went numb.'],
  ['大きな地震で、建物が激しく（　）。', ['ゆれた', 'ふるえた', 'しびれた', 'たおした'], 'ゆれる = shake, sway (buildings, ground).', 'The building shook violently in the big earthquake.'],
  ['寒くて、体が（　）止まらない。', ['ふるえて', 'ゆれて', 'しびれて', 'ひえて'], 'ふるえる = tremble, shiver (people).', 'It’s so cold I can’t stop shivering.'],
  ['新しいプロジェクトの（　）を任された。', ['責任者', '関係者', '経営者', '参加者'], '責任者 = person responsible (in charge). 関係者 = people involved, 経営者 = business owner, 参加者 = participant.', 'I was made the person responsible for the new project.'],
  ['（　）ばかり言っていないで、自分でやってみなさい。', ['文句', '冗談', '意見', '感想'], '文句を言う = complain.', 'Stop complaining all the time and try doing it yourself.'],
  ['長い間連絡がなかったので、（　）していました。', ['心配', '安心', '感心', '関心'], '心配 = worry.', 'I hadn’t heard from you for a long time, so I was worried.'],
  ['彼の努力には、本当に（　）した。', ['感心', '関心', '安心', '熱心'], '感心する = be impressed / admire.', 'I was truly impressed by his effort.'],
  ['最近の若い人は、政治に（　）がないと言われている。', ['関心', '感心', '安心', '心配'], '関心がある = be interested in.', 'They say young people these days have no interest in politics.'],
  ['電車の中で（　）電話で話すのはやめましょう。', ['携帯', '公衆', '留守', '直接'], '携帯電話 = mobile phone.', 'Let’s not talk on our mobile phones on the train.'],
  ['田中さんは仕事が（　）ので、いつも早く終わらせる。', ['速い', '遅い', '細かい', '高い'], '仕事が速い = works quickly.', 'Tanaka works fast and always finishes early.'],
  ['山の（　）からの景色はすばらしかった。', ['頂上', '中心', '表面', '底'], '頂上 = summit.', 'The view from the mountain summit was wonderful.'],
  ['父は会社まで電車で（　）している。', ['通勤', '通学', '通行', '通過'], '通勤 = commuting to work. 通学 = commuting to school.', 'My father commutes to work by train.'],
  ['この道は車の（　）が多いので、気をつけてください。', ['通行', '通勤', '交換', '移動'], '通行 = traffic, passing through.', 'There’s a lot of traffic on this road, so be careful.'],
  ['わたしの（　）では、明日は雨が降ると思う。', ['予想', '予約', '予定', '予習'], '予想 = forecast, expectation.', 'My guess is that it will rain tomorrow.'],
  ['ご飯を食べ（　）、すぐに出かけた。', ['終わると', '始めると', '続けると', 'かけると'], '食べ終わる = finish eating.', 'As soon as I finished eating, I went out.'],
  ['彼の説明は（　）で、よく分からなかった。', ['あいまい', 'たしか', 'ていねい', 'せいかく'], 'あいまい = vague.', 'His explanation was vague and hard to understand.'],
  ['この時計は（　）で、一秒も狂わない。', ['正確', '確実', '真剣', '丁寧'], '正確 = accurate, exact.', 'This clock is accurate — it’s not off by even a second.'],
  ['試合に負けて、本当に（　）。', ['くやしい', 'うらやましい', 'なつかしい', 'まぶしい'], 'くやしい = frustrating (after a loss).', 'We lost the match and it’s really frustrating.'],
  ['子どものころ住んでいた町に行って、とても（　）なった。', ['なつかしく', 'くやしく', 'うらやましく', 'さびしく'], 'なつかしい = nostalgic.', 'Going to the town I lived in as a child made me feel really nostalgic.'],
  ['兄は毎日（　）にジョギングをしている。', ['定期的', '一時的', '個人的', '具体的'], '定期的 = regularly.', 'My older brother goes jogging regularly every day.'],
  ['もう少し（　）に説明してもらえませんか。', ['具体的', '定期的', '平和的', '一般的'], '具体的 = concrete, specific.', 'Could you explain it a bit more concretely?'],
  ['ここは（　）なので、たばこを吸わないでください。', ['禁煙', '禁止', '喫煙', '休憩'], '禁煙 = no smoking.', 'This is a no-smoking area, so please don’t smoke.'],
  ['疲れたので、ここで少し（　）しましょう。', ['休憩', '休日', '休業', '休暇'], '休憩 = (short) break.', 'I’m tired, so let’s take a short break here.'],
  ['彼女は（　）な人で、約束の時間に遅れたことがない。', ['まじめ', 'わがまま', 'のんき', 'いいかげん'], 'まじめ = conscientious, serious.', 'She’s conscientious and has never been late for an appointment.'],
  ['弟は（　）で、自分の思いどおりにならないとすぐ怒る。', ['わがまま', 'まじめ', '素直', '正直'], 'わがまま = selfish.', 'My little brother is selfish and gets angry as soon as things don’t go his way.'],
  ['棚の上の荷物が（　）落ちてきた。', ['急に', 'やっと', 'ついに', 'たまに'], '急に = suddenly.', 'The luggage on the shelf suddenly fell down.'],
  ['ずっと探していた本が、（　）見つかった。', ['やっと', '急に', 'たまに', 'さっき'], 'やっと = finally (after effort).', 'I finally found the book I’d been looking for all along.'],
  ['この部屋は日当たりが悪くて、いつも（　）している。', ['じめじめ', 'ぴかぴか', 'にこにこ', 'どきどき'], 'じめじめ = damp, humid.', 'This room gets little sun and is always damp.'],
  ['明日は面接なので、今から（　）している。', ['どきどき', 'じめじめ', 'ぴかぴか', 'ぺらぺら'], 'どきどき = nervous (heart pounding).', 'I have a job interview tomorrow, so I’m already nervous.'],
  ['彼は英語が（　）で、通訳の仕事をしている。', ['ぺらぺら', 'どきどき', 'ぶらぶら', 'にこにこ'], 'ぺらぺら = fluent.', 'He’s fluent in English and works as an interpreter.'],
  ['日曜日は、特に予定もなく町を（　）した。', ['ぶらぶら', 'ぺらぺら', 'ぐっすり', 'すっきり'], 'ぶらぶら = stroll aimlessly.', 'On Sunday I had no plans and just wandered around town.'],
  ['昨日はとても疲れていたので、（　）眠れた。', ['ぐっすり', 'すっかり', 'しっかり', 'はっきり'], 'ぐっすり眠る = sleep soundly.', 'I was very tired yesterday, so I slept soundly.'],
  ['部屋を片付けたら、気分が（　）した。', ['すっきり', 'ぐっすり', 'がっかり', 'うっかり'], 'すっきりする = feel refreshed.', 'After tidying my room, I felt refreshed.'],
]

// 言い換え類義 — [prompt with [[x]], choices (correct first), explanation]
type Para = [string, string[], string]
const PARA: Para[] = [
  ['この仕事は[[きつい]]。', ['この仕事は大変だ。', 'この仕事は楽だ。', 'この仕事はおもしろい。', 'この仕事は簡単だ。'], 'きつい ≈ 大変 (tough, demanding).'],
  ['彼は[[たまに]]遅刻する。', ['彼はときどき遅刻する。', '彼はいつも遅刻する。', '彼は一度も遅刻しない。', '彼はよく遅刻する。'], 'たまに ≈ ときどき (now and then).'],
  ['[[さっそく]]準備を始めましょう。', ['すぐに準備を始めましょう。', 'ゆっくり準備を始めましょう。', 'あとで準備を始めましょう。', 'いっしょに準備を始めましょう。'], 'さっそく = right away.'],
  ['その話を聞いて、[[がっかりした]]。', ['その話を聞いて、残念に思った。', 'その話を聞いて、うれしくなった。', 'その話を聞いて、驚いた。', 'その話を聞いて、安心した。'], 'がっかりする = be disappointed.'],
  ['この問題は[[やさしい]]。', ['この問題は簡単だ。', 'この問題は複雑だ。', 'この問題は大切だ。', 'この問題はおもしろい。'], '易しい = easy = 簡単.'],
  ['彼女は[[ていねいに]]説明してくれた。', ['彼女はよく分かるように説明してくれた。', '彼女は早く説明してくれた。', '彼女は少しだけ説明してくれた。', '彼女は大きな声で説明してくれた。'], 'ていねいに = carefully, thoroughly.'],
  ['あの店は[[いつも込んでいる]]。', ['あの店はいつも客が多い。', 'あの店はいつも客が少ない。', 'あの店はいつも閉まっている。', 'あの店はいつも安い。'], '込んでいる = crowded.'],
  ['[[うっかり]]約束を忘れてしまった。', ['注意していなくて約束を忘れてしまった。', 'わざと約束を忘れてしまった。', '何度も約束を忘れてしまった。', 'すっかり約束を忘れてしまった。'], 'うっかり = carelessly, without thinking.'],
  ['この町は[[しずかだ]]。', ['この町はうるさくない。', 'この町はにぎやかだ。', 'この町は大きい。', 'この町は古い。'], '静か = quiet = うるさくない.'],
  ['今日は[[くたくた]]だ。', ['今日はとても疲れた。', '今日はとても忙しい。', '今日はとても楽しい。', '今日はとても眠い。'], 'くたくた = exhausted.'],
  ['兄は[[だまって]]部屋を出ていった。', ['兄は何も言わないで部屋を出ていった。', '兄は大きな声で部屋を出ていった。', '兄は急いで部屋を出ていった。', '兄は笑いながら部屋を出ていった。'], '黙って = without saying anything.'],
  ['会議は[[延期になった]]。', ['会議はあとの日にすることになった。', '会議は中止になった。', '会議は早く終わった。', '会議は始まった。'], '延期 = postponement.'],
  ['彼は[[正直な]]人だ。', ['彼はうそをつかない人だ。', '彼はよく笑う人だ。', '彼は働かない人だ。', '彼は話が上手な人だ。'], '正直 = honest.'],
  ['そのニュースを聞いて[[ほっとした]]。', ['そのニュースを聞いて安心した。', 'そのニュースを聞いて心配した。', 'そのニュースを聞いて怒った。', 'そのニュースを聞いて驚いた。'], 'ほっとする = feel relieved.'],
  ['この服は[[地味だ]]。', ['この服は目立たない。', 'この服ははでだ。', 'この服は高い。', 'この服は新しい。'], '地味 = plain, not eye-catching.'],
  ['[[あらゆる]]方法を試した。', ['全部の方法を試した。', '一つの方法を試した。', '新しい方法を試した。', '簡単な方法を試した。'], 'あらゆる = every possible.'],
  ['彼の話は[[でたらめだ]]。', ['彼の話は本当ではない。', '彼の話はおもしろい。', '彼の話は長い。', '彼の話は難しい。'], 'でたらめ = nonsense, made up.'],
  ['この仕事は[[あと回しにしよう]]。', ['この仕事はあとでしよう。', 'この仕事はすぐにしよう。', 'この仕事はやめよう。', 'この仕事は人に頼もう。'], 'あと回し = put off till later.'],
  ['[[ぎりぎり]]間に合った。', ['もう少しで間に合わないところだった。', '早めに間に合った。', '全然間に合わなかった。', '時間がたくさんあった。'], 'ぎりぎり = just barely.'],
  ['彼女は[[にっこり]]した。', ['彼女は笑った。', '彼女は泣いた。', '彼女は怒った。', '彼女は驚いた。'], 'にっこり = with a smile.'],
  ['[[たちまち]]売り切れた。', ['すぐに売り切れた。', 'ゆっくり売り切れた。', 'やっと売り切れた。', '少しだけ売れた。'], 'たちまち = in an instant.'],
  ['この計画には[[無理がある]]。', ['この計画は実現するのが難しい。', 'この計画はとてもいい。', 'この計画は簡単だ。', 'この計画はもう決まった。'], '無理がある = is unrealistic.'],
  ['彼は[[ようやく]]帰ってきた。', ['彼はやっと帰ってきた。', '彼はすぐに帰ってきた。', '彼は急に帰ってきた。', '彼はまた帰ってきた。'], 'ようやく = finally = やっと.'],
  ['[[ゆずって]]ください。', ['ほかの人にあげてください。', '早くしてください。', 'もらってください。', '片付けてください。'], '譲る = give way / hand over (a seat, etc.).'],
  ['父は[[いきなり]]怒り出した。', ['父は急に怒り出した。', '父はやっと怒り出した。', '父はゆっくり怒り出した。', '父はよく怒り出した。'], 'いきなり = suddenly = 急に.'],
]

// 用法 — [word, sentences (correct first), explanation]
type Use = [string, string[], string]
const USAGE: Use[] = [
  ['中止', ['雨が強いので、今日の試合は中止になった。', 'このバスは駅で中止します。', '風邪が中止して、元気になった。', '話を中止して、もう一度聞いてください。'], '中止 = call off (an event).'],
  ['交換', ['サイズが合わなかったので、店で交換してもらった。', '日本語と英語を交換して話した。', '友だちと会う時間を交換した。', '駅で電車を交換した。'], '交換 = exchange (one thing for another).'],
  ['発生', ['昨夜、町の中心で火事が発生した。', '母に新しい服を発生してもらった。', '赤ちゃんが元気に発生した。', '明日、旅行に発生します。'], '発生 = (incidents) occur.'],
  ['きっかけ', ['この本を読んだのがきっかけで、医者になろうと思った。', '駅のきっかけで友だちを待った。', 'きっかけに雨が降ってきた。', '料理のきっかけに塩を入れた。'], 'きっかけ = trigger, the thing that started it.'],
  ['くせ', ['考えごとをするとき、ペンをかむくせがある。', '明日はくせに晴れるでしょう。', 'このくせは安くておいしい。', '友だちとくせに出かけた。'], '癖 = habit (often unconscious).'],
  ['なるべく', ['なるべく早く返事をください。', 'なるべく昨日雨が降った。', 'この部屋はなるべく広い。', 'なるべくの人が来た。'], 'なるべく = as … as possible.'],
  ['そろう', ['家族全員がそろったので、食事を始めた。', '雨がそろって降っている。', '朝ご飯をそろって食べなかった。', '病気がそろって治った。'], '揃う = be all present / complete.'],
  ['ふさわしい', ['この服は結婚式にふさわしくない。', '今日はふさわしい天気で、雨が降っている。', '駅までふさわしく歩いた。', '彼はふさわしく本を読んだ。'], 'ふさわしい = suitable, appropriate (for an occasion).'],
  ['たまる', ['忙しくて、仕事がたまってしまった。', '電車がたまって、駅を出た。', '雨がたまって降ってきた。', '彼はたまって笑った。'], '溜まる = pile up (work, stress, water).'],
  ['うまく', ['練習したので、発表がうまくできた。', 'このスープはうまく熱いです。', '昨日はうまく雨でした。', 'うまくの人が集まった。'], 'うまく = well, successfully.'],
  ['取り消す', ['都合が悪くなったので、ホテルの予約を取り消した。', '机の上のごみを取り消した。', '電気を取り消して寝た。', '服を取り消して洗った。'], '取り消す = cancel (a reservation, statement).'],
  ['まぶしい', ['日差しがまぶしくて、目を開けていられない。', 'このスープはまぶしい味がする。', '彼はまぶしい声で話す。', '駅までまぶしく歩いた。'], 'まぶしい = dazzling (light).'],
  ['にぎやか', ['祭りの日は、町がとてもにぎやかだ。', 'この本はにぎやかで、よく分かる。', 'にぎやかに熱が下がった。', 'この水はにぎやかに冷たい。'], 'にぎやか = lively, bustling.'],
  ['身につける', ['留学して、日本の習慣を身につけた。', '駅で友だちを身につけた。', '雨が身について、ぬれた。', '病気を身につけて、休んだ。'], '身につける = acquire (a skill / habit).'],
  ['間に合う', ['走ったので、最終電車に間に合った。', 'この服はわたしに間に合う。', 'その意見に間に合います。', '友だちと駅で間に合った。'], '間に合う = be in time.'],
  ['油断', ['油断していたら、試合に負けてしまった。', '料理に油断を入れた。', '油断で車を運転した。', '油断な天気が続いている。'], '油断 = carelessness, letting your guard down.'],
  ['確かめる', ['出かける前に、窓が閉まっているか確かめた。', '雨が確かめて降っている。', '友だちと確かめて遊んだ。', 'お茶を確かめて飲んだ。'], '確かめる = make sure, check.'],
  ['かなう', ['子どものころからの夢がやっとかなった。', '駅でバスにかなった。', 'このスープはかなっている。', '昨日は雨がかなった。'], '叶う = (a dream / wish) come true.'],
  ['ぶつかる', ['自転車が電柱にぶつかった。', '先生にぶつかって答えた。', '雨がぶつかって晴れた。', 'ご飯をぶつかって食べた。'], 'ぶつかる = bump into, collide.'],
  ['すれ違う', ['駅で昔の友だちとすれ違ったが、気がつかなかった。', 'すれ違うまで雨が降った。', '料理をすれ違って作った。', 'すれ違って宿題を出した。'], 'すれ違う = pass each other (going opposite ways).'],
]

function place(choices: string[], seed: number) {
  const k = (seed * 3 + 1) % choices.length
  const out = [...choices.slice(k), ...choices.slice(0, k)]
  return { choices: out, answer: out.indexOf(choices[0]) }
}

export function n3VocabQuestions(): Question[] {
  const out: Question[] = []
  CONTEXT.forEach(([prompt, ch, explain, en], i) =>
    out.push({ id: `n3vc-${i}`, level: 3, section: 'vocab', kind: 'context', prompt, ...place(ch, i), explain, en }),
  )
  PARA.forEach(([prompt, ch, explain], i) =>
    out.push({
      id: `n3vp-${i}`, level: 3, section: 'vocab', kind: 'paraphrase',
      prompt: prompt + '\n（＿＿＿に意味が最も近いものはどれですか。）',
      ...place(ch, i + 2), explain,
    }),
  )
  USAGE.forEach(([word, ch, explain], i) =>
    out.push({
      id: `n3vu-${i}`, level: 3, section: 'vocab', kind: 'usage',
      prompt: `「${word}」の使い方として最もよいものはどれですか。`,
      display: word, ...place(ch, i + 3), explain,
    }),
  )
  return out
}
