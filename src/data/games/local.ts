/**
 * Pages in the languages of the places each game comes from or is best loved.
 * Each entry becomes its own URL, /games/<slug>/<lang>/, linked to the English
 * page with hreflang. The text is written for that language, not a copy of the
 * English page, and must stay accurate to how the game behaves.
 */
export type LocalLang = 'hi' | 'ne' | 'zh' | 'ja' | 'tr' | 'fa' | 'es' | 'ar';

export interface LocalPage {
  lang: LocalLang;
  /** The game's own name in this language. */
  name: string;
  /** Leads the <title>. */
  search: string;
  /** Meta description and opening line. */
  summary: string;
  intro: string;
  how: string[];
  tips: string[];
  faq: { q: string; a: string }[];
}

export interface PlayerLabels {
  play: string;
  focus: string;
  fullscreen: string;
  reload: string;
  open: string;
  favorite: string;
  saved: string;
  exit: string;
  loading: string;
}

export interface LangInfo {
  label: string;
  dir: 'ltr' | 'rtl';
  locale: string;
  how: string;
  tips: string;
  faq: string;
  /** Buttons around the game. The text inside games lives in public/games/_shared/lang-<lang>.js. */
  ui: PlayerLabels;
  english: string;
  more: string;
}

export const langs: Record<LocalLang, LangInfo> = {
  hi: { label: 'हिन्दी', dir: 'ltr', locale: 'hi_IN', how: 'कैसे खेलें', tips: 'काम के सुझाव', faq: 'सवाल और जवाब', ui: { play: 'खेलें', focus: 'फ़ोकस', fullscreen: 'पूरी स्क्रीन', reload: 'फिर से लोड करें', open: 'अलग खोलें', favorite: 'पसंदीदा', saved: 'सहेजा गया', exit: 'बाहर', loading: 'गेम खुल रहा है' }, english: 'यह पेज अंग्रेज़ी में देखें', more: 'और गेम' },
  ne: { label: 'नेपाली', dir: 'ltr', locale: 'ne_NP', how: 'कसरी खेल्ने', tips: 'उपयोगी सुझाव', faq: 'प्रश्न र उत्तर', ui: { play: 'खेल्नुहोस्', focus: 'फोकस', fullscreen: 'पूरा स्क्रिन', reload: 'फेरि लोड गर्नुहोस्', open: 'छुट्टै खोल्नुहोस्', favorite: 'मनपर्ने', saved: 'सुरक्षित', exit: 'बाहिर', loading: 'खेल खुल्दै छ' }, english: 'यो पृष्ठ अंग्रेजीमा हेर्नुहोस्', more: 'अरू खेलहरू' },
  zh: { label: '中文', dir: 'ltr', locale: 'zh_CN', how: '玩法', tips: '技巧', faq: '常见问题', ui: { play: '开始游戏', focus: '专注模式', fullscreen: '全屏', reload: '重新加载', open: '单独打开', favorite: '收藏', saved: '已收藏', exit: '退出', loading: '游戏加载中' }, english: '查看英文页面', more: '更多游戏' },
  ja: { label: '日本語', dir: 'ltr', locale: 'ja_JP', how: '遊び方', tips: 'コツ', faq: 'よくある質問', ui: { play: 'プレイ', focus: '集中モード', fullscreen: '全画面', reload: '再読み込み', open: '別タブで開く', favorite: 'お気に入り', saved: '保存済み', exit: '終了', loading: 'ゲームを読み込み中' }, english: '英語版のページを見る', more: 'ほかのゲーム' },
  tr: { label: 'Türkçe', dir: 'ltr', locale: 'tr_TR', how: 'Nasıl oynanır', tips: 'İpuçları', faq: 'Sorular', ui: { play: 'Oyna', focus: 'Odak', fullscreen: 'Tam ekran', reload: 'Yeniden yükle', open: 'Ayrı aç', favorite: 'Favorilere ekle', saved: 'Kaydedildi', exit: 'Çık', loading: 'Oyun yükleniyor' }, english: 'Bu sayfayı İngilizce gör', more: 'Diğer oyunlar' },
  fa: { label: 'فارسی', dir: 'rtl', locale: 'fa_IR', how: 'روش بازی', tips: 'نکته‌ها', faq: 'پرسش‌ها', ui: { play: 'شروع بازی', focus: 'تمرکز', fullscreen: 'تمام‌صفحه', reload: 'بارگذاری دوباره', open: 'باز کردن جداگانه', favorite: 'علاقه‌مندی', saved: 'ذخیره شد', exit: 'خروج', loading: 'بازی بارگذاری می‌شود' }, english: 'دیدن این صفحه به انگلیسی', more: 'بازی‌های دیگر' },
  es: { label: 'Español', dir: 'ltr', locale: 'es_ES', how: 'Cómo se juega', tips: 'Consejos', faq: 'Preguntas', ui: { play: 'Jugar', focus: 'Concentración', fullscreen: 'Pantalla completa', reload: 'Recargar', open: 'Abrir aparte', favorite: 'Favorito', saved: 'Guardado', exit: 'Salir', loading: 'Cargando el juego' }, english: 'Ver esta página en inglés', more: 'Más juegos' },
  ar: { label: 'العربية', dir: 'rtl', locale: 'ar_AR', how: 'طريقة اللعب', tips: 'نصائح', faq: 'أسئلة وأجوبة', ui: { play: 'العب الآن', focus: 'وضع التركيز', fullscreen: 'ملء الشاشة', reload: 'إعادة التحميل', open: 'فتح منفصل', favorite: 'المفضلة', saved: 'تم الحفظ', exit: 'خروج', loading: 'جارٍ تحميل اللعبة' }, english: 'عرض هذه الصفحة بالإنجليزية', more: 'ألعاب أخرى' },
};

