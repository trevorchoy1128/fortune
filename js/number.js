/* 問卜 · 生命靈數(畢達哥拉斯數字學)
   生命靈數、生日數、態度數、個人流年、九宮格缺數、雙人配對。資料全部喺呢個檔案入面。 */
(function(){
'use strict';

/* ---------- 解讀資料 ---------- */
const N = {
  1: { name:'開創者', kw:['獨立','領導','衝勁','自我'],
    core:'你天生有一股「我自己嚟」嘅勁，好多時唔等人帶，自己就行先。你鍾意開新局、做第一個，腦入面成日有新諗法，一決定咗就好快去做。你嘅自信係你最大嘅本錢，但有時會俾人覺得硬頸、唔聽人講。',
    love:{ how:'你愛一個人會好主動：鍾意就追、想見就約，唔鍾意估估下。你會保護對方、幫佢出頭，亦好想喺段關係入面做「話事嗰個」。你需要對方欣賞你、崇拜你多少少。',
      ideal:'適合你嘅人要有自己嘅生活同主見，唔會黐身黐到你透唔到氣，但又識得適當示弱，俾你覺得自己被需要。',
      pit:'最大陷阱係「我覺得點就點」——你可能唔自覺咁幫對方做晒決定，對方覺得冇被尊重；吵交時你唔肯落台階，冷戰可以拖好耐。' },
    work:'適合自己做主嘅位置：創業、管理、開荒新項目、銷售、自由工作者。最怕做死板重複、成日要請示嘅工。',
    lesson:'學識「獨立唔等於孤立」。真正嘅強大係可以接受幫手、肯認錯、願意同人合作。',
    bday:'你有開荒嘅天賦，遇到冇人做過嘅事反而最有幹勁。',
    attitude:'第一印象係自信、直接、有主見，人哋會覺得你係「識得拿主意」嗰種人，但有時會被誤會為有距離感。' },
  2: { name:'協調者', kw:['敏感','體貼','合作','和平'],
    core:'你好識得睇人面色，感覺細膩，好容易察覺到身邊人嘅情緒。你重視和諧，寧願自己忍多少少都唔想氣氛僵。你係最好嘅拍檔同聆聽者，但容易因為太在意人哋點睇而委屈自己。',
    love:{ how:'你一拍拖就好投入，會記得對方講過嘅小事、留意佢每個情緒。你需要好多安全感同確認——一句「我好鍾意你」對你嚟講比禮物更重要。',
      ideal:'適合穩定、情緒成熟、肯表達嘅人；佢要識得主動講出心意，唔好要你估。',
      pit:'陷阱係「為咗唔吵而唔講」：不滿收埋收埋，最後一次過爆；又或者太依賴對方嘅回應，佢遲覆一個訊息你已經諗到好遠。' },
    work:'適合需要合作同細心嘅工作：輔導、教育、行政、人事、設計、助理、調解、護理。',
    lesson:'學識講「唔好」，建立界線。你嘅感受同別人嘅一樣重要。',
    bday:'你有協調同感應人心嘅天賦，好適合做橋樑、化解矛盾。',
    attitude:'俾人嘅第一印象係溫柔、好傾、冇攻擊性，好容易令人放低戒心。' },
  3: { name:'表達者', kw:['創意','樂觀','溝通','玩味'],
    core:'你係一個開心果，有創意、識講嘢、鍾意分享。你嘅能量好感染人，有你喺度氣氛都會熱鬧啲。不過你好怕悶，興趣多但未必樣樣堅持到尾，情緒亦會比較起伏。',
    love:{ how:'你拍拖要有趣、要有火花：驚喜、出去玩、傾到天光。你會用說話同小心思表達愛，亦需要對方欣賞你嘅幽默同才華。',
      ideal:'適合有幽默感、肯陪你玩又有耐性聽你講嘢嘅人；最好佢比你穩定啲，幫你落地。',
      pit:'陷阱係熱度一過就覺得悶，或者用說笑去避開認真嘅話題；另外你好受讚美，容易同其他人曖昧不清而唔自知。' },
    work:'適合創作、媒體、市場推廣、教學、表演、寫作、社交媒體相關工作。',
    lesson:'學識專注同承擔。將才華放喺一件事上面耐啲，先會開花結果。',
    bday:'你有表達同創作嘅天賦，講嘢、寫嘢、畫嘢都容易打動人。',
    attitude:'第一印象係開朗、親切、好笑，人哋好容易同你打開話題。' },
  4: { name:'建設者', kw:['穩定','踏實','責任','秩序'],
    core:'你做事有計劃、講規矩、靠得住。你相信一步一步嚟，唔鍾意冒險同變數。人哋將重要嘢交俾你會好放心，但你有時太執著細節同「應該點」，令自己同身邊人都好大壓力。',
    love:{ how:'你嘅愛係實際嘅：準時、記得、照顧、計劃將來。你未必講好多甜言蜜語，但會用行動證明。一旦認定一個人，你會好長情。',
      ideal:'適合重承諾、生活有規律、唔會忽冷忽熱嘅人；佢要明白你嘅愛係「做」出嚟嘅。',
      pit:'陷阱係太悶同太硬：成日跟固定模式，對方覺得冇驚喜；或者因為「冇計劃」而唔肯行下一步，錯過時機。' },
    work:'適合會計、工程、行政管理、法律、品質控制、建築、公務員等講求準確同穩定嘅工作。',
    lesson:'學識彈性。唔係所有嘢都要控制到，放鬆少少，生活先有空間俾驚喜入嚟。',
    bday:'你有組織同落實嘅天賦，好難嘅計劃到你手都會變成可行步驟。',
    attitude:'第一印象係穩陣、認真、有分寸，人哋覺得你可靠，但可能覺得你有啲嚴肅。' },
  5: { name:'自由者', kw:['自由','冒險','變化','好奇'],
    core:'你嚮往自由，鍾意新鮮感同體驗，學嘢快、適應力強。你好怕被困住，無論係工作定感情。你嘅魅力在於有趣同靈活，但容易三分鐘熱度、衝動做決定。',
    love:{ how:'你拍拖要有新鮮感：去旅行、試新嘢、有刺激。你愛得熱烈，但需要好多個人空間；對方越想綁住你，你越想走。',
      ideal:'適合有自己世界、信任你、又肯同你一齊探索嘅人；佢唔會查你電話，反而會同你一齊去冒險。',
      pit:'陷阱係「怕承諾」同「容易分心」：關係一穩定落嚟你就覺得悶，或者俾新嘅吸引分散咗注意力。' },
    work:'適合旅遊、銷售、傳媒、公關、自由職業、需要經常轉換環境同接觸人嘅工作。',
    lesson:'學識喺自由入面建立承諾。真正嘅自由係選擇咗之後仍然覺得自在。',
    bday:'你有適應同推廣嘅天賦，好快就搵到新環境嘅玩法。',
    attitude:'第一印象係活潑、有趣、好有魅力，但人哋可能覺得你捉摸不定。' },
  6: { name:'愛與責任者', kw:['愛心','照顧','責任','美感'],
    core:'你重視家庭同關係，天生有照顧人嘅傾向，好有責任感，亦有好好嘅審美。身邊人有事都會搵你，你亦好難拒絕。你嘅課題係：照顧人之餘，唔好忘記照顧自己，亦唔好用「為你好」去控制人。',
    love:{ how:'你係為愛付出型：煮嘢食、記住對方需要、幫佢打點生活。你好想有一段穩定、有承諾、可以一齊建立家庭嘅關係。你會將伴侶放喺好重要嘅位置。',
      ideal:'適合懂得感恩、肯回應你付出、同樣重視家庭嘅人；佢要識得反過嚟照顧你。',
      pit:'陷阱係「付出太多 → 覺得唔被重視 → 委屈」，或者對伴侶有好多「應該」嘅要求，不知不覺變咗管家婆/管家公。仲有，你容易被需要你照顧嘅人吸引，結果愈愛愈攰。' },
    work:'適合教育、醫護、社工、設計、餐飲、美容、室內設計、輔導等照顧人或者創造美感嘅工作。',
    lesson:'學識「愛唔等於犧牲」。接受別人嘅照顧，放低要事事完美嘅執著。',
    bday:'你有照顧同美化環境嘅天賦，好容易令身邊人覺得溫暖。',
    attitude:'第一印象係親切、可靠、有教養，人哋好自然會信任你。' },
  7: { name:'探索者', kw:['思考','分析','獨處','直覺'],
    core:'你鍾意追問「點解」，有深度、有分析力，亦需要大量獨處時間去充電。你唔易相信人，對世界保持觀察。你嘅內心世界好豐富，但唔一定肯打開俾人睇。',
    love:{ how:'你慢熱，要好信任先會打開心扉。你愛一個人會好深，但表達得含蓄；你需要心靈上嘅交流多過表面嘅熱鬧。',
      ideal:'適合有深度、有耐性、尊重你需要私人空間嘅人；可以同你傾哲學、傾人生，亦可以靜靜地陪你。',
      pit:'陷阱係「諗太多、講太少」：心入面已經分析咗一百次，但對方完全唔知你諗咩；又或者用冷淡保護自己，令對方覺得你唔在乎。' },
    work:'適合研究、分析、科學、IT、寫作、心理學、玄學、專業技術等需要深度思考嘅工作。',
    lesson:'學識信任同分享。唔使所有嘢諗通先行動，亦唔使自己一個扛晒。',
    bday:'你有分析同洞察嘅天賦，好容易睇穿表面去到核心。',
    attitude:'第一印象係冷靜、神秘、有距離感，但熟咗之後人哋會發現你好有內涵。' },
  8: { name:'成就者', kw:['權力','物質','目標','執行'],
    core:'你有野心、有目標，做事講效率同結果，對錢同地位有敏感度。你有領袖氣質，遇到壓力反而更強。不過你容易用成就去衡量自己，忽略咗感受同休息。',
    love:{ how:'你嘅愛係「我會俾你好嘅生活」：實際、慷慨、保護性強。你欣賞有能力嘅伴侶，亦會好認真咁規劃兩個人嘅未來。',
      ideal:'適合有自信、有自己事業、識得欣賞你努力，同時可以提醒你放慢腳步嘅人。',
      pit:'陷阱係工作行先、感情行後，對方覺得自己排第二；又或者喺關係入面爭主導權，用「我俾咗咁多」去計數。' },
    work:'適合管理、金融、地產、法律、創業、銷售管理、任何有清晰晉升階梯嘅行業。',
    lesson:'學識平衡物質同心靈。成功之外，都要容許自己脆弱、享受過程。',
    bday:'你有管理同賺錢嘅天賦，處理資源同大局都好有手腕。',
    attitude:'第一印象係成熟、有氣場、似「有料」，人哋會自然當你係話事人。' },
  9: { name:'理想者', kw:['博愛','理想','包容','奉獻'],
    core:'你心胸廣闊，有同理心，關心比自己大嘅事情——社會、世界、意義。你好有藝術觸覺，亦識得包容唔同嘅人。但你容易理想化，對現實失望，亦唔太識放手過去。',
    love:{ how:'你愛得浪漫又無私，會好包容對方嘅缺點，甚至願意為對方犧牲。你嚮往靈魂伴侶式嘅愛情。',
      ideal:'適合有理想、有善心、同你價值觀一致嘅人；佢要真誠，唔好令你嘅付出變成被利用。',
      pit:'陷阱係「愛上咗自己想像中嘅佢」，或者放唔低舊情；又或者對所有人都好，令伴侶覺得自己唔特別。' },
    work:'適合藝術、慈善、教育、醫療、心理、宗教、國際事務、文化創意等有意義嘅工作。',
    lesson:'學識放手同落地。理想要配合現實步驟，過去嘅就讓佢過去。',
    bday:'你有包容同感染人嘅天賦，好容易同唔同背景嘅人建立連結。',
    attitude:'第一印象係溫和、有修養、帶點藝術氣質，人哋覺得你好有同理心。' },
  11: { name:'靈感導師', kw:['直覺','靈性','啟發','敏感'], base:2,
    core:'11 係大師數，包含 2 嘅敏感，再加強咗直覺同靈感。你好容易接收到別人感受唔到嘅訊息，有啟發人嘅能力。不過能量強，情緒同神經亦比較緊張，容易焦慮同自我懷疑。',
    love:{ how:'你追求心靈相通嘅愛情，好重視「感覺啱唔啱」。你會好深入感受對方，有時甚至估到佢未講出口嘅說話。',
      ideal:'適合情緒穩定、有包容力、可以接住你敏感同起伏嘅人；佢最好有少少靈性或者藝術觸覺。',
      pit:'陷阱係過度解讀：對方一個眼神你可以諗成一套戲；亦容易將伴侶理想化，現實落差大時會好失望。' },
    work:'適合輔導、靈性工作、藝術、教學、寫作、演講、任何需要啟發人嘅工作。',
    lesson:'學識相信自己嘅直覺，同時照顧好神經系統——休息、運動、落地。',
    bday:'你有直覺同啟發人嘅天賦，一句說話可以點醒人。',
    attitude:'第一印象係敏銳、有氣質、帶點神秘感。' },
  22: { name:'宏願建築師', kw:['遠見','實踐','大格局','責任'], base:4,
    core:'22 係大師數，包含 4 嘅踏實，再加上將大夢想變成現實嘅能力。你有遠見亦有執行力，可以建立影響好多人嘅事。但壓力亦大，容易覺得要做到最好先算數。',
    love:{ how:'你嘅愛係長遠嘅，會為兩個人規劃一個好穩固嘅將來。你重視伴侶係咪同你行同一個方向。',
      ideal:'適合支持你嘅目標、自己亦有承擔、可以同你並肩建立嘅人。',
      pit:'陷阱係將感情都當成一個「項目」去管理，忘記咗浪漫同即興；亦可能因為太忙而疏忽對方。' },
    work:'適合大型項目管理、建築、規劃、創業、機構領導、社會企業。',
    lesson:'學識將遠見分拆成細步，同時唔好將自己嘅價值綁死喺成就上面。',
    bday:'你有將大理想落實嘅天賦。',
    attitude:'第一印象係穩重、有遠見、好有承擔。' },
  33: { name:'大愛導師', kw:['無私','療癒','慈悲','教導'], base:6,
    core:'33 係大師數，包含 6 嘅愛與責任，再放大成一種療癒同教導人嘅力量。你好有慈悲心，容易成為身邊人嘅依靠。但亦容易背負太多，忘記自己都需要被照顧。',
    love:{ how:'你愛人愛得好深、好包容，好似一個溫暖嘅港灣。你希望關係可以令兩個人都成長。',
      ideal:'適合懂得感恩、成熟、肯一齊成長嘅人；唔係一個需要你「救」嘅人。',
      pit:'陷阱係變成伴侶嘅「媽媽/爸爸」或者「拯救者」，愈付出愈失衡。' },
    work:'適合教育、醫療、輔導、宗教、慈善、藝術治療等療癒人嘅工作。',
    lesson:'學識先愛自己，先可以長久咁愛人。',
    bday:'你有療癒同教導嘅天賦。',
    attitude:'第一印象係溫暖、慈祥、好有安全感。' }
};

const YEAR = {
  1:{ t:'新開始', d:'一個九年循環嘅第一年，適合播種：開新計劃、轉新環境、建立新習慣。今年做嘅決定會影響之後幾年。', love:'單身：適合主動認識新朋友，桃花多數係「新」嘅——新圈子、新地方。有伴：適合一齊定新目標，例如搬屋、新計劃，為關係注入新鮮感。', tip:'大膽踏出第一步，唔好等「準備好」先開始。' },
  2:{ t:'耐性同合作', d:'節奏放慢嘅一年，重點係關係、合作同等待。去年播嘅種要時間發芽，心急反而壞事。情緒會比較敏感。', love:'感情年！單身：容易遇到溫柔、慢熱嘅緣分，要俾時間。有伴：重點係溝通同互相遷就，適合加深感情、講清楚彼此需要。', tip:'多聆聽、少催逼，用耐性換信任。' },
  3:{ t:'表達同社交', d:'開心、創意、社交多嘅一年。適合表達自己、學新嘢、擴闊圈子。要留意唔好太散，花錢亦會多咗。', love:'桃花旺嘅一年，約會同聚會多，容易有曖昧。有伴：多啲一齊玩、一齊笑，用說話表達愛；要小心口舌誤會。', tip:'將心意講出口，但揀清楚邊個係值得認真嘅人。' },
  4:{ t:'打基礎', d:'踏實做嘢嘅一年：工作、健康、財務都需要用心經營。會覺得辛苦同慢，但今年打嘅基礎好穩陣。', love:'感情偏向實際：單身未必好多桃花，但遇到嘅多數係認真、穩定嘅人。有伴：適合計劃將來，例如儲錢、同居、見家長；要留意唔好因為忙而冷落對方。', tip:'將感情當長期投資，用行動證明。' },
  5:{ t:'變化同自由', d:'變動多、機會多嘅一年：可能轉工、搬屋、旅行或者生活大改變。適合突破舊框框，但要小心衝動。', love:'感情充滿變數：單身容易有突然嘅吸引同短暫嘅火花。有伴：關係需要新鮮感，一齊去旅行或者試新嘢；亦要留意外來誘惑同「想走」嘅衝動。', tip:'擁抱變化，但大決定等冷靜三日先做。' },
  6:{ t:'愛同責任', d:'家庭、關係、責任係主題嘅一年。可能要照顧家人、處理家事，亦係結婚、同居、組織家庭嘅好年份。', love:'九年入面最適合承諾嘅一年！單身：容易遇到想認真發展嘅人。有伴：適合講結婚、同居、承諾；舊問題亦會浮面，要用愛去處理。', tip:'認真對待承諾，同時唔好用犧牲去換愛。' },
  7:{ t:'沉澱同反思', d:'向內走嘅一年：適合學習、進修、反思人生方向。外在可能冇咁多突破，會想多啲獨處。', love:'感情會比較靜：單身可能冇咩心機拍拖，或者遇到要慢慢了解嘅人。有伴：需要更多心靈溝通，亦要俾對方空間；容易覺得孤單，記得講出口。', tip:'用今年了解清楚自己真正想要點樣嘅愛。' },
  8:{ t:'收成同力量', d:'事業同財富嘅收成年：之前努力嘅成果會出現，適合爭取升職、加人工、擴展事業。亦會有權力同壓力。', love:'感情同現實掛鈎：可能因工作識人，或者對伴侶嘅經濟條件、能力更在意。有伴：要小心工作搶走晒時間，亦要處理好錢銀觀念。', tip:'成功之餘，記住感情亦需要投資時間。' },
  9:{ t:'完結同放手', d:'九年循環嘅最後一年：清理、完結、放手。唔再適合嘅人同事會自然離開，為下一個循環騰出空間。', love:'感情嘅「斷捨離」年：冇未來嘅關係可能會結束，舊情亦可能回頭了結。有伴：適合放低舊怨，重新選擇對方。單身：唔好急住開始，先療癒自己。', tip:'溫柔咁講再見，留空間俾更好嘅開始。' }
};

const MISS = {
  1:'缺 1：自信心同主動性要後天培養，做決定容易猶豫，感情上唔夠膽踏第一步。',
  2:'缺 2：對別人嘅感受未必咁敏感，溝通時要刻意多啲聆聽同體諒，感情上要學識照顧對方情緒。',
  3:'缺 3：表達同創意需要練習，心入面有嘢未必講得出口，感情上容易被誤會冷淡。',
  4:'缺 4：做事欠計劃、難堅持，生活規律要刻意建立，感情上要提醒自己穩定同守承諾。',
  5:'缺 5：對轉變比較抗拒，安全感需要從穩定得嚟；感情上可能太保守，錯過新機會。',
  6:'缺 6：對家庭同責任感覺較淡，或者唔識照顧自己；感情上要學識付出同經營。',
  7:'缺 7：唔太鍾意深入思考同獨處，容易隨大隊；感情上要學識靜落嚟了解自己真正想要乜。',
  8:'缺 8：對錢同權力冇咩概念，理財要用心；感情上可能唔太識為將來做實際規劃。',
  9:'缺 9：視野同包容度需要擴闊，容易執著；感情上要學識放手同原諒。'
};
const STRONG = {
  1:'自我意識強、主見多', 2:'感受力強、容易敏感', 3:'表達慾強、想法多', 4:'執行力強、重規矩', 5:'好動、怕悶、愛自由',
  6:'責任心重、好顧家', 7:'思考多、容易諗多咗', 8:'對錢同成就好敏感', 9:'理想主義、心軟'
};

/* 配對：三組 1-5-7 心智型、2-4-8 實務型、3-6-9 情感型 */
const GROUP = {1:'A',5:'A',7:'A',2:'B',4:'B',8:'B',3:'C',6:'C',9:'C'};
const GNAME = {A:'心智獨立型(1、5、7)', B:'實務穩定型(2、4、8)', C:'情感創意型(3、6、9)'};
const PAIR = {
  '1-1':[3,'兩個都想做主，好似兩隻獅子：欣賞對方嘅能力，但好容易爭主導權。要分清楚邊啲範疇由邊個話事。'],
  '1-2':[5,'經典互補：1 帶方向，2 給溫柔支持。只要 1 記得照顧 2 嘅感受、2 肯講出自己需要，會好甜。'],
  '1-3':[4,'1 嘅行動力加 3 嘅創意，一齊會好有活力好好玩。要小心兩個都唔想處理悶嘢同現實問題。'],
  '1-4':[3,'1 想衝、4 想穩：一個嫌慢、一個嫌急。如果肯分工(1 開路、4 落實)會好有效率，否則容易磨擦。'],
  '1-5':[4,'都愛自由同新鮮感，一齊冒險好開心。但兩個都唔太想遷就人，承諾同穩定需要刻意經營。'],
  '1-6':[4,'6 好照顧 1,1 好保護 6,幾有家嘅感覺。要小心 6 嘅「為你好」撞上 1 嘅「我自己決定」。'],
  '1-7':[3,'互相欣賞對方嘅獨立同腦袋，但兩個都唔擅長表達感情，容易變成各自各精彩。要刻意創造親密時間。'],
  '1-8':[3,'強強聯手，事業上係好拍檔；感情上要避免權力鬥爭，記得喺屋企放低「老闆」身分。'],
  '1-9':[4,'1 俾 9 行動力，9 俾 1 胸襟同溫柔。9 要講出自己嘅底線，1 要學識體諒。'],
  '2-2':[4,'好溫馨好體貼，好少大吵。但兩個都唔想得罪人，問題容易收埋，要練習直接講。'],
  '2-3':[4,'3 令 2 開心，2 俾 3 安全感。2 要容許 3 有社交空間，3 要俾足 2 確認同回應。'],
  '2-4':[5,'穩陣又溫柔嘅組合：4 俾承諾同實際，2 俾關心同體貼，好適合長遠發展同組織家庭。'],
  '2-5':[2,'2 要安全感，5 要自由：一個怕被冷落，一個怕被困住。需要大量溝通同信任先行得遠。'],
  '2-6':[5,'兩個都重視感情同家庭，互相照顧，好有愛。注意唔好兩個都只顧付出而唔講需要。'],
  '2-7':[3,'2 想親密、7 要空間。7 嘅冷靜可能令 2 好不安。如果 7 肯多表達、2 肯俾空間，可以好深刻。'],
  '2-8':[5,'8 喺外面打拼，2 喺背後支持，好有默契。2 要保持自己價值，8 要記得用心陪伴。'],
  '2-9':[4,'都好有同理心，關係溫柔有包容。要小心兩個都太為人著想，而忽略咗大家嘅真正需要。'],
  '3-3':[4,'好玩、好笑、好多話題！但兩個都怕悶又怕處理現實，錢銀同家務要有人擔起。'],
  '3-4':[3,'3 覺得 4 悶，4 覺得 3 唔定性。但其實 4 可以幫 3 落實夢想，3 可以幫 4 放鬆。'],
  '3-5':[4,'愛玩組合，一齊去旅行、試新嘢好開心。長遠需要學識承諾同穩定。'],
  '3-6':[5,'同屬情感創意型，3 嘅浪漫加 6 嘅照顧，好有家嘅溫暖。6 唔好管太多，3 唔好太散。'],
  '3-7':[3,'3 外向、7 內向，一個想熱鬧一個想靜。可以好互補：3 帶 7 出去，7 幫 3 諗深一層。'],
  '3-8':[3,'8 欣賞 3 嘅才華，3 欣賞 8 嘅能力。要小心 8 覺得 3 唔夠認真，3 覺得 8 太現實。'],
  '3-9':[5,'浪漫又有共鳴，都有藝術觸覺同理想。要一齊處理現實生活嘅細節。'],
  '4-4':[4,'好穩陣、好靠得住，一齊儲錢買樓冇難度。但生活可能太規律，要刻意製造驚喜。'],
  '4-5':[2,'最大反差：4 要穩定，5 要變化。彼此都覺得對方難以理解，需要好大嘅包容同妥協。'],
  '4-6':[5,'都重視家庭同責任，好適合結婚、建立家庭。要記得保留浪漫同情趣。'],
  '4-7':[4,'都務實冷靜，互相尊重空間，關係少戲劇性。要練習表達感情，唔好太理性。'],
  '4-8':[5,'實務組合，目標一致，一齊建立事業同財富。要小心太專注現實而冷落感受。'],
  '4-9':[3,'4 睇現實，9 睇理想。4 覺得 9 唔切實際，9 覺得 4 太狹窄。肯互相學習會好互補。'],
  '5-5':[3,'刺激又自由，但兩個都唔想定落嚟。關係可以好精彩，亦可以好易散。'],
  '5-6':[3,'6 想照顧同承諾，5 想自由同空間。6 唔好管，5 唔好走，先可以平衡。'],
  '5-7':[4,'同屬心智獨立型，互相尊重空間，傾偈好有深度。要刻意創造親密時刻。'],
  '5-8':[4,'都有野心同行動力，一齊好有衝勁。要協調好錢銀觀念同大家嘅優先次序。'],
  '5-9':[4,'都視野廣闊、愛探索，一齊去旅行、做有意義嘅事好開心。要學識承諾同處理細節。'],
  '6-6':[4,'好有愛、好顧家，但兩個都想照顧人，可能爭住付出或者互相要求太高。'],
  '6-7':[2,'6 想親密照顧，7 要獨處空間。6 覺得被拒絕，7 覺得被打擾。需要好好溝通各自嘅愛嘅語言。'],
  '6-8':[4,'8 提供物質保障，6 提供家庭溫暖，好傳統嘅互補。要小心 8 太忙、6 太操心。'],
  '6-9':[5,'同屬情感創意型，都有愛心同理想，關係溫暖有意義。注意唔好兩個都只顧照顧別人。'],
  '7-7':[4,'心靈相通，互相明白需要空間。但兩個都太少表達，關係可能太冷靜。'],
  '7-8':[3,'7 重精神，8 重物質，價值觀有差距。如果互相欣賞(7 嘅智慧、8 嘅執行)，可以好互補。'],
  '7-9':[4,'都有深度同靈性，可以傾好多人生道理。要一齊處理現實生活。'],
  '8-8':[3,'兩個都強勢、都有野心，事業上好合拍，感情上要避免互相較勁。'],
  '8-9':[3,'8 睇結果、9 睇意義。8 要學識 9 嘅慈悲，9 要學識 8 嘅實際。'],
  '9-9':[4,'都浪漫、包容、理想主義，好有靈魂伴侶嘅感覺。要小心一齊逃避現實。']
};

/* ---------- 計算 ---------- */
const digits = n => String(n).split('').map(Number);
const sumD = n => digits(n).reduce((a, b) => a + b, 0);
// 縮減：保留 11/22/33(keep=true 時)
function reduce(n, keep = true) {
  const steps = [n];
  while (n > 9 && !(keep && (n === 11 || n === 22 || n === 33))) { n = sumD(n); steps.push(n); }
  return { n, steps };
}
const base = n => N[n] && N[n].base ? N[n].base : n;

function calc(b) {
  const ds = digits(`${b.y}${String(b.m).padStart(2,'0')}${String(b.d).padStart(2,'0')}`);
  const total = ds.reduce((a, c) => a + c, 0);
  const lp = reduce(total);
  const bd = reduce(b.d);
  const attTot = sumD(b.m) + sumD(b.d);
  const att = reduce(attTot);
  const counts = Array(10).fill(0); ds.forEach(x => counts[x]++);
  const now = new Date().getFullYear();
  const years = [0,1,2,3].map(i => {
    const Y = now + i;
    const parts = [...digits(b.m), ...digits(b.d), ...digits(Y)];
    const s = parts.reduce((a, c) => a + c, 0);
    const r = reduce(s, false);
    return { Y, parts, s, r };
  });
  return { ds, total, lp, bd, att, attTot, counts, years };
}
const stepText = r => r.steps.join(' → ');

/* ---------- 介面 ---------- */
const CSS = `
#v-number .nm-top{display:grid;grid-template-columns:minmax(0,220px) minmax(0,1fr);gap:22px;align-items:center}
@media(max-width:640px){#v-number .nm-top{grid-template-columns:1fr;justify-items:center}#v-number .nm-top h3{text-align:center}}
#v-number .medal{width:100%;max-width:220px;display:block}
#v-number .calc{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:15px;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:10px 14px;overflow-wrap:anywhere;line-height:1.6}
#v-number .calc b{color:var(--gold)}
#v-number .nums{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr))}
#v-number .nbox{background:var(--panel);border:1px solid var(--line);border-radius:var(--r);padding:16px;display:grid;gap:6px;align-content:start}
#v-number .nbox .big{font-family:var(--serif);font-size:42px;line-height:1;color:var(--gold)}
#v-number .nbox.rose .big{color:var(--rose)}
#v-number .nbox.teal .big{color:var(--teal)}
#v-number .kw{display:flex;flex-wrap:wrap;gap:6px}
#v-number .grid9{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:240px}
#v-number .grid9 div{aspect-ratio:1;border:1px solid var(--line);border-radius:10px;display:grid;place-items:center;font-family:var(--serif);font-size:20px;background:var(--bg);position:relative}
#v-number .grid9 div.has{border-color:var(--gold);color:var(--gold);background:var(--panel2)}
#v-number .grid9 div.miss{color:#5d5185}
#v-number .grid9 small{position:absolute;right:6px;bottom:2px;font-size:12px;color:var(--rose);font-family:var(--sans)}
#v-number .yrs{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}
#v-number .yr{background:var(--panel);border:1px solid var(--line);border-radius:var(--r);padding:16px}
#v-number .yr.now{border-color:var(--rose);box-shadow:0 0 0 1px var(--rose) inset}
#v-number .yr .y{display:flex;align-items:baseline;gap:10px}
#v-number .yr .y b{font-family:var(--serif);font-size:34px;color:var(--rose);line-height:1}
#v-number .cycle{display:flex;gap:4px;margin:6px 0 10px}
#v-number .cycle i{flex:1;height:6px;border-radius:3px;background:var(--panel2)}
#v-number .cycle i.on{background:var(--rose)}
#v-number .pairs{display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:center}
#v-number .pairs .medal{width:130px}
#v-number .heart{font-size:34px;color:var(--rose)}
#v-number .stars{color:var(--gold);letter-spacing:3px;font-size:20px}
#v-number .foc{margin-top:4px}
`;

function medal(n, label, col = '#f2c879', id = 'm') {
  const big = String(n).length > 1 ? 74 : 96;
  const stars = Array.from({length: 12}, (_, i) => {
    const a = i * Math.PI / 6, r = 92;
    return `<circle cx="${(110 + r * Math.cos(a)).toFixed(1)}" cy="${(110 + r * Math.sin(a)).toFixed(1)}" r="${i % 3 ? 1.4 : 2.6}" fill="${col}"/>`;
  }).join('');
  return `<svg class="medal" viewBox="0 0 220 220" role="img" aria-label="${F.esc(label)} ${n}">
  <defs><radialGradient id="${id}g" cx="50%" cy="38%" r="65%"><stop offset="0" stop-color="#352a57"/><stop offset="1" stop-color="#160f26"/></radialGradient>
  <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${col}"/><stop offset=".5" stop-color="#fff3d6"/><stop offset="1" stop-color="${col}"/></linearGradient></defs>
  <circle cx="110" cy="110" r="104" fill="none" stroke="${col}" stroke-opacity=".25" stroke-dasharray="2 5"/>
  ${stars}
  <circle cx="110" cy="110" r="80" fill="url(#${id}g)" stroke="url(#${id}r)" stroke-width="4"/>
  <circle cx="110" cy="110" r="70" fill="none" stroke="${col}" stroke-opacity=".4"/>
  <text x="110" y="${110 + big * 0.34}" text-anchor="middle" font-family="Noto Serif TC,serif" font-weight="700" font-size="${big}" fill="${col}">${n}</text>
  <text x="110" y="166" text-anchor="middle" font-size="13" fill="#b8abd6" font-family="Noto Sans TC,sans-serif">${F.esc(label)}</text>
</svg>`;
}

let root, focus = F.store.get('number:focus', 'love');

function render(r) {
  root = r;
  if (!document.getElementById('nm-css')) { const s = document.createElement('style'); s.id = 'nm-css'; s.textContent = CSS; document.head.appendChild(s); }
  root.innerHTML = `<div class="head"><span class="tag">畢達哥拉斯數字學</span><h2>生命靈數</h2><p>由出生日期計出你嘅生命靈數、生日數、態度數同流年，睇你嘅性格、愛情模式同今年嘅主題。</p></div><div id="nm-body"></div>`;
  draw();
}

function draw() {
  const body = F.$('#nm-body', root);
  const b = F.birth('me');
  if (!b) { body.innerHTML = F.needProfile('me', '生命靈數'); return; }
  const c = calc(b), L = N[c.lp.n], B = N[c.bd.n] || N[base(c.bd.n)], A = N[c.att.n];
  const y0 = c.years[0], Y = YEAR[y0.r.n];
  const pb = F.birth('partner'); const pc = pb ? calc(pb) : null;
  const FOC = {love:'感情', work:'事業', all:'整體'};

  const lead = focus === 'work'
    ? `你係生命靈數 ${c.lp.n}「${L.name}」，事業上${L.work.split(/[：:。]/)[0].replace(/^適合/, '最適合')}；${y0.Y} 年係個人流年 ${y0.r.n}「${Y.t}」。`
    : focus === 'all'
    ? `你係生命靈數 ${c.lp.n}「${L.name}」，${y0.Y} 年行個人流年 ${y0.r.n}「${Y.t}」，重點係${Y.tip.replace(/。$/, '')}。`
    : `你係生命靈數 ${c.lp.n}「${L.name}」，${y0.Y} 年感情行「${Y.t}」年：${Y.tip.replace(/。$/, '')}。`;

  const missing = [1,2,3,4,5,6,7,8,9].filter(i => !c.counts[i]);
  const strong = [1,2,3,4,5,6,7,8,9].filter(i => c.counts[i] >= 3);
  const g9 = [3,6,9,2,5,8,1,4,7].map(i => `<div class="${c.counts[i] ? 'has' : 'miss'}">${i}${c.counts[i] > 1 ? `<small>×${c.counts[i]}</small>` : ''}</div>`).join('');

  let pairHtml = '', pairTxt = '';
  if (pc) {
    const a = base(c.lp.n), bb = base(pc.lp.n), key = [a, bb].sort((x, y) => x - y).join('-');
    const [score, txt] = PAIR[key];
    const same = GROUP[a] === GROUP[bb];
    const P = N[pc.lp.n];
    pairTxt = `配對：我 ${c.lp.n} × 對方 ${pc.lp.n}，${'★'.repeat(score)}${'☆'.repeat(5 - score)}。${txt}`;
    pairHtml = `<h3 class="sec-t">你同對方嘅靈數配對</h3>
    <div class="panel stack">
      <div class="pairs">${medal(c.lp.n, '我', '#f2c879', 'pa')}<span class="heart" aria-hidden="true">♥</span>${medal(pc.lp.n, '對方', '#ff8fa8', 'pb')}</div>
      <p class="note" style="text-align:center">${F.profileLine('partner')}<br>對方計算：${pc.ds.join('+')} = ${pc.total} → ${stepText(pc.lp).split(' → ').slice(1).join(' → ') || pc.lp.n}</p>
      <p style="text-align:center"><span class="stars" aria-label="${score} 分(滿分 5)">${'★'.repeat(score)}${'☆'.repeat(5 - score)}</span></p>
      <p><b class="hl">${GNAME[GROUP[a]]} × ${GNAME[GROUP[bb]]}</b>：${same ? '同一組數字，價值觀同節奏相近，好容易明白對方。' : '唔同組數字，節奏同價值觀有差異——差異可以係吸引，亦可以係磨擦。'}</p>
      <p>${txt}</p>
      <p><b>對方嘅愛情模式(${pc.lp.n}「${P.name}」)</b>：${P.love.how}</p>
      <p><b>對方需要嘅係</b>：${P.love.ideal}</p>
      <p><b>相處要留意</b>：你嘅盲點係——${L.love.pit.split('。')[0]}；對方嘅盲點係——${P.love.pit.split('。')[0]}。兩個人都知道自己嘅盲點，就唔容易重複同一種爭拗。</p>
    </div>`;
  } else {
    pairHtml = `<div class="panel row" style="justify-content:space-between"><p class="note" style="margin:0">填埋對方嘅出生日期，就可以睇你哋嘅靈數配對。</p><button class="btn ghost small" type="button" onclick="F.openProfile('partner')">填對方資料</button></div>`;
  }

  body.innerHTML = `
  <div class="panel row" style="justify-content:space-between"><span class="note">${F.profileLine('me')}</span><button class="btn ghost small" type="button" onclick="F.openProfile('me')">修改資料</button></div>
  <div class="chips foc" role="group" aria-label="想睇邊方面" style="margin-top:14px">${Object.entries(FOC).map(([k, v]) => `<button class="chip" type="button" data-f="${k}" aria-pressed="${k === focus}">${v}</button>`).join('')}</div>
  <div class="out">
    <div class="answer"><p class="lead">${F.esc(lead)}</p><p>${L.kw.map(k => `<span class="pill">${k}</span>`).join(' ')}</p></div>

    <div class="panel nm-top">
      ${medal(c.lp.n, '生命靈數', '#f2c879', 'ml')}
      <div class="stack">
        <h3>${c.lp.n} · ${L.name}${L.base ? ` <span class="pill">大師數，基礎係 ${L.base}</span>` : ''}</h3>
        <div class="calc" aria-label="計算步驟">${c.ds.join(' + ')} = <b>${c.total}</b>${c.lp.steps.length > 1 ? ' → ' + c.lp.steps.slice(1).map((s, i) => `${digits(c.lp.steps[i]).join(' + ')} = <b>${s}</b>`).join(' → ') : ''}</div>
        <p>${L.core}</p>
      </div>
    </div>

    <h3 class="sec-t">愛情模式</h3>
    <div class="grid">
      <div class="item"><h3 class="hl">你點樣愛人</h3><p>${L.love.how}</p></div>
      <div class="item"><h3 class="good">適合你嘅人</h3><p>${L.love.ideal}</p></div>
      <div class="item"><h3 class="bad">感情陷阱</h3><p>${L.love.pit}</p></div>
    </div>

    <h3 class="sec-t">另外兩個數字</h3>
    <div class="nums">
      <div class="nbox rose"><span class="note">生日數</span><span class="big">${c.bd.n}</span><div class="calc">${b.d}${c.bd.steps.length > 1 ? ' → ' + c.bd.steps.slice(1).join(' → ') : ''}</div><p>${B.bday}</p></div>
      <div class="nbox teal"><span class="note">態度數(第一印象)</span><span class="big">${c.att.n}</span><div class="calc">${digits(b.m).join('+')} + ${digits(b.d).join('+')} = ${c.attTot}${c.att.steps.length > 1 ? ' → ' + c.att.steps.slice(1).join(' → ') : ''}</div><p>${A.attitude}</p></div>
      <div class="nbox"><span class="note">九宮格(出生日期數字)</span><div class="grid9" aria-label="九宮格">${g9}</div></div>
    </div>
    <div class="item"><h3>九宮格解讀</h3>
      ${strong.length ? `<p><b class="hl">特別強：</b>${strong.map(i => `${i}(出現 ${c.counts[i]} 次)— ${STRONG[i]}`).join(';')}。</p>` : ''}
      ${missing.length ? missing.map(i => `<p>${MISS[i]}</p>`).join('') : '<p>1 至 9 全部齊，各方面能力都比較平均。</p>'}
      <p class="note">缺數唔係缺點，而係「要後天練習」嘅範疇。0 唔計入九宮格。</p>
    </div>

    <h3 class="sec-t">事業同人生課題</h3>
    <div class="grid2">
      <div class="item"><h3>事業方向</h3><p>${L.work}</p></div>
      <div class="item"><h3>人生課題</h3><p>${L.lesson}</p></div>
    </div>

    <h3 class="sec-t">個人流年</h3>
    <p class="note">流年 = 出生月 + 出生日 + 該年份，逐位加埋再縮到 1–9。九年一個循環。</p>
    <div class="yrs">${c.years.map((y, i) => { const T = YEAR[y.r.n]; return `
      <div class="yr${i ? '' : ' now'}">
        <div class="y"><b>${y.r.n}</b><span><span class="tag">${y.Y} 年${i ? '' : '(今年)'}</span><br><span>${T.t}</span></span></div>
        <div class="cycle" aria-hidden="true">${[1,2,3,4,5,6,7,8,9].map(k => `<i class="${k <= y.r.n ? 'on' : ''}"></i>`).join('')}</div>
        <div class="calc" style="font-size:13px">${y.parts.join('+')} = ${y.s}${y.r.steps.length > 1 ? ' → ' + y.r.steps.slice(1).join(' → ') : ''}</div>
        <p style="margin-top:8px">${T.d}</p>
        <p><b class="hl">感情：</b>${T.love}</p>
      </div>`; }).join('')}</div>

    ${pairHtml}

    <h3 class="sec-t">關鍵重點</h3>
    <div class="item"><p>你嘅核心係「${L.kw.join('、')}」。今年流年 ${y0.r.n}(${Y.t})${[2, 3, 6].includes(y0.r.n) ? '對感情特別有利' : [7, 9].includes(y0.r.n) ? '感情偏向沉澱同整理' : '感情要配合現實步伐'}；你最要留意嘅係：${L.love.pit.split('。')[0]}。</p></div>

    <h3 class="sec-t">建議</h3>
    <div class="item"><ul style="margin:0;padding-inline-start:1.2em">
      <li>${Y.tip}</li>
      <li>${L.lesson}</li>
      <li>感情上：${focus === 'work' ? '事業再忙都要預留固定時間俾身邊人。' : L.love.ideal.replace(/^適合/, '留意身邊')}</li>
      ${missing.length ? `<li>練習補足缺 ${missing.join('、')} 嘅範疇，唔使完美，有意識就夠。</li>` : ''}
    </ul></div>
    <div class="row" id="nm-ai"></div>
    <p class="note">生命靈數係反思工具，唔係命定。數字講嘅係傾向，點樣用由你決定。</p>
  </div>`;

  F.$$('.foc .chip', body).forEach(ch => ch.onclick = () => { focus = ch.dataset.f; F.store.set('number:focus', focus); draw(); });

  const summary = `生命靈數 ${c.lp.n}(${L.name})、生日數 ${c.bd.n}、態度數 ${c.att.n}；${y0.Y} 年個人流年 ${y0.r.n}(${Y.t})。${pc ? '\n' + pairTxt : ''}`;
  const aiBody = `出生日期：${b.dateStr}
生命靈數：${c.ds.join('+')}=${c.total} → ${c.lp.n}(${L.name}：${L.kw.join('、')})
生日數：${c.bd.n}；態度數：${c.att.n}
九宮格缺數：${missing.join('、') || '冇'}
流年：${c.years.map(y => `${y.Y}年=${y.r.n}(${YEAR[y.r.n].t})`).join(';')}
${pc ? `對方生命靈數：${pc.lp.n}(${N[pc.lp.n].name})；${pairTxt}` : ''}`;
  F.$('#nm-ai', body).appendChild(F.aiButton(() => F.aiPrompt({ method: '生命靈數', question: focus === 'love' ? '我嘅感情模式同今年感情運' : focus === 'work' ? '我嘅事業方向' : '我嘅整體運勢', context: F.profileLine('me').replace(/<[^>]+>/g, ''), body: aiBody })));

  const key = `${b.dateStr}|${pb ? pb.dateStr : ''}|${y0.Y}`;
  if (F.store.get('number:last', '') !== key) {
    F.store.set('number:last', key);
    F.history.add({ method: '生命靈數', title: `生命靈數 ${c.lp.n} · ${y0.Y} 流年 ${y0.r.n}`, summary });
  }
}

F.register({
  id: 'number', name: '生命靈數',
  desc: '由出生日期計數字，睇性格、愛情模式同今年流年。',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#251d3e" stroke="#f2c879" stroke-width="2"/><circle cx="24" cy="24" r="15" fill="none" stroke="#b8abd6" stroke-dasharray="1.5 3"/><text x="24" y="31" text-anchor="middle" font-family="Noto Serif TC,serif" font-weight="700" font-size="20" fill="#f2c879">6</text><circle cx="38" cy="10" r="2.5" fill="#ff8fa8"/></svg>',
  render,
  onShow() { if (root) draw(); }
});
F.onProfile(() => { if (root) draw(); });
})();
