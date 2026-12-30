import type { DictWord } from '../../lib/japanese/dict'

// Extra common words for the typed kanji review's word list (WaniKani-style), so every
// N5/N4 kanji shows several real words. Many are above N4: they're here to see the kanji
// at work and its readings in context, not to memorise. Only used by wordsWith().
// Format: word|reading|meaning

const SRC = `
五月|ごがつ|May
五分|ごふん|five minutes
十五|じゅうご|fifteen
七月|しちがつ|July
七日|なのか|seventh day of the month; seven days
八月|はちがつ|August
八百屋|やおや|greengrocer
八日|ようか|eighth day of the month; eight days
千円|せんえん|1,000 yen
三千|さんぜん|three thousand
千葉|ちば|Chiba (place)
一万|いちまん|ten thousand
万一|まんいち|just in case; if by any chance
万年筆|まんねんひつ|fountain pen
円高|えんだか|strong yen
百円|ひゃくえん|100 yen
火曜日|かようび|Tuesday
火事|かじ|fire (a blaze)
花火|はなび|fireworks
火山|かざん|volcano
水曜日|すいようび|Wednesday
水道|すいどう|water supply; tap water
香水|こうすい|perfume
金曜日|きんようび|Friday
お金|おかね|money
料金|りょうきん|fee; charge
現金|げんきん|cash
土曜日|どようび|Saturday
土地|とち|land; plot of land
お土産|おみやげ|souvenir
今年|ことし|this year
去年|きょねん|last year
毎年|まいとし|every year
少年|しょうねん|boy
半分|はんぶん|half
半年|はんとし|half a year
三時半|さんじはん|half past three
午前|ごぜん|a.m.; morning
名前|なまえ|name
前売り|まえうり|advance sale
以前|いぜん|before; formerly
午後|ごご|p.m.; afternoon
最後|さいご|last; the end
後ろ|うしろ|behind; back
正午|しょうご|noon
左手|ひだりて|left hand
左右|さゆう|left and right
左側|ひだりがわ|left side
右手|みぎて|right hand
右側|みぎがわ|right side
東京|とうきょう|Tokyo
東口|ひがしぐち|east exit
関東|かんとう|Kanto region
西口|にしぐち|west exit
関西|かんさい|Kansai region
西洋|せいよう|the West; Western
南口|みなみぐち|south exit
南米|なんべい|South America
東南アジア|とうなんアジア|Southeast Asia
北口|きたぐち|north exit
北海道|ほっかいどう|Hokkaido
東北|とうほく|Tohoku region
有名|ゆうめい|famous
名刺|めいし|business card
高校|こうこう|high school
高校生|こうこうせい|high school student
最高|さいこう|the best; highest
白い|しろい|white
白紙|はくし|blank paper
真っ白|まっしろ|pure white
面白い|おもしろい|interesting; funny
川|かわ|river
小川|おがわ|stream; brook
天気|てんき|weather
天ぷら|てんぷら|tempura
天国|てんごく|heaven
雨|あめ|rain
大雨|おおあめ|heavy rain
梅雨|つゆ|rainy season
新聞|しんぶん|newspaper
聞く|きく|to listen; to ask
食べ物|たべもの|food
食堂|しょくどう|dining hall; cafeteria
朝食|ちょうしょく|breakfast
夕食|ゆうしょく|dinner
食事|しょくじ|meal
父親|ちちおや|father
祖父|そふ|grandfather
お父さん|おとうさん|father (polite)
母親|ははおや|mother
祖母|そぼ|grandmother
女性|じょせい|woman; female
彼女|かのじょ|she; girlfriend
少女|しょうじょ|girl
男性|だんせい|man; male
男の子|おとこのこ|boy
長男|ちょうなん|eldest son
友人|ゆうじん|friend
親友|しんゆう|best friend
友達|ともだち|friend
安い|やすい|cheap
安心|あんしん|relief; peace of mind
不安|ふあん|anxiety; uneasy
古い|ふるい|old (things)
中古|ちゅうこ|second-hand; used
古本|ふるほん|used book
多い|おおい|many; a lot
多分|たぶん|probably
少ない|すくない|few; little
少し|すこし|a little
多少|たしょう|more or less; somewhat
田んぼ|たんぼ|rice paddy
田舎|いなか|countryside
駅員|えきいん|station staff
駅前|えきまえ|in front of the station
道路|どうろ|road
北海道|ほっかいどう|Hokkaido
歩道|ほどう|sidewalk
言葉|ことば|word; language
言う|いう|to say
方言|ほうげん|dialect
飲み物|のみもの|drink
飲酒|いんしゅ|drinking alcohol
買い物|かいもの|shopping
売買|ばいばい|buying and selling
立つ|たつ|to stand
国立|こくりつ|national (e.g. university)
目的|もくてき|purpose
一つ目|ひとつめ|the first one
目上|めうえ|one's superior
足りる|たりる|to be enough
遠足|えんそく|school trip; excursion
一足|いっそく|one pair (of shoes)
力|ちから|power; strength
入力|にゅうりょく|input; data entry
体力|たいりょく|physical strength; stamina
全力|ぜんりょく|full effort; all one's strength
強力|きょうりょく|powerful; strong
電力|でんりょく|electric power
実力|じつりょく|true ability
努力|どりょく|effort; hard work
協力|きょうりょく|cooperation
花火|はなび|fireworks
花びん|かびん|flower vase
空気|くうき|air; atmosphere
空港|くうこう|airport
空く|あく|to become empty
赤い|あかい|red
赤ちゃん|あかちゃん|baby
赤字|あかじ|deficit; in the red
青い|あおい|blue; green (of lights)
青年|せいねん|young man; youth
青空|あおぞら|blue sky
悪い|わるい|bad
最悪|さいあく|the worst
悪口|わるぐち|bad-mouthing
医者|いしゃ|doctor
医学|いがく|medicine (the field)
歯医者|はいしゃ|dentist
以上|いじょう|more than; that's all
以下|いか|less than; below
以外|いがい|other than
英語|えいご|English
英会話|えいかいわ|English conversation
英国|えいこく|Britain
映画|えいが|movie
映画館|えいがかん|movie theater
上映|じょうえい|screening (of a film)
歌|うた|song
歌手|かしゅ|singer
国歌|こっか|national anthem
夏|なつ|summer
夏休み|なつやすみ|summer vacation
真夏|まなつ|midsummer
家族|かぞく|family
家具|かぐ|furniture
作家|さっか|author; writer
海|うみ|sea
海外|かいがい|overseas
海岸|かいがん|seashore
開く|あく|to open (intransitive)
開ける|あける|to open (transitive)
開始|かいし|start; commencement
世界|せかい|the world
業界|ぎょうかい|industry; business world
限界|げんかい|limit
楽しい|たのしい|fun; enjoyable
音楽|おんがく|music
楽|らく|comfortable; easy
漢字|かんじ|kanji
漢和辞典|かんわじてん|kanji dictionary
帰る|かえる|to go home; to return
帰国|きこく|returning to one's country
日帰り|ひがえり|day trip
起きる|おきる|to get up; to happen
起こす|おこす|to wake someone up; to cause
早起き|はやおき|getting up early
研究|けんきゅう|research
研究者|けんきゅうしゃ|researcher
究明|きゅうめい|investigation; getting to the bottom of
牛肉|ぎゅうにく|beef
牛乳|ぎゅうにゅう|milk
子牛|こうし|calf
去年|きょねん|last year
過去|かこ|the past
去る|さる|to leave
勉強|べんきょう|study
強い|つよい|strong
強力|きょうりょく|powerful
教える|おしえる|to teach
教室|きょうしつ|classroom
教会|きょうかい|church
京都|きょうと|Kyoto
上京|じょうきょう|moving to Tokyo
近い|ちかい|near
最近|さいきん|recently
近所|きんじょ|neighborhood
銀行|ぎんこう|bank
銀色|ぎんいろ|silver (color)
水銀|すいぎん|mercury
時計|とけい|clock; watch
計画|けいかく|plan
合計|ごうけい|total
兄|あに|older brother (mine)
お兄さん|おにいさん|older brother
兄弟|きょうだい|siblings; brothers
犬|いぬ|dog
子犬|こいぬ|puppy
番犬|ばんけん|watchdog
研修|けんしゅう|training
建てる|たてる|to build
建物|たてもの|building
二階建て|にかいだて|two-story (building)
元気|げんき|healthy; energetic
元日|がんじつ|New Year's Day
地元|じもと|hometown; local
工場|こうじょう|factory
工事|こうじ|construction work
大工|だいく|carpenter
広い|ひろい|wide; spacious
広告|こうこく|advertisement
広場|ひろば|plaza; square
考える|かんがえる|to think
参考|さんこう|reference
考え|かんがえ|idea; thought
黒い|くろい|black
黒板|こくばん|blackboard
真っ黒|まっくろ|pitch black
作る|つくる|to make
作文|さくぶん|essay; composition
作品|さくひん|a work (of art)
手紙|てがみ|letter
紙|かみ|paper
和紙|わし|Japanese paper
思う|おもう|to think; to feel
思い出|おもいで|memory
不思議|ふしぎ|mysterious; strange
姉|あね|older sister (mine)
お姉さん|おねえさん|older sister
姉妹|しまい|sisters
仕事|しごと|work; job
仕方|しかた|way of doing
死ぬ|しぬ|to die
死亡|しぼう|death
必死|ひっし|desperate; frantic
使う|つかう|to use
大使館|たいしかん|embassy
使用|しよう|use
私|わたし|I; me
私立|しりつ|private (school etc.)
私鉄|してつ|private railway
始める|はじめる|to begin
始まる|はじまる|to start (intransitive)
開始|かいし|start
試験|しけん|exam
試合|しあい|match; game
入試|にゅうし|entrance exam
字|じ|character; handwriting
漢字|かんじ|kanji
文字|もじ|letter; character
持つ|もつ|to hold; to have
気持ち|きもち|feeling
金持ち|かねもち|rich person
質問|しつもん|question
品質|ひんしつ|quality
性質|せいしつ|nature; property
写真|しゃしん|photograph
写す|うつす|to copy; to photograph
描写|びょうしゃ|description
医者|いしゃ|doctor
学者|がくしゃ|scholar
若者|わかもの|young person
借りる|かりる|to borrow
借金|しゃっきん|debt
主人|しゅじん|husband; master
主婦|しゅふ|housewife
主に|おもに|mainly
秋|あき|autumn
秋分|しゅうぶん|autumnal equinox
練習|れんしゅう|practice
習う|ならう|to learn
予習|よしゅう|preparing for a lesson
終わる|おわる|to end
終電|しゅうでん|last train
最終|さいしゅう|final; last
住む|すむ|to live (somewhere)
住所|じゅうしょ|address
住民|じゅうみん|resident
重い|おもい|heavy
体重|たいじゅう|body weight
大切|たいせつ|important
春|はる|spring
春休み|はるやすみ|spring vacation
青春|せいしゅん|youth; springtime of life
色|いろ|color
景色|けしき|scenery
黄色|きいろ|yellow
親|おや|parent
親切|しんせつ|kind
両親|りょうしん|parents
写真|しゃしん|photo
真ん中|まんなか|middle
真面目|まじめ|serious; diligent
地図|ちず|map
図書館|としょかん|library
合図|あいず|signal; sign
正しい|ただしい|correct
正月|しょうがつ|New Year
正直|しょうじき|honest
世界|せかい|world
世話|せわ|care; looking after
世代|せだい|generation
夕方|ゆうがた|evening
夕飯|ゆうはん|dinner
夕日|ゆうひ|setting sun
早い|はやい|early
早口|はやくち|talking fast
早朝|そうちょう|early morning
走る|はしる|to run
送る|おくる|to send
放送|ほうそう|broadcast
見送る|みおくる|to see someone off
家族|かぞく|family
民族|みんぞく|ethnic group
待つ|まつ|to wait
期待|きたい|expectation
招待|しょうたい|invitation
貸す|かす|to lend
貸し切り|かしきり|reserved; chartered
台所|だいどころ|kitchen
台風|たいふう|typhoon
一台|いちだい|one (car/machine)
時代|じだい|era; period
電気代|でんきだい|electricity bill
代わり|かわり|substitute; instead
知る|しる|to know
知人|ちじん|acquaintance
地下鉄|ちかてつ|subway
地震|じしん|earthquake
お茶|おちゃ|tea
喫茶店|きっさてん|café
茶色|ちゃいろ|brown
昼|ひる|noon; daytime
昼休み|ひるやすみ|lunch break
昼ご飯|ひるごはん|lunch
町|まち|town
下町|したまち|old downtown
町長|ちょうちょう|town mayor
鳥|とり|bird
焼き鳥|やきとり|grilled chicken skewers
小鳥|ことり|small bird
通る|とおる|to pass through
交通|こうつう|traffic; transportation
普通|ふつう|ordinary; local train
弟|おとうと|younger brother
兄弟|きょうだい|siblings
運転|うんてん|driving
自転車|じてんしゃ|bicycle
回転|かいてん|rotation
今度|こんど|this time; next time
温度|おんど|temperature
一度|いちど|once
答え|こたえ|answer
答える|こたえる|to answer
回答|かいとう|reply; answer
特に|とくに|especially
特別|とくべつ|special
特急|とっきゅう|limited express
冬|ふゆ|winter
冬休み|ふゆやすみ|winter vacation
真冬|まふゆ|midwinter
同じ|おなじ|same
同時|どうじ|same time
共同|きょうどう|joint; shared
食堂|しょくどう|cafeteria
講堂|こうどう|auditorium
肉|にく|meat
牛肉|ぎゅうにく|beef
筋肉|きんにく|muscle
売る|うる|to sell
売り場|うりば|sales floor; counter
発売|はつばい|release; going on sale
出発|しゅっぱつ|departure
発音|はつおん|pronunciation
病気|びょうき|illness
病院|びょういん|hospital
品物|しなもの|goods
食品|しょくひん|food products
作品|さくひん|work (of art)
不便|ふべん|inconvenient
不安|ふあん|uneasy; anxiety
不足|ふそく|shortage
風|かぜ|wind
風邪|かぜ|a cold
台風|たいふう|typhoon
服|ふく|clothes
洋服|ようふく|Western clothes
制服|せいふく|uniform
特別|とくべつ|special
別れる|わかれる|to part; to break up
勉強|べんきょう|study
勉強家|べんきょうか|hard worker (at studies)
歩く|あるく|to walk
散歩|さんぽ|a walk; stroll
方|かた|person (polite); way of
方法|ほうほう|method
夕方|ゆうがた|evening
妹|いもうと|younger sister
姉妹|しまい|sisters
意味|いみ|meaning
味|あじ|taste; flavor
趣味|しゅみ|hobby
夜|よる|night
今夜|こんや|tonight
夜中|よなか|middle of the night
野菜|やさい|vegetables
野球|やきゅう|baseball
分野|ぶんや|field (of study)
有名|ゆうめい|famous
有料|ゆうりょう|paid; fee required
用事|ようじ|errand; things to do
利用|りよう|use; utilization
洋服|ようふく|Western clothes
洋食|ようしょく|Western food
西洋|せいよう|the West
旅行|りょこう|travel
旅館|りょかん|Japanese inn
旅|たび|journey
体|からだ|body
体育|たいいく|P.E.
公園|こうえん|park
公共|こうきょう|public
無理|むり|impossible; unreasonable
無料|むりょう|free of charge
魚|さかな|fish
金魚|きんぎょ|goldfish
川口|かわぐち|river mouth (also a surname)
天の川|あまのがわ|the Milky Way
聞こえる|きこえる|to be audible
見聞|けんぶん|experience; knowledge from seeing and hearing
漢方|かんぽう|traditional Chinese medicine
漢字検定|かんじけんてい|kanji proficiency test
仕上げる|しあげる|to finish off
仕組み|しくみ|mechanism; how it works
借り|かり|a debt; a favor owed
前借り|まえがり|advance (on pay)
秋風|あきかぜ|autumn breeze
今秋|こんしゅう|this autumn
重要|じゅうよう|important
貴重|きちょう|precious; valuable
重ねる|かさねる|to pile up; to repeat
水族館|すいぞくかん|aquarium
親族|しんぞく|relatives
貸し出し|かしだし|lending; checkout (library)
賃貸|ちんたい|rental
弟子|でし|apprentice; disciple
本堂|ほんどう|main hall of a temple
国会議事堂|こっかいぎじどう|National Diet Building
勉学|べんがく|study; pursuit of learning
義妹|ぎまい|sister-in-law (younger)
有る|ある|to exist; to have (usually kana)
有料道路|ゆうりょうどうろ|toll road
無い|ない|nonexistent (usually kana)
無事|ぶじ|safe; without incident
無駄|むだ|waste; useless
魚屋|さかなや|fishmonger
人魚|にんぎょ|mermaid
`

export const KANJI_WORDS: DictWord[] = SRC.trim()
  .split('\n')
  .map((line) => {
    const [w, r, m] = line.split('|')
    return { w, r, m, l: 2 as const }
  })
