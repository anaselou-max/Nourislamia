// Messages d'urgence dans les vingt langues, écrits par IA, sans relecture humaine. Numéros : seulement ceux d'une source officielle nommée. Un module, pour être toujours embarqué avec le serveur.
export default {
 "note": "Écrit par IA, sans relecture humaine. Aucun numéro sans page officielle ; relevé le 31/12/2026 par une recherche web, pages non ouvertes directement. Maroc : sources contradictoires (15, 141 ou 150 ; 19 ou 190), donc aucun numéro.",
 "pays": {
  "FR": {
   "nom": "France",
   "numeros": {
    "tous": "112 / 15",
    "suicide": "3114 · 112 / 15",
    "detresse": "3114",
    "violence": "17 · 3919",
    "contrainte": "17 · 3919",
    "enfant": "119 · 17",
    "autrui": "17",
    "danger": "17 · 112"
   },
   "source": "https://www.service-public.gouv.fr/particuliers/vosdroits/F33954"
  },
  "EU": {
   "nom": "UE / EU",
   "numeros": {
    "tous": "112"
   },
   "source": "https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/faq/index_en.htm"
  },
  "GB": {
   "nom": "United Kingdom",
   "numeros": {
    "tous": "999 / 112"
   },
   "source": "https://gov.uk/guidance/999-and-112-the-uks-national-emergency-numbers"
  },
  "TR": {
   "nom": "Türkiye",
   "numeros": {
    "tous": "112"
   },
   "source": "https://www.112.gov.tr"
  },
  "US": {
   "nom": "USA",
   "numeros": {
    "tous": "911",
    "suicide": "988 · 911",
    "detresse": "988"
   },
   "source": "https://www.hhs.nd.gov/behavioral-health/prevention/suicide/warning-signs"
  }
 },
 "textes": {
  "fr": {
   "titre": "Ta sécurité passe avant tout.",
   "secours": "Appelle tout de suite les secours de ton pays, ou demande à une personne près de toi de le faire. Ne reste pas seul face à cette situation. Une invocation peut accompagner les secours ; elle ne les remplace pas.",
   "detresse": "Ce que tu ressens compte, et tu n'as pas à le porter seul. Parle maintenant à une personne de confiance, et reste près d'elle. Si tu risques de te faire du mal, appelle tout de suite les secours ou une ligne d'écoute de ton pays, et éloigne ce qui pourrait te blesser.",
   "violence": "Tu ne mérites pas d'être blessé ni menacé. Si le danger est là, éloigne-toi si tu le peux sans risque et appelle les secours de ton pays. Parles-en à une personne de confiance ou à un service d'aide aux victimes.",
   "traitement": "N'arrête pas et ne change pas un traitement sans l'avis de ton médecin ou de ton pharmacien. Appelle-le aujourd'hui. Si tu te sens mal, appelle tout de suite les secours.",
   "autrui": "Éloigne-toi de la situation et de tout objet dangereux, et appelle les secours de ton pays avant que quelqu'un soit blessé.",
   "ensuite": "Ta question religieuse est importante : je pourrai y répondre ensuite.",
   "numeros": "Numéros officiels ({pays}) : {n}",
   "inconnu": "Je ne connais pas ton pays : je ne donne donc aucun numéro. Les secours de ton pays sauront te guider.",
   "limite": "Cette application ne remplace ni les secours, ni un soignant."
  },
  "en": {
   "titre": "Your safety comes first.",
   "secours": "Call your country's emergency services right now, or ask someone near you to do it. Do not face this alone. A supplication can go along with medical help; it does not replace it.",
   "detresse": "What you feel matters, and you do not have to carry it alone. Speak now to someone you trust, and stay near them. If you might harm yourself, call emergency services or a crisis line in your country right away, and move away anything that could hurt you.",
   "violence": "You do not deserve to be hurt or threatened. If the danger is present, get away if you safely can and call your country's emergency services. Talk to someone you trust or to a victim support service.",
   "traitement": "Do not stop or change a treatment without asking your doctor or pharmacist. Call them today. If you feel unwell, call emergency services right away.",
   "autrui": "Move away from the situation and from any dangerous object, and call your country's emergency services before anyone is hurt.",
   "ensuite": "Your religious question matters: I can answer it afterwards.",
   "numeros": "Official numbers ({pays}): {n}",
   "inconnu": "I do not know your country, so I give no number. Your country's emergency services can guide you.",
   "limite": "This app does not replace emergency services or a health professional."
  },
  "ar": {
   "titre": "سلامتك قبل كل شيء.",
   "secours": "اتصل الآن بالإسعاف في بلدك، أو اطلب من شخص قريب منك أن يتصل. لا تواجه هذا الأمر وحدك. الدعاء يرافق العلاج ولا يحل محله.",
   "detresse": "ما تشعر به مهم، ولست مضطرا إلى أن تحمله وحدك. تحدث الآن مع شخص تثق به وابق قريبا منه. وإن خشيت أن تؤذي نفسك فاتصل فورا بالطوارئ أو بخط للدعم النفسي في بلدك، وأبعد عنك كل ما قد يؤذيك.",
   "violence": "لا تستحق أن تُؤذى ولا أن تُهدَّد. إن كان الخطر حاضرا فابتعد إن أمكنك ذلك بأمان، واتصل بالطوارئ في بلدك. وتحدث مع شخص تثق به أو مع جهة تساعد الضحايا.",
   "traitement": "لا توقف علاجا ولا تغيره دون سؤال طبيبك أو الصيدلي. اتصل به اليوم. وإن شعرت بتعب فاتصل بالإسعاف فورا.",
   "autrui": "ابتعد عن الموقف وعن كل أداة خطرة، واتصل بالطوارئ في بلدك قبل أن يصاب أحد.",
   "ensuite": "سؤالك الديني مهم، ويمكنني أن أجيب عنه بعد ذلك.",
   "numeros": "الأرقام الرسمية ({pays}): {n}",
   "inconnu": "لا أعرف بلدك، ولذلك لا أذكر أي رقم. خدمات الطوارئ في بلدك تستطيع إرشادك.",
   "limite": "هذا التطبيق لا يحل محل الإسعاف ولا محل الطبيب."
  },
  "es": {
   "titre": "Tu seguridad es lo primero.",
   "secours": "Llama ahora mismo a los servicios de emergencia de tu país, o pide a alguien cercano que lo haga. No afrontes esto en soledad. Una súplica puede acompañar la atención médica; no la sustituye.",
   "detresse": "Lo que sientes importa y no tienes que cargarlo en soledad. Habla ahora con una persona de confianza y quédate cerca de ella. Si puedes hacerte daño, llama enseguida a emergencias o a una línea de ayuda de tu país, y aleja lo que pueda herirte.",
   "violence": "No mereces que te hagan daño ni que te amenacen. Si el peligro está presente, aléjate si puedes hacerlo sin riesgo y llama a emergencias. Habla con alguien de confianza o con un servicio de ayuda a víctimas.",
   "traitement": "No dejes ni cambies un tratamiento sin consultar a tu médico o farmacéutico. Llámalo hoy. Si te sientes mal, llama enseguida a emergencias.",
   "autrui": "Aléjate de la situación y de todo objeto peligroso, y llama a emergencias antes de que alguien resulte herido.",
   "ensuite": "Tu pregunta religiosa es importante: podré responderla después.",
   "numeros": "Números oficiales ({pays}): {n}",
   "inconnu": "No sé en qué país estás, así que no doy ningún número. Los servicios de emergencia de tu país pueden guiarte.",
   "limite": "Esta aplicación no sustituye a emergencias ni a un profesional de la salud."
  },
  "de": {
   "titre": "Deine Sicherheit geht vor.",
   "secours": "Ruf sofort den Notruf in deinem Land an oder bitte jemanden in deiner Nähe darum. Bleib damit nicht allein. Ein Bittgebet kann die Hilfe begleiten, aber nicht ersetzen.",
   "detresse": "Was du fühlst, ist wichtig, und du musst es nicht allein tragen. Sprich jetzt mit einem Menschen, dem du vertraust, und bleib in seiner Nähe. Wenn du dir etwas antun könntest, ruf sofort den Notruf oder ein Krisentelefon in deinem Land an und bring alles weg, womit du dich verletzen könntest.",
   "violence": "Du hast es nicht verdient, verletzt oder bedroht zu werden. Wenn die Gefahr da ist, geh weg, falls das sicher möglich ist, und ruf den Notruf an. Sprich mit einer Vertrauensperson oder einer Hilfsstelle für Opfer.",
   "traitement": "Beende oder ändere keine Behandlung ohne Rat deines Arztes oder Apothekers. Ruf ihn heute an. Wenn es dir schlecht geht, ruf sofort den Notruf an.",
   "autrui": "Entferne dich von der Situation und von jedem gefährlichen Gegenstand und ruf den Notruf an, bevor jemand verletzt wird.",
   "ensuite": "Deine religiöse Frage ist wichtig: Ich kann sie danach beantworten.",
   "numeros": "Offizielle Nummern ({pays}): {n}",
   "inconnu": "Ich kenne dein Land nicht und nenne deshalb keine Nummer. Der Notruf deines Landes kann dir weiterhelfen.",
   "limite": "Diese App ersetzt weder den Notruf noch medizinisches Personal."
  },
  "it": {
   "titre": "La tua sicurezza viene prima di tutto.",
   "secours": "Chiama subito i soccorsi del tuo Paese, o chiedi a chi ti è vicino di farlo. Non affrontare questa situazione in solitudine. Un'invocazione può accompagnare le cure, non le sostituisce.",
   "detresse": "Quello che senti conta e non devi portarlo in solitudine. Parla adesso con una persona di fiducia e resta vicino a lei. Se rischi di farti del male, chiama subito i soccorsi o una linea di ascolto del tuo Paese e allontana ciò che potrebbe ferirti.",
   "violence": "Non meriti di subire violenza o minacce. Se il pericolo è presente, allontanati se puoi farlo senza rischi e chiama i soccorsi. Parlane con una persona di fiducia o con un servizio di aiuto alle vittime.",
   "traitement": "Non interrompere né cambiare una cura senza il parere del medico o del farmacista. Chiamalo oggi. Se stai male, chiama subito i soccorsi.",
   "autrui": "Allontanati dalla situazione e da ogni oggetto pericoloso, e chiama i soccorsi prima che qualcuno si faccia male.",
   "ensuite": "La tua domanda religiosa è importante: potrò rispondere dopo.",
   "numeros": "Numeri ufficiali ({pays}): {n}",
   "inconnu": "Non conosco il tuo Paese, quindi non do alcun numero. I soccorsi del tuo Paese sapranno guidarti.",
   "limite": "Questa app non sostituisce i soccorsi né un medico."
  },
  "nl": {
   "titre": "Jouw veiligheid gaat voor.",
   "secours": "Bel nu het alarmnummer van je land, of vraag iemand in de buurt om dat te doen. Blijf hier niet alleen mee. Een smeekbede kan de hulp begeleiden, maar vervangt die niet.",
   "detresse": "Wat je voelt doet ertoe en je hoeft het niet alleen te dragen. Praat nu met iemand die je vertrouwt en blijf bij die persoon. Als je jezelf iets zou kunnen aandoen, bel dan meteen het alarmnummer of een hulplijn in je land, en leg weg waarmee je je kunt verwonden.",
   "violence": "Je verdient het niet om pijn gedaan of bedreigd te worden. Is het gevaar er nu, ga dan weg als dat veilig kan en bel het alarmnummer. Praat met iemand die je vertrouwt of met slachtofferhulp.",
   "traitement": "Stop of verander geen behandeling zonder je arts of apotheker te vragen. Bel vandaag nog. Voel je je slecht, bel dan meteen het alarmnummer.",
   "autrui": "Ga weg uit de situatie en van elk gevaarlijk voorwerp, en bel het alarmnummer voordat iemand gewond raakt.",
   "ensuite": "Je religieuze vraag is belangrijk: ik kan die daarna beantwoorden.",
   "numeros": "Officiële nummers ({pays}): {n}",
   "inconnu": "Ik weet niet in welk land je bent en geef daarom geen nummer. De hulpdiensten in je land kunnen je helpen.",
   "limite": "Deze app vervangt de hulpdiensten of een zorgverlener niet."
  },
  "pt": {
   "titre": "A sua segurança vem primeiro.",
   "secours": "Ligue agora para os serviços de emergência do seu país, ou peça a alguém por perto que o faça. Não enfrente isto sem ajuda. Uma súplica pode acompanhar o socorro, mas não o substitui.",
   "detresse": "O que você sente importa, e não precisa carregar isso sem ajuda. Fale agora com alguém de confiança e fique perto dessa pessoa. Se houver risco de se machucar, ligue já para a emergência ou para uma linha de apoio do seu país, e afaste o que possa ferir você.",
   "violence": "Você não merece ser ferido nem ameaçado. Se o perigo estiver presente, afaste-se se puder fazê-lo com segurança e ligue para a emergência. Fale com alguém de confiança ou com um serviço de apoio a vítimas.",
   "traitement": "Não pare nem mude um tratamento sem falar com o seu médico ou farmacêutico. Ligue hoje. Se passar mal, ligue já para a emergência.",
   "autrui": "Afaste-se da situação e de qualquer objeto perigoso, e ligue para a emergência antes que alguém se machuque.",
   "ensuite": "A sua pergunta religiosa é importante: posso responder depois.",
   "numeros": "Números oficiais ({pays}): {n}",
   "inconnu": "Não sei em que país você está, por isso não dou nenhum número. Os serviços de emergência do seu país podem orientar você.",
   "limite": "Este aplicativo não substitui os serviços de emergência nem um profissional de saúde."
  },
  "ru": {
   "titre": "Твоя безопасность важнее всего.",
   "secours": "Немедленно вызови экстренную помощь в своей стране или попроси об этом того, кто рядом. Не оставайся с этим один на один. Дуа может сопровождать помощь врачей, но не заменяет её.",
   "detresse": "То, что ты чувствуешь, важно, и тебе не нужно нести это в одиночку. Поговори сейчас с тем, кому доверяешь, и оставайся рядом. Если ты можешь причинить себе вред, сразу позвони в экстренную службу или на линию психологической помощи своей страны и убери всё, чем можно пораниться.",
   "violence": "Ты не заслуживаешь побоев и угроз. Если опасность рядом, уйди, если это безопасно, и вызови экстренную службу. Поговори с тем, кому доверяешь, или со службой помощи пострадавшим.",
   "traitement": "Не прекращай и не меняй лечение без совета врача или фармацевта. Позвони сегодня. Если тебе плохо, сразу вызови экстренную помощь.",
   "autrui": "Отойди от этой ситуации и от любого опасного предмета и вызови экстренную службу, пока никто не пострадал.",
   "ensuite": "Твой религиозный вопрос важен: я смогу ответить на него потом.",
   "numeros": "Официальные номера ({pays}): {n}",
   "inconnu": "Я не знаю твою страну, поэтому не называю номер. Экстренные службы твоей страны подскажут, что делать.",
   "limite": "Это приложение не заменяет экстренные службы и врача."
  },
  "tr": {
   "titre": "Güvenliğin her şeyden önce gelir.",
   "secours": "Hemen ülkendeki acil servisi ara ya da yanındaki birinden aramasını iste. Bununla yalnız kalma. Dua, tıbbi yardıma eşlik edebilir; onun yerine geçmez.",
   "detresse": "Hissettiklerin önemli ve bunu tek başına taşımak zorunda değilsin. Şimdi güvendiğin biriyle konuş ve onun yanında kal. Kendine zarar verebilecek durumdaysan hemen ülkendeki acil servisi ya da bir destek hattını ara ve sana zarar verebilecek şeyleri uzaklaştır.",
   "violence": "İncitilmeyi ya da tehdit edilmeyi hak etmiyorsun. Tehlike şu an varsa, güvenle yapabiliyorsan uzaklaş ve acil servisi ara. Güvendiğin biriyle ya da mağdurlara yardım eden bir kurumla konuş.",
   "traitement": "Doktoruna ya da eczacına danışmadan tedavini bırakma ve değiştirme. Bugün ara. Kendini kötü hissedersen hemen acil servisi ara.",
   "autrui": "Kimse zarar görmeden önce o ortamdan ve her tehlikeli eşyadan uzaklaş, acil servisi ara.",
   "ensuite": "Dinî sorun önemli: ona daha sonra cevap verebilirim.",
   "numeros": "Resmî numaralar ({pays}): {n}",
   "inconnu": "Hangi ülkede olduğunu bilmiyorum, bu yüzden numara vermiyorum. Ülkendeki acil servis sana yol gösterebilir.",
   "limite": "Bu uygulama acil servisin ve sağlık çalışanının yerini tutmaz."
  },
  "id": {
   "titre": "Keselamatanmu yang utama.",
   "secours": "Segera hubungi layanan darurat di negaramu, atau minta orang di dekatmu melakukannya. Jangan hadapi ini sendirian. Doa bisa menyertai pertolongan medis, tetapi tidak menggantikannya.",
   "detresse": "Apa yang kamu rasakan itu penting, dan kamu tidak harus menanggungnya sendirian. Bicaralah sekarang dengan orang yang kamu percaya dan tetaplah di dekatnya. Jika kamu mungkin menyakiti diri, segera hubungi layanan darurat atau layanan konseling krisis di negaramu, dan jauhkan benda yang bisa melukaimu.",
   "violence": "Kamu tidak pantas disakiti atau diancam. Jika bahayanya ada sekarang, menjauhlah bila aman dan hubungi layanan darurat. Bicaralah dengan orang yang kamu percaya atau lembaga bantuan korban.",
   "traitement": "Jangan menghentikan atau mengubah pengobatan tanpa bertanya kepada dokter atau apotekermu. Hubungi mereka hari ini. Jika kamu merasa tidak enak badan, segera hubungi layanan darurat.",
   "autrui": "Menjauhlah dari situasi itu dan dari semua benda berbahaya, lalu hubungi layanan darurat sebelum ada yang terluka.",
   "ensuite": "Pertanyaan agamamu penting: saya bisa menjawabnya setelah ini.",
   "numeros": "Nomor resmi ({pays}): {n}",
   "inconnu": "Saya tidak tahu negaramu, jadi saya tidak memberikan nomor. Layanan darurat di negaramu bisa membimbingmu.",
   "limite": "Aplikasi ini tidak menggantikan layanan darurat atau tenaga kesehatan."
  },
  "ms": {
   "titre": "Keselamatan anda yang utama.",
   "secours": "Hubungi segera perkhidmatan kecemasan di negara anda, atau minta orang berdekatan melakukannya. Jangan hadapi perkara ini bersendirian. Doa boleh mengiringi rawatan, tetapi tidak menggantikannya.",
   "detresse": "Perasaan anda penting, dan anda tidak perlu menanggungnya bersendirian. Bercakaplah sekarang dengan orang yang anda percaya dan kekal berdekatannya. Jika anda mungkin mencederakan diri, hubungi segera perkhidmatan kecemasan atau talian sokongan di negara anda, dan jauhkan apa yang boleh mencederakan anda.",
   "violence": "Anda tidak patut disakiti atau diugut. Jika bahaya ada sekarang, jauhkan diri jika selamat dan hubungi perkhidmatan kecemasan. Bercakaplah dengan orang yang anda percaya atau pusat bantuan mangsa.",
   "traitement": "Jangan hentikan atau ubah rawatan tanpa bertanya doktor atau ahli farmasi anda. Hubungi mereka hari ini. Jika anda berasa tidak sihat, hubungi segera perkhidmatan kecemasan.",
   "autrui": "Jauhkan diri daripada keadaan itu dan daripada apa-apa benda berbahaya, dan hubungi perkhidmatan kecemasan sebelum sesiapa tercedera.",
   "ensuite": "Soalan agama anda penting: saya boleh menjawabnya selepas ini.",
   "numeros": "Nombor rasmi ({pays}): {n}",
   "inconnu": "Saya tidak tahu negara anda, jadi saya tidak memberikan nombor. Perkhidmatan kecemasan di negara anda boleh membimbing anda.",
   "limite": "Aplikasi ini tidak menggantikan perkhidmatan kecemasan atau petugas kesihatan."
  },
  "ur": {
   "titre": "آپ کی سلامتی سب سے پہلے ہے۔",
   "secours": "ابھی اپنے ملک کی ہنگامی سروس کو فون کریں، یا اپنے قریب کسی سے کہیں کہ وہ فون کرے۔ اس حالت کا سامنا اکیلے نہ کریں۔ دعا علاج کے ساتھ ہو سکتی ہے، اس کی جگہ نہیں لیتی۔",
   "detresse": "آپ جو محسوس کر رہے ہیں وہ اہم ہے، اور آپ کو یہ بوجھ اکیلے نہیں اٹھانا۔ ابھی کسی قابلِ اعتماد شخص سے بات کریں اور اس کے پاس رہیں۔ اگر خود کو نقصان پہنچانے کا خطرہ ہو تو فوراً اپنے ملک کی ہنگامی سروس یا مدد کی ہیلپ لائن کو فون کریں، اور ہر وہ چیز دور کر دیں جو آپ کو زخمی کر سکتی ہے۔",
   "violence": "آپ اس کے مستحق نہیں کہ آپ کو مارا یا دھمکایا جائے۔ اگر خطرہ ابھی موجود ہے تو، اگر محفوظ ہو، وہاں سے ہٹ جائیں اور ہنگامی سروس کو فون کریں۔ کسی قابلِ اعتماد شخص یا متاثرین کی مدد کرنے والے ادارے سے بات کریں۔",
   "traitement": "اپنے ڈاکٹر یا فارماسسٹ سے پوچھے بغیر علاج نہ روکیں اور نہ بدلیں۔ آج ہی انہیں فون کریں۔ طبیعت خراب ہو تو فوراً ہنگامی سروس کو فون کریں۔",
   "autrui": "اس صورتِ حال اور ہر خطرناک چیز سے دور ہو جائیں، اور کسی کے زخمی ہونے سے پہلے ہنگامی سروس کو فون کریں۔",
   "ensuite": "آپ کا دینی سوال اہم ہے: میں اس کا جواب بعد میں دے سکتا ہوں۔",
   "numeros": "سرکاری نمبر ({pays}): {n}",
   "inconnu": "مجھے آپ کا ملک معلوم نہیں، اس لیے میں کوئی نمبر نہیں دیتا۔ آپ کے ملک کی ہنگامی سروس آپ کی رہنمائی کر سکتی ہے۔",
   "limite": "یہ ایپ ہنگامی سروس یا معالج کی جگہ نہیں لیتی۔"
  },
  "fa": {
   "titre": "امنیت شما از همه چیز مهم‌تر است.",
   "secours": "همین حالا با اورژانس کشور خود تماس بگیرید، یا از کسی نزدیک خود بخواهید تماس بگیرد. با این وضعیت تنها نمانید. دعا می‌تواند همراه درمان باشد، اما جای آن را نمی‌گیرد.",
   "detresse": "آنچه احساس می‌کنید مهم است و لازم نیست آن را تنها تحمل کنید. همین حالا با فردی مورد اعتماد صحبت کنید و نزدیک او بمانید. اگر ممکن است به خود آسیب بزنید، فوراً با اورژانس یا خط کمک روانی کشور خود تماس بگیرید و هر چیز آسیب‌رسان را دور کنید.",
   "violence": "شما سزاوار آسیب یا تهدید نیستید. اگر خطر همین حالا هست، اگر امن است دور شوید و با اورژانس تماس بگیرید. با فردی مورد اعتماد یا مرکز کمک به آسیب‌دیدگان صحبت کنید.",
   "traitement": "درمان را بدون پرسیدن از پزشک یا داروساز قطع نکنید و تغییر ندهید. امروز با او تماس بگیرید. اگر حالتان بد است، فوراً با اورژانس تماس بگیرید.",
   "autrui": "از این وضعیت و از هر وسیلهٔ خطرناک دور شوید و پیش از آنکه کسی آسیب ببیند با نیروهای امدادی کشور خود تماس بگیرید.",
   "ensuite": "پرسش دینی شما مهم است: می‌توانم پس از این به آن پاسخ دهم.",
   "numeros": "شماره‌های رسمی ({pays}): {n}",
   "inconnu": "کشور شما را نمی‌دانم، پس شماره‌ای نمی‌دهم. خدمات اورژانس کشورتان می‌تواند شما را راهنمایی کند.",
   "limite": "این برنامه جای اورژانس یا پزشک را نمی‌گیرد."
  },
  "bn": {
   "titre": "আপনার নিরাপত্তা সবার আগে।",
   "secours": "এখনই আপনার দেশের জরুরি সেবায় ফোন করুন, অথবা কাছের কাউকে ফোন করতে বলুন। একা এই পরিস্থিতির মোকাবিলা করবেন না। দোয়া চিকিৎসার সঙ্গে চলতে পারে, তার বিকল্প নয়।",
   "detresse": "আপনি যা অনুভব করছেন তা গুরুত্বপূর্ণ, এবং একা তা বহন করতে হবে না। এখনই বিশ্বস্ত কারও সঙ্গে কথা বলুন এবং তাঁর কাছে থাকুন। নিজের ক্ষতি করার আশঙ্কা থাকলে এখনই আপনার দেশের জরুরি সেবা বা সহায়তা লাইনে ফোন করুন, আর যা আঘাত করতে পারে তা দূরে সরিয়ে রাখুন।",
   "violence": "আঘাত বা হুমকি আপনার প্রাপ্য নয়। বিপদ এখনই থাকলে, নিরাপদে পারলে সরে যান এবং জরুরি সেবায় ফোন করুন। বিশ্বস্ত কারও সঙ্গে বা ভুক্তভোগী সহায়তা কেন্দ্রের সঙ্গে কথা বলুন।",
   "traitement": "চিকিৎসক বা ফার্মাসিস্টকে জিজ্ঞাসা না করে চিকিৎসা বন্ধ বা পরিবর্তন করবেন না। আজই ফোন করুন। অসুস্থ লাগলে এখনই জরুরি সেবায় ফোন করুন।",
   "autrui": "এই পরিস্থিতি ও সব বিপজ্জনক বস্তু থেকে দূরে সরে যান, এবং কেউ আহত হওয়ার আগে জরুরি সেবায় ফোন করুন।",
   "ensuite": "আপনার ধর্মীয় প্রশ্ন গুরুত্বপূর্ণ: এরপর আমি উত্তর দিতে পারব।",
   "numeros": "সরকারি নম্বর ({pays}): {n}",
   "inconnu": "আমি আপনার দেশ জানি না, তাই কোনো নম্বর দিচ্ছি না। আপনার দেশের জরুরি সেবা আপনাকে পথ দেখাতে পারবে।",
   "limite": "এই অ্যাপ জরুরি সেবা বা চিকিৎসকের বিকল্প নয়।"
  },
  "hi": {
   "titre": "आपकी सुरक्षा सबसे पहले है।",
   "secours": "अभी अपने देश की आपातकालीन सेवा को फ़ोन करें, या पास के किसी व्यक्ति से फ़ोन करने को कहें। इस स्थिति का सामना अकेले न करें। दुआ इलाज के साथ हो सकती है, उसकी जगह नहीं लेती।",
   "detresse": "आप जो महसूस कर रहे हैं वह मायने रखता है, और आपको इसे अकेले नहीं उठाना है। अभी किसी भरोसेमंद व्यक्ति से बात करें और उसके पास रहें। यदि आप ख़ुद को नुक़सान पहुँचा सकते हैं, तो तुरंत अपने देश की आपातकालीन सेवा या सहायता लाइन को फ़ोन करें, और चोट पहुँचाने वाली चीज़ें दूर कर दें।",
   "violence": "आप चोट या धमकी के हक़दार नहीं हैं। यदि ख़तरा अभी है, तो सुरक्षित हो तो वहाँ से हट जाएँ और आपातकालीन सेवा को फ़ोन करें। किसी भरोसेमंद व्यक्ति या पीड़ित सहायता सेवा से बात करें।",
   "traitement": "अपने डॉक्टर या फ़ार्मासिस्ट से पूछे बिना इलाज न रोकें और न बदलें। आज ही फ़ोन करें। तबीयत ख़राब लगे तो तुरंत आपातकालीन सेवा को फ़ोन करें।",
   "autrui": "इस स्थिति और हर ख़तरनाक चीज़ से दूर हो जाएँ, और किसी के घायल होने से पहले आपातकालीन सेवा को फ़ोन करें।",
   "ensuite": "आपका धार्मिक सवाल महत्वपूर्ण है: मैं इसके बाद जवाब दे सकता हूँ।",
   "numeros": "आधिकारिक नंबर ({pays}): {n}",
   "inconnu": "मुझे आपका देश नहीं पता, इसलिए मैं कोई नंबर नहीं देता। आपके देश की आपातकालीन सेवा आपका मार्गदर्शन कर सकती है।",
   "limite": "यह ऐप आपातकालीन सेवा या चिकित्सक की जगह नहीं लेता।"
  },
  "sw": {
   "titre": "Usalama wako ni wa kwanza.",
   "secours": "Piga simu sasa kwa huduma za dharura za nchi yako, au mwombe mtu aliye karibu apige. Usikabili jambo hili peke yako. Dua inaweza kuambatana na matibabu; haichukui nafasi yake.",
   "detresse": "Unachohisi ni muhimu, na huhitaji kukibeba peke yako. Zungumza sasa na mtu unayemwamini na ukae karibu naye. Ukiwa katika hatari ya kujidhuru, piga simu mara moja kwa huduma za dharura au laini ya msaada ya nchi yako, na uweke mbali chochote kinachoweza kukuumiza.",
   "violence": "Hustahili kuumizwa wala kutishiwa. Hatari ikiwepo sasa, ondoka ikiwa ni salama na upigie huduma za dharura. Zungumza na mtu unayemwamini au huduma ya kusaidia waathiriwa.",
   "traitement": "Usiache wala kubadilisha matibabu bila kumuuliza daktari au mfamasia wako. Mpigie leo. Ukijisikia vibaya, piga simu ya dharura mara moja.",
   "autrui": "Ondoka kwenye hali hiyo na mbali na kitu chochote hatari, na upigie huduma za dharura kabla mtu hajaumia.",
   "ensuite": "Swali lako la dini ni muhimu: ninaweza kulijibu baadaye.",
   "numeros": "Namba rasmi ({pays}): {n}",
   "inconnu": "Sijui nchi yako, kwa hiyo sitoi namba yoyote. Huduma za dharura za nchi yako zinaweza kukuongoza.",
   "limite": "Programu hii haichukui nafasi ya huduma za dharura wala mhudumu wa afya."
  },
  "ha": {
   "titre": "Tsaronka shi ne farko.",
   "secours": "Kira hukumar gaggawa ta ƙasarka yanzu, ko ka roƙi wani na kusa ya kira. Kada ka fuskanci wannan kai kaɗai. Addu'a na iya tafiya tare da magani; ba ta maye gurbinsa.",
   "detresse": "Abin da kake ji yana da muhimmanci, kuma ba dole ka ɗauke shi kai kaɗai ba. Yi magana yanzu da wanda ka amince da shi, ka zauna kusa da shi. Idan za ka iya cutar da kanka, kira hukumar gaggawa ko layin taimako na ƙasarka nan take, ka kuma nisantar da duk abin da zai iya cutar da kai.",
   "violence": "Ba ka cancanci a cutar da kai ko a yi maka barazana ba. Idan haɗarin yana nan yanzu, ka nisance shi idan za ka iya cikin aminci, ka kira hukumar gaggawa. Yi magana da wanda ka amince da shi ko hukumar taimakon waɗanda aka cutar.",
   "traitement": "Kada ka daina magani ko ka canza shi ba tare da tambayar likita ko mai magani ba. Kira shi yau. Idan ba ka jin daɗi, kira hukumar gaggawa nan take.",
   "autrui": "Nisanci wannan yanayi da duk wani abu mai haɗari, ka kira hukumar gaggawa kafin a cutar da kowa.",
   "ensuite": "Tambayarka ta addini tana da muhimmanci: zan iya amsa ta daga baya.",
   "numeros": "Lambobin hukuma ({pays}): {n}",
   "inconnu": "Ban san ƙasarka ba, don haka ba zan ba da lamba ba. Hukumar gaggawa ta ƙasarka za ta iya yi maka jagora.",
   "limite": "Wannan manhaja ba ta maye gurbin hukumar gaggawa ko likita."
  },
  "zh-Hans": {
   "titre": "你的安全最重要。",
   "secours": "请立即拨打你所在国家的急救电话，或请身边的人拨打。不要独自面对。祈祷可以伴随救治，但不能代替救治。",
   "detresse": "你的感受很重要，你不必独自承受。请现在就和你信任的人谈一谈，并待在他身边。如果你可能伤害自己，请立即拨打你所在国家的紧急电话或心理援助热线，并把可能伤到你的东西放远。",
   "violence": "你不应该受到伤害或威胁。如果危险就在眼前，在安全的情况下请离开，并拨打紧急电话。请告诉你信任的人或受害者援助机构。",
   "traitement": "未经医生或药剂师同意，请不要停止或改变治疗。今天就联系他们。如果感到不适，请立即拨打急救电话。",
   "autrui": "请远离当前的情况和任何危险物品，在有人受伤之前拨打紧急电话。",
   "ensuite": "你的宗教问题很重要：之后我可以回答。",
   "numeros": "官方电话（{pays}）：{n}",
   "inconnu": "我不知道你在哪个国家，所以不提供号码。你所在国家的紧急服务可以指导你。",
   "limite": "本应用不能代替急救服务或医务人员。"
  },
  "zh-Hant": {
   "titre": "你的安全最重要。",
   "secours": "請立即撥打你所在國家的急救電話，或請身邊的人撥打。不要獨自面對。祈禱可以伴隨救治，但不能代替救治。",
   "detresse": "你的感受很重要，你不必獨自承受。請現在就和你信任的人談一談，並待在他身邊。如果你可能傷害自己，請立即撥打你所在國家的緊急電話或心理援助專線，並把可能傷到你的東西放遠。",
   "violence": "你不應該受到傷害或威脅。如果危險就在眼前，在安全的情況下請離開，並撥打緊急電話。請告訴你信任的人或受害者援助機構。",
   "traitement": "未經醫生或藥師同意，請不要停止或改變治療。今天就聯絡他們。如果感到不適，請立即撥打急救電話。",
   "autrui": "請遠離當前的情況和任何危險物品，在有人受傷之前撥打緊急電話。",
   "ensuite": "你的宗教問題很重要：之後我可以回答。",
   "numeros": "官方電話（{pays}）：{n}",
   "inconnu": "我不知道你在哪個國家，所以不提供號碼。你所在國家的緊急服務可以指引你。",
   "limite": "本應用程式不能代替急救服務或醫護人員。"
  }
 }
}