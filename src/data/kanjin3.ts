// N3 kanji (the usual ~360-kanji N3 list that builds on N5 + N4).
// Format: kanji | on'yomi (katakana) | kun'yomi (hiragana, okurigana after ".") | meaning
// Kanji that are already on the N5/N4 lists are left out.

export const N3_KANJI_SRC = `
政|セイ、ショウ|まつりごと|politics; government
議|ギ|—|deliberation; discussion
民|ミン|たみ|people; nation
連|レン|つ.れる、つら.なる|take along; connect
対|タイ、ツイ|—|opposite; versus; pair
部|ブ|—|section; part; department
合|ゴウ、ガッ|あ.う、あ.わせる|fit; join; match
市|シ|いち|city; market
内|ナイ|うち|inside; within
相|ソウ、ショウ|あい|mutual; minister; appearance
定|テイ、ジョウ|さだ.める|decide; fix
回|カイ|まわ.る、まわ.す|times; go around
選|セン|えら.ぶ|choose; elect
米|ベイ、マイ|こめ|rice; America
実|ジツ|み、みの.る|truth; reality; fruit
関|カン|せき、かか.わる|connection; barrier
決|ケツ|き.める、き.まる|decide
全|ゼン|まった.く、すべ.て|whole; all
表|ヒョウ|おもて、あらわ.す|surface; table; express
戦|セン|たたか.う、いくさ|war; fight
経|ケイ|へ.る|pass through; manage
最|サイ|もっと.も|most; utmost
現|ゲン|あらわ.れる|present; appear
調|チョウ|しら.べる|investigate; tune
化|カ、ケ|ば.ける|change; -ization
当|トウ|あ.たる、あ.てる|hit; this; appropriate
約|ヤク|—|promise; approximately
首|シュ|くび|neck; head (of state)
法|ホウ|—|law; method
性|セイ、ショウ|—|nature; sex; -ness
的|テキ|まと|target; -ic (adjective ending)
要|ヨウ|い.る|need; main point
制|セイ|—|system; control
治|ジ、チ|おさ.める、なお.る|govern; heal
務|ム|つと.める|duty; serve
成|セイ|な.る|become; grow
期|キ|—|period; term
取|シュ|と.る|take
都|ト、ツ|みやこ|capital; metropolis
和|ワ|やわ.らぐ|peace; Japanese style
機|キ|はた|machine; opportunity
平|ヘイ、ビョウ|たい.ら、ひら|flat; peaceful
加|カ|くわ.える、くわ.わる|add; join
受|ジュ|う.ける|receive; take (a test)
続|ゾク|つづ.く、つづ.ける|continue
進|シン|すす.む、すす.める|advance
数|スウ|かず、かぞ.える|number; count
記|キ|しる.す|write down; record
初|ショ|はじ.め、はじ.めて、はつ|first; beginning
指|シ|ゆび、さ.す|finger; point to
権|ケン|—|authority; rights
支|シ|ささ.える|support; branch
産|サン|う.む、う.まれる|give birth; produce
点|テン|—|point; dot; score
報|ホウ|むく.いる|report; news
済|サイ|す.む、す.ます|finish; settle
活|カツ|—|lively; activity
原|ゲン|はら|original; field
共|キョウ|とも|together
得|トク|え.る|gain; profit
解|カイ|と.く|solve; untie
交|コウ|ま.じる、か.わす|mix; exchange
資|シ|—|resources; capital
予|ヨ|—|in advance
向|コウ|む.く、む.かう|face toward
際|サイ|きわ|occasion; edge
勝|ショウ|か.つ|win
面|メン|おも、つら|face; mask; aspect
告|コク|つ.げる|announce; tell
反|ハン|そ.る|anti-; oppose
判|ハン、バン|—|judge; seal
認|ニン|みと.める|recognize; admit
参|サン|まい.る|go (humble); participate
利|リ|き.く|profit; benefit
組|ソ|く.む、くみ|group; assemble
信|シン|—|trust; believe
在|ザイ|あ.る|exist; be located
件|ケン|—|matter; case
側|ソク|がわ|side
任|ニン|まか.せる|entrust; duty
引|イン|ひ.く|pull
求|キュウ|もと.める|request; seek
所|ショ|ところ|place
次|ジ|つぎ|next
昨|サク|—|yesterday; previous
論|ロン|—|argument; theory
官|カン|—|government official
増|ゾウ|ふ.える、ふ.やす|increase
係|ケイ|かか.り|person in charge; connection
感|カン|—|feeling; emotion
情|ジョウ|なさ.け|feelings; information
投|トウ|な.げる|throw
示|ジ、シ|しめ.す|show; indicate
変|ヘン|か.わる、か.える|change; strange
打|ダ|う.つ|hit; strike
直|チョク、ジキ|なお.す、ただ.ちに|direct; fix
両|リョウ|—|both
式|シキ|—|ceremony; style; formula
確|カク|たし.か、たし.かめる|certain; confirm
果|カ|は.たす、は.て|fruit; result
容|ヨウ|—|contain; appearance
必|ヒツ|かなら.ず|certainly; without fail
演|エン|—|perform; act
歳|サイ、セイ|とし|years old
争|ソウ|あらそ.う|compete; dispute
談|ダン|—|talk; discuss
能|ノウ|—|ability; Noh
位|イ|くらい|rank; position
置|チ|お.く|put; place
流|リュウ|なが.れる、なが.す|flow
格|カク|—|status; rank; case
疑|ギ|うたが.う|doubt
過|カ|す.ぎる、す.ごす|pass; exceed
局|キョク|—|bureau; office
放|ホウ|はな.す、はな.れる|release; let go
常|ジョウ|つね|usual; always
状|ジョウ|—|condition; letter
球|キュウ|たま|ball; sphere
職|ショク|—|job; employment
与|ヨ|あた.える|give; bestow
供|キョウ、ク|そな.える、とも|offer; companion
役|ヤク、エキ|—|role; service
構|コウ|かま.う、かま.える|structure; mind
割|カツ|わ.る、わり|divide; rate; ten percent
費|ヒ|つい.やす|expense; cost
付|フ|つ.く、つ.ける|attach; stick
由|ユ、ユウ|よし|reason; cause
説|セツ|と.く|explain; theory
難|ナン|むずか.しい、かた.い|difficult
優|ユウ|やさ.しい、すぐ.れる|gentle; superior; actor
夫|フ、フウ|おっと|husband; man
収|シュウ|おさ.める|obtain; store
断|ダン|ことわ.る、た.つ|refuse; cut off
石|セキ、シャク|いし|stone
違|イ|ちが.う|differ
消|ショウ|き.える、け.す|disappear; erase
神|シン、ジン|かみ|god
番|バン|—|number; turn; guard
規|キ|—|rule; standard
術|ジュツ|—|art; technique
備|ビ|そな.える|prepare; equip
宅|タク|—|home; house
害|ガイ|—|harm; damage
配|ハイ|くば.る|distribute; worry
警|ケイ|—|warn; police
育|イク|そだ.つ、そだ.てる|raise; grow up
席|セキ|—|seat
訪|ホウ|おとず.れる、たず.ねる|visit
乗|ジョウ|の.る、の.せる|ride; get on
残|ザン|のこ.る、のこ.す|remain; leave behind
想|ソウ|—|thought; imagine
声|セイ|こえ|voice
助|ジョ|たす.ける、たす.かる|help; rescue
労|ロウ|—|labor; toil
例|レイ|たと.える|example
然|ゼン、ネン|—|so; like that (自然, 全然)
限|ゲン|かぎ.る|limit
追|ツイ|お.う|chase; follow
商|ショウ|あきな.う|trade; business
葉|ヨウ|は|leaf
伝|デン|つた.える、つた.わる|convey; transmit
働|ドウ|はたら.く|work
形|ケイ、ギョウ|かたち|shape; form
景|ケイ|—|scenery; view
落|ラク|お.ちる、お.とす|fall; drop
好|コウ|す.き、この.む|like; fond of
退|タイ|しりぞ.く|retreat; leave
頭|トウ、ズ|あたま|head
負|フ|ま.ける、お.う|lose; bear
渡|ト|わた.る、わた.す|cross; hand over
失|シツ|うしな.う|lose
差|サ|さ.す|difference
末|マツ|すえ|end; tip
守|シュ、ス|まも.る|protect; obey
若|ジャク|わか.い|young
種|シュ|たね|kind; seed
美|ビ|うつく.しい|beautiful
命|メイ、ミョウ|いのち|life; command
福|フク|—|good fortune
望|ボウ|のぞ.む|hope; wish
非|ヒ|—|non-; un-; wrong
観|カン|み.る|view; observe
察|サツ|—|guess; inspect
段|ダン|—|step; grade
横|オウ|よこ|side; horizontal
深|シン|ふか.い|deep
申|シン|もう.す|say (humble)
様|ヨウ|さま|Mr./Ms.; manner
財|ザイ|—|wealth; property
港|コウ|みなと|harbor; port
識|シキ|—|know; discriminate
呼|コ|よ.ぶ|call
達|タツ|—|reach; plural (-tachi)
良|リョウ|よ.い|good
候|コウ|そうろう|weather; climate
程|テイ|ほど|extent; degree
満|マン|み.ちる|full; satisfy
敗|ハイ|やぶ.れる|failure; defeat
値|チ|ね、あたい|price; value
突|トツ|つ.く|stab; suddenly
光|コウ|ひか.る、ひかり|light; shine
路|ロ|みち|road; route
科|カ|—|department; course
積|セキ|つ.む、つ.もる|pile up
他|タ|ほか|other
処|ショ|—|deal with; place
太|タイ、タ|ふと.い|fat; thick
客|キャク、カク|—|guest; customer
否|ヒ|いな|no; deny
師|シ|—|teacher; expert
登|トウ、ト|のぼ.る|climb
易|エキ、イ|やさ.しい|easy; trade
速|ソク|はや.い|fast
存|ソン、ゾン|—|exist; know (humble)
飛|ヒ|と.ぶ|fly
殺|サツ|ころ.す|kill
号|ゴウ|—|number; issue
単|タン|—|simple; single
座|ザ|すわ.る|sit; seat
破|ハ|やぶ.る、やぶ.れる|tear; break
除|ジョ|のぞ.く|remove; exclude
完|カン|—|complete
降|コウ|お.りる、ふ.る|get off; fall (rain)
責|セキ|せ.める|blame; responsibility
捕|ホ|と.る、つか.まえる|catch; capture
危|キ|あぶ.ない|dangerous
給|キュウ|—|salary; supply
苦|ク|くる.しい、にが.い|suffering; bitter
迎|ゲイ|むか.える|welcome; meet
園|エン|その|garden; park
具|グ|—|tool; ingredient
辞|ジ|や.める|resign; word
因|イン|よ.る|cause
馬|バ|うま|horse
愛|アイ|—|love
富|フ|と.む、とみ|wealth; rich
彼|ヒ|かれ、かの|he; that
未|ミ|いま.だ|not yet
舞|ブ|ま.う|dance
亡|ボウ|な.くなる|die; deceased
冷|レイ|つめ.たい、ひ.える|cold; cool
適|テキ|—|suitable
婦|フ|—|woman; wife
寄|キ|よ.る、よ.せる|approach; drop in
込|—|こ.む、こ.める|crowded; include
顔|ガン|かお|face
類|ルイ|たぐ.い|kind; sort
余|ヨ|あま.る|too much; surplus
王|オウ|—|king
返|ヘン|かえ.す|return (something)
妻|サイ|つま|wife
背|ハイ|せ、せい|back; height
熱|ネツ|あつ.い|heat; fever
宿|シュク|やど|inn; lodging
薬|ヤク|くすり|medicine
険|ケン|けわ.しい|steep; risky
頼|ライ|たの.む、たよ.る|request; rely on
覚|カク|おぼ.える、さ.める|remember; wake up
船|セン|ふね|ship; boat
途|ト|—|route; way
許|キョ|ゆる.す|permit; forgive
抜|バツ|ぬ.く、ぬ.ける|pull out; omit
便|ベン、ビン|たよ.り|convenience; mail
留|リュウ、ル|と.める|stay; detain
罪|ザイ|つみ|crime; sin
努|ド|つと.める|effort; strive
精|セイ|—|spirit; energy; refined
散|サン|ち.る、ち.らかす|scatter
静|セイ|しず.か|quiet
婚|コン|—|marriage
喜|キ|よろこ.ぶ|rejoice; be glad
浮|フ|う.く、う.かぶ|float
絶|ゼツ|た.える|cease; absolutely
幸|コウ|しあわ.せ、さいわ.い|happiness; luck
押|オウ|お.す|push
倒|トウ|たお.れる、たお.す|fall over; knock down
等|トウ|ひと.しい、など|equal; etc.
老|ロウ|お.いる|old age
曲|キョク|ま.がる、ま.げる|bend; tune; song
払|フツ|はら.う|pay
庭|テイ|にわ|garden; yard
徒|ト|—|on foot; pupil
勤|キン|つと.める|work for; be employed
遅|チ|おく.れる、おそ.い|late; slow
居|キョ|い.る|be (somewhere); reside
雑|ザツ|—|miscellaneous
招|ショウ|まね.く|invite
困|コン|こま.る|be troubled
欠|ケツ|か.ける、か.く|lack; be absent
更|コウ|さら、ふ.ける|renew; further
刻|コク|きざ.む|carve; moment
賛|サン|—|agree; praise
抱|ホウ|だ.く、かか.える|hug; hold
犯|ハン|おか.す|crime; commit
恐|キョウ|おそ.れる、こわ.い|fear
息|ソク|いき|breath
遠|エン|とお.い|far
戻|レイ|もど.る、もど.す|return; go back
願|ガン|ねが.う|request; wish
絵|カイ、エ|—|picture; drawing
越|エツ|こ.す、こ.える|go over; move house
欲|ヨク|ほ.しい|desire; want
痛|ツウ|いた.い|pain
笑|ショウ|わら.う、え.む|laugh; smile
互|ゴ|たが.い|mutual
束|ソク|たば|bundle
似|ジ|に.る|resemble
列|レツ|—|row; line
探|タン|さが.す|search; look for
逃|トウ|に.げる|escape
遊|ユウ|あそ.ぶ|play
迷|メイ|まよ.う|get lost; be unsure
夢|ム|ゆめ|dream
君|クン|きみ|you (casual); Mr. (junior)
閉|ヘイ|し.める、と.じる|close; shut
緒|ショ、チョ|お|thread; together (一緒)
折|セツ|お.る、お.れる|fold; break
草|ソウ|くさ|grass
暮|ボ|く.らす、く.れる|live; get dark
酒|シュ|さけ|alcohol; sake
悲|ヒ|かな.しい|sad
晴|セイ|は.れる|clear up (weather)
掛|—|か.ける、か.かる|hang; take (time)
到|トウ|—|arrive
寝|シン|ね.る|sleep; lie down
暗|アン|くら.い|dark
盗|トウ|ぬす.む|steal
吸|キュウ|す.う|inhale; suck
陽|ヨウ|ひ|sun; positive
御|ゴ、ギョ|おん|honorable
歯|シ|は|tooth
忘|ボウ|わす.れる|forget
雪|セツ|ゆき|snow
吹|スイ|ふ.く|blow
娘|—|むすめ|daughter; girl
誤|ゴ|あやま.る|mistake
洗|セン|あら.う|wash
慣|カン|な.れる|get used to
礼|レイ|—|thanks; bow; courtesy
窓|ソウ|まど|window
昔|セキ|むかし|long ago
貧|ヒン|まず.しい|poor
怒|ド|おこ.る、いか.る|get angry
泳|エイ|およ.ぐ|swim
祖|ソ|—|ancestor
杯|ハイ|さかずき|cupful; counter for glasses
疲|ヒ|つか.れる|get tired
皆|カイ|みな、みんな|everyone; all
鳴|メイ|な.く、な.る|cry (animal); ring
腹|フク|はら|belly; stomach
煙|エン|けむり|smoke
眠|ミン|ねむ.る、ねむ.い|sleep; sleepy
怖|フ|こわ.い|scary
耳|ジ|みみ|ear
頂|チョウ|いただ.く、いただき|receive (humble); summit
箱|—|はこ|box
晩|バン|—|evening
寒|カン|さむ.い|cold (weather)
髪|ハツ|かみ|hair (on the head)
忙|ボウ|いそが.しい|busy
才|サイ|—|talent; years old
靴|カ|くつ|shoes
恥|チ|は.じる、は.ずかしい|shame; embarrassing
偶|グウ|—|accidentally; even number
偉|イ|えら.い|great; admirable
猫|ビョウ|ねこ|cat
幾|キ|いく|how many; how much
誰|—|だれ|who
結|ケツ|むす.ぶ|tie; bind; conclude
低|テイ|ひく.い|low
念|ネン|—|thought; sense; wish
階|カイ|—|floor (of a building); stairs
保|ホ|たも.つ|protect; preserve
張|チョウ|は.る|stretch; spread
接|セツ|つ.ぐ|touch; contact; join
府|フ|—|government office; prefecture (大阪府)
省|ショウ、セイ|はぶ.く、かえり.みる|ministry; omit; reflect
布|フ|ぬの|cloth
希|キ|—|hope; rare
条|ジョウ|—|article; clause
則|ソク|—|rule; law
換|カン|か.える|exchange; replace
技|ギ|わざ|skill; technique
準|ジュン|—|standard; semi-
降|コウ|お.りる、ふ.る|get off; fall (rain)
`