/** Names a game goes by elsewhere: shown on its page, matched by site search and listed as alternateName. */
export const otherNames: Record<string, [name: string, language: string][]> = {
  carrom: [['कैरम', 'Hindi'], ['ক্যারম', 'Bengali'], ['கேரம்', 'Tamil'], ['کیرم', 'Urdu']],
  ludo: [['लूडो', 'Hindi'], ['লুডু', 'Bengali'], ['لوڈو', 'Urdu'], ['Parchís', 'Spanish relative']],
  'snakes-and-ladders': [['साँप सीढ़ी', 'Hindi'], ['সাপ লুডু', 'Bengali'], ['பரமபதம்', 'Tamil'], ['Moksha Patam', 'historic name']],
  'call-break': [['कलब्रेक', 'Nepali'], ['कॉल ब्रेक', 'Hindi'], ['কল ব্রেক', 'Bengali'], ['Lakdi', 'regional name']],
  chess: [['शतरंज', 'Hindi'], ['Ajedrez', 'Spanish'], ['شطرنج', 'Persian'], ['Satranç', 'Turkish']],
  'mahjong-solitaire': [['麻将连连看', 'Chinese'], ['麻雀ソリティア', 'Japanese'], ['Shanghai solitaire', 'common name']],
  gomoku: [['五目並べ', 'Japanese'], ['五子棋', 'Chinese'], ['오목', 'Korean'], ['Cờ caro', 'Vietnamese']],
  sudoku: [['数独', 'Japanese'], ['ナンプレ', 'Japanese']],
  reversi: [['リバーシ', 'Japanese'], ['黑白棋', 'Chinese']],
  backgammon: [['Tavla', 'Turkish'], ['تخته نرد', 'Persian'], ['طاولة الزهر', 'Arabic'], ['Τάβλι', 'Greek']],
  dominoes: [['Dominó', 'Spanish'], ['Домино', 'Russian'], ['ドミノ', 'Japanese']],
  mancala: [['منقلة', 'Arabic'], ['Bao', 'Swahili relative'], ['Oware', 'Akan relative'], ['Congkak', 'Malay relative']],
  '8-ball-pool': [['Billar bola 8', 'Spanish'], ['8 बॉल पूल', 'Hindi'], ['Bilardo', 'Turkish']],
};

const p = (lang: LocalLang, name: string, search: string, summary: string, intro: string, how: string[], tips: string[], ...faq: [string, string][]): LocalPage => ({ lang, name, search, summary, intro, how, tips, faq: faq.map(([q, a]) => ({ q, a })) });

export const localPages: Record<string, LocalPage[]> = {
  carrom: [
    p('hi', 'कैरम', 'कैरम गेम ऑनलाइन: कंप्यूटर या दोस्त के साथ खेलें',
      'कैरम बोर्ड ऑनलाइन मुफ़्त खेलें। कंप्यूटर के तीन स्तर या एक ही स्क्रीन पर दो खिलाड़ी। न डाउनलोड, न खाता।',
      'कैरम भारत और पूरे दक्षिण एशिया के घरों का सबसे प्यारा खेल है। यहाँ लकड़ी का चमकता बोर्ड है, और हर गोटी की टक्कर और उछाल असली भौतिकी से चलती है। स्ट्राइकर को बेसलाइन पर सरकाएँ, निशाना लगाएँ और शॉट खेलें।',
      ['स्ट्राइकर को अपनी बेसलाइन पर सरकाएँ।', 'निशाना लगाने के लिए बोर्ड पर टैप करें या उँगली खींचें।', 'पावर बार खींचें और छोड़ दें।', 'अपनी नौ गोटियाँ पॉकेट करें। लाल रानी लेने के बाद उसी शॉट में या अगले शॉट में अपनी एक गोटी डालकर उसे कवर करें।'],
      ['पहले वे गोटियाँ लें जो पॉकेट के पास हैं।', 'रानी तब लें जब कवर करने के लिए कोई आसान गोटी बची हो।', 'हर शॉट में पूरी ताकत न लगाएँ; हल्का शॉट ज़्यादा सटीक होता है।'],
      ['क्या कैरम कंप्यूटर के साथ खेल सकते हैं?', 'हाँ। आसान, मध्यम और कठिन, तीन स्तर हैं। आप सफ़ेद गोटियों से खेलते हैं और पहला शॉट आपका होता है।'],
      ['स्ट्राइकर पॉकेट में चला जाए तो क्या होगा?', 'यह फ़ाउल है। आपकी बारी ख़त्म होती है और आपकी एक गोटी बोर्ड पर वापस आती है।'],
      ['क्या दो लोग साथ खेल सकते हैं?', 'हाँ, एक ही फ़ोन या कंप्यूटर पर बारी-बारी से। अजनबियों के साथ ऑनलाइन खेल नहीं है।']),
  ],
  ludo: [
    p('hi', 'लूडो', 'लूडो गेम ऑनलाइन: कंप्यूटर या 2 से 4 खिलाड़ी',
      'लूडो ऑनलाइन मुफ़्त खेलें। कंप्यूटर के साथ या एक ही फ़ोन पर दो, तीन या चार लोग। न डाउनलोड, न खाता।',
      'लूडो की जड़ें भारत के पुराने खेल पचीसी में हैं। यहाँ लकड़ी का सुंदर बोर्ड, घूमता हुआ 3D पासा और एक-एक घर कूदती गोटियाँ हैं। बीच में छोड़ें तो खेल सुरक्षित रहता है और बाद में वहीं से शुरू होता है।',
      ['पासा फेंकने के लिए उस पर टैप करें। छह आने पर गोटी घर से बाहर निकलती है।', 'चमकती हुई गोटी पर टैप करके उसे चलाएँ।', 'दूसरे की गोटी पर पहुँचें तो वह वापस घर जाती है; सितारे वाले घर सुरक्षित हैं।', 'सही गिनती से चारों गोटियाँ बीच में पहुँचाने वाला पहला खिलाड़ी जीतता है।'],
      ['एक ही गोटी पर भरोसा न करें, दूसरी भी जल्दी निकालें।', 'जहाँ हो सके गोटी को सितारे वाले घर पर रोकें।'],
      ['छह आने पर दोबारा बारी मिलती है?', 'हाँ। छह आने, गोटी काटने या गोटी घर पहुँचाने पर फिर से पासा मिलता है। लगातार तीन छह आने पर बारी चली जाती है।'],
      ['क्या पासा निष्पक्ष है?', 'हाँ। हर संख्या की संभावना बराबर है, चाहे आप खेलें या कंप्यूटर।']),
  ],
  'snakes-and-ladders': [
    p('hi', 'साँप सीढ़ी', 'साँप सीढ़ी गेम ऑनलाइन: 1 से 4 खिलाड़ी',
      'साँप सीढ़ी ऑनलाइन मुफ़्त खेलें। कंप्यूटर के साथ या परिवार के साथ एक ही स्क्रीन पर। न डाउनलोड, न खाता।',
      'साँप सीढ़ी का जन्म भारत में हुआ, जहाँ इसे मोक्षपट कहा जाता था: सीढ़ियाँ अच्छे कर्म थीं और साँप बुरे। इस रंगीन बोर्ड पर गोटियाँ एक-एक खाना कूदती हैं, सीढ़ी चढ़ती हैं और साँप पर फिसलती हैं।',
      ['पासे पर टैप करें, गोटी अपने आप चलेगी।', 'सीढ़ी के नीचे पहुँचें तो ऊपर चढ़ें।', 'साँप के मुँह पर पहुँचें तो पूँछ तक नीचे आएँ।', 'छह आने पर फिर से पासा फेंकें। ठीक 100 पर पहुँचने वाला पहला खिलाड़ी जीतता है।'],
      ['आगे निकले खिलाड़ी को भी ठीक संख्या चाहिए, इसलिए आख़िर तक उम्मीद रखें।', 'बच्चों के साथ हर चाल पर ज़ोर से गिनें; गिनती सीखने का यह मज़ेदार तरीका है।'],
      ['कितने लोग खेल सकते हैं?', 'एक से चार। अकेले हों तो एक या तीन कंप्यूटर खिलाड़ियों के साथ खेलें।'],
      ['जीतने के लिए ठीक संख्या चाहिए?', 'हाँ। अगर पासा 100 से आगे ले जाए तो गोटी वहीं रुकी रहती है।']),
  ],
  'call-break': [
    p('ne', 'कलब्रेक', 'कलब्रेक तास खेल अनलाइन: निःशुल्क खेल्नुहोस्',
      'कलब्रेक अनलाइन निःशुल्क खेल्नुहोस्। तीन कम्प्युटर खेलाडीसँग पाँच राउन्ड। न डाउनलोड, न खाता, न पैसा।',
      'दसैँ-तिहारमा होस् वा साथीभाइको जमघटमा, कलब्रेक नेपालको सबैभन्दा मन पराइने तास खेलमध्ये एक हो। हुकुम सधैँ तुरुप हुन्छ। आफूले कति हात जित्ने हो बोल्नुहोस् र त्यति जितेर देखाउनुहोस्।',
      ['तास हेरेर कति हात जित्नुहुन्छ, बोल्नुहोस्।', 'चलेकै रङको तास खेल्नुहोस्, र सकिन्छ भने ठूलो तास फाल्नुहोस्।', 'त्यो रङ छैन भने हुकुमले काट्नुहोस्।', 'बोलेजति हात जिते अङ्क पाइन्छ, नजिते त्यति नै अङ्क घट्छ।'],
      ['बोल्नुअघि एक्का, बादशाह र हुकुमको सङ्ख्या गन्नुहोस्।', 'बढी हातको मूल्य ०.१ मात्र हो, त्यसैले पहिले बोल पूरा गर्नुहोस्।'],
      ['अङ्क कसरी गनिन्छ?', 'चार बोलेर छ हात जिते ४.२ अङ्क हुन्छ। चार बोलेर तीन मात्र जिते ४ अङ्क घट्छ। पाँच राउन्डपछि सबैभन्दा धेरै अङ्क हुने जित्छ।'],
      ['यसमा पैसा लाग्छ?', 'लाग्दैन। बाजी छैन र किन्नुपर्ने केही पनि छैन।']),
    p('hi', 'कॉल ब्रेक', 'कॉल ब्रेक ताश गेम ऑनलाइन: मुफ़्त खेलें',
      'कॉल ब्रेक ऑनलाइन मुफ़्त खेलें। तीन कंप्यूटर खिलाड़ियों के साथ पाँच राउंड। न डाउनलोड, न खाता, न पैसे की बाज़ी।',
      'कॉल ब्रेक भारत और नेपाल का लोकप्रिय ताश का खेल है, जिसमें हुकुम हमेशा तुरुप होता है। पत्ते देखकर बताइए कि कितने हाथ जीतेंगे, फिर उतने हाथ जीतकर दिखाइए।',
      ['पत्ते देखकर अपनी बोली लगाएँ।', 'जो रंग चला है उसी का पत्ता खेलें, और हो सके तो बड़ा पत्ता डालें।', 'वह रंग न हो तो हुकुम से काटें।', 'बोली पूरी होने पर अंक मिलते हैं, नहीं तो उतने ही अंक कटते हैं।'],
      ['बोली से पहले इक्के, बादशाह और हुकुम गिनें।', 'अतिरिक्त हाथ केवल 0.1 का होता है, इसलिए पहले बोली पूरी करें।'],
      ['अंक कैसे गिने जाते हैं?', 'चार बोलकर छह हाथ जीते तो 4.2 अंक मिलते हैं। चार बोलकर तीन जीते तो 4 अंक कटते हैं। पाँच राउंड के बाद सबसे ज़्यादा अंक वाला जीतता है।'],
      ['क्या इसमें पैसे लगते हैं?', 'नहीं। न कोई बाज़ी है और न कुछ ख़रीदना पड़ता है।']),
  ],
  chess: [
    p('hi', 'शतरंज', 'शतरंज ऑनलाइन: कंप्यूटर या दोस्त के साथ खेलें',
      'शतरंज ऑनलाइन मुफ़्त खेलें। कंप्यूटर के तीन स्तर या एक ही स्क्रीन पर दो खिलाड़ी। न डाउनलोड, न खाता।',
      'शतरंज की शुरुआत भारत के प्राचीन खेल चतुरंग से मानी जाती है। यहाँ कैसलिंग, एन पासां, प्यादे की तरक्की और ड्रॉ के सभी नियम मौजूद हैं। चाल चलने की जगहें दिखाई जाती हैं और चाल वापस भी ली जा सकती है।',
      ['किसी मोहरे पर टैप करें, उसकी सही चालें दिखेंगी।', 'जिस खाने पर जाना है उस पर टैप करें।', 'सामने वाले राजा को शह और मात देकर जीतें।'],
      ['शुरू में घोड़े और ऊँट बाहर निकालें।', 'राजा को जल्दी कैसलिंग करके सुरक्षित करें।', 'हर चाल से पहले देखें कि सामने वाले की पिछली चाल से क्या ख़तरा बना है।'],
      ['क्या शुरुआती लोग खेल सकते हैं?', 'हाँ। आसान स्तर से शुरू करें। सही चालें बोर्ड पर दिखती हैं।'],
      ['क्या दो लोग साथ खेल सकते हैं?', 'हाँ, एक ही स्क्रीन पर बारी-बारी से।']),
  ],
  'mahjong-solitaire': [
    p('zh', '麻将连连看', '麻将连连看在线玩：免费麻将配对消除游戏',
      '免费在线玩麻将连连看，无需下载或注册。144张手绘麻将牌，三种布局，每一局都保证有解，手机和电脑都能玩。',
      '用熟悉的麻将牌玩的单人配对游戏：筒、条、万、风牌、箭牌和花牌一应俱全。共有龟形、桥形和适合手机的塔形三种布局。每一局发牌时都留有完整的解法，还可以提示、撤销和重新洗牌。',
      ['点选两张相同的牌即可消除。', '上面没有压着别的牌，并且左侧或右侧至少有一边空着的牌才能选。', '任意两张花牌可以配对，任意两张季节牌也可以配对。', '消除全部144张牌即获胜。'],
      ['优先消除最长的横排和最高的牌堆。', '同时有三张相同的牌可选时，先消除能露出更多新牌的两张。'],
      ['每一局都能通关吗？', '每一局至少有一种完整解法。但消除顺序不当仍可能卡住，这时可以撤销或洗牌。'],
      ['这和四人麻将一样吗？', '不一样。牌面相同，但这是一个人玩的配对解谜游戏，不涉及任何赌博。']),
  ],
  gomoku: [
    p('ja', '五目並べ', '五目並べオンライン：無料でコンピューターと対戦',
      '五目並べをブラウザで無料プレイ。コンピューターは3段階の強さ、1台の端末で2人対戦も可能。ダウンロードも登録も不要です。',
      '碁盤と碁石で遊ぶ日本の定番ゲームです。15×15の木目の盤に黒と白の石を交互に置き、先に5つ並べた方の勝ち。ルールはすぐに覚えられますが、読み合いは奥が深く、強いコンピューターは数手先まで読んできます。',
      ['黒が先手です。線の交点をタップして石を置きます。', '置いた石は動かせません。', '縦、横、斜めのいずれかに5つ以上並べれば勝ちです。'],
      ['相手の「三」は両端が空いていたらすぐに止めましょう。', '一手で二つの狙いを作ると、相手は片方しか防げません。', '序盤は中央付近に置くと、どの方向にも伸ばせます。'],
      ['禁じ手はありますか？', 'ありません。三三や四四も打てる自由なルールで、6つ以上並んでも勝ちです。'],
      ['2人で遊べますか？', 'はい。「2人で対戦」を選ぶと、1つの画面で交互に打てます。']),
    p('zh', '五子棋', '五子棋在线对战：免费人机对弈或双人同屏',
      '免费在线玩五子棋，无需下载或注册。电脑对手有三种难度，也可以两个人在同一屏幕上对弈，手机和电脑都能玩。',
      '五子棋规则简单，变化却很多。在15×15的木纹棋盘上，黑白双方轮流落子，先连成五子者获胜。困难级别的电脑会向前推算好几步。',
      ['黑棋先行，点击交叉点落子。', '棋子落下后不能移动。', '横、竖、斜任意方向先连成五子或更多即获胜。'],
      ['对手出现两端都空的“活三”时要马上防守。', '争取一步棋同时形成两个威胁。', '开局尽量靠近棋盘中心。'],
      ['有禁手规则吗？', '没有。这里采用无禁手规则，黑白双方都可以走双三、双四和长连。'],
      ['可以两个人玩吗？', '可以。选择“双人对战”，在同一屏幕上轮流落子。']),
  ],
  sudoku: [
    p('ja', '数独', '数独（ナンプレ）無料オンライン：初級・中級・上級',
      '数独をブラウザで無料プレイ。初級、中級、上級と日替わり問題があり、どの問題も答えは1つだけ。登録もダウンロードも不要です。',
      '「数独」という名前は日本で生まれ、世界中に広まりました。ここでは問題をその場で作り、答えが必ず1つになることを確かめてから出題します。メモ機能と「元に戻す」があるので、じっくり考えられます。',
      ['縦の列、横の列、3×3のブロックに1から9を1つずつ入れます。', '候補はメモとして小さく書き込めます。', '間違った数字は赤で表示されます。'],
      ['ほとんど埋まっている列やブロックから始めましょう。', '1つの数字を選び、盤面全体で入る場所を探すのも有効です。'],
      ['日替わり問題とは？', '日付から作られる中級の問題です。同じ日には誰でも同じ問題に挑戦できます。'],
      ['スマートフォンでも遊べますか？', 'はい。ブラウザだけで遊べます。']),
  ],
  reversi: [
    p('ja', 'リバーシ', 'リバーシ無料オンライン：コンピューターや友達と対戦',
      'リバーシをブラウザで無料プレイ。コンピューターとの対戦も、1台の端末での2人対戦もできます。ダウンロードも登録も不要です。',
      '8×8の盤で石をはさんで裏返す、日本でもおなじみのゲームです。最後に自分の色が多い方の勝ち。終盤の一手で形勢が大きく入れ替わるのが魅力です。',
      ['相手の石をはさめるマスに石を置きます。', 'はさんだ石はすべて自分の色に変わります。', '置ける場所がないときはパスになります。', '最後に石の多い方が勝ちです。'],
      ['角は裏返されないので、できるだけ取りましょう。', '角のとなりのマスは、角を取られるきっかけになるので注意しましょう。', '序盤は石を取りすぎない方が、打てる場所を多く残せます。'],
      ['2人で遊べますか？', 'はい。1つの画面で交互に打てます。'],
      ['無料ですか？', 'はい。登録も課金もありません。']),
  ],
  backgammon: [
    p('tr', 'Tavla', 'Tavla Oyna: Bilgisayara Karşı veya 2 Kişilik',
      'Ücretsiz online tavla oyna. Üç seviyeli bilgisayar rakip veya aynı ekranda iki kişi. İndirme ve üyelik yok.',
      'Kahvehanelerin ve aile sofralarının vazgeçilmez oyunu tavla, işlemeli ahşap bir tahtada ve yuvarlanan 3D zarlarla burada. Oynayabileceğin haneler işaretlenir, sıranı bitirmeden hamleni geri alabilirsin.',
      ['Zarlara dokun, sonra bir pula ve işaretli bir haneye dokun.', 'Beyaz pullar 24. haneden 1. haneye doğru ilerler.', 'Tek kalan rakip pulun üzerine gelirsen onu kırarsın.', 'On beş pulun hepsini son altı haneye getir ve rakibinden önce topla.'],
      ['Pullarını ikişerli tutarak kapı yap; kapılar kırılamaz.', 'Yarışta öndeysen eve kaç, gerideysen rakibin evinde bir kapı tut.'],
      ['Mars var mı?', 'Var. Rakip hiç pul toplayamadan biten oyun 2 puan sayılır. Rakibin barda ya da senin evinde pulu kaldıysa 3 puan sayılır.'],
      ['Çift zar kaç kez oynanır?', 'Dört kez. Örneğin düşeş gelirse dört tane altı oynarsın.'],
      ['Kurallar kahvehane tavlasıyla aynı mı?', 'Uluslararası kurallar kullanılır. Bazı yerel kurallar farklı olabilir; katlama zarı yoktur.']),
    p('fa', 'تخته نرد', 'بازی تخته نرد آنلاین: با کامپیوتر یا دو نفره',
      'تخته نرد آنلاین و رایگان بازی کنید. حریف کامپیوتری در سه سطح یا دو نفر روی یک صفحه، بدون دانلود و بدون ثبت‌نام.',
      'تخته نرد از کهن‌ترین بازی‌های ایران است و هنوز در خانه‌ها و قهوه‌خانه‌ها محبوب است. اینجا با تخته‌ای چوبی و تاس‌های سه‌بعدی بازی می‌کنید. خانه‌های مجاز نشان داده می‌شوند و تا پیش از پایان نوبت می‌توانید حرکت را برگردانید.',
      ['تاس بریزید، سپس یک مهره و یکی از خانه‌های روشن را انتخاب کنید.', 'مهره‌های سفید از خانهٔ ۲۴ به سوی خانهٔ ۱ حرکت می‌کنند.', 'اگر روی مهرهٔ تنهای حریف بروید، آن را می‌زنید.', 'هر پانزده مهره را به شش خانهٔ آخر بیاورید و زودتر از حریف بیرون ببرید.'],
      ['دو مهره یا بیشتر در یک خانه زده نمی‌شوند.', 'وقتی جلو هستید سریع به خانه برگردید؛ وقتی عقب هستید یک خانه را در زمین حریف نگه دارید.'],
      ['مارس حساب می‌شود؟', 'بله. اگر حریف هیچ مهره‌ای بیرون نبرده باشد، برد ۲ امتیاز دارد.'],
      ['جفت چند بار بازی می‌شود؟', 'چهار بار. مثلاً با جفت شش، چهار حرکت شش‌تایی دارید.']),
  ],
  dominoes: [
    p('es', 'Dominó', 'Dominó Online Gratis: Juega contra el Ordenador',
      'Juega al dominó online gratis, sin descargas ni registro. Partidas con robo o a bloqueo, contra uno o tres rivales del ordenador.',
      'El dominó es sobremesa, plaza y tarde entre amigos en España y en toda Latinoamérica. Aquí juegas con el doble seis clásico sobre un tapete, con las fichas en cadena y los puntos sumando ronda a ronda hasta llegar a 100.',
      ['Toca una ficha iluminada para colocarla en un extremo que coincida.', 'Si encaja en los dos extremos, elige dónde ponerla.', 'En la partida con robo, toma fichas del pozo cuando no puedas jugar. A bloqueo, pasas.', 'Quien se queda sin fichas suma los puntos de las manos rivales.'],
      ['Suelta pronto las fichas dobles: encajan en menos sitios.', 'Fíjate en qué número hace pasar o robar a tu rival y vuelve a dejarlo en la mesa.'],
      ['¿Qué pasa si se cierra el juego?', 'Gana la mano con menos puntos y suma la diferencia. Si hay empate, nadie puntúa.'],
      ['¿Se juega por parejas?', 'No. En la mesa de cuatro cada uno juega por su cuenta.'],
      ['¿Puedo jugar en el móvil?', 'Sí. La cadena se dobla en los bordes y siempre cabe en la pantalla.']),
  ],
  mancala: [
    p('ar', 'منقلة', 'لعبة منقلة أونلاين مجانًا: ضد الكمبيوتر أو صديق',
      'العب المنقلة مجانًا من المتصفح ضد الكمبيوتر بثلاثة مستويات، أو مع صديق على الشاشة نفسها. بدون تحميل وبدون تسجيل.',
      'المنقلة من أقدم ألعاب الألواح، واسمها من الفعل العربي «نَقَل»، لأن اللاعب ينقل الحبات من حفرة إلى أخرى. هنا تلعب على لوح خشبي منحوت بحبات زجاجية ملونة، وتشاهد كل حبة وهي تسقط في مكانها.',
      ['اضغط على إحدى حفرك لتوزيع حباتها واحدة واحدة.', 'إذا وقعت آخر حبة في مخزنك تلعب مرة أخرى.', 'إذا وقعت آخر حبة في حفرة فارغة من حفرك تأخذها مع حبات الحفرة المقابلة.', 'عندما تفرغ إحدى الجهتين يفوز صاحب أكبر عدد من الحبات.'],
      ['ابدأ بالحفرة الثالثة: آخر حبة فيها تصل إلى مخزنك فتلعب مرة أخرى.', 'ابحث عن نقلة تنتهي في حفرة فارغة لديك.'],
      ['أي قواعد تستخدم اللعبة؟', 'قواعد «كالاه» المعروفة: ست حفر لكل لاعب وأربع حبات في كل حفرة. توجد قواعد محلية أخرى تختلف عنها.'],
      ['هل يمكن أن يلعب شخصان؟', 'نعم، بالتناوب على الشاشة نفسها.']),
  ],
};

export const getLocal = (slug: string, lang: string | undefined): LocalPage | undefined => localPages[slug]?.find((l) => l.lang === lang);
