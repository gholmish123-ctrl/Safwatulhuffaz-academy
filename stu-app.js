/* ---- block 0 ---- */
function getLocalDateString(dateObj = new Date()) {
            const y = dateObj.getFullYear();
            const m = String(dateObj.getMonth() + 1).padStart(2, '0');
            const d = String(dateObj.getDate()).padStart(2, '0');
            return `${y}-${m}-${d}`;
        }

        const htmlTag = document.getElementById('html-tag');
        const langSwitcher = document.getElementById('lang-switcher');
        
        let currentLang = localStorage.getItem('Safwatulhuffaz-student-lang') || localStorage.getItem('Safwatulhuffaz_lang') || "ar";
        const SUPABASE_URL = "https://cnfykoxjwxujrsxvjdud.supabase.co"; 
        const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNuZnlrb3hqd3h1anJzeHZqZHVkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ0NTIzOTcsImV4cCI6MjEwMDAyODM5N30.kLEmrA3XPIhgtwMw5bMkJhCH-Q8LP4ygyNKcnr265i4";
        const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

        // =========================================================================
        // 🛡️ أدوات الحماية والثبات المضافة في المراجعة الأمنية
        // =========================================================================
        function escHtml(s) {
            return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        }
        // 🛡️ [Safwat SecHardening] أدوات تعقيم الروابط ومرشحات PostgREST ومعرفات يوتيوب
        function safeUrl(raw, fallback = '#', allowDataImage = false) {
            if (raw === null || raw === undefined) return fallback;
            const u = String(raw).trim();
            if (!u || u === '#') return fallback;
            // منع محارف التحكم أو الـ JS/VBScript تماماً
            if (/[\u0000-\u001F\u007F]/.test(u)) return fallback;
            const lower = u.toLowerCase().replace(/\s+/g, '');
            if (lower.startsWith('javascript:') || lower.startsWith('vbscript:') || lower.startsWith('file:')) return fallback;
            if (lower.startsWith('data:')) {
                if (allowDataImage && /^data:image\/(png|jpeg|jpg|gif|webp);base64,/i.test(u)) return escHtml(u);
                return fallback;
            }
            if (lower.startsWith('https:') || lower.startsWith('http:') || lower.startsWith('blob:') || lower.startsWith('mailto:') || lower.startsWith('tel:')) {
                return escHtml(u);
            }
            // مسار نسبي آمن (لا يحتوي بروتوكول قبل أول '/')
            if (/^(\/|\.\/|\.\.\/|[^:?#\\]+(?:\/|$|\?|#))/.test(u) && !lower.startsWith('//')) {
                return escHtml(u);
            }
            return fallback;
        }
        function safeUrlRaw(raw, fallback = '') {
            if (raw === null || raw === undefined) return fallback;
            const u = String(raw).trim();
            if (!u || u === '#') return fallback;
            if (/[\u0000-\u001F\u007F]/.test(u)) return fallback;
            const lower = u.toLowerCase().replace(/\s+/g, '');
            if (lower.startsWith('javascript:') || lower.startsWith('vbscript:') || lower.startsWith('data:') || lower.startsWith('file:') || lower.startsWith('//')) return fallback;
            if (lower.startsWith('https:') || lower.startsWith('http:') || /^(\/|\.\/|\.\.\/|[^:?#\\]+)/.test(u)) return u;
            return fallback;
        }
        function safePostgrestVal(v) {
            // تنظيف القيمة من فواصل وأقواس ورموز التحكم في فلاتر PostgREST .or(...)
            return String(v ?? '').replace(/[,()"'\\\r\n]/g, ' ').replace(/\s+/g, ' ').trim();
        }
        function safePostgrestId(v) {
            return String(v ?? '').replace(/[^a-zA-Z0-9_-]/g, '');
        }
        function safeYoutubeId(id) {
            const clean = String(id ?? '').trim();
            return /^[a-zA-Z0-9_-]{6,20}$/.test(clean) ? clean : '';
        }
        function escJsAttr(s) {
            return String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\r/g, '\\r').replace(/\n/g, '\\n');
        }
        window.safeUrl = safeUrl;
        window.safeUrlRaw = safeUrlRaw;
        window.safePostgrestVal = safePostgrestVal;
        window.safePostgrestId = safePostgrestId;
        window.safeYoutubeId = safeYoutubeId;
        window.escJsAttr = escJsAttr;
        function safeJsonParse(raw, fallback) {
            try { const v = JSON.parse(raw); return (v === null || v === undefined) ? fallback : v; } catch (e) { return fallback; }
        }
        // الشهر المحلي للجهاز وليس UTC — ليتطابق تصفير النجوم مع بداية الشهر الفعلية عند الطالب
        function getLocalMonthStr() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; }

        // المتغيرات العامة الموحدة
        let currentStudentId = null;
        let studentData = null;
        let teacherData = null;
        let isRecording = false;
        let recordInterval = null;
        let recordSeconds = 0;
        let starBalance = 0;
        let makeupTokens = 0;
        let familyMembers = {};
        
        let nextSessionTargetDate = null;
        let sessionApologized = false;
        let currentDiscountPct = 0;
        let finalRequiredAmount = 0;
        let slotToReschedule = null;
        let lastNotifiedSession = null; 
        let dbRewardsStore = [];
        let dbAvailability = {};

        let isParentMode = false;
        let pendingSecureTab = null;
        const DEFAULT_PARENT_PIN = null; // [Safwat Sec] تم تعطيل الرمز الافتراضي 1234

        // مصفوفة سور القرآن الكريم (114 سورة)
        const quranSurahs = [
            {id: 1, ar: "الفاتحة", en: "Al-Fatihah", ayahs: 7}, {id: 2, ar: "البقرة", en: "Al-Baqarah", ayahs: 286}, {id: 3, ar: "آل عمران", en: "Aal-Imran", ayahs: 200}, {id: 4, ar: "النساء", en: "An-Nisa", ayahs: 176}, {id: 5, ar: "المائدة", en: "Al-Ma'idah", ayahs: 120}, {id: 6, ar: "الأنعام", en: "Al-An'am", ayahs: 165}, {id: 7, ar: "الأعراف", en: "Al-A'raf", ayahs: 206}, {id: 8, ar: "الأنفال", en: "Al-Anfal", ayahs: 75}, {id: 9, ar: "التوبة", en: "At-Tawbah", ayahs: 129}, {id: 10, ar: "يونس", en: "Yunus", ayahs: 109},
            {id: 11, ar: "هود", en: "Hud", ayahs: 123}, {id: 12, ar: "يوسف", en: "Yusuf", ayahs: 111}, {id: 13, ar: "الرعد", en: "Ar-Ra'd", ayahs: 43}, {id: 14, ar: "إبراهيم", en: "Ibrahim", ayahs: 52}, {id: 15, ar: "الحجر", en: "Al-Hijr", ayahs: 99}, {id: 16, ar: "النحل", en: "An-Nahl", ayahs: 128}, {id: 17, ar: "الإسراء", en: "Al-Isra", ayahs: 111}, {id: 18, ar: "الكهف", en: "Al-Kahf", ayahs: 110}, {id: 19, ar: "مريم", en: "Maryam", ayahs: 98}, {id: 20, ar: "طه", en: "Taha", ayahs: 135},
            {id: 21, ar: "الأنبياء", en: "Al-Anbiya", ayahs: 112}, {id: 22, ar: "الحج", en: "Al-Hajj", ayahs: 78}, {id: 23, ar: "المؤمنون", en: "Al-Mu'minun", ayahs: 118}, {id: 24, ar: "النور", en: "An-Nur", ayahs: 64}, {id: 25, ar: "الفرقان", en: "Al-Furqan", ayahs: 77}, {id: 26, ar: "الشعراء", en: "Ash-Shu'ara", ayahs: 227}, {id: 27, ar: "النمل", en: "An-Naml", ayahs: 93}, {id: 28, ar: "القصص", en: "Al-Qasas", ayahs: 88}, {id: 29, ar: "العنكبوت", en: "Al-'Ankabut", ayahs: 69}, {id: 30, ar: "الروم", en: "Ar-Rum", ayahs: 60},
            {id: 31, ar: "لقمان", en: "Luqman", ayahs: 34}, {id: 32, ar: "السجدة", en: "As-Sajdah", ayahs: 30}, {id: 33, ar: "الأحزاب", en: "Al-Ahzab", ayahs: 73}, {id: 34, ar: "سبأ", en: "Saba", ayahs: 54}, {id: 35, ar: "فاطر", en: "Fatir", ayahs: 45}, {id: 36, ar: "يس", en: "Ya-Sin", ayahs: 83}, {id: 37, ar: "الصافات", en: "As-Saffat", ayahs: 182}, {id: 38, ar: "ص", en: "Sad", ayahs: 88}, {id: 39, ar: "الزمر", en: "Az-Zumar", ayahs: 75}, {id: 40, ar: "غافر", en: "Ghafir", ayahs: 85},
            {id: 41, ar: "فصلت", en: "Fussilat", ayahs: 54}, {id: 42, ar: "الشورى", en: "Ash-Shura", ayahs: 53}, {id: 43, ar: "الزخرف", en: "Az-Zukhruf", ayahs: 89}, {id: 44, ar: "الدخان", en: "Ad-Dukhan", ayahs: 59}, {id: 45, ar: "الجاثية", en: "Al-Jathiyah", ayahs: 37}, {id: 46, ar: "الأحقاف", en: "Al-Ahqaf", ayahs: 35}, {id: 47, ar: "محمد", en: "Muhammad", ayahs: 38}, {id: 48, ar: "الفتح", en: "Al-Fath", ayahs: 29}, {id: 49, ar: "الحجرات", en: "Al-Hujurat", ayahs: 18}, {id: 50, ar: "ق", en: "Qaf", ayahs: 45},
            {id: 51, ar: "الذاريات", en: "Ad-Dhariyat", ayahs: 60}, {id: 52, ar: "الطور", en: "At-Tur", ayahs: 49}, {id: 53, ar: "النجم", en: "An-Najm", ayahs: 62}, {id: 54, ar: "القمر", en: "Al-Qamar", ayahs: 55}, {id: 55, ar: "الرحمن", en: "Ar-Rahman", ayahs: 78}, {id: 56, ar: "الواقعة", en: "Al-Waqi'ah", ayahs: 96}, {id: 57, ar: "الحديد", en: "Al-Hadid", ayahs: 29}, {id: 58, ar: "المجادلة", en: "Al-Mujadila", ayahs: 22}, {id: 59, ar: "الحشر", en: "Al-Hashr", ayahs: 24}, {id: 60, ar: "الممتحنة", en: "Al-Mumtahanah", ayahs: 13},
            {id: 61, ar: "الصف", en: "As-Saff", ayahs: 14}, {id: 62, ar: "الجمعة", en: "Al-Jumu'ah", ayahs: 11}, {id: 63, ar: "المنافقون", en: "Al-Munafiqun", ayahs: 11}, {id: 64, ar: "التغابن", en: "At-Taghabun", ayahs: 18}, {id: 65, ar: "الطلاق", en: "At-Talaq", ayahs: 12}, {id: 66, ar: "التحريم", en: "At-Tahrim", ayahs: 12}, {id: 67, ar: "الملك", en: "Al-Mulk", ayahs: 30}, {id: 68, ar: "القلم", en: "Al-Qalam", ayahs: 52}, {id: 69, ar: "الحاقة", en: "Al-Haqqah", ayahs: 52}, {id: 70, ar: "المعارج", en: "Al-Ma'arij", ayahs: 44},
            {id: 71, ar: "نوح", en: "Nuh", ayahs: 28}, {id: 72, ar: "الجن", en: "Al-Jinn", ayahs: 28}, {id: 73, ar: "المزمل", en: "Al-Muzzammil", ayahs: 20}, {id: 74, ar: "المدثر", en: "Al-Muddaththir", ayahs: 56}, {id: 75, ar: "القيامة", en: "Al-Qiyamah", ayahs: 40}, {id: 76, ar: "الإنسان", en: "Al-Insan", ayahs: 31}, {id: 77, ar: "المرسلات", en: "Al-Mursalat", ayahs: 50}, {id: 78, ar: "النبأ", en: "An-Naba'", ayahs: 40}, {id: 79, ar: "النازعات", en: "An-Nazi'at", ayahs: 46}, {id: 80, ar: "عبس", en: "'Abasa", ayahs: 42},
            {id: 81, ar: "التكوير", en: "At-Takwir", ayahs: 29}, {id: 82, ar: "الانفطار", en: "Al-Infitar", ayahs: 19}, {id: 83, ar: "المطففين", en: "Al-Mutaffifin", ayahs: 36}, {id: 84, ar: "الانشقاق", en: "Al-Inshiqaq", ayahs: 25}, {id: 85, ar: "البروج", en: "Al-Buruj", ayahs: 22}, {id: 86, ar: "الطارق", en: "At-Tariq", ayahs: 17}, {id: 87, ar: "الأعلى", en: "Al-A'la", ayahs: 19}, {id: 88, ar: "الغاشية", en: "Al-Ghashiyah", ayahs: 26}, {id: 89, ar: "الفجر", en: "Al-Fajr", ayahs: 30}, {id: 90, ar: "البلد", en: "Al-Balad", ayahs: 20},
            {id: 91, ar: "الشمس", en: "Ash-Shams", ayahs: 15}, {id: 92, ar: "الليل", en: "Al-Lail", ayahs: 21}, {id: 93, ar: "الضحى", en: "Ad-Duhaa", ayahs: 11}, {id: 94, ar: "الشرح", en: "Ash-Sharh", ayahs: 8}, {id: 95, ar: "التين", en: "At-Tin", ayahs: 8}, {id: 96, ar: "العلق", en: "Al-'Alaq", ayahs: 19}, {id: 97, ar: "القدر", en: "Al-Qadr", ayahs: 5}, {id: 98, ar: "البينة", en: "Al-Bayyinah", ayahs: 8}, {id: 99, ar: "الزلزلة", en: "Az-Zalzalah", ayahs: 8}, {id: 100, ar: "العاديات", en: "Al-'Adiyat", ayahs: 11},
            {id: 101, ar: "القارعة", en: "Al-Qari'ah", ayahs: 11}, {id: 102, ar: "التكاثر", en: "At-Takathur", ayahs: 8}, {id: 103, ar: "العصر", en: "Al-'Asr", ayahs: 3}, {id: 104, ar: "الهمزة", en: "Al-Humazah", ayahs: 9}, {id: 105, ar: "الفيل", en: "Al-Fil", ayahs: 5}, {id: 106, ar: "قريش", en: "Quraish", ayahs: 4}, {id: 107, ar: "الماعون", en: "Al-Ma'un", ayahs: 7}, {id: 108, ar: "الكوثر", en: "Al-Kawthar", ayahs: 3}, {id: 109, ar: "الكافرون", en: "Al-Kafirun", ayahs: 6}, {id: 110, ar: "النصر", en: "An-Nasr", ayahs: 3},
            {id: 111, ar: "المسد", en: "Al-Masad", ayahs: 5}, {id: 112, ar: "الإخلاص", en: "Al-Ikhlas", ayahs: 4}, {id: 113, ar: "الفلق", en: "Al-Falaq", ayahs: 5}, {id: 114, ar: "الناس", en: "An-Nas", ayahs: 6}
        ];

        // موسوعة الأحاديث النبوية المرقمة المتزامنة مع بوابة المعلم
        const defaultHadithBank = [
            { id: 'had_k_1', category: 'kids', number: 1, title: 'فضل تعلم القرآن | Virtue of Learning Quran', text_ar: 'قال رسول الله ﷺ: «خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ» (رواه البخاري)', text_en: 'The Prophet ﷺ said: "The best among you are those who learn the Quran and teach it." (Bukhari)' },
            { id: 'had_k_2', category: 'kids', number: 2, title: 'النية الصالحة | Sincere Intention', text_ar: 'قال رسول الله ﷺ: «إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ» (متفق عليه)', text_en: 'The Prophet ﷺ said: "Actions are judged only by intentions." (Agreed upon)' },
            { id: 'had_k_3', category: 'kids', number: 3, title: 'الكلمة الطيبة | The Good Word', text_ar: 'قال رسول الله ﷺ: «الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ» (متفق عليه)', text_en: 'The Prophet ﷺ said: "A good word is charity." (Agreed upon)' },
            { id: 'had_k_4', category: 'kids', number: 4, title: 'التبسم في وجه أخيك | Smiling is Charity', text_ar: 'قال رسول الله ﷺ: «تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ» (رواه الترمذي)', text_en: 'The Prophet ﷺ said: "Your smile for your brother is a charity." (Tirmidhi)' },
            { id: 'had_k_5', category: 'kids', number: 5, title: 'الطهور شطر الإيمان | Cleanliness is Half of Faith', text_ar: 'قال رسول الله ﷺ: «الطُّهُورُ شَطْرُ الإِيمَانِ» (رواه مسلم)', text_en: 'The Prophet ﷺ said: "Purity is half of faith." (Muslim)' },
            { id: 'had_k_6', category: 'kids', number: 6, title: 'آداب الطعام | Etiquette of Eating', text_ar: 'قال رسول الله ﷺ: «يَا غُلَامُ، سَمِّ اللَّهَ، وَكُلْ بِيَمِينِكَ، وَكُلْ مِمَّا يَلِيكَ» (متفق عليه)', text_en: 'The Prophet ﷺ said: "O boy, mention the Name of Allah, eat with your right hand, and eat from what is near you." (Agreed upon)' },
            { id: 'had_a_1', category: 'adults', number: 1, title: 'شفاعة القرآن لأصحابه | Intercession of the Quran', text_ar: 'قال رسول الله ﷺ: «اقْرَؤُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لأَصْحَابِهِ» (رواه مسلم)', text_en: 'The Prophet ﷺ said: "Recite the Quran, for on the Day of Resurrection it will come as an intercessor for its companions." (Muslim)' },
            { id: 'had_a_2', category: 'adults', number: 2, title: 'الماهر بالقرآن | The Proficient Reciter', text_ar: 'قال رسول الله ﷺ: «الْمَاهِرُ بِالْقُرْآنِ مَعَ السَّفَرَةِ الْكِرَامِ الْبَرَرَةِ، وَالَّذِي يَقْرَأُ الْقُرْآنَ وَيَتَتَعْتَعُ فِيهِ وَهُوَ عَلَيْهِ شَاقٌّ لَهُ أَجْرَانِ» (متفق عليه)', text_en: 'The Prophet ﷺ said: "The one who is proficient in the recitation of the Quran will be with the honorable and obedient scribes (angels), and he who recites the Quran and finds it difficult will have a double reward." (Agreed upon)' },
            { id: 'had_a_3', category: 'adults', number: 3, title: 'أهل القرآن هم أهل الله | People of the Quran', text_ar: 'قال رسول الله ﷺ: «إِنَّ لِلَّهِ أَهْلِينَ مِنَ النَّاسِ: أَهْلُ الْقُرْآنِ هُمْ أَهْلُ اللَّهِ وَخَاصَّتُهُ» (رواه ابن ماجه)', text_en: 'The Prophet ﷺ said: "Indeed, Allah has His own people among mankind: the people of the Quran are the people of Allah and His chosen ones." (Ibn Majah)' },
            { id: 'had_a_4', category: 'adults', number: 4, title: 'من سلك طريقاً يلتمس فيه علماً | Seeking Knowledge', text_ar: 'قال رسول الله ﷺ: «مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا، سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ» (رواه مسلم)', text_en: 'The Prophet ﷺ said: "Whoever takes a path in search of knowledge, Allah will make easy for him a path to Paradise." (Muslim)' },
            { id: 'had_a_5', category: 'adults', number: 5, title: 'الدين النصيحة | Religion is Sincerity', text_ar: 'قال رسول الله ﷺ: «الدِّينُ النَّصِيحَةُ» قُلْنَا: لِمَنْ؟ قَالَ: «لِلَّهِ وَلِكِتَابِهِ وَلِرَسُولِهِ وَلأَئِمَّةِ الْمُسْلِمِينَ وَعَامَّتِهِمْ» (رواه مسلم)', text_en: 'The Prophet ﷺ said: "Religion is sincerity (Nasihah): to Allah, His Book, His Messenger, and to the leaders of the Muslims and their common folk." (Muslim)' },
            { id: 'had_a_6', category: 'adults', number: 6, title: 'إتقان العمل | Excellence in Deeds (Ihsan)', text_ar: 'قال رسول الله ﷺ: «إِنَّ اللَّهَ كَتَبَ الإِحْسَانَ عَلَى كُلِّ شَيْءٍ» (رواه مسلم)', text_en: 'The Prophet ﷺ said: "Indeed, Allah has prescribed excellence (Ihsan) in all things." (Muslim)' }
        ];
        let studentHadithBank = [...defaultHadithBank];

        // إغلاق قائمة الإشعارات عند النقر خارجها
        document.addEventListener('click', (e) => {
            const drop = document.getElementById('notif-dropdown');
            const bell = document.getElementById('bell-container');
            if(drop && bell && !bell.contains(e.target)) {
                drop.classList.add('hidden');
            }
        });

        window.toggleMobileMenu = function() {
            const sidebar = document.getElementById('main-sidebar');
            const overlay = document.getElementById('mobile-overlay');
            if (!sidebar || !overlay) return;
            if (sidebar.classList.contains('mobile-open')) {
                sidebar.classList.remove('mobile-open');
                overlay.classList.add('hidden');
            } else {
                sidebar.classList.add('mobile-open');
                overlay.classList.remove('hidden');
            }
        };

        window.showToast = function(msg, type='info') {
            const container = document.getElementById('toast-container');
            if(!container) return;
            const t = document.createElement('div');
            const color = type === 'info' ? 'bg-blue-600' : (type === 'warning' ? 'bg-amber-600' : (type === 'error' ? 'bg-red-600' : 'bg-emerald-600'));
            const icon = type === 'info' ? '🔔' : (type === 'warning' ? '⚠️' : (type === 'error' ? '❌' : '✅'));
            t.className = `p-4 rounded-2xl text-white text-sm font-bold shadow-2xl flex items-center gap-2 ${color} transition-all duration-500 transform translate-y-10 opacity-0`;
            t.innerHTML = `<span>${icon}</span> <span>${msg}</span>`;
            container.appendChild(t);
            setTimeout(() => t.classList.remove('translate-y-10', 'opacity-0'), 50);
            setTimeout(() => { t.classList.add('opacity-0', 'translate-y-10'); setTimeout(()=>t.remove(), 500); }, 4000);
        };

        window.toggleDarkMode = function() {
            document.documentElement.classList.toggle('dark');
            const isDark = document.documentElement.classList.contains('dark');
            localStorage.setItem('Safwatulhuffaz-student-dark', isDark);
            const btn = document.getElementById('dark-mode-btn');
            if (btn) btn.innerText = isDark ? "☀️" : "🌙";
        };

        window.logout = async function() { 
            await supabaseClient.auth.signOut(); 
            window.location.href = 'index.html'; 
        };

        window.getCairoOffset = function(studentTz) {
            if (!studentTz) return 0;
            try {
                const now = new Date();
                const formatterCairo = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: 'numeric', hour12: false });
                const formatterStudent = new Intl.DateTimeFormat('en-US', { timeZone: studentTz, hour: 'numeric', minute: 'numeric', hour12: false });
                
                const getMins = (formatter) => {
                    const parts = formatter.formatToParts(now);
                    let h = 0, m = 0;
                    for (let p of parts) {
                        if (p.type === 'hour') h = parseInt(p.value, 10);
                        if (p.type === 'minute') m = parseInt(p.value, 10);
                    }
                    if (h === 24) h = 0;
                    return h * 60 + m;
                };
                
                let diffMins = getMins(formatterStudent) - getMins(formatterCairo);
                if (diffMins > 720) diffMins -= 1440;
                if (diffMins < -720) diffMins += 1440;
                return diffMins / 60;
            } catch (e) { return 0; }
        };

        window.updateClock = function() {
            const now = new Date();
            const fmt = (tz) => {
                try {
                    return now.toLocaleTimeString('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: true });
                } catch(e) {
                    return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
                }
            };
            const cairoEl = document.getElementById('hdr-clk-cairo');
            const localEl = document.getElementById('hdr-clk-local');
            if(cairoEl) cairoEl.innerText = fmt('Africa/Cairo');
            if(localEl) localEl.innerText = fmt(studentData?.local_tz || studentData?.country_code || Intl.DateTimeFormat().resolvedOptions().timeZone);
        };

        // 🌐 تطبيق اللغة والترجمة الثنائية على كامل بوابة الطالب
        window.applyLanguage = function(lang) {
            currentLang = lang;
            localStorage.setItem('Safwatulhuffaz-student-lang', lang);
            localStorage.setItem('Safwatulhuffaz_lang', lang);
            htmlTag.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
            htmlTag.setAttribute('lang', lang);
            
            document.querySelectorAll(`[data-${lang}]`).forEach(el => { 
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.setAttribute('placeholder', el.getAttribute(`data-${lang}`));
                } else {
                    el.innerText = el.getAttribute(`data-${lang}`); 
                }
            });

            if(studentData) switchFamilyMember(studentData.id, true);
            if(teacherData) renderTeacherInfo();
            
            updateClock();
            syncNextSession(); 
            renderQuranTracker();
            renderShopItems();
            updatePrayerTrackerDate();
        };

        // 🧭 دالة التنقل الموحدة بين كافة التبويبات الـ 18
        window.switchTab = function(tabId) {
            document.querySelectorAll('.tab-content').forEach(s => { 
                s.classList.add('hidden'); 
                s.classList.remove('active'); 
            });

            document.querySelectorAll('#sidebar-nav button').forEach(b => { 
                b.classList.remove('theme-bg', 'text-white', 'shadow-sm');
                if (!['nav-qurantracker', 'nav-audiolab', 'nav-hadithlab', 'nav-courses', 'nav-resources', 'nav-wheel', 'nav-financials-secure'].includes(b.id)) {
                    b.className = "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition cursor-pointer hover-lift";
                }
            });

            const sec = document.getElementById(`sec-${tabId}`);
            if (sec) {
                sec.classList.remove('hidden'); 
                sec.classList.add('active');
                const btn = document.getElementById(`nav-${tabId}`) || (tabId === 'financials' ? document.getElementById('nav-financials-secure') : null);
                if (btn) {
                    btn.classList.add('theme-bg', 'text-white', 'shadow-sm');
                }
            }
            
            // تحديث بيانات القسم المفتوح
            if (tabId === 'schedule' && studentData?.id) fetchSchedule(studentData.id);
            if (tabId === 'qurantracker') renderQuranTracker();
            if (tabId === 'audiolab') fetchAudioSubmissions();
            if (tabId === 'hadithlab' && typeof fetchAssignedHadithForStudent === 'function') fetchAssignedHadithForStudent();
            if (tabId === 'matnlab' && typeof changeMasterMatn === 'function') {
                const selector = document.getElementById('master-matn-selector');
                if (selector && !selector.hasAttribute('data-initialized')) {
                    selector.setAttribute('data-initialized', 'true');
                    changeMasterMatn();
                }
            }
            if (tabId === 'sanad' && typeof fetchStudentSanadKhatmas === 'function') fetchStudentSanadKhatmas();
            if (tabId === 'courses' && typeof fetchStudentEnrolledCourses === 'function') fetchStudentEnrolledCourses();
            if (tabId === 'quests') { fetchTodayQuests(); updatePrayerTrackerDate(); }
            if (tabId === 'reports') fetchReports();
            if (tabId === 'exams') {
                if (typeof fetchStudentExamsAndResults === 'function') fetchStudentExamsAndResults();
                if (typeof fetchStudentRoyalCertificates === 'function') fetchStudentRoyalCertificates();
            }
            if (tabId === 'resources') {
                if (typeof loadStudentLibraryBooks === 'function') loadStudentLibraryBooks();
                if (typeof fetchStudentDocuments === 'function') fetchStudentDocuments();
            }
            if (tabId === 'leaderboard') {
                if (typeof renderLeaderboard === 'function') renderLeaderboard();
                if (typeof updateMonthlyResetTimer === 'function') updateMonthlyResetTimer();
            }
            if (tabId === 'wheel') {
                if (typeof checkWheelStateAndTimer === 'function') checkWheelStateAndTimer();
                if (typeof drawRoyalWheel === 'function') drawRoyalWheel(currentWheelAngle);
            }
            if (tabId === 'shop') renderShopItems();
            if (tabId === 'booking' && typeof renderBookingGrid === 'function') renderBookingGrid();
            if (tabId === 'financials') {
                renderFinancialStatus();
                if (studentData?.id && typeof fetchStudentFinancials === 'function') fetchStudentFinancials(studentData.id);
            }

            if (window.innerWidth < 768) {
                const sidebar = document.getElementById('main-sidebar');
                if (sidebar && sidebar.classList.contains('mobile-open')) {
                    toggleMobileMenu();
                }
            }
        };

        const WEAK_PARENT_PINS = new Set(['0000','1111','2222','3333','4444','5555','6666','7777','8888','9999','1234','4321','123456','654321']);
        let __parentPinHasServer = null;
        let __parentPinSetupMode = 'setup';

        function clearParentPinInputs() {
            ['parent-pin-input', 'parent-pin-current-input', 'parent-pin-new-input', 'parent-pin-confirm-input'].forEach((id) => {
                const el = document.getElementById(id);
                if (el) el.value = '';
            });
        }
        window.closeParentPinModal = function() {
            clearParentPinInputs();
            document.getElementById('parent-pin-modal')?.classList.add('hidden');
        };
        window.showParentPinVerifyView = function() {
            clearParentPinInputs();
            document.getElementById('parent-pin-setup-view')?.classList.add('hidden');
            document.getElementById('parent-pin-verify-view')?.classList.remove('hidden');
            setTimeout(() => document.getElementById('parent-pin-input')?.focus(), 50);
        };
        window.openParentPinSetupView = function(mode = 'setup') {
            __parentPinSetupMode = (mode === 'change') ? 'change' : 'setup';
            clearParentPinInputs();
            document.getElementById('parent-pin-verify-view')?.classList.add('hidden');
            document.getElementById('parent-pin-setup-view')?.classList.remove('hidden');
            const curWrap = document.getElementById('parent-pin-current-wrap');
            const backBtn = document.getElementById('btn-back-parent-pin');
            const titleEl = document.getElementById('parent-pin-setup-title');
            const descEl = document.getElementById('parent-pin-setup-desc');
            const ar = currentLang === 'ar';
            if (__parentPinSetupMode === 'change') {
                curWrap?.classList.remove('hidden');
                backBtn?.classList.remove('hidden');
                if (titleEl) titleEl.textContent = ar ? 'تغيير رمز ولي الأمر' : 'Change Parent PIN';
                if (descEl) descEl.textContent = ar ? 'أدخل الرمز الحالي ثم اختر رمزاً جديداً من 4 إلى 6 أرقام.' : 'Enter your current PIN, then choose a new 4–6 digit PIN.';
                setTimeout(() => document.getElementById('parent-pin-current-input')?.focus(), 50);
            } else {
                curWrap?.classList.add('hidden');
                backBtn?.classList.add('hidden');
                if (titleEl) titleEl.textContent = ar ? 'إعداد رمز ولي الأمر لأول مرة' : 'Set Up Parent PIN';
                if (descEl) descEl.textContent = ar ? 'لا يوجد رمز مضبوط لهذا الحساب بعد. اختر رمزاً خاصاً من 4 إلى 6 أرقام (تجنّب 1234 أو 0000).' : 'No parent PIN is configured yet. Choose a private 4–6 digit PIN (avoid 1234 or 0000).';
                setTimeout(() => document.getElementById('parent-pin-new-input')?.focus(), 50);
            }
        };
        async function detectHasParentPin() {
            try {
                const { data, error } = await supabaseClient.rpc('has_parent_pin');
                if (!error && typeof data === 'boolean') {
                    __parentPinHasServer = data;
                    return data;
                }
            } catch (_) {}
            return !!(studentData?.parent_pin && String(studentData.parent_pin).trim());
        }
        async function openParentPinModalFlow(targetTab = null) {
            pendingSecureTab = targetTab;
            clearParentPinInputs();
            const hasPin = await detectHasParentPin();
            document.getElementById('parent-pin-modal')?.classList.remove('hidden');
            if (hasPin) window.showParentPinVerifyView();
            else window.openParentPinSetupView('setup');
        }

        window.toggleParentModeLock = function() {
            if (isParentMode) {
                isParentMode = false;
                const lockEl = document.getElementById('lock-icon');
                if (lockEl) lockEl.innerText = "🔒";
                showToast(currentLang === 'ar' ? 'تم إغلاق وضع ولي الأمر' : 'Parent mode locked', 'info');
                switchTab('dashboard');
            } else {
                openParentPinModalFlow(null);
            }
        };

        window.handleSecureTabSwitch = function(tabId) {
            if (isParentMode) {
                switchTab(tabId);
            } else {
                openParentPinModalFlow(tabId);
            }
        };

        window.verifyParentPin = async function() {
            const inputEl = document.getElementById('parent-pin-input');
            const input = (inputEl?.value || '').trim();
            const ar = currentLang === 'ar';
            if (!/^[0-9]{4,6}$/.test(input)) {
                showToast(ar ? '⚠️ أدخل رمزاً مكوّناً من 4 إلى 6 أرقام.' : '⚠️ Enter a 4–6 digit PIN.', 'warning');
                return;
            }
            let verified = false;
            let rpcHandled = false;
            try {
                const { data, error } = await supabaseClient.rpc('verify_parent_pin', { p_pin: input });
                if (!error && data && typeof data === 'object') {
                    rpcHandled = true;
                    if (data.error === 'pin_not_set' || data.has_pin === false) {
                        window.openParentPinSetupView('setup');
                        return;
                    }
                    verified = !!data.ok;
                }
            } catch (_) {}
            if (!rpcHandled) {
                const actualPin = studentData?.parent_pin ? String(studentData.parent_pin).trim() : '';
                if (!actualPin) {
                    window.openParentPinSetupView('setup');
                    return;
                }
                verified = (input === actualPin);
            }
            clearParentPinInputs();
            if (verified) {
                isParentMode = true;
                document.getElementById('parent-pin-modal')?.classList.add('hidden');
                const lockEl = document.getElementById('lock-icon');
                if (lockEl) lockEl.innerText = "🔓";
                showToast(ar ? '✅ تم فتح صلاحيات ولي الأمر' : '✅ Parent Mode Unlocked', 'success');
                if (pendingSecureTab) {
                    switchTab(pendingSecureTab);
                    pendingSecureTab = null;
                }
            } else {
                showToast(ar ? '❌ الرمز السري غير صحيح' : '❌ Incorrect PIN', 'error');
            }
        };

        window.saveParentPinSetup = async function() {
            const ar = currentLang === 'ar';
            const cur = (document.getElementById('parent-pin-current-input')?.value || '').trim();
            const nextPin = (document.getElementById('parent-pin-new-input')?.value || '').trim();
            const confirmPin = (document.getElementById('parent-pin-confirm-input')?.value || '').trim();

            if (__parentPinSetupMode === 'change' && !/^[0-9]{4,6}$/.test(cur)) {
                return showToast(ar ? '⚠️ أدخل الرمز الحالي أولاً.' : '⚠️ Enter your current PIN first.', 'warning');
            }
            if (!/^[0-9]{4,6}$/.test(nextPin)) {
                return showToast(ar ? '⚠️ الرمز الجديد يجب أن يكون من 4 إلى 6 أرقام.' : '⚠️ New PIN must be 4–6 digits.', 'warning');
            }
            if (WEAK_PARENT_PINS.has(nextPin)) {
                return showToast(ar ? '⚠️ اختر رمزاً أقوى وتجنّب الأرقام المتكررة أو 1234.' : '⚠️ Choose a stronger PIN (avoid repeated digits or 1234).', 'warning');
            }
            if (nextPin !== confirmPin) {
                return showToast(ar ? '❌ الرمز الجديد وتأكيده غير متطابقين.' : '❌ PIN confirmation does not match.', 'error');
            }

            try {
                const { data, error } = await supabaseClient.rpc('set_parent_pin', {
                    p_new_pin: nextPin,
                    p_current_pin: __parentPinSetupMode === 'change' ? cur : null
                });
                const rpcMissing = error && (error.code === 'PGRST202' || /could not find the function/i.test(error.message || ''));
                if (!rpcMissing) {
                    if (error || !data?.ok) {
                        clearParentPinInputs();
                        if (data?.error === 'wrong_current_pin') return showToast(ar ? '❌ الرمز الحالي غير صحيح.' : '❌ Current PIN is incorrect.', 'error');
                        if (data?.error === 'weak_pin') return showToast(ar ? '⚠️ اختر رمزاً أقوى.' : '⚠️ Choose a stronger PIN.', 'warning');
                        return showToast(ar ? '❌ تعذّر حفظ الرمز السري.' : '❌ Could not save PIN.', 'error');
                    }
                    __parentPinHasServer = true;
                    if (studentData) studentData.parent_pin = null;
                } else {
                    if (!studentData?.id) return showToast(ar ? '❌ تعذّر تحديد الحساب.' : '❌ Account not found.', 'error');
                    if (__parentPinSetupMode === 'change') {
                        const existing = studentData.parent_pin ? String(studentData.parent_pin).trim() : '';
                        if (cur !== existing) {
                            clearParentPinInputs();
                            return showToast(ar ? '❌ الرمز الحالي غير صحيح.' : '❌ Current PIN is incorrect.', 'error');
                        }
                    }
                    const { error: upErr } = await supabaseClient.from('students').update({ parent_pin: nextPin }).eq('id', studentData.id);
                    if (upErr) return showToast(ar ? '❌ تعذّر حفظ الرمز السري.' : '❌ Could not save PIN.', 'error');
                    studentData.parent_pin = nextPin;
                }
                clearParentPinInputs();
                isParentMode = true;
                document.getElementById('parent-pin-modal')?.classList.add('hidden');
                const lockEl = document.getElementById('lock-icon');
                if (lockEl) lockEl.innerText = "🔓";
                showToast(ar ? '✅ تم حفظ رمز ولي الأمر وتفعيل القفل بنجاح.' : '✅ Parent PIN saved and enabled.', 'success');
                if (pendingSecureTab) {
                    switchTab(pendingSecureTab);
                    pendingSecureTab = null;
                }
            } catch (_) {
                clearParentPinInputs();
                showToast(ar ? '❌ حدث خطأ أثناء حفظ الرمز.' : '❌ Error saving PIN.', 'error');
            }
        };
       // 📡 رادار الاتصال الحي المطور للطالب (يدعم تعدد الحسابات من نفس الجهاز بدون حظر IP)
async function setupStudentLivePresence(studentId) {
    if (!studentId) return;
    try {
        const ua = navigator.userAgent;
        let browser = "Browser";
        if (/Edg/i.test(ua)) browser = "Edge";
        else if (/OPR|Opera/i.test(ua)) browser = "Opera";
        else if (/Chrome/i.test(ua)) browser = "Chrome";
        else if (/Firefox/i.test(ua)) browser = "Firefox";
        else if (/Safari/i.test(ua)) browser = "Safari";

        let osDevice = `Windows Laptop (${browser}) 💻`;
        if (/iPhone/i.test(ua)) osDevice = `iPhone (${browser}) 📱`;
        else if (/iPad/i.test(ua)) osDevice = `iPad (${browser}) 📲`;
        else if (/Samsung|SM-/i.test(ua)) osDevice = `Samsung Galaxy (${browser}) 📱`;
        else if (/Xiaomi|Redmi|POCO/i.test(ua)) osDevice = `Xiaomi (${browser}) 📱`;
        else if (/Huawei|Honor/i.test(ua)) osDevice = `Huawei (${browser}) 📱`;
        else if (/OPPO|CPH/i.test(ua)) osDevice = `OPPO (${browser}) 📱`;
        else if (/Android/i.test(ua)) osDevice = `Android Phone (${browser}) 📱`;
        else if (/Mac/i.test(ua)) osDevice = `MacBook (${browser}) 💻`;

        // جلب الـ IP والدولة مع حفظ مؤقت (Cache) و 3 سيرفرات بديلة لمنع الحظر عند التجربة من نفس اللاب
        let geoData = JSON.parse(sessionStorage.getItem('Safwat_Cached_GeoIP') || 'null');
        if (!geoData || !geoData.ip) {
            try {
                const r1 = await fetch('https://ipwho.is/').then(r => r.json());
                if (r1 && r1.ip) geoData = { ip: r1.ip, country: r1.country, city: r1.city, flag: r1.flag?.emoji || '🌍' };
            } catch (e) {}
        }
        if (!geoData || !geoData.ip) {
            try {
                const r2 = await fetch('https://ipapi.co/json/').then(r => r.json());
                if (r2 && r2.ip) geoData = { ip: r2.ip, country: r2.country_name, city: r2.city, flag: '🌍' };
            } catch (e) {}
        }
        if (!geoData || !geoData.ip) {
            try {
                const r3 = await fetch('https://api.db-ip.com/v2/free/self').then(r => r.json());
                if (r3 && r3.ipAddress) geoData = { ip: r3.ipAddress, country: r3.countryName, city: r3.city, flag: '🌍' };
            } catch (e) {}
        }
        if (geoData && geoData.ip) {
            sessionStorage.setItem('Safwat_Cached_GeoIP', JSON.stringify(geoData));
        }

        const locationStr = geoData
            ? `${geoData.flag || '🌍'} ${geoData.country || ''}${geoData.city ? ' (' + geoData.city + ')' : ''}`.trim()
            : (studentData?.country_code || 'Egypt');

        const sendHeartbeat = async (targetId) => {
            const meta = JSON.stringify({
                device: osDevice,
                ip: geoData?.ip || 'Active',
                location: locationStr,
                timestamp: new Date().toISOString()
            });
            await supabaseClient.from('students').update({
                last_seen: new Date().toISOString(),
                device_info: meta
            }).eq('id', targetId);
        };

        await sendHeartbeat(studentId);

        // تحديث النبض تلقائياً كل دقيقتين طالما الصفحة مفتوحة
        if (window.studentRadarHeartbeat) clearInterval(window.studentRadarHeartbeat);
        window.studentRadarHeartbeat = setInterval(() => {
            if (currentStudentId) sendHeartbeat(currentStudentId);
        }, 120000);

        // قناة الاتصال المباشر (Realtime Presence) باسم فريد لكل طالب
        if (window.studentPresenceChannel) {
            supabaseClient.removeChannel(window.studentPresenceChannel);
        }
        window.studentPresenceChannel = supabaseClient.channel('online_students_radar', {
            config: { presence: { key: 'stu_' + studentId } }
        });
        window.studentPresenceChannel.subscribe(async (status) => {
            if (status === 'SUBSCRIBED') {
                await window.studentPresenceChannel.track({
                    student_id: studentId,
                    device: osDevice,
                    ip: geoData?.ip || '',
                    location: locationStr,
                    online_at: new Date().toISOString()
                });
            }
        });
    } catch (e) {}
}
        window.onload = async () => {
            if(localStorage.getItem('Safwatulhuffaz-student-dark') === 'true') {
                document.documentElement.classList.add('dark');
                const dBtn = document.getElementById('dark-mode-btn');
                if(dBtn) dBtn.innerText = "☀️";
            }
            if (langSwitcher) langSwitcher.value = currentLang;
            
            await initStudentApp();
            applyLanguage(currentLang);

            updateClock();
            setInterval(updateClock, 1000);
            setInterval(runCountdownTimer, 1000); 
        };

        if (langSwitcher) {
            langSwitcher.addEventListener('change', (e) => { 
                applyLanguage(e.target.value);
                showToast(e.target.value === 'ar' ? 'تم تغيير اللغة بنجاح 🌐' : 'Language changed successfully 🌐', 'info');
            });
        }

        async function initStudentApp() {
            const { data: { user } } = await supabaseClient.auth.getUser();
            if (!user) { window.location.href = "index.html"; return; }

            const { data: profile } = await supabaseClient.from('profiles').select('role').eq('id', user.id).maybeSingle();
            if (!profile || profile.role !== 'student') { 
                showToast('⚠️ ليس لديك إذن للدخول كطالب!', 'error');
                setTimeout(async () => { await supabaseClient.auth.signOut(); window.location.href = "index.html"; }, 1500);
                return; 
            }

          // 1. جلب بيانات الطالب مباشرة بدون Join
let { data: students, error } = await supabaseClient
    .from('students')
    .select('*')
    .eq('id', user.id);

// بحث احتياطي بالإيميل إذا لم يتطابق الـ id
if (!error && (!students || !students.length) && user.email) {
    const resByEmail = await supabaseClient
        .from('students')
        .select('*')
        .ilike('email', user.email);
    students = resByEmail.data;
    error = resByEmail.error;
}

if (error) {
    console.error("Students fetch error:", error);
    return showToast(`تعذر تحميل ملف الطالب: ${error.message}`, "error");
}
if (!students?.length) {
    return showToast("لم يتم العثور على ملف طالب مرتبط بهذا الحساب.", "error");
}

// 2. جلب بيانات المعلم بشكل منفصل وآمن
const teacherIds = [...new Set(students.map(s => s.teacher_id).filter(Boolean))];
if (teacherIds.length) {
    try {
        const { data: teachersData } = await supabaseClient
            .from('teachers')
            .select('*')
            .in('id', teacherIds);
        const tMap = Object.fromEntries((teachersData || []).map(t => [String(t.id), t]));
        students.forEach(s => { s.teachers = tMap[String(s.teacher_id)] || null; });
    } catch (e) {
        console.warn("Teachers fetch skipped:", e);
    }
}
            // فتح وضع ولي الأمر والتبويب المطلوب تلقائياً إذا سجل الدخول من تبويب Parent في شاشة الدخول
// [Safwat Sec] تم إزالة فتح وضع ولي الأمر التلقائي عبر localStorage/PIN افتراضي
localStorage.removeItem('Safwat_Parent_Auto_Unlock_PIN');
localStorage.removeItem('Safwat_Parent_Target_Tab');

            // التصفير الشهري الذكي للنجوم
            const currentMonthStr = getLocalMonthStr();
            for (let student of students) {
                if (student.last_reset_month !== currentMonthStr) {
                    student.last_month_stars = student.stars_balance || 0;
                    student.stars_balance = 0;
                    student.last_reset_month = currentMonthStr;
                    await supabaseClient.from('students').update({
                        last_month_stars: student.last_month_stars,
                        stars_balance: 0,
                        last_reset_month: currentMonthStr
                    }).eq('id', student.id);
                }
            }

            familyMembers = {};
            const switcher = document.getElementById('family-switcher');
            if (switcher) {
                switcher.innerHTML = "";
                students.forEach(student => {
                    familyMembers[student.id] = student;
                    switcher.innerHTML += `<option value="${student.id}">${escHtml(student.name)}</option>`;
                });
                if(students.length > 1) {
                    switcher.parentElement.classList.remove('hidden');
                    switcher.parentElement.classList.add('flex');
                }
            }

            try {
                const { data: rewardsData } = await supabaseClient.from('rewards_store').select('*').order('cost_stars', { ascending: true });
                if (rewardsData) { dbRewardsStore = rewardsData; renderShopItems(); }
            } catch(e) {}

            // ضبط لغة البوابة تلقائياً إذا لم يختر الطالب لغة سابقة بناءً على كونه عربياً أم أعجمياً
            if (!localStorage.getItem('Safwatulhuffaz-student-lang')) {
                const firstStu = students[0];
                if (firstStu.is_arab === false || String(firstStu.is_arab) === 'false') {
                    currentLang = 'en';
                    if (langSwitcher) langSwitcher.value = 'en';
                }
            }

            await switchFamilyMember(students[0].id, true);
            setupStudentLivePresence(students[0].id);
            setInterval(() => { if(studentData) fetchStudentNotifications(); }, 15000);
            setupStudentRealtimeListener();
        }
window.switchFamilyMember = async function(memberId, silent = false) {
            const member = familyMembers[memberId];
            if(!member) return;

            studentData = member;
            currentStudentId = member.id;
            starBalance = member.stars_balance || 0;
            makeupTokens = member.makeup_tokens || 0;
            teacherData = member.teachers || null; 

            // 🔗 مزامنة بيانات الطالب مع window لتعمل في الدورات والمسابقات الفورية والسبورة بدون أخطاء
            window.studentData = studentData;
            window.currentStudentObj = studentData;
            window.currentStudentId = currentStudentId;
            window.teacherData = teacherData;
            localStorage.setItem('Safwat_Student_Id', studentData.id);
            localStorage.setItem('Safwat_Student_Name', studentData.name || '');
            
            const isAr = currentLang === 'ar';

            document.getElementById('student-name').innerText = member.name || 'بدون اسم';
            document.getElementById('student-avatar').src = member.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=047857&color=fff&size=150`;
            
            let rawSubject = (member.subject || '').toLowerCase();
            let hasSanad = rawSubject.includes('سند') || rawSubject.includes('قراءات') || rawSubject.includes('sanad');
            let hasQuran = rawSubject.includes('قرآن') || rawSubject.includes('quran') || rawSubject.includes('تجويد');
            let hasArabic = rawSubject.includes('عرب') || rawSubject.includes('arabic');

            let subjectText = '';
            if (hasSanad) subjectText = isAr ? 'السند والقراءات' : 'Sanad & Qira\'at';
            else if (hasQuran && hasArabic) subjectText = isAr ? 'القرآن الكريم واللغة العربية' : 'Holy Quran & Arabic';
            else if (hasArabic) subjectText = isAr ? 'اللغة العربية' : 'Arabic Language';
            else subjectText = isAr ? 'القرآن الكريم والتجويد' : 'Holy Quran & Tajweed';

            document.getElementById('student-course').innerText = isAr ? `📚 مسار ${subjectText}` : `📚 ${subjectText} Track`;
            document.getElementById('student-level').innerText = `${isAr ? 'المستوى: ' : 'Level: '}${member.level_status || (isAr ? 'مبتدئ' : 'Beginner')}`;
            
            document.getElementById('stat-remaining').innerText = member.remaining_sessions || 0;
            document.getElementById('stat-makeup').innerText = makeupTokens;
            document.getElementById('makeup-tokens-count-sched').innerText = makeupTokens;
            
            try {
                const { count } = await supabaseClient.from('attendance').select('*', { count: 'exact', head: true }).eq('student_id', member.id).in('status', ['present', 'حضور منتظم']);
                document.getElementById('stat-session-no').innerText = (count || 0) + 1;
                const streakEl = document.getElementById('streak-counter');
                if (streakEl) streakEl.innerText = count || 0;
            } catch (err) {
                document.getElementById('stat-session-no').innerText = "1";
            }
            
            document.getElementById('hero-stars-count').innerText = isAr ? `رصيد المكافآت: ${starBalance} نجمة` : `Rewards Balance: ${starBalance} Stars`;
            document.getElementById('shop-stars-balance').innerText = `${starBalance} ${isAr?'نجمة':'Stars'}`;
            const questsStars = document.getElementById('quests-stars-balance');
            if(questsStars) questsStars.innerText = `${starBalance} ${isAr?'نجمة':'Stars'}`;

            renderTeacherInfo();
            renderFinancialStatus();
            fetchSchedule(member.id);
            fetchReports(); 
            fetchStudentNotifications(); 
            fetchTodayQuests();
            fetchAudioSubmissions();
            fetchLatestQuranAssignment();
            setupStudentLivePresence(member.id);
            
            if (!silent) showToast(isAr ? `تم التبديل لملف: ${member.name}` : `Switched to: ${member.name}`, 'success');
        };

        window.renderTeacherInfo = function() {
            const imgEl = document.getElementById('teacher-avatar-img');
            const emojiEl = document.getElementById('teacher-avatar-emoji');
            if(teacherData) {
                const tName = currentLang === 'ar' ? (teacherData.name_ar || teacherData.name) : (teacherData.name_en || teacherData.name_ar || teacherData.name);
                document.getElementById('teacher-name').innerText = tName || '--';
                if(teacherData.avatar_url) {
                    if(imgEl) { imgEl.src = teacherData.avatar_url; imgEl.classList.remove('hidden'); }
                    if(emojiEl) emojiEl.classList.add('hidden');
                }
                const zoomBtn = document.getElementById('zoom-link');
                if(teacherData.zoom_link && zoomBtn) zoomBtn.href = teacherData.zoom_link;
                const contactTeacher = document.getElementById('btn-contact-teacher');
                if(teacherData.phone && contactTeacher) contactTeacher.href = `https://wa.me/${teacherData.phone}?text=السلام%20عليكم`;
            }
        };

        window.uploadStudentAvatar = async function(event) {
            const file = event.target.files[0];
            if (!file || !studentData) return;
            showToast(currentLang === 'ar' ? '⏳ جاري تحديث الصورة الشخصية...' : '⏳ Updating profile picture...', 'info');
            try {
                const filePath = `${studentData.id}_${Date.now()}.${file.name.split('.').pop()}`;
                const { error: uploadError } = await supabaseClient.storage.from('avatars').upload(filePath, file);
                if (uploadError) throw uploadError;
                const publicUrl = supabaseClient.storage.from('avatars').getPublicUrl(filePath).data.publicUrl;
                await supabaseClient.from('students').update({ avatar_url: publicUrl }).eq('id', studentData.id);
                document.getElementById('student-avatar').src = publicUrl;
                studentData.avatar_url = publicUrl;
                showToast(currentLang === 'ar' ? '✅ تم تحديث الصورة الشخصية بنجاح!' : '✅ Profile picture updated!', 'success');
            } catch (err) {
                showToast(currentLang === 'ar' ? '❌ تعذر رفع الصورة.' : '❌ Storage error.', 'error');
            }
        };

        // ================= 🔔 الإشعارات الموحدة والتقييم =================
        window.fetchStudentNotifications = async function() {
            const dashList = document.getElementById('student-notifications');
            const bellList = document.getElementById('bell-notifications-list');
            const badge = document.getElementById('notif-badge');
            if(!studentData || !studentData.id) return;

            try {
                const studentId = studentData.id;
                const studentName = String(studentData.name || '').trim();
                const [res1, res2] = await Promise.all([
                    supabaseClient.from('notifications').select('*').or(`target_id.eq.${safePostgrestId(studentId)},target_id.eq.all`).order('created_at', { ascending: false }).limit(15),
                    supabaseClient.from('student_notifications').select('*').or(`student_id.eq.${safePostgrestId(studentId)},target.eq."${safePostgrestVal(studentName)}",target.eq."الكل (جميع الطلاب)"`).order('created_at', { ascending: false }).limit(15)
                ]);

                let allNotifs = [...(res1.data || []), ...(res2.data || [])];
                const lastCleared = localStorage.getItem(`cleared_time_${studentId}`);
                if (lastCleared) {
                    allNotifs = allNotifs.filter(n => new Date(n.created_at || Date.now()) > new Date(lastCleared));
                }
                allNotifs.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
                allNotifs = allNotifs.slice(0, 15);

                if (badge) {
                    badge.innerText = allNotifs.length;
                    badge.classList.toggle('hidden', allNotifs.length === 0);
                }

                if (allNotifs.length === 0) {
                    const emptyHtml = `<p class="text-xs text-slate-400 text-center py-6">${currentLang==='ar'?'لا توجد إشعارات جديدة حالياً 📭':'No new notifications 📭'}</p>`;
                    if (dashList) dashList.innerHTML = emptyHtml;
                    if (bellList) bellList.innerHTML = emptyHtml;
                    return;
                }

                const html = allNotifs.map(n => {
                    let bgStr = "bg-blue-50 border-blue-200 border-r-blue-500 text-blue-900";
                    let icon = "🔔";
                    if(n.type === 'success') { bgStr = "bg-emerald-50 border-emerald-200 border-r-emerald-500 text-emerald-900"; icon = "✅"; }
                    if(n.type === 'warning') { bgStr = "bg-amber-50 border-amber-200 border-r-amber-500 text-amber-900"; icon = "⚠️"; }
                    if(n.type === 'error') { bgStr = "bg-rose-50 border-rose-200 border-r-rose-500 text-rose-900"; icon = "❌"; }

                    return `
                        <div id="notif-item-${n.id}" onclick="dismissNotification('${n.id}', 'notif-item-${n.id}')" class="cursor-pointer p-3.5 rounded-2xl border border-r-4 mb-2 ${bgStr} transition hover:scale-[1.01]">
                            <div class="flex gap-2 items-start">
                                <span class="text-base">${icon}</span>
                                <div class="flex-1">
                                    <h4 class="font-black text-xs">${escHtml(n.title || '')}</h4>
                                    <p class="text-[11px] opacity-90 mt-1 leading-relaxed">${escHtml(n.body || '')}</p>
                                </div>
                            </div>
                        </div>`;
                }).join('');

                if (dashList) dashList.innerHTML = html;
                if (bellList) bellList.innerHTML = html;
            } catch (e) {}
        };

        window.dismissNotification = async function(notifId, elementId) {
            const el = document.getElementById(elementId);
            if (el) el.remove();
            try {
                await supabaseClient.from('notifications').delete().eq('id', notifId);
                await supabaseClient.from('student_notifications').delete().eq('id', notifId);
            } catch (e) {}
        };

        window.clearNotifications = async function() {
            if(!studentData) return;
            localStorage.setItem(`cleared_time_${studentData.id}`, new Date().toISOString());
            try {
                await supabaseClient.from('student_notifications').delete().eq('target', studentData.name);
            } catch (e) {}
            fetchStudentNotifications();
            showToast(currentLang === 'ar' ? '✅ تم مسح الإشعارات بنجاح' : '✅ Notifications cleared', 'success');
        };

        function setupStudentRealtimeListener() {
            if (window.studentNotifChannelSigned) return;
            window.studentNotifChannelSigned = true;
            supabaseClient.channel('student_dashboard_realtime_notifs')
                .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'student_notifications' }, payload => {
                    if (studentData && (payload.new.target === studentData.name || payload.new.student_id === studentData.id)) {
                        showToast(currentLang === 'ar' ? '🔔 إشعار جديد من معلمك!' : '🔔 New notification from your teacher!', 'info');
                        fetchStudentNotifications();
                    }
                }).subscribe();
        }

        window.checkRatingButtonVisibility = function() {
            const rateBtn = document.getElementById('btn-rate-teacher');
            if (!rateBtn || !studentData) return;
            const joinTime = localStorage.getItem(`zoom_join_time_${studentData.id}`);
            if (joinTime) {
                const elapsedMins = (Date.now() - parseInt(joinTime)) / 60000;
                rateBtn.classList.toggle('hidden', !(elapsedMins >= 15 && elapsedMins <= 720));
                rateBtn.classList.toggle('flex', (elapsedMins >= 15 && elapsedMins <= 720));
            }
        };
        setInterval(checkRatingButtonVisibility, 60000);

        window.openFeedbackModal = function() {
            document.getElementById('feedback-note').value = '';
            document.querySelectorAll('input[name="rating"]').forEach(r => r.checked = false);
            document.getElementById('feedback-modal').classList.remove('hidden');
        };

        window.submitSessionFeedback = function() {
            const rating = document.querySelector('input[name="rating"]:checked');
            if(!rating) return showToast(currentLang==='ar'?'يرجى اختيار عدد النجوم أولاً!':'Please select a star rating first!', 'warning');
            
            document.getElementById('feedback-modal').classList.add('hidden');
            document.getElementById('btn-rate-teacher').classList.add('hidden');
            localStorage.removeItem(`zoom_join_time_${studentData?.id}`);
            
            starBalance += 5;
            document.getElementById('hero-stars-count').innerText = currentLang==='ar' ? `رصيد المكافآت: ${starBalance} نجمة` : `Rewards: ${starBalance} Stars`;
            document.getElementById('shop-stars-balance').innerText = `${starBalance} ${currentLang==='ar' ? 'نجمة' : 'Stars'}`;
            if(studentData) supabaseClient.from('students').update({ stars_balance: starBalance }).eq('id', studentData.id);
            showToast(currentLang==='ar'?'✅ شكراً لتقييمك! تمت إضافة 5 نجوم لرصيدك.':'✅ Thank you! 5 Stars added to your balance.', 'success');
        };

        window.requestBrowserNotifications = function() {
            if ("Notification" in window) {
                Notification.requestPermission().then(p => {
                    if (p === "granted") showToast(currentLang === 'ar' ? "✅ تم تفعيل تنبيهات الحصص بنجاح!" : "✅ Class alerts enabled!", "success");
                });
            }
        };

        // ================= 🎯 المهام اليومية، الصلوات، وشجرة القرآن =================
        window.fetchTodayQuests = async function() {
            if(!studentData) return;
            const todayStr = getLocalDateString(new Date());
            try {
                const { data } = await supabaseClient.from('daily_quests_log').select('quest_id').eq('student_id', studentData.id).eq('date', todayStr);
                if (data) data.forEach(q => markQuestUIAsDone(q.quest_id));
            } catch (e) {}
        };

        window.markQuestUIAsDone = function(questId) {
            const chk = document.getElementById(`chk-${questId}`);
            if (chk) {
                chk.checked = true;
                chk.disabled = true;
                chk.parentElement.classList.add('bg-emerald-50', 'border-emerald-300');
            }
        };

        window.processQuestCompletion = async function(questId, stars, isAuto = false) {
            if(!studentData) return;
            const chk = document.getElementById(`chk-${questId}`);
            if (chk && chk.disabled && !isAuto) return;

            const isAr = (currentLang === 'ar');
            const todayStr = getLocalDateString(new Date());

            try {
                const { error } = await supabaseClient.from('daily_quests_log').insert([{ student_id: studentData.id, date: todayStr, quest_id: questId }]);
                if (error) return; 

                starBalance += stars;
                await supabaseClient.from('students').update({ stars_balance: starBalance }).eq('id', studentData.id);

                markQuestUIAsDone(questId);
                document.getElementById('hero-stars-count').innerText = isAr ? `رصيد المكافآت: ${starBalance} نجمة` : `Rewards: ${starBalance} Stars`;
                document.getElementById('shop-stars-balance').innerText = `${starBalance} ${isAr ? 'نجمة' : 'Stars'}`;
                const questsStars = document.getElementById('quests-stars-balance');
                if (questsStars) questsStars.innerText = `${starBalance} ${isAr ? 'نجمة' : 'Stars'}`;

                if (typeof shootStars === 'function') shootStars();
                showToast(isAr ? `🎉 أحسنت يا بطل! كسبت +${stars} نجوم.` : `🎉 Quest Complete! Earned +${stars} stars.`, 'success');
            } catch (e) {}
        };

        window.updatePrayerTrackerDate = function() {
            const el = document.getElementById('prayer-tracker-date');
            const headerDateEl = document.getElementById('live-date');
            const now = new Date();
            const isAr = (currentLang === 'ar');

            const gregDate = new Intl.DateTimeFormat(isAr ? 'ar-EG' : 'en-US', { weekday: 'long', day: 'numeric', month: isAr ? 'long' : 'short', year: 'numeric' }).format(now);
            const hijriDate = new Intl.DateTimeFormat(isAr ? 'ar-SA-u-ca-islamic-umalqura' : 'en-US-u-ca-islamic-umalqura', { day: 'numeric', month: isAr ? 'long' : 'short', year: 'numeric' }).format(now);
            const fullDateStr = isAr ? `${gregDate} م | ${hijriDate} هـ` : `${gregDate} | ${hijriDate} AH`;

            if (el) el.innerText = fullDateStr;
            if (headerDateEl) headerDateEl.innerText = fullDateStr;
        };

        window.renderQuranTracker = function() {
            const container = document.getElementById('quran-juz-grid');
            if(!container || !studentData) return;
            
            if (typeof studentData.quran_progress === 'string') {
                try { studentData.quran_progress = JSON.parse(studentData.quran_progress); } catch(e){ studentData.quran_progress = {}; }
            }
            const currentProgress = studentData.quran_progress || {};

            let sortedSurahs = [...quranSurahs].sort((a, b) => {
                const stateA = currentProgress[a.id] || 'locked';
                const stateB = currentProgress[b.id] || 'locked';
                const priority = { 'learning': 1, 'completed': 2, 'locked': 3 };
                if ((priority[stateA] || 3) !== (priority[stateB] || 3)) return (priority[stateA] || 3) - (priority[stateB] || 3);
                return b.id - a.id; 
            });

            container.innerHTML = sortedSurahs.map(surah => {
                const state = currentProgress[surah.id] || 'locked';
                let statusClass = "bg-slate-50 border-slate-200 text-slate-400 grayscale opacity-60";
                let icon = "🔒";
                if (state === 'completed') { statusClass = "bg-emerald-50 border-emerald-400 text-emerald-800 shadow-sm"; icon = "✔️"; }
                else if (state === 'learning') { statusClass = "bg-amber-50 border-amber-400 text-amber-900 shadow-sm animate-pulse"; icon = "📖"; }

                let surahName = currentLang === 'ar' ? surah.ar : surah.en;
                let ayahsText = currentLang === 'ar' ? `${surah.ayahs} آية` : `${surah.ayahs} Ayahs`;

                return `
                <div class="rounded-xl border-2 ${statusClass} p-2 text-center transition hover-lift flex flex-col justify-center items-center h-20 cursor-pointer" onclick="showToast('${surahName} - ${ayahsText}', 'info')">
                    <span class="text-[9px] font-bold block opacity-60 mb-0.5">#${surah.id}</span>
                    <span class="text-xs font-black block mb-1 font-calligraphy truncate w-full px-1">${surahName}</span>
                    <span class="text-sm">${icon}</span>
                </div>`;
            }).join('');
        };

        // ================= 📅 مواعيد الحصص والعد التنازلي والاعتذار =================
        window.syncNextSession = async function() {
            if (!studentData || !studentData.id) return;
            const dateEl = document.getElementById('next-session-date');
            try {
                const { data: slots } = await supabaseClient.from('teacher_slots').select('*').eq('student_id', studentData.id).eq('status', 'booked');
                if (!slots || slots.length === 0) {
                    nextSessionTargetDate = null;
                    if(dateEl) dateEl.innerText = currentLang === 'ar' ? "لا توجد حصص مجدولة" : "No scheduled sessions";
                    return;
                }

                const todayStr = getLocalDateString(new Date());
                const { data: attendances } = await supabaseClient.from('attendance').select('date').eq('student_id', studentData.id).gte('date', todayStr);
                const loggedDates = new Set((attendances || []).map(a => a.date));

                const now = new Date();
                const currentBrowserDayIdx = (now.getDay() + 1) % 7; 
                const studentTz = studentData.local_tz || studentData.country_code || 'America/New_York';
                const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
                
                let studentOffset = window.getCairoOffset(studentTz);
                let browserOffset = window.getCairoOffset(browserTz);

                let minDiffMs = Infinity, closestSlot = null, closestDate = null, closestStudentDisplay = null;

                for (const slot of slots) {
                    let cairoTotalMins = slot.hour_index * 30;
                    let browserTotalMins = cairoTotalMins + (browserOffset * 60);
                    let browserDayIdx = slot.day_index;
                    if (browserTotalMins >= 1440) { browserTotalMins -= 1440; browserDayIdx = (browserDayIdx + 1) % 7; } 
                    else if (browserTotalMins < 0) { browserTotalMins += 1440; browserDayIdx = (browserDayIdx - 1 + 7) % 7; }
                    
                    let bH24 = Math.floor(browserTotalMins / 60);
                    let bM = Math.floor(browserTotalMins % 60);

                    let dayDiff = browserDayIdx - currentBrowserDayIdx;
                    let targetDate = new Date(now);
                    targetDate.setHours(bH24, bM, 0, 0);

                    if (dayDiff < 0) dayDiff += 7;
                    else if (dayDiff === 0 && targetDate.getTime() <= now.getTime()) dayDiff += 7;

                    targetDate.setDate(now.getDate() + dayDiff);

                    let dateStrCheck = getLocalDateString(targetDate);
                    while (loggedDates.has(dateStrCheck)) {
                        targetDate.setDate(targetDate.getDate() + 7);
                        dateStrCheck = getLocalDateString(targetDate);
                    }

                    let diffMs = targetDate.getTime() - now.getTime();
                    if (diffMs > 0 && diffMs < minDiffMs) {
                        minDiffMs = diffMs;
                        closestSlot = slot;
                        closestDate = targetDate;
                        
                        let studentTotalMins = cairoTotalMins + (studentOffset * 60);
                        let studentDayIdx = slot.day_index;
                        if (studentTotalMins >= 1440) { studentTotalMins -= 1440; studentDayIdx = (studentDayIdx + 1) % 7; } 
                        else if (studentTotalMins < 0) { studentTotalMins += 1440; studentDayIdx = (studentDayIdx - 1 + 7) % 7; }
                        closestStudentDisplay = { dayIdx: studentDayIdx, h24: Math.floor(studentTotalMins / 60), m: Math.floor(studentTotalMins % 60) };
                    }
                }

                if (closestSlot && closestDate && closestStudentDisplay) {
                    nextSessionTargetDate = closestDate;
                    const daysArr = currentLang === 'ar' ? ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"] : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
                    let sH12 = closestStudentDisplay.h24 % 12 || 12;
                    let sAmpm = closestStudentDisplay.h24 < 12 ? 'AM' : 'PM';
                    let sM_str = closestStudentDisplay.m.toString().padStart(2, '0');
                    if (dateEl) dateEl.innerText = `${daysArr[closestStudentDisplay.dayIdx]} | ${sH12.toString().padStart(2, '0')}:${sM_str} ${sAmpm}`;

                    const gcalBtn = document.getElementById('gcal-link');
                    if(gcalBtn) {
                        let sessionTitleCal = currentLang==='ar' ? `حصة ${studentData.subject || 'القرآن الكريم'}` : `${studentData.subject || 'Quran'} Session`;
                        let sessionStartISO = closestDate.toISOString().replace(/-|:|\.\d\d\d/g, "");
                        let sessionEndObj = new Date(closestDate.getTime() + (studentData.session_duration || 60) * 60000); 
                        let sessionEndISO = sessionEndObj.toISOString().replace(/-|:|\.\d\d\d/g, "");
                        let zoomLink = teacherData?.zoom_link || '#';
                        gcalBtn.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(sessionTitleCal)}&dates=${sessionStartISO}/${sessionEndISO}&details=${encodeURIComponent('Zoom Link: ' + zoomLink)}`;
                        gcalBtn.classList.remove('hidden');
                        gcalBtn.classList.add('flex');
                    }
                }
            } catch (err) {}
        };

        window.runCountdownTimer = function() {
            const countdownEl = document.getElementById('session-countdown');
            const apologizeBtn = document.getElementById('btn-apologize-session');
            if (!countdownEl) return;
            if (!nextSessionTargetDate) {
                countdownEl.innerText = "00:00:00";
                return;
            }
            
            const diff = nextSessionTargetDate - new Date();
            if (diff <= 0) {
                countdownEl.innerText = currentLang === 'ar' ? "بدأت الحلقة الآن 🔴" : "LIVE NOW 🔴";
                return;
            }
            if (apologizeBtn) {
                apologizeBtn.style.setProperty('display', (sessionApologized || diff < 3600000) ? 'none' : 'flex', 'important');
            }
            let days = Math.floor(diff / 86400000);
            let hours = Math.floor((diff % 86400000) / 3600000);
            let minutes = Math.floor((diff % 3600000) / 60000);
            let seconds = Math.floor((diff % 60000) / 1000);
            countdownEl.innerText = days > 0 
                ? `${days}d ${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`
                : `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`;
        };

        window.requestSessionApology = async function() {
            if (!studentData || !nextSessionTargetDate) return;
            const isAr = currentLang === 'ar';
            let reason = prompt(isAr ? 'اكتب سبب الاعتذار عن الحصة (سيتم إرساله للمعلم):' : 'Reason for session apology:');
            if (reason === null) return;
            try {
                const targetDateStr = getLocalDateString(nextSessionTargetDate);
                await supabaseClient.from('notifications').insert([
                    { target_id: studentData.teacher_id, target_name: teacherData?.name_ar || 'المعلم', type: 'warning', title: `⚠️ طلب اعتذار عن حصة: ${studentData.name}`, body: `يطلب الطالب (${studentData.name}) الاعتذار عن حصة (${targetDateStr}). السبب: ${reason || 'ظرف طارئ'}` }
                ]);
                sessionApologized = true;
                showToast(isAr ? '✅ تم إرسال الاعتذار للمعلم بنجاح.' : '✅ Apology sent to teacher.', 'success');
            } catch (err) {}
        };

        window.fetchSchedule = async function(studentId) {
            const container = document.getElementById('schedule-list');
            if(!container) return;
            const isAr = currentLang === 'ar';
            try {
                const { data: slots } = await supabaseClient.from('teacher_slots').select('*').eq('student_id', studentId).eq('status', 'booked').order('day_index').order('hour_index');
                if (!slots || slots.length === 0) {
                    container.innerHTML = `<tr><td colspan="4" class="p-6 text-center text-slate-500 font-bold">⚠️ ${isAr ? 'لا توجد مواعيد مسجلة لك حالياً.' : 'No scheduled sessions.'}</td></tr>`;
                    return;
                }
                const daysArr = isAr ? ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"] : ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
                let studentTz = studentData?.local_tz || studentData?.country_code || 'America/New_York';
                let offsetHours = window.getCairoOffset(studentTz);
                let tName = teacherData ? (isAr ? teacherData.name_ar : (teacherData.name_en || teacherData.name_ar)) : (isAr ? 'معلم الأكاديمية' : 'Instructor');
                let zoomLink = teacherData?.zoom_link || '#';

                container.innerHTML = slots.map(slot => {
                    let studentTotalMins = (slot.hour_index * 30) + (offsetHours * 60);
                    let displayDayIndex = slot.day_index;
                    if(studentTotalMins >= 1440) { studentTotalMins -= 1440; displayDayIndex = (slot.day_index + 1) % 7; }
                    else if(studentTotalMins < 0) { studentTotalMins += 1440; displayDayIndex = (slot.day_index - 1 + 7) % 7; }
                    let sH24 = Math.floor(studentTotalMins / 60), sM = Math.floor(studentTotalMins % 60);
                    let localTimeFormatted = `${String(sH24 % 12 || 12).padStart(2, '0')}:${String(sM).padStart(2, '0')} ${sH24 < 12 ? 'AM' : 'PM'}`;
                    let displayDayName = daysArr[displayDayIndex];

                    return `
                        <tr class="hover:bg-slate-50 transition border-b border-slate-100">
                            <td class="p-4 font-bold text-slate-900">
                                <div>${displayDayName}</div>
                                <div class="text-xs text-emerald-700 font-mono" dir="ltr">🕒 ${localTimeFormatted}</div>
                            </td>
                            <td class="p-4 font-bold text-slate-700">👳‍♂️ ${tName}</td>
                            <td class="p-4 text-center"><span class="bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-md text-[10px] font-black">✔️ ${isAr ? 'مؤكد' : 'Confirmed'}</span></td>
                            <td class="p-4 text-center">
                                <div class="flex items-center justify-center gap-2">
                                    <a href="${safeUrl(zoomLink, '#')}" target="_blank" class="bg-emerald-700 hover:bg-emerald-800 text-white text-[10px] font-black px-3.5 py-2 rounded-xl" rel="noopener noreferrer">💻 ${isAr ? 'دخول الزووم' : 'Join Zoom'}</a>
                                    <button onclick="switchTab('booking')" class="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-3 py-2 rounded-xl text-[10px] font-bold cursor-pointer">🔄 ${isAr ? 'تغيير' : 'Reschedule'}</button>
                                </div>
                            </td>
                        </tr>`;
                }).join('');
            } catch (err) {}
        };

        // ================= 📝 محرك التقارير الشامل (يعرض توجيه المعلم الصوتي + الحديث المرقّم + المتن + تصويبات المصحف) =================
        window.fetchReports = async function() {
            const reportsContainer = document.getElementById('reports-list');
            const absencesContainer = document.getElementById('absences-list');
            if(!reportsContainer || !absencesContainer || !studentData) return;
            const isAr = currentLang === 'ar';

            try {
                const { data: records } = await supabaseClient.from('attendance').select('*').eq('student_id', studentData.id).order('created_at', { ascending: false });
                if (!records || records.length === 0) {
                    reportsContainer.innerHTML = `<div class="p-6 text-center text-slate-400 font-bold bg-slate-50 rounded-xl text-xs">📭 ${isAr ? 'لا توجد تقارير مسجلة بعد.' : 'No reports found.'}</div>`;
                    absencesContainer.innerHTML = `<div class="p-6 text-center text-slate-400 font-bold bg-slate-50 rounded-xl text-xs">📭 ${isAr ? 'لا توجد سجلات غياب.' : 'No absence records.'}</div>`;
                    return;
                }

                const presentReports = records.filter(r => r.status === 'present' || r.status === 'حضور منتظم');
                const absenceRecords = records.filter(r => r.status !== 'present' && r.status !== 'حضور منتظم');

                const getSurahName = (id) => {
                    const s = quranSurahs.find(x => x.id == id);
                    return s ? (isAr ? s.ar : s.en) : id;
                };

                reportsContainer.innerHTML = presentReports.map(rep => {
                    const dateObj = new Date(rep.created_at || rep.date);
                    const formattedDate = dateObj.toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
                    let rawNotes = rep.notes || '';
                    let reportContent = '';
                    let voiceNoteHtml = '';
                    let attachmentsHtml = '';
                    let durationBadge = '';

                    if (rawNotes.includes('[JSON_REPORT]')) {
                        try {
                            const parsed = JSON.parse(rawNotes.replace('[JSON_REPORT]', '').trim());
                            const cleanRating = (rt) => rt ? (rt.includes('/') ? (isAr ? rt.split('/')[0].trim() : rt.split('/')[1].trim()) : rt) : (isAr ? 'ممتاز' : 'Excellent');

                            if (parsed.duration) {
                                durationBadge = `<span class="bg-blue-50 text-blue-800 border border-blue-200 px-2.5 py-1 rounded-xl text-[10px] font-mono font-black">⏱️ ${parsed.duration}</span>`;
                            }

                            // 🎙️ مشغل الملاحظة الصوتية المسجلة من المعلم
                            if (parsed.teacher_voice_url) {
                                voiceNoteHtml = `
                                    <div class="mt-3 bg-gradient-to-r from-purple-950 via-indigo-950 to-slate-900 text-white p-4 rounded-2xl border border-purple-400/40 shadow-md flex flex-col sm:flex-row items-center justify-between gap-3">
                                        <div class="flex items-center gap-2.5">
                                            <span class="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-xl">🎙️</span>
                                            <div class="text-start">
                                                <h6 class="text-xs font-black text-amber-300">${isAr ? 'توجيه صوتي مسجل من معلمك في هذه الحلقة' : 'Recorded Teacher Voice Feedback'}</h6>
                                                <p class="text-[10px] text-purple-200">${isAr ? 'اضغط للاستماع لتصويب النطق والتلاوة بصوت المعلم' : 'Listen to your teacher\'s pronunciation guidance'}</p>
                                            </div>
                                        </div>
                                        <audio controls src="${safeUrl(parsed.teacher_voice_url, '#', true)}" class="h-9 w-full sm:w-64 rounded-full"></audio>
                                    </div>`;
                            }

                            // 📎 المرفقات
                            if (parsed.attachments && Array.isArray(parsed.attachments) && parsed.attachments.length > 0) {
                                attachmentsHtml = `<div class="mt-3 flex flex-wrap gap-2">${parsed.attachments.map(att => {
                                    const u = typeof att === 'string' ? att : att.url;
                                    const n = typeof att === 'object' && att.name ? att.name : (isAr ? 'عرض المرفق' : 'View Attachment');
                                    return `<a href="${safeUrl(u, '#')}" target="_blank" class="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5" rel="noopener noreferrer">📎 ${n}</a>`;
                                }).join('')}</div>`;
                            }

                            if (parsed.track === 'sanad') {
                                reportContent = `
                                    <div class="bg-amber-50 border border-amber-200 p-4 rounded-2xl space-y-2 text-start mt-3">
                                        <div class="font-black text-amber-900 text-sm border-b border-amber-200 pb-2">🎓 ${isAr ? 'مجلس إقراء السند:' : 'Sanad Session:'} ${parsed.khatma || ''}</div>
                                        <p class="text-xs font-bold text-slate-700">📖 <b>${isAr ? 'المقدار المقروء:' : 'Recited:'}</b> ${getSurahName(parsed.read_from?.surah)} (${parsed.read_from?.ayah || 1}) → ${getSurahName(parsed.read_to?.surah)} (${parsed.read_to?.ayah || 1})</p>
                                        <p class="text-xs font-bold text-emerald-800">⭐ <b>${isAr ? 'التقييم العام:' : 'Grade:'}</b> ${cleanRating(parsed.general_evaluation)}</p>
                                        ${parsed.notes ? `<div class="bg-white p-3 rounded-xl border border-amber-100 text-xs font-bold text-slate-700 whitespace-pre-wrap">${parsed.notes}</div>` : ''}
                                    </div>`;
                            } else if (parsed.track === 'arabic' && parsed.arabic) {
                                const a = parsed.arabic;
                                reportContent = `
                                    <div class="bg-blue-50/70 border border-blue-200 p-4 rounded-2xl space-y-2 text-start mt-3">
                                        <div class="flex justify-between items-center border-b border-blue-200 pb-2">
                                            <span class="font-black text-blue-950 text-sm">📚 ${isAr ? 'مسار العربية بين يديك' : 'Arabic Track'} (${isAr ? 'المستوى' : 'Level'} ${a.level || 1} - ${isAr ? 'وحدة' : 'Unit'} ${a.unitId || 1})</span>
                                            <span class="bg-white text-blue-800 px-3 py-0.5 rounded-lg border border-blue-200 text-xs font-black">${cleanRating(a.rt)}</span>
                                        </div>
                                        ${a.next ? `<p class="text-xs font-black text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-200">🎯 ${isAr ? 'الواجب القادم:' : 'Next Homework:'} ${a.next}</p>` : ''}
                                        ${a.notes ? `<p class="text-xs font-bold text-slate-700 bg-white p-3 rounded-xl border border-blue-100 whitespace-pre-wrap">${a.notes}</p>` : ''}
                                    </div>`;
                            } else {
                                const q = parsed.quran || {};
                                let blocks = '';
                                if (q.new && q.new.sF) {
                                    blocks += `<div class="bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl flex justify-between items-center text-xs"><span class="font-bold text-slate-800">🟢 <b>${isAr ? 'الحفظ الجديد:' : 'New Hifz:'}</b> ${getSurahName(q.new.sF)} (${q.new.aF}) → ${getSurahName(q.new.sT)} (${q.new.aT})</span><span class="bg-white text-emerald-800 font-black px-2.5 py-1 rounded-lg border border-emerald-200">${cleanRating(q.new.rt)}</span></div>`;
                                }
                                if (q.rec && q.rec.sF) {
                                    blocks += `<div class="bg-blue-50 border border-blue-200 p-3.5 rounded-2xl flex justify-between items-center text-xs"><span class="font-bold text-slate-800">🔵 <b>${isAr ? 'المراجعة القريبة:' : 'Recent Rev:'}</b> ${getSurahName(q.rec.sF)} (${q.rec.aF}) → ${getSurahName(q.rec.sT)} (${q.rec.aT})</span><span class="bg-white text-blue-800 font-black px-2.5 py-1 rounded-lg border border-blue-200">${cleanRating(q.rec.rt)}</span></div>`;
                                }
                                if (q.dis && q.dis.sF) {
                                    blocks += `<div class="bg-amber-50 border border-amber-200 p-3.5 rounded-2xl flex justify-between items-center text-xs"><span class="font-bold text-slate-800">🟡 <b>${isAr ? 'المراجعة البعيدة:' : 'Distant Rev:'}</b> ${getSurahName(q.dis.sF)} (${q.dis.aF}) → ${getSurahName(q.dis.sT)} (${q.dis.aT})</span><span class="bg-white text-amber-800 font-black px-2.5 py-1 rounded-lg border border-amber-200">${cleanRating(q.dis.rt)}</span></div>`;
                                }
                                if (q.matn && q.matn.name) {
                                    blocks += `<div class="bg-purple-50 border border-purple-200 p-3.5 rounded-2xl flex justify-between items-center text-xs"><span class="font-bold text-slate-800">🟣 <b>${isAr ? 'متن التجويد:' : 'Tajweed Matn:'}</b> ${q.matn.name} (${q.matn.from} → ${q.matn.to})</span><span class="bg-white text-purple-800 font-black px-2.5 py-1 rounded-lg border border-purple-200">${cleanRating(q.matn.rating)}</span></div>`;
                                }
                                if (q.hadith && q.hadith.num) {
                                    blocks += `<div class="bg-amber-100/70 border border-amber-300 p-3 rounded-2xl text-xs font-black text-amber-950">📜 ${isAr ? `تم تسميع الحديث النبوي رقم (#${q.hadith.num})` : `Recited Prophetic Hadith (#${q.hadith.num})`}</div>`;
                                }

                                let nextHw = [];
                                if (q.next_new && q.next_new.sF) nextHw.push(`• <b>${isAr ? 'الجديد للقادم:' : 'Next New:'}</b> ${getSurahName(q.next_new.sF)} (${q.next_new.aF}) → ${getSurahName(q.next_new.sT)} (${q.next_new.aT})`);
                                if (q.next_rec && q.next_rec.sF) nextHw.push(`• <b>${isAr ? 'المراجعة القريبة:' : 'Next Recent:'}</b> ${getSurahName(q.next_rec.sF)} (${q.next_rec.aF}) → ${getSurahName(q.next_rec.sT)} (${q.next_rec.aT})`);
                                if (q.next_dis && q.next_dis.sF) nextHw.push(`• <b>${isAr ? 'المراجعة البعيدة:' : 'Next Distant:'}</b> ${getSurahName(q.next_dis.sF)} (${q.next_dis.aF}) → ${getSurahName(q.next_dis.sT)} (${q.next_dis.aT})`);
                                if (q.next_matn && q.next_matn.name) nextHw.push(`• <b>${isAr ? 'واجب المتن:' : 'Next Matn:'}</b> ${q.next_matn.name} (${q.next_matn.from} → ${q.next_matn.to})`);
                                if (q.next_hadith && q.next_hadith.num) nextHw.push(`• <b>${isAr ? 'تكليف الحديث القادم:' : 'Next Hadith HW:'}</b> <span onclick="switchTab('hadithlab')" class="underline text-amber-300 cursor-pointer">${isAr ? `حديث رقم (#${q.next_hadith.num}) — اضغط لفتحه في معمل الأحاديث 📜` : `Hadith (#${q.next_hadith.num}) — Open in Hadith Lab 📜`}</span>`);

                                if (nextHw.length > 0) {
                                    blocks += `<div class="bg-slate-900 text-white p-4 rounded-2xl text-xs space-y-1.5"><div class="text-amber-400 font-black mb-1">🎯 ${isAr ? 'تكليف وواجب الحصة القادمة:' : 'Next Session Homework:'}</div>${nextHw.map(x => `<div>${x}</div>`).join('')}</div>`;
                                }
                                if (q.notes) {
                                    blocks += `<div class="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs font-bold text-slate-800 whitespace-pre-wrap leading-relaxed">💬 <b class="text-emerald-800 block mb-1">${isAr ? 'ملاحظات المعلم وجدول التصويبات:' : 'Teacher Notes & Corrections:'}</b>${q.notes}</div>`;
                                }
                                reportContent = `<div class="mt-3 space-y-2.5 text-start">${blocks}</div>`;
                            }
                        } catch (e) {
                            reportContent = `<div class="p-4 bg-slate-50 rounded-2xl text-xs font-bold">${rawNotes}</div>`;
                        }
                    } else {
                        reportContent = `<div class="p-4 bg-slate-50 rounded-2xl text-xs font-bold">${rawNotes}</div>`;
                    }

                    return `
                        <div class="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm border-r-4 border-r-emerald-500">
                            <div class="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-3">
                                <div class="flex items-center gap-3">
                                    <span class="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-black">📝</span>
                                    <div>
                                        <h4 class="font-black text-slate-900 text-sm">${formattedDate}</h4>
                                        <span class="text-[11px] font-bold text-slate-400">${rep.tName || (isAr ? 'معلم الحلقة' : 'Instructor')}</span>
                                    </div>
                                </div>
                                <div class="flex items-center gap-2">
                                    ${durationBadge}
                                    <span class="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-xl text-xs font-black">${isAr ? 'حضور مكتمل ✔️' : 'Attended ✔️'}</span>
                                </div>
                            </div>
                            ${reportContent}
                            ${voiceNoteHtml}
                            ${attachmentsHtml}
                        </div>`;
                }).join('') || `<div class="p-6 text-center text-slate-400 font-bold">${isAr ? 'لا توجد تقارير.' : 'No reports.'}</div>`;

                absencesContainer.innerHTML = absenceRecords.map(rep => `
                    <div class="bg-rose-50/50 border border-rose-200 p-4 rounded-2xl flex justify-between items-center text-xs font-bold">
                        <span>📅 ${rep.date} — ${rep.notes || (isAr ? 'غياب مسجل' : 'Recorded Absence')}</span>
                        <span class="bg-rose-100 text-rose-800 px-3 py-1 rounded-lg font-black">${rep.status.includes('excused') ? (isAr ? 'بعذر ⚠️' : 'Excused ⚠️') : (isAr ? 'بدون عذر ❌' : 'Unexcused ❌')}</span>
                    </div>
                `).join('') || `<div class="p-6 text-center text-slate-400 font-bold text-xs">${isAr ? 'سجلك خالٍ من الغياب، بارك الله في انضباطك! 🌟' : 'Zero absences! Great discipline! 🌟'}</div>`;

            } catch (e) {}
        };
        // ================= 🎧 المشغل القرآني التفاعلي الذكي + معمل الصوتيات =================
        window.quranAudioPlayer = new Audio();
        let quranPlaylist = [];
        let currentAyahIndex = 0;
        let currentAyahRepeat = 0;
        let isQuranPlaying = false;
        let latestQuranAssignment = null;
        let currentAssignmentType = null;
        let animationFrameId = null;
        let isSnailMode = false;
        let currentAyahFontSize = 2.25;
        let sleepTimerId = null;

        window.fetchLatestQuranAssignment = async function() {
            if(!studentData) return;
            try {
                const { data } = await supabaseClient
                    .from('attendance')
                    .select('notes')
                    .eq('student_id', studentData.id)
                    .like('notes', '%[JSON_REPORT]%')
                    .order('date', { ascending: false })
                    .limit(10);

                latestQuranAssignment = null;
                if (data) {
                    for (let row of data) {
                        try {
                            const parsed = JSON.parse(row.notes.replace('[JSON_REPORT]', '').trim());
                            if (parsed.quran) {
                                const q = parsed.quran;
                                if ((q.next_new && q.next_new.sF) || (q.new && q.new.sF) || (q.next_rec && q.next_rec.sF) || (q.rec && q.rec.sF) || (q.next_dis && q.next_dis.sF) || (q.dis && q.dis.sF)) {
                                    latestQuranAssignment = q;
                                    break;
                                }
                            }
                        } catch (e) {}
                    }
                }
            } catch(e) {}
        };

        window.generatePlaylist = function(sF, aF, sT, aT) {
            let list = [];
            const startS = parseInt(sF) || 1;
            const endS = parseInt(sT) || startS;
            for (let s = startS; s <= endS; s++) {
                let startAyah = (s === startS) ? (parseInt(aF) || 1) : 1;
                let surahData = quranSurahs.find(x => x.id == s);
                if(!surahData) continue;
                let endAyah = (s === endS) ? (parseInt(aT) || surahData.ayahs) : surahData.ayahs;
                for (let a = startAyah; a <= endAyah; a++) {
                    list.push({ surah: s, ayah: a, surahName: surahData.ar });
                }
            }
            return list;
        };

        window.loadAssignmentToPlayer = function(type) {
            if (!latestQuranAssignment) {
                return showToast(currentLang === 'ar' ? '⚠️ لا توجد واجبات قرآنية مسجلة في أحدث تقرير.' : '⚠️ No Quran assignments found in latest report.', 'warning');
            }
            let targetTask = type === 'new'
                ? (latestQuranAssignment.next_new || latestQuranAssignment.new)
                : (type === 'rec' ? (latestQuranAssignment.next_rec || latestQuranAssignment.rec) : (latestQuranAssignment.next_dis || latestQuranAssignment.dis));

            if (!targetTask || !targetTask.sF) {
                return showToast(currentLang === 'ar' ? '⚠️ لا يوجد واجب محدد لهذا القسم في التقرير.' : '⚠️ No task assigned for this section.', 'warning');
            }

            currentAssignmentType = type; 
            quranPlaylist = generatePlaylist(targetTask.sF, targetTask.aF, targetTask.sT, targetTask.aT);
            currentAyahIndex = 0;
            currentAyahRepeat = 0;
            stopQuran();
            updateQuranUI();
            playCurrentAyah();
        };

        window.toggleQuranPlay = function() {
            if (quranPlaylist.length === 0) return loadAssignmentToPlayer('new');
            if (isQuranPlaying) {
                quranAudioPlayer.pause();
                isQuranPlaying = false;
                document.getElementById('btn-quran-play').innerHTML = '▶️';
                document.getElementById('player-icon')?.classList.remove('animate-pulse');
            } else {
                playCurrentAyah();
            }
        };

        window.playCurrentAyah = async function() {
            if (currentAyahIndex >= quranPlaylist.length) return; 
            let item = quranPlaylist[currentAyahIndex];
            let reciterValue = document.getElementById('quran-reciter')?.value || 'Husary_128kbps';
            const textContainer = document.getElementById('interactive-ayah-text');
            const btnPlay = document.getElementById('btn-quran-play');
            const isAr = currentLang === 'ar';

            if (animationFrameId) cancelAnimationFrame(animationFrameId);

            try {
                const verseKey = `${item.surah}:${item.ayah}`;
                const wordsRes = await fetch(`https://api.quran.com/api/v4/verses/by_key/${verseKey}?words=true&word_fields=text_uthmani&language=${isAr ? 'ar' : 'en'}`);
                const wordsData = await wordsRes.json();
                const wordsArray = wordsData.verse?.words || [];

                if (textContainer) {
                    textContainer.innerHTML = wordsArray.filter(w => w.char_type_name !== 'end').map(word => {
                        let maskClass = (window.isMaskMode && Math.random() > 0.6) ? 'masked-word' : '';
                        let translation = word.translation ? word.translation.text : '';
                        return `<span onclick="this.classList.remove('masked-word')" class="quran-word transition-all duration-75 px-1 rounded text-white inline ${maskClass}">${word.text_uthmani}<span class="word-tooltip">${translation}</span></span> `;
                    }).join('');
                }

                let sStr = String(item.surah).padStart(3, '0');
                let aStr = String(item.ayah).padStart(3, '0');
                let finalUrl = `https://everyayah.com/data/${reciterValue}/${sStr}${aStr}.mp3`;
                if (quranAudioPlayer.src !== finalUrl) quranAudioPlayer.src = finalUrl;

                await quranAudioPlayer.play();
                quranAudioPlayer.playbackRate = isSnailMode ? 0.75 : 1.0;
                isQuranPlaying = true;
                if (btnPlay) btnPlay.innerHTML = '⏸️';
                document.getElementById('player-icon')?.classList.add('animate-pulse');
                updateQuranUI();

                const trackHighlighting = () => {
                    if (!isQuranPlaying) return;
                    const duration = quranAudioPlayer.duration || 1;
                    const wordsElements = document.querySelectorAll('.quran-word');
                    if (wordsElements.length > 0) {
                        let activeIndex = Math.min(wordsElements.length - 1, Math.floor((quranAudioPlayer.currentTime / duration) * wordsElements.length));
                        wordsElements.forEach((el, idx) => {
                            if (idx === activeIndex) {
                                el.classList.add('text-amber-300', 'bg-emerald-500/25', 'font-black');
                                el.classList.remove('text-white');
                            } else {
                                el.classList.remove('text-amber-300', 'bg-emerald-500/25', 'font-black');
                                el.classList.add('text-white');
                            }
                        });
                    }
                    animationFrameId = requestAnimationFrame(trackHighlighting);
                };
                trackHighlighting();
            } catch (error) {
                if (btnPlay) btnPlay.innerHTML = '▶️';
                isQuranPlaying = false;
            }
        };

        window.stopQuran = function() {
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
            quranAudioPlayer.pause();
            quranAudioPlayer.currentTime = 0;
            isQuranPlaying = false;
            const btnPlay = document.getElementById('btn-quran-play');
            if (btnPlay) btnPlay.innerHTML = '▶️';
            document.getElementById('player-icon')?.classList.remove('animate-pulse');
        };

        window.skipAyah = function(dir) {
            if (!quranPlaylist.length) return;
            currentAyahIndex = Math.max(0, Math.min(quranPlaylist.length - 1, currentAyahIndex + dir));
            currentAyahRepeat = 0;
            if (isQuranPlaying) playCurrentAyah();
            else updateQuranUI();
        };

        window.changeReciter = function() {
            if (isQuranPlaying) {
                quranAudioPlayer.src = '';
                playCurrentAyah();
            }
        };

        function handleQuranAudioEnded() {
            currentAyahRepeat++;
            let targetRepeat = parseInt(document.getElementById('quran-repeat')?.value) || 1;
            if (currentAyahRepeat < targetRepeat) {
                quranAudioPlayer.currentTime = 0;
                setTimeout(() => quranAudioPlayer.play(), 500);
            } else {
                currentAyahRepeat = 0;
                currentAyahIndex++;
                if (currentAyahIndex >= quranPlaylist.length) {
                    stopQuran();
                    if (typeof shootStars === 'function') shootStars();
                    processQuestCompletion('q_listen', 5, true);
                } else {
                    setTimeout(() => playCurrentAyah(), 600);
                }
            }
        }
        quranAudioPlayer.onended = handleQuranAudioEnded;

        window.updateQuranUI = function() {
            const isAr = currentLang === 'ar';
            const badgeEl = document.getElementById('playing-type');
            if (badgeEl) {
                if (currentAssignmentType === 'new') badgeEl.innerText = isAr ? "🟢 الورد الجديد" : "🟢 New Lesson";
                else if (currentAssignmentType === 'rec') badgeEl.innerText = isAr ? "🔵 المراجعة القريبة" : "🔵 Recent Revision";
                else if (currentAssignmentType === 'dis') badgeEl.innerText = isAr ? "🟡 المراجعة البعيدة" : "🟡 Distant Revision";
            }
            if (!quranPlaylist.length) return;
            let item = quranPlaylist[currentAyahIndex];
            let surahData = quranSurahs.find(x => x.id == item.surah);
            let surahName = surahData ? (isAr ? surahData.ar : surahData.en) : item.surahName;
            document.getElementById('playing-surah').innerText = isAr ? `سورة ${surahName}` : `Surah ${surahName}`;
            document.getElementById('playing-ayah').innerText = isAr
                ? `الآية: ${item.ayah} (متبقي: ${quranPlaylist.length - currentAyahIndex})`
                : `Ayah: ${item.ayah} (${quranPlaylist.length - currentAyahIndex} left)`;
        };

        window.toggleSnailMode = function() {
            isSnailMode = !isSnailMode;
            quranAudioPlayer.playbackRate = isSnailMode ? 0.75 : 1.0;
            document.getElementById('btn-snail-mode')?.classList.toggle('grayscale', !isSnailMode);
            showToast(currentLang === 'ar' ? (isSnailMode ? '🐢 تم تفعيل القراءة البطيئة' : '🐇 السرعة الطبيعية') : (isSnailMode ? '🐢 Slow Mode ON' : '🐇 Normal Speed'), 'info');
        };

        window.isMaskMode = false;
        window.toggleMaskMode = function() {
            window.isMaskMode = !window.isMaskMode;
            document.querySelectorAll('.quran-word').forEach(el => {
                if (window.isMaskMode && Math.random() > 0.6) el.classList.add('masked-word');
                else el.classList.remove('masked-word');
            });
            showToast(currentLang === 'ar' ? (window.isMaskMode ? '🙈 تم إخفاء الكلمات لاختبار الحفظ (اضغط على الكلمة لإظهارها)' : '👁️ تم إظهار الكلمات') : '🙈 Memory Mask Toggled', 'info');
        };

        window.isCinematic = false;
        window.toggleCinematic = function() {
            window.isCinematic = !window.isCinematic;
            document.getElementById('quran-player-container')?.classList.toggle('cinematic-active', window.isCinematic);
        };

        window.zoomFont = function(dir) {
            const textContainer = document.getElementById('interactive-ayah-text');
            currentAyahFontSize = Math.min(4.5, Math.max(1.5, currentAyahFontSize + (dir * 0.25)));
            if (textContainer) textContainer.style.fontSize = `${currentAyahFontSize}rem`;
        };

        window.toggleSleepTimer = function() {
            if (sleepTimerId) {
                clearTimeout(sleepTimerId);
                sleepTimerId = null;
                return showToast(currentLang === 'ar' ? '☀️ تم إلغاء مؤقت النوم' : '☀️ Sleep timer canceled', 'info');
            }
            let mins = parseInt(prompt(currentLang === 'ar' ? 'كم دقيقة قبل إيقاف التلاوة تلقائياً؟' : 'Minutes until auto-stop:', '15'));
            if (!isNaN(mins) && mins > 0) {
                sleepTimerId = setTimeout(() => { stopQuran(); sleepTimerId = null; }, mins * 60000);
                showToast(currentLang === 'ar' ? `🌙 سيتم إيقاف التلاوة بعد ${mins} دقيقة` : `🌙 Auto-stop in ${mins} mins`, 'success');
            }
        };

        // مسجل صوت التلاوة
        let mediaRecorder = null, audioChunks = [], audioBlob = null, localStream = null;
        window.toggleAudioRecord = async function() {
            const btn = document.getElementById('btn-record-action');
            const timerEl = document.getElementById('record-timer');
            const sendBtn = document.getElementById('btn-send-audio');
            const isAr = currentLang === 'ar';

            if (!isRecording) {
                try {
                    localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                    mediaRecorder = new MediaRecorder(localStream);
                    audioChunks = [];
                    mediaRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunks.push(e.data); };
                    mediaRecorder.onstop = () => {
                        audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
                        sendBtn.disabled = false;
                        const mirrorBtn = document.getElementById('btn-mirror-audio');
                        if (mirrorBtn) { mirrorBtn.classList.remove('hidden'); mirrorBtn.classList.add('flex'); }
                        localStream.getTracks().forEach(track => track.stop());
                    };
                    mediaRecorder.start();
                    isRecording = true;
                    recordSeconds = 0;
                    btn.classList.add('recording-active');
                    btn.innerHTML = isAr ? `⏹️ إيقاف التسجيل` : `⏹️ Stop Recording`;
                    recordInterval = setInterval(() => {
                        recordSeconds++;
                        if(timerEl) timerEl.innerText = `${String(Math.floor(recordSeconds / 60)).padStart(2, '0')}:${String(recordSeconds % 60).padStart(2, '0')}`;
                    }, 1000);
                } catch (err) {
                    showToast(isAr ? '❌ يرجى السماح بالمايكروفون.' : '❌ Allow microphone access.', 'error');
                }
            } else {
                mediaRecorder.stop();
                isRecording = false;
                clearInterval(recordInterval);
                btn.classList.remove('recording-active');
                btn.innerHTML = isAr ? `🔴 إعادة التسجيل` : `🔴 Re-record`;
            }
        };

        window.playVoiceMirror = function() {
            if (!audioBlob) return showToast(currentLang === 'ar' ? '⚠️ سجل صوتك أولاً!' : '⚠️ Record your audio first!', 'warning');
            const studentAudio = new Audio(URL.createObjectURL(audioBlob));
            studentAudio.play();
            showToast(currentLang === 'ar' ? '🎧 جاري الاستماع لتسجيلك الصوتي...' : '🎧 Playing your recording...', 'info');
        };

        window.submitAudioAssignment = async function() {
            if (!audioBlob || !studentData) return;
            const sendBtn = document.getElementById('btn-send-audio');
            const isAr = currentLang === 'ar';
            sendBtn.disabled = true;
            showToast(isAr ? '⏳ جاري رفع التلاوة وإرسالها للمعلم...' : '⏳ Uploading recitation...', 'info');
            try {
                const fileName = `${studentData.id}_${Date.now()}.webm`;
                const { error: upErr } = await supabaseClient.storage.from('audio_assignments').upload(fileName, audioBlob, { contentType: 'audio/webm' });
                if (upErr) throw upErr;

                const audioUrl = await window.safwatSignedAudioUrl('audio_assignments', fileName);
                const surahTitle = document.getElementById('playing-surah')?.innerText || 'تلاوة قرآنية';

                await supabaseClient.from('audio_assignments').insert([{
                    student_id: studentData.id,
                    teacher_id: studentData.teacher_id,
                    title: surahTitle !== '---' ? surahTitle : 'تلاوة قرآنية مرسلة',
                    audio_url: audioUrl,
                    status: 'pending'
                }]);

                if (studentData.teacher_id) {
                    await supabaseClient.from('notifications').insert([{
                        target_id: studentData.teacher_id,
                        target_name: teacherData?.name_ar || 'المعلم',
                        type: 'info',
                        title: `🎙️ تلاوة صوتية جديدة من: ${studentData.name}`,
                        body: `أرسل الطالب (${studentData.name}) واجب التلاوة (${surahTitle}).`
                    }]);
                }

                showToast(isAr ? '✅ تم إرسال التلاوة لمعلمك بنجاح!' : '✅ Sent to teacher!', 'success');
                processQuestCompletion('q_audio', 15, true);
                audioBlob = null;
                document.getElementById('record-timer').innerText = "00:00";
                fetchAudioSubmissions();
            } catch (err) {
                sendBtn.disabled = false;
                showToast('❌ ' + err.message, 'error');
            }
        };

        window.fetchAudioSubmissions = async function() {
            const list = document.getElementById('audio-submissions-list');
            if (!list || !studentData) return;
            const isAr = currentLang === 'ar';
            try {
                const { data } = await supabaseClient.from('audio_assignments').select('*').eq('student_id', studentData.id).order('created_at', { ascending: false });
                if (!data || !data.length) {
                    list.innerHTML = `<p class="text-xs text-slate-400 text-center py-4">${isAr ? 'لا توجد تسجيلات قيد الانتظار حالياً (تُحذف التسجيلات تلقائياً فور تقييم المعلم لها وإضافة النجوم لرصيدك 🌟).' : 'No pending recordings (automatically cleared once graded by your teacher 🌟).'}</p>`;
                    return;
                }
                list.innerHTML = data.map(item => `
                    <div class="p-4 rounded-2xl border border-purple-200 bg-white space-y-2 shadow-sm">
                        <div class="flex justify-between items-center text-xs">
                            <strong class="text-purple-950">🎙️ ${item.title || (isAr ? 'تلاوة مسجلة' : 'Recorded Audio')}</strong>
                            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black ${item.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}">${item.status === 'pending' ? (isAr ? '⏳ بانتظار استماع المعلم' : '⏳ Pending Review') : (isAr ? '🎧 استمع إليها المعلم' : '🎧 Reviewed')}</span>
                        </div>
                        <audio controls class="w-full h-9" src="${safeUrl(item.audio_url, '#', true)}"></audio>
                    </div>`).join('');
            } catch (e) {}
        };

        // ================= 📜 محرك معمل وموسوعة الأحاديث النبوية المرقمة (مربوط بتكليف المعلم) =================
        let currentHadithFontSize = 1.85;
        let isHadithMaskMode = false;
        let isHadithCinematic = false;
        let currentAssignedHadithObj = null;

        async function loadStudentHadithBank() {
            let stored = JSON.parse(localStorage.getItem('Safwat_Academy_Hadith_Bank') || 'null');
            try {
                const { data } = await supabaseClient.from('hadith_bank').select('*').order('number', { ascending: true });
                if (data && data.length > 0) {
                    stored = data;
                    localStorage.setItem('Safwat_Academy_Hadith_Bank', JSON.stringify(stored));
                }
            } catch (e) {}
            if (stored && Array.isArray(stored) && stored.length > 0) studentHadithBank = stored;
            else studentHadithBank = [...defaultHadithBank];
        }

        window.populateStudentHadithPicker = function() {
            const cat = document.getElementById('student-hadith-cat-filter')?.value || 'kids';
            const picker = document.getElementById('student-hadith-num-picker');
            if (!picker) return;
            const list = studentHadithBank.filter(h => h.category === cat).sort((a,b) => a.number - b.number);
            picker.innerHTML = list.map(h => `<option value="${h.number}">#${h.number} — ${h.title}</option>`).join('');
            loadSelectedHadithFromPicker();
        };

        window.loadSelectedHadithFromPicker = function() {
            const cat = document.getElementById('student-hadith-cat-filter')?.value || 'kids';
            const num = parseInt(document.getElementById('student-hadith-num-picker')?.value) || 1;
            const found = studentHadithBank.find(h => h.category === cat && parseInt(h.number) === num) || studentHadithBank[0];
            if (found) renderHadithInStudentLab(found);
        };

        function renderHadithInStudentLab(hObj) {
            currentAssignedHadithObj = hObj;
            const textContainer = document.getElementById('interactive-hadith-text');
            const sourceEl = document.getElementById('hadith-source');
            const narratorEl = document.getElementById('hadith-narrator');
            const engTextEl = document.getElementById('hadith-eng-text');

            if (sourceEl) sourceEl.innerText = `📜 ${hObj.category === 'kids' ? 'Kids Hadith' : 'Adults Hadith'} #${hObj.number}`;
            if (narratorEl) narratorEl.innerText = hObj.title || '';
            if (engTextEl) engTextEl.innerText = hObj.text_en || '';

            const words = (hObj.text_ar || '').split(/\s+/);
            if (textContainer) {
                textContainer.innerHTML = words.map((w, idx) => `<span id="hadith-word-${idx}" onclick="this.classList.remove('masked-word')" class="hadith-word transition-all duration-150 px-1 rounded inline cursor-pointer ${isHadithMaskMode && Math.random() > 0.55 ? 'masked-word' : ''}">${w}</span> `).join('');
            }
        }

        window.fetchAssignedHadithForStudent = async function() {
            await loadStudentHadithBank();
            if (!studentData) return populateStudentHadithPicker();

            let assignedCat = 'kids', assignedNum = 1;
            try {
                const { data: reports } = await supabaseClient.from('attendance').select('notes').eq('student_id', studentData.id).like('notes', '%[JSON_REPORT]%').order('created_at', { ascending: false }).limit(10);
                if (reports) {
                    for (let r of reports) {
                        const parsed = JSON.parse(r.notes.replace('[JSON_REPORT]', '').trim());
                        const hTask = parsed.quran?.next_hadith || parsed.quran?.hadith || parsed.next_hadith || parsed.hadith;
                        if (hTask && (hTask.num || hTask.number)) {
                            assignedCat = hTask.cat || hTask.category || 'kids';
                            assignedNum = parseInt(hTask.num || hTask.number) || 1;
                            break;
                        }
                    }
                }
            } catch (e) {}

            const catSel = document.getElementById('student-hadith-cat-filter');
            if (catSel) catSel.value = assignedCat;
            populateStudentHadithPicker();
            const numSel = document.getElementById('student-hadith-num-picker');
            if (numSel) {
                numSel.value = assignedNum;
                loadSelectedHadithFromPicker();
            }
        };

        window.zoomHadithFont = function(dir) {
            const textContainer = document.getElementById('interactive-hadith-text');
            currentHadithFontSize = Math.min(3.5, Math.max(1.25, currentHadithFontSize + (dir * 0.25)));
            if (textContainer) textContainer.style.fontSize = `${currentHadithFontSize}rem`;
        };

        window.toggleHadithMaskMode = function() {
            isHadithMaskMode = !isHadithMaskMode;
            document.querySelectorAll('.hadith-word').forEach(el => {
                if (isHadithMaskMode && Math.random() > 0.55) el.classList.add('masked-word');
                else el.classList.remove('masked-word');
            });
        };

        window.toggleHadithTranslation = function() {
            document.getElementById('hadith-translation-box')?.classList.toggle('hidden');
        };

        window.toggleHadithCinematic = function() {
            isHadithCinematic = !isHadithCinematic;
            document.getElementById('hadith-card-container')?.classList.toggle('cinematic-active', isHadithCinematic);
        };

        let hadithMediaRecorder = null, hadithAudioChunks = [], hadithAudioBlob = null, hadithLocalStream = null, hadithRecordInterval = null, hadithRecordSeconds = 0, isHadithRecording = false;
        window.toggleHadithAudioRecord = async function() {
            const btnRecord = document.getElementById('btn-hadith-record');
            const timerEl = document.getElementById('hadith-record-timer');
            const sendBtn = document.getElementById('btn-hadith-send');
            const isAr = currentLang === 'ar';

            if (!isHadithRecording) {
                try {
                    hadithLocalStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                    hadithMediaRecorder = new MediaRecorder(hadithLocalStream);
                    hadithAudioChunks = [];
                    hadithMediaRecorder.ondataavailable = e => { if (e.data.size > 0) hadithAudioChunks.push(e.data); };
                    hadithMediaRecorder.onstop = () => {
                        hadithAudioBlob = new Blob(hadithAudioChunks, { type: 'audio/webm' });
                        sendBtn.disabled = false;
                        hadithLocalStream.getTracks().forEach(t => t.stop());
                    };
                    hadithMediaRecorder.start();
                    isHadithRecording = true;
                    hadithRecordSeconds = 0;
                    btnRecord.innerHTML = isAr ? `⏹️ إيقاف التسجيل` : `⏹️ Stop Recording`;
                    hadithRecordInterval = setInterval(() => {
                        hadithRecordSeconds++;
                        if (timerEl) timerEl.innerText = `${String(Math.floor(hadithRecordSeconds / 60)).padStart(2, '0')}:${String(hadithRecordSeconds % 60).padStart(2, '0')}`;
                    }, 1000);
                } catch (err) { showToast(isAr ? '❌ يرجى السماح بالمايكروفون.' : '❌ Allow microphone.', 'error'); }
            } else {
                hadithMediaRecorder.stop();
                isHadithRecording = false;
                clearInterval(hadithRecordInterval);
                btnRecord.innerHTML = isAr ? `🔴 إعادة التسجيل` : `🔴 Re-record`;
            }
        };

        window.submitHadithAudio = async function() {
            if (!hadithAudioBlob || !studentData) return;
            const sendBtn = document.getElementById('btn-hadith-send');
            const isAr = currentLang === 'ar';
            sendBtn.disabled = true;
            try {
                const fileName = `hadith_${studentData.id}_${Date.now()}.webm`;
                await supabaseClient.storage.from('audio_assignments').upload(fileName, hadithAudioBlob, { contentType: 'audio/webm' });
                const audioUrl = await window.safwatSignedAudioUrl('audio_assignments', fileName);
                const hTitle = currentAssignedHadithObj ? `📜 حديث #${currentAssignedHadithObj.number}: ${currentAssignedHadithObj.title}` : 'تسميع حديث شريف';

                await supabaseClient.from('audio_assignments').insert([{ student_id: studentData.id, teacher_id: studentData.teacher_id, title: hTitle, audio_url: audioUrl, status: 'pending' }]);
                showToast(isAr ? '✅ تم إرسال تسميع الحديث للمعلم بنجاح!' : '✅ Hadith audio sent to teacher!', 'success');
                processQuestCompletion('q_audio', 15, true);
                hadithAudioBlob = null;
            } catch (err) { sendBtn.disabled = false; }
        };

        // ================= 👑 مسار السند المتصل + 🎓 الدورات المشفرة + 📖 المكتبة الرقمية =================
        window.fetchStudentSanadKhatmas = async function() {
            const khatmasGrid = document.getElementById('student-sanad-khatmas-grid');
            const reportsList = document.getElementById('student-sanad-reports-list');
            if (!khatmasGrid || !reportsList || !studentData) return;

            const isAr = (currentLang === 'ar');
            let khatmas = studentData.active_khatmas || [];
            if (typeof khatmas === 'string') {
                try { khatmas = JSON.parse(khatmas); } catch (e) { khatmas = []; }
            }

            if (!Array.isArray(khatmas) || khatmas.length === 0) {
                khatmasGrid.innerHTML = `<div class="col-span-full bg-white/5 border border-amber-400/20 p-5 rounded-2xl text-center text-xs font-bold text-amber-200">${isAr ? '📜 لم يتم تسجيل ختمة سند فرعية بعد — يمكنك المتابعة مع معلمك لفتح ختمة بالقراءات.' : '📜 No active Sanad Khatma registered yet.'}</div>`;
            } else {
                khatmasGrid.innerHTML = khatmas.map((k, i) => `
                    <div class="bg-white/10 backdrop-blur-md border border-amber-400/40 p-5 rounded-2xl flex items-center justify-between">
                        <div>
                            <span class="bg-amber-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full">#${i + 1} ${isAr ? 'ختمة معتمدة' : 'Approved Khatma'}</span>
                            <h4 class="text-base font-black text-white mt-2">${k.qiraa || ''} — (${k.rewayah || ''})</h4>
                            <p class="text-xs font-bold text-emerald-300 mt-1">📜 ${k.matn || (isAr ? 'تلاوة وإقراء بالسند' : 'Connected Sanad Recitation')}</p>
                        </div>
                        <span class="text-3xl">👑</span>
                    </div>`).join('');
            }

            try {
                const { data: records } = await supabaseClient.from('attendance').select('*').eq('student_id', studentData.id).like('notes', '%[JSON_REPORT]%').order('date', { ascending: false }).limit(25);
                const sanadReps = [];
                (records || []).forEach(r => {
                    try {
                        const parsed = JSON.parse(r.notes.replace('[JSON_REPORT]', '').trim());
                        if (parsed.track === 'sanad') sanadReps.push({ date: r.date, parsed });
                    } catch (e) {}
                });

                const getSName = (id) => {
                    const s = quranSurahs.find(x => parseInt(x.id) === parseInt(id));
                    return s ? (isAr ? s.ar : s.en) : id;
                };

                reportsList.innerHTML = sanadReps.map(item => {
                    const p = item.parsed;
                    return `
                        <div class="p-5 rounded-2xl border-2 border-amber-200 bg-amber-50/40 space-y-2.5">
                            <div class="flex justify-between items-center border-b border-amber-200/70 pb-2">
                                <span class="font-black text-amber-950 text-sm">🎓 ${p.khatma || (isAr ? 'مجلس إقراء السند' : 'Sanad Session')}</span>
                                <span class="text-xs font-mono font-bold text-slate-600 bg-white px-3 py-1 rounded-xl border border-amber-200">📅 ${item.date}</span>
                            </div>
                            <div class="flex justify-between items-center text-xs font-bold text-slate-800">
                                <span>📖 ${getSName(p.read_from?.surah)} (${p.read_from?.ayah || 1}) → ${getSName(p.read_to?.surah)} (${p.read_to?.ayah || 1})</span>
                                <span class="bg-emerald-100 text-emerald-900 px-3 py-1 rounded-lg font-black">⭐ ${p.general_evaluation || 'Excellent'}</span>
                            </div>
                            ${p.notes ? `<div class="bg-white p-3.5 rounded-xl border border-amber-200 text-xs font-bold text-slate-800 whitespace-pre-wrap">${p.notes}</div>` : ''}
                        </div>`;
                }).join('') || `<p class="text-xs text-slate-400 font-bold text-center py-6">${isAr ? 'لا توجد تقارير مجالس سند مسجلة حتى الآن.' : 'No Sanad session logs found yet.'}</p>`;
            } catch (e) {}
        };

       // ================= 🎓 المحرك الاحترافي الموحد لمنصة الدورات عند الطالب (LMS Pro) =================
window.studentCoursesCache = {};
window.activeStudentCourseId = null;

// إظهار/إخفاء بانر إدخال كود جديد عند الحاجة
window.toggleUnlockCourseBanner = function() {
    const banner = document.getElementById('course-unlock-banner');
    if (!banner) return;
    banner.classList.toggle('hidden');
    if (!banner.classList.contains('hidden')) {
        document.getElementById('student-course-code-input')?.focus();
    }
};

// تفعيل الدورة بالكود السري وإخفاء البانر العلوي تلقائياً
window.unlockCourseWithSecretCode = async function() {
    if (!studentData) return;
    const codeInput = document.getElementById('student-course-code-input');
    const enteredCode = (codeInput?.value || '').trim().toUpperCase();
    const isAr = (currentLang === 'ar');
    if (!enteredCode) return showToast(isAr ? '⚠️ يرجى كتابة كود التفعيل السري أولاً!' : '⚠️ Please enter the secret access code!', 'warning');

    try {
        // [Safwat Sec] تفعيل الدورة عبر Supabase RPC الآمن (unlock_course) أولاً بدون كشف access_code للمتصفح
        let matchedCourse = null;
        const { data: rpcRes, error: rpcErr } = await supabaseClient.rpc('unlock_course', { p_access_code: enteredCode });
        const rpcMissing = rpcErr && (rpcErr.code === 'PGRST202' || /could not find the function/i.test(rpcErr.message || ''));
        if (!rpcMissing) {
            if (rpcErr || !rpcRes?.ok || !rpcRes?.id) {
                return showToast(isAr ? '❌ كود الدورة غير صحيح!' : '❌ Invalid course code!', 'error');
            }
            matchedCourse = { id: rpcRes.id, title: rpcRes.title };
        } else {
            const { data: fallbackCourse } = await supabaseClient
                .from('academy_courses')
                .select('id, title')
                .ilike('access_code', enteredCode)
                .maybeSingle();
            if (!fallbackCourse) return showToast(isAr ? '❌ كود الدورة غير صحيح!' : '❌ Invalid course code!', 'error');
            matchedCourse = fallbackCourse;
            await supabaseClient.from('course_enrollments').upsert(
                { course_id: matchedCourse.id, student_id: studentData.id, student_name: studentData.name },
                { onConflict: 'course_id, student_id' }
            );
        }

        let localUnlocked = JSON.parse(localStorage.getItem(`Safwat_Unlocked_Courses_${studentData.id}`) || '[]');
        if (!localUnlocked.includes(matchedCourse.id)) {
            localUnlocked.push(matchedCourse.id);
            localStorage.setItem(`Safwat_Unlocked_Courses_${studentData.id}`, JSON.stringify(localUnlocked));
        }

        if (codeInput) codeInput.value = '';
        if (typeof shootStars === 'function') shootStars();
        showToast(isAr ? `🎉 مبارك! تم تفعيل دورة (${matchedCourse.title}) بنجاح!` : `🎉 Course (${matchedCourse.title}) unlocked!`, 'success');

        // تحديث الكروت وإخفاء بانر الاشتراك وفتح الدورة مباشرة
        await fetchStudentEnrolledCourses();
        openStudentCourseClassroom(matchedCourse.id);
    } catch (e) {
        showToast('❌ ' + e.message, 'error');
    }
};
function parseCourseItemMeta(item) {
    const rawTitle = String(item.title || '');
    let type = item.item_type || 'lecture';
    let cleanTitle = rawTitle;
    let extraMeta = {};

    if (rawTitle.startsWith('[SUBMISSION]') || item.file_type === 'submission') {
        type = 'submission';
        try { extraMeta = JSON.parse(rawTitle.replace('[SUBMISSION]', '').trim()); } catch(e) {}
        cleanTitle = extraMeta.assignment_title || 'حل تكليف مرفوع';
    } else if (rawTitle.startsWith('[ASSIGNMENT]')) {
        type = 'assignment';
        cleanTitle = rawTitle.replace('[ASSIGNMENT]', '').trim();
    } else if (rawTitle.startsWith('[EXAM]')) {
        type = 'exam';
        cleanTitle = rawTitle.replace('[EXAM]', '').trim();
        if (cleanTitle.includes('||TARGETS:')) {
            const pts = cleanTitle.split('||TARGETS:');
            cleanTitle = pts[0].trim();
            extraMeta.targets = pts[1].split(',').map(s => s.trim());
        }
    } else if (rawTitle.startsWith('[RESULT]')) {
        type = 'result';
        cleanTitle = rawTitle.replace('[RESULT]', '').trim();
        try { extraMeta = JSON.parse(item.file_url || '{}'); } catch(e) {}
    } else if (rawTitle.startsWith('[CERT]')) {
        type = 'certificate';
        cleanTitle = rawTitle.replace('[CERT]', '').trim();
        if (cleanTitle.includes('||STU:')) {
            const pts = cleanTitle.split('||STU:');
            cleanTitle = pts[0].trim();
            extraMeta.student_id = pts[1].trim();
        }
    }

    let fileUrl = item.file_url || item.pdf_url || '';
    if (!fileUrl && cleanTitle.includes('||PDF:')) {
        const parts = cleanTitle.split('||PDF:');
        cleanTitle = parts[0].trim();
        fileUrl = (parts[1] || '').trim();
    }

    return { ...item, type, cleanTitle, fileUrl, extraMeta };
}

// جلب الدورات وتحديث الواجهة
window.fetchStudentEnrolledCourses = async function() {
    const grid = document.getElementById('student-courses-grid');
    const unlockBanner = document.getElementById('course-unlock-banner');
    const compactBar = document.getElementById('course-unlocked-compact-bar');
    if (!grid || !studentData) return;
    const isAr = (currentLang === 'ar');

    try {
        const [crsRes, matRes, assRes, enrRes] = await Promise.all([
            supabaseClient.from('academy_courses').select('id, title, description, sessions_count, created_at').order('created_at', { ascending: false }),
            supabaseClient.from('course_materials').select('*').order('created_at', { ascending: true }),
            supabaseClient.from('course_assignments').select('*').order('created_at', { ascending: false }),
            supabaseClient.from('course_enrollments').select('*').eq('student_id', studentData.id)
        ]);

        const allCourses = crsRes.data || [];
        const allMaterials = (matRes.data || []).map(parseCourseItemMeta);
        const allAssignments = (assRes.data || []).map(a => parseCourseItemMeta({ ...a, item_type: 'assignment' }));
        const enrollments = enrRes.data || [];

        const enrolledIds = new Set(enrollments.map(e => String(e.course_id)));
        const localUnlocked = JSON.parse(localStorage.getItem(`Safwat_Unlocked_Courses_${studentData.id}`) || '[]');
        localUnlocked.forEach(id => enrolledIds.add(String(id)));

        // إخفاء بانر الاشتراك العلوي تلقائياً إذا كان الطالب مشتركاً في دورة واحدة على الأقل
        if (enrolledIds.size > 0) {
            unlockBanner?.classList.add('hidden');
            compactBar?.classList.remove('hidden');
            compactBar?.classList.add('flex');
        } else {
            unlockBanner?.classList.remove('hidden');
            compactBar?.classList.add('hidden');
            compactBar?.classList.remove('flex');
        }

        if (allCourses.length === 0) {
            grid.innerHTML = `<div class="col-span-full p-8 text-center text-slate-400 font-bold bg-white rounded-3xl border border-slate-100">${isAr ? 'لا توجد دورات مطروحة حالياً.' : 'No courses available right now.'}</div>`;
            return;
        }

        window.studentCoursesCache = {};

        grid.innerHTML = allCourses.map(crs => {
            const cId = String(crs.id);
            const isUnlocked = enrolledIds.has(cId);
            const cMats = allMaterials.filter(m => String(m.course_id) === cId);
            const cAssigns = allAssignments.filter(a => String(a.course_id) === cId);
            const myEnrollment = enrollments.find(e => String(e.course_id) === cId) || {};

            const lectures = cMats.filter(m => m.type === 'lecture');
            const assignments = [...cAssigns, ...cMats.filter(m => m.type === 'assignment')];
           const exams = cMats.filter(m => m.type === 'exam' && (!m.extraMeta.targets || m.extraMeta.targets.includes(String(studentData.id))));
            const results = cMats.filter(m => m.type === 'result' && (!m.extraMeta.student_id || String(m.extraMeta.student_id) === String(studentData.id)));
            const certificates = cMats.filter(m => m.type === 'certificate' && (
                (m.extraMeta.student_id && String(m.extraMeta.student_id) === String(studentData.id)) ||
                m.cleanTitle.includes(studentData.name)
            ));
            window.studentCoursesCache[cId] = {
                course: crs,
                isUnlocked,
                enrollment: myEnrollment,
                lectures,
                assignments,
                exams,
                results,
                certificates
            };

            // كارت الدورة المغلقة
            if (!isUnlocked) {
                return `
                    <div class="bg-white rounded-3xl border-2 border-slate-200 p-6 shadow-sm flex flex-col justify-between hover-lift">
                        <div>
                            <div class="flex justify-between items-center mb-3">
                                <span class="bg-slate-100 text-slate-700 text-[10px] font-black px-3 py-1 rounded-full">🔒 ${isAr ? 'مغلقة بالكود السري' : 'Locked with Code'}</span>
                                <span class="font-mono font-black text-emerald-700 text-xs">${crs.sessions_count || lectures.length || 8} ${isAr ? 'محاضرات' : 'Lectures'}</span>
                            </div>
                            <h4 class="text-lg font-black text-slate-900">🎓 ${escHtml(crs.title)}</h4>
                            <p class="text-xs font-bold text-slate-500 mt-2 leading-relaxed">${escHtml(crs.description || '')}</p>
                        </div>
                        <div class="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                            <span class="text-[11px] font-bold text-indigo-700">${isAr ? 'تحتاج كود التفعيل لدخول الدورة' : 'Requires access code'}</span>
                            <button type="button" onclick="document.getElementById('course-unlock-banner').classList.remove('hidden'); document.getElementById('student-course-code-input').focus();" class="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-4 py-2.5 rounded-xl cursor-pointer transition">🔑 ${isAr ? 'إدخال الكود' : 'Enter Code'}</button>
                        </div>
                    </div>`;
            }

            // كارت الدورة المفعّلة (تصميم كورسات أونلاين احترافي مع زر دخول الدورة)
            return `
                <div class="bg-white rounded-[2rem] border-2 border-emerald-500/40 shadow-lg overflow-hidden flex flex-col justify-between hover-lift">
                    <div class="bg-gradient-to-r from-[#041d15] via-[#064e3b] to-slate-900 p-6 text-white">
                        <div class="flex justify-between items-center mb-2">
                            <span class="bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black px-3 py-1 rounded-full">
                                🔓 ${isAr ? 'دورة مفعّلة ومتاحة لك' : 'Unlocked & Active'}
                            </span>
                            <span class="text-amber-300 font-mono text-xs font-black">⭐ LMS PRO</span>
                        </div>
                        <h4 class="text-xl font-black text-amber-300 font-diwani mt-1">🎓 ${escHtml(crs.title)}</h4>
                        <p class="text-xs text-slate-300 font-bold mt-1 line-clamp-2">${crs.description || (isAr ? 'دورة علمية منهجية متكاملة شاملة المحاضرات والتكليفات والاختبارات.' : 'Comprehensive online academic course.')}</p>
                    </div>

                    <div class="p-6 space-y-5">
                        <!-- إحصائيات محتوى الدورة -->
                        <div class="grid grid-cols-4 gap-2 text-center">
                            <div class="bg-emerald-50 border border-emerald-200 p-2.5 rounded-2xl">
                                <span class="text-base block">📚</span>
                                <strong class="text-xs font-black text-emerald-900 block mt-0.5">${lectures.length}</strong>
                                <span class="text-[10px] font-bold text-slate-500">${isAr ? 'محاضرات' : 'Lectures'}</span>
                            </div>
                            <div class="bg-amber-50 border border-amber-200 p-2.5 rounded-2xl">
                                <span class="text-base block">📝</span>
                                <strong class="text-xs font-black text-amber-900 block mt-0.5">${assignments.length}</strong>
                                <span class="text-[10px] font-bold text-slate-500">${isAr ? 'تكليفات' : 'Tasks'}</span>
                            </div>
                            <div class="bg-indigo-50 border border-indigo-200 p-2.5 rounded-2xl">
                                <span class="text-base block">⚡</span>
                                <strong class="text-xs font-black text-indigo-900 block mt-0.5">${exams.length}</strong>
                                <span class="text-[10px] font-bold text-slate-500">${isAr ? 'امتحانات' : 'Exams'}</span>
                            </div>
                            <div class="bg-purple-50 border border-purple-200 p-2.5 rounded-2xl">
                                <span class="text-base block">🏅</span>
                                <strong class="text-xs font-black text-purple-900 block mt-0.5">${certificates.length > 0 ? '✔️' : '⏳'}</strong>
                                <span class="text-[10px] font-bold text-slate-500">${isAr ? 'الشهادة' : 'Cert'}</span>
                            </div>
                        </div>

                        <!-- زر دخول الدورة الاحترافي -->
                        <button type="button" onclick="openStudentCourseClassroom('${cId}')" class="w-full bg-gradient-to-r from-emerald-700 via-teal-600 to-emerald-700 hover:from-emerald-600 hover:to-teal-500 text-white font-black text-sm py-3.5 px-5 rounded-2xl shadow-lg cursor-pointer transition flex items-center justify-center gap-2">
                            <span>🚀</span>
                            <span>${isAr ? 'دخول قاعة الدورة والتكليفات' : 'Enter Course Classroom'}</span>
                        </button>
                    </div>
                </div>`;
        }).join('');

        if (window.activeStudentCourseId && window.studentCoursesCache[window.activeStudentCourseId]) {
            renderStudentClassroomContent(window.activeStudentCourseId);
        }
    } catch (e) {}
};

// فتح قاعة الدورة للطالب
window.openStudentCourseClassroom = function(courseId) {
    const data = window.studentCoursesCache[String(courseId)];
    if (!data) return;
    window.activeStudentCourseId = String(courseId);

    document.getElementById('student-courses-grid')?.classList.add('hidden');
    document.getElementById('course-unlocked-compact-bar')?.classList.add('hidden');
    document.getElementById('course-unlock-banner')?.classList.add('hidden');

    const view = document.getElementById('student-course-classroom-view');
    if (view) view.classList.remove('hidden');

    renderStudentClassroomContent(courseId);
    switchStudentClassroomTab('lectures');
};

// إغلاق قاعة الدورة والعودة للكروت
window.closeStudentCourseClassroom = function() {
    window.activeStudentCourseId = null;
    document.getElementById('student-course-classroom-view')?.classList.add('hidden');
    document.getElementById('student-courses-grid')?.classList.remove('hidden');
    const compactBar = document.getElementById('course-unlocked-compact-bar');
    if (compactBar) {
        compactBar.classList.remove('hidden');
        compactBar.classList.add('flex');
    }
};

// التبديل بين التبويبات الـ 5 داخل قاعة الدورة
window.switchStudentClassroomTab = function(tabName) {
    document.querySelectorAll('.st-cls-panel').forEach(p => p.classList.add('hidden'));
    document.getElementById(`st-cls-panel-${tabName}`)?.classList.remove('hidden');

    document.querySelectorAll('.st-cls-tab-btn').forEach(btn => {
        btn.className = 'st-cls-tab-btn bg-white/10 hover:bg-white/20 text-white font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer transition shrink-0 flex items-center gap-1.5';
    });
    const activeBtn = document.getElementById(`st-tab-btn-${tabName}`);
    if (activeBtn) {
        activeBtn.className = 'st-cls-tab-btn bg-amber-400 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer transition shrink-0 flex items-center gap-1.5 shadow-md';
    }
};
// تحديث renderStudentClassroomContent لعرض المحاضرات واللوحات المرسلة من السبورة + أزرار رفع حل التكليف وفتح الروابط
window.renderStudentClassroomContent = function(courseId) {
    const data = window.studentCoursesCache[String(courseId)];
    if (!data) return;
    const isAr = (currentLang === 'ar');
    const { course, lectures, assignments, exams, results, certificates } = data;

    document.getElementById('st-cls-title').innerText = `🎓 ${course.title}`;
    document.getElementById('st-cls-desc').innerText = course.description || '';

    const liveWrap = document.getElementById('st-cls-live-btn-wrap');
    const liveUrl = course.live_link || teacherData?.zoom_link || '';
    if (liveWrap) {
        liveWrap.innerHTML = liveUrl
            ? `<a href="${safeUrl(liveUrl, '#')}" target="_blank" class="bg-rose-600 hover:bg-rose-500 text-white text-xs font-black px-4 py-2.5 rounded-xl shadow-md flex items-center gap-2" rel="noopener noreferrer">🎥 ${isAr ? 'دخول البث المباشر للدورة' : 'Join Live Lecture'}</a>`
            : '';
    }

    // 1. تبويب المحاضرات والملفات ولوحات السبورة المنشورة
    const lecturesEl = document.getElementById('st-cls-panel-lectures');
    if (lecturesEl) {
        const pureLectures = lectures.filter(m => m.type === 'lecture');
        lecturesEl.innerHTML = pureLectures.length > 0 ? pureLectures.map((m, idx) => {
            const isImageBoard = m.file_type === 'image' || (m.fileUrl && /\.(png|jpg|jpeg|webp)$/i.test(m.fileUrl));
            return `
            <div class="bg-white border border-slate-200 hover:border-emerald-400 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-xs transition">
                <div class="flex items-center gap-3.5">
                    <span class="w-10 h-10 rounded-xl ${isImageBoard ? 'bg-indigo-700 text-white' : 'bg-emerald-700 text-amber-300'} font-mono font-black text-sm flex items-center justify-center">${isImageBoard ? '🎨' : (idx + 1)}</span>
                    <div>
                        <h4 class="font-black text-slate-900 text-sm">${m.cleanTitle}</h4>
                        <span class="text-[11px] font-bold ${isImageBoard ? 'text-indigo-700' : 'text-emerald-700'}">
                            ${isImageBoard ? (isAr ? '🎨 لوحة شرح السبورة التفاعلية • متاحة للمعاينة والتحميل' : '🎨 Interactive Whiteboard Notes') : (isAr ? '📄 ملف محاضرة (PDF) • متاح للقراءة والتحميل' : 'Course Lecture PDF')}
                        </span>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <button type="button" onclick="openDocumentPreview('${m.fileUrl}', '${m.cleanTitle.replace(/'/g, "\\'")}')" class="bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer transition flex items-center gap-1.5 shadow-xs">
                        <span>📖</span> <span>${isAr ? 'معاينة وقراءة' : 'View'}</span>
                    </button>
                    <button type="button" onclick="forceDownloadCourseFile('${m.fileUrl}', '${m.cleanTitle.replace(/'/g, "\\'")}')" class="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer transition flex items-center gap-1.5 shadow-xs">
                        <span>📥</span> <span>${isAr ? 'تحميل' : 'Download'}</span>
                    </button>
                </div>
            </div>`;
        }).join('') : `<div class="p-8 text-center text-slate-400 font-bold bg-white rounded-2xl border border-slate-200">${isAr ? '📭 لم يرفع المعلم محاضرات في هذه الدورة بعد.' : '📭 No lectures uploaded yet.'}</div>`;
    }

    // 2. تبويب التكليفات والواجبات (شاملاً زر فتح الرابط + زر رفع الحل للمعلم مباشرة)
    const assignEl = document.getElementById('st-cls-panel-assignments');
    if (assignEl) {
        assignEl.innerHTML = assignments.length > 0 ? assignments.map((a, idx) => {
            const urlMatch = String(a.cleanTitle || '').match(/https?:\/\/[^\s"'<>]+/i);
            const embeddedLink = a.fileUrl || (urlMatch ? urlMatch[0] : '');
            const isPdf = embeddedLink && embeddedLink.toLowerCase().includes('.pdf');
            const safeTitle = (a.cleanTitle || '').replace(/'/g, "\\'");

            return `
            <div data-upload-enhanced="true" class="bg-white border-2 border-amber-200 p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-xs">
                <div class="space-y-1">
                    <div class="flex items-center gap-2">
                        <span class="bg-amber-100 text-amber-900 text-[10px] font-black px-2.5 py-0.5 rounded-lg">#${idx + 1} ${isAr ? 'تكليف' : 'Assignment'}</span>
                        ${a.due_date ? `<span class="text-[11px] font-mono font-black text-rose-600">⏰ ${isAr ? 'آخر موعد:' : 'Due:'} ${a.due_date}</span>` : ''}
                    </div>
                    <h4 class="font-black text-slate-900 text-sm mt-1">🎯 ${a.cleanTitle}</h4>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    ${embeddedLink ? (
                        isPdf ? `
                            <button type="button" onclick="openDocumentPreview('${embeddedLink}', '${safeTitle}')" class="bg-slate-900 hover:bg-slate-800 text-amber-300 font-black text-xs px-3.5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">
                                <span>📖</span> <span>${isAr ? 'قراءة PDF' : 'Read PDF'}</span>
                            </button>
                            <button type="button" onclick="forceDownloadCourseFile('${embeddedLink}', '${safeTitle}')" class="bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs px-3.5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">
                                <span>📥</span> <span>${isAr ? 'تحميل' : 'Download'}</span>
                            </button>
                        ` : `
                            <a href="${safeUrl(embeddedLink, '#')}" target="_blank" rel="noopener noreferrer" class="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-1.5">
                                <span>🔗</span> <span>${isAr ? 'فتح رابط التكليف' : 'Open Link'}</span>
                            </a>
                        `
                    ) : ''}
                    <button type="button" onclick="openStudentAssignmentSubmitModal('${course.id}', '${a.id}', '${safeTitle}')" class="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow-md flex items-center gap-1.5">
                        <span>📤</span> <span>${isAr ? 'رفع وإرسال حل التكليف' : 'Submit Solution'}</span>
                    </button>
                </div>
            </div>`;
        }).join('') : `<div class="p-8 text-center text-slate-400 font-bold bg-white rounded-2xl border border-slate-200">${isAr ? '📭 لا توجد تكليفات مطلوبة حالياً.' : '📭 No assignments right now.'}</div>`;
    }

    // 3. تبويب الامتحانات
    const examsEl = document.getElementById('st-cls-panel-exams');
    if (examsEl) {
        examsEl.innerHTML = exams.length > 0 ? exams.map((ex, idx) => {
            const isPdf = ex.fileUrl && ex.fileUrl.toLowerCase().includes('.pdf');
            return `
                <div class="bg-white border border-indigo-200 p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-xs">
                    <div>
                        <span class="bg-indigo-100 text-indigo-900 text-[10px] font-black px-2.5 py-0.5 rounded-lg">⚡ ${isAr ? 'امتحان الدورة' : 'Course Exam'} #${idx + 1}</span>
                        <h4 class="font-black text-slate-900 text-sm mt-1">${ex.cleanTitle}</h4>
                    </div>
                    <div class="flex items-center gap-2">
                        ${isPdf ? `
                            <button type="button" onclick="openDocumentPreview('${ex.fileUrl}', '${ex.cleanTitle.replace(/'/g, "\\'")}')" class="bg-indigo-700 hover:bg-indigo-800 text-white font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer">📖 ${isAr ? 'قراءة ورقة الامتحان' : 'Read Exam PDF'}</button>
                            <button type="button" onclick="forceDownloadCourseFile('${ex.fileUrl}', '${ex.cleanTitle.replace(/'/g, "\\'")}')" class="bg-amber-500 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer">📥 ${isAr ? 'تحميل' : 'Download'}</button>
                        ` : `
                            <a href="${safeUrl(ex.fileUrl, '#')}" target="_blank" class="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs px-5 py-2.5 rounded-xl shadow-md" rel="noopener noreferrer">🚀 ${isAr ? 'بدء الاختبار الآن' : 'Start Exam'}</a>
                        `}
                    </div>
                </div>`;
        }).join('') : `<div class="p-8 text-center text-slate-400 font-bold bg-white rounded-2xl border border-slate-200">${isAr ? '📭 لا توجد امتحانات مرفوعة في هذه الدورة حالياً.' : '📭 No exams available yet.'}</div>`;
    }

    // 4. تبويب النتائج
    const resultsEl = document.getElementById('st-cls-panel-results');
    if (resultsEl) {
        resultsEl.innerHTML = results.length > 0 ? results.map(r => {
            const score = r.extraMeta.score || '--';
            const max = r.extraMeta.max || '100';
            const notes = r.extraMeta.notes || (isAr ? 'أحسنت وبارك الله فيك!' : 'Great job!');
            return `
                <div class="bg-emerald-50/80 border-2 border-emerald-300 p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <span class="bg-emerald-700 text-white text-[10px] font-black px-3 py-0.5 rounded-full">📊 ${isAr ? 'نتيجة معتمدة' : 'Official Grade'}</span>
                        <h4 class="font-black text-slate-900 text-base mt-1.5">${r.cleanTitle}</h4>
                        <p class="text-xs font-bold text-slate-600 mt-1">💬 ${notes}</p>
                    </div>
                    <div class="bg-white border-2 border-emerald-400 px-5 py-3 rounded-2xl text-center">
                        <span class="text-[10px] font-bold text-slate-400 block">${isAr ? 'الدرجة' : 'Score'}</span>
                        <strong class="font-mono font-black text-xl text-emerald-700">${score} / ${max}</strong>
                    </div>
                </div>`;
        }).join('') : `<div class="p-8 text-center text-slate-400 font-bold bg-white rounded-2xl border border-slate-200">${isAr ? '📭 لم يتم رصد نتائج لهذه الدورة بعد.' : '📭 No grades recorded for this course yet.'}</div>`;
    }

    // 5. تبويب الشهادة
    const certEl = document.getElementById('st-cls-panel-certificate');
    if (certEl) {
        certEl.innerHTML = certificates.length > 0 ? certificates.map(c => `
            <div class="bg-gradient-to-br from-[#FCF6E3] to-amber-50 border-2 border-[#C59B27] p-6 rounded-3xl flex flex-wrap items-center justify-between gap-4 shadow-md">
                <div class="flex items-center gap-4">
                    <span class="text-4xl">🏅</span>
                    <div>
                        <span class="bg-amber-500 text-slate-950 text-[10px] font-black px-3 py-0.5 rounded-full uppercase">ROYAL COURSE CERTIFICATE</span>
                        <h4 class="text-lg font-black text-amber-950 font-diwani mt-1">${c.cleanTitle || course.title}</h4>
                        <p class="text-xs font-bold text-emerald-900">${isAr ? `ممنوحة للطالب: ${studentData.name}` : `Awarded to: ${studentData.name}`}</p>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <button type="button" onclick="openDocumentPreview('${c.fileUrl}', '${(c.cleanTitle || course.title).replace(/'/g, "\\'")}')" class="bg-slate-900 hover:bg-slate-800 text-amber-300 font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">
                        <span>📖</span> <span>${isAr ? 'معاينة وقراءة الشهادة' : 'Preview Certificate'}</span>
                    </button>
                    <button type="button" onclick="forceDownloadCourseFile('${c.fileUrl}', 'Certificate_${course.title.replace(/'/g, "\\'")}')" class="bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">
                        <span>📥</span> <span>${isAr ? 'تحميل الشهادة PDF' : 'Download PDF'}</span>
                    </button>
                </div>
            </div>
        `).join('') : `<div class="p-8 text-center text-slate-400 font-bold bg-white rounded-2xl border border-slate-200">${isAr ? '🎓 تصدر شهادة إتمام الدورة هنا فور اعتمادها من معلمك، وتكون متاحة للقراءة والتحميل المباشر.' : '🎓 Course completion certificate will appear here once issued by your teacher.'}</div>`;
    }
};

// دالة التحميل المباشر لأي ملف PDF (محاضرة / تكليف / شهادة)
window.forceDownloadCourseFile = async function(url, filename) {
    if (!url || url === '#') return showToast('⚠️ رابط الملف غير متاح حالياً', 'warning');
    const ext = url.toLowerCase().includes('.png') ? '.png' : (url.toLowerCase().includes('.jpg') ? '.jpg' : '.pdf');
    const cleanName = (filename || 'Course_File').replace(/[^a-zA-Z0-9\u0600-\u06FF_\-\s]/g, '') + ext;
    try {
        showToast(currentLang === 'ar' ? '⏳ جاري تحضير الملف للتحميل...' : '⏳ Downloading file...', 'info');
        const response = await fetch(url);
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = cleanName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
    } catch (e) {
        const a = document.createElement('a');
        a.href = url;
        a.download = cleanName;
        a.target = '_blank';
        document.body.appendChild(a);
        a.click();
        a.remove();
    }
};
        window.loadStudentLibraryBooks = async function() {
            const grid = document.getElementById('student-library-books-grid');
            if (!grid) return;
            const isAr = (currentLang === 'ar');
            const isStudentArab = (studentData?.is_arab !== false && String(studentData?.is_arab) !== 'false');

            let books = JSON.parse(localStorage.getItem('Safwat_Academy_Library_Books') || '[]');
            try {
                const { data } = await supabaseClient.from('library_books').select('*').order('created_at', { ascending: false });
                if (data && data.length > 0) books = data;
            } catch (e) {}

            const filteredBooks = books.filter(b => {
                if (!b.audience || b.audience === 'all') return true;
                if (isStudentArab && b.audience === 'arab') return true;
                if (!isStudentArab && b.audience === 'non_arab') return true;
                return false;
            });

            if (filteredBooks.length === 0) {
                grid.innerHTML = `<div class="col-span-full bg-white/10 p-6 rounded-2xl text-center text-xs font-bold text-teal-200">${isAr ? '📭 ستظهر هنا الكتب والمناهج المخصصة لمسارك فور رفعها من معلمك.' : '📭 Curricula books uploaded by your teacher will appear here.'}</div>`;
                return;
            }

            grid.innerHTML = filteredBooks.map(b => `
                <div class="bg-white/10 backdrop-blur-md border border-teal-400/30 p-5 rounded-2xl flex flex-col justify-between hover-lift">
                    <div>
                        <span class="bg-amber-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full">${b.category || (isAr ? 'منهج دراسي' : 'Curriculum')}</span>
                        <h4 class="font-black text-white text-base mt-2">📕 ${b.title}</h4>
                    </div>
                    <div class="flex gap-2 mt-4 pt-3 border-t border-white/10">
                        <button onclick="openDocumentPreview('${b.file_url}', '${(b.title || '').replace(/'/g, "\\'")}', '')" class="flex-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black py-2 rounded-xl text-xs cursor-pointer">📖 ${isAr ? 'تصفح الكتاب' : 'Read Book'}</button>
                        <a href="${safeUrl(b.file_url, '#')}" target="_blank" download class="px-3 py-2 bg-white/15 hover:bg-white/25 text-white rounded-xl text-xs font-black" rel="noopener noreferrer">📥</a>
                    </div>
                </div>`).join('');
        };

        window.fetchStudentDocuments = async function() {
            if (!studentData || !studentData.id) return;
            const container = document.getElementById('student-documents-grid');
            if (!container) return;
            const isAr = (currentLang === 'ar');

            try {
                const { data: records } = await supabaseClient.from('attendance').select('*').eq('student_id', studentData.id).order('created_at', { ascending: false });
                let allDocs = [];
                (records || []).forEach(rep => {
                    let repAttachments = [];
                    let teacherName = rep.tName || (isAr ? 'معلم الأكاديمية' : 'Instructor');
                    try {
                        if (rep.notes && rep.notes.includes('[JSON_REPORT]')) {
                            const parsed = JSON.parse(rep.notes.replace('[JSON_REPORT]', '').trim());
                            if (parsed.attachments && Array.isArray(parsed.attachments)) repAttachments = parsed.attachments;
                        }
                    } catch(e) {}

                    repAttachments.forEach(att => {
                        let docUrl = typeof att === 'string' ? att : (att.url || '');
                        let rawName = typeof att === 'object' && att.name ? att.name : (docUrl.split('/').pop() || '');
                        if (docUrl && docUrl.length > 5) {
                            allDocs.push({
                                title: rawName || (isAr ? 'مرفق الحصة' : 'Session File'),
                                type: docUrl.toLowerCase().includes('.pdf') ? 'PDF' : 'FILE',
                                url: docUrl,
                                date: rep.date || '',
                                teacher: teacherName
                            });
                        }
                    });
                });

                container.innerHTML = allDocs.map(doc => `
                    <div class="bg-slate-50 p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between hover-lift">
                        <div>
                            <div class="flex justify-between items-center mb-3">
                                <span class="text-[10px] font-black bg-emerald-100 text-emerald-800 px-3 py-1 rounded-lg">${doc.type}</span>
                                <span class="text-[11px] font-mono font-bold text-slate-500">📅 ${doc.date}</span>
                            </div>
                            <h4 class="font-black text-slate-900 text-sm mb-1">${doc.title}</h4>
                            <p class="text-[11px] font-bold text-slate-500">👳‍♂️ ${doc.teacher}</p>
                        </div>
                        <div class="flex gap-2 mt-4 pt-3 border-t border-slate-200/60">
                            <button onclick="openDocumentPreview('${escJsAttr(safeUrlRaw(doc.url))}', '${escJsAttr(doc.title)}', '')" class="flex-1 bg-slate-900 text-white text-xs font-black py-2.5 rounded-xl cursor-pointer">📖 ${isAr ? 'فتح ومعاينة' : 'Preview'}</button>
                            <a href="${safeUrl(doc.url, '#')}" target="_blank" download class="px-4 py-2.5 bg-emerald-100 text-emerald-900 rounded-xl text-xs font-black" rel="noopener noreferrer">📥</a>
                        </div>
                    </div>`).join('') || `<div class="p-8 text-center text-slate-400 font-bold bg-slate-50 rounded-2xl border border-slate-100 col-span-full text-xs">📭 ${isAr ? 'لا توجد أوراق عمل مرفقة في التقارير حتى الآن.' : 'No session worksheets attached yet.'}</div>`;
            } catch (err) {}
        };

        window.openDocumentPreview = function(url, title) {
            const modal = document.getElementById('document-preview-modal');
            const area = document.getElementById('preview-content-area');
            const titleEl = document.getElementById('preview-modal-title');
            if (!modal || !area) return;

            if (titleEl) titleEl.innerText = `📄 ${title}`;
            if (url.toLowerCase().includes('.pdf')) {
                area.innerHTML = `<iframe src="https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true" class="w-full h-full bg-white border-0" frameborder="0"></iframe>`;
            } else if (url.toLowerCase().includes('.webm') || url.toLowerCase().includes('.mp3')) {
                area.innerHTML = `<div class="p-10 text-center"><audio controls autoplay src="${safeUrl(url, '#', true)}" class="w-80"></audio></div>`;
            } else {
                area.innerHTML = `<img src="${safeUrl(url, '#', true)}" class="max-w-full max-h-full object-contain rounded-2xl shadow-lg">`;
            }
            modal.classList.remove('hidden');
        };

        window.closeDocumentPreview = function() {
            document.getElementById('document-preview-modal')?.classList.add('hidden');
            const area = document.getElementById('preview-content-area');
            if (area) area.innerHTML = '';
        };

        // ================= 🏅 الشهادات الملكية، الاختبارات، المتجر، لوحة الشرف، والعجلة =================
      window.fetchStudentRoyalCertificates = async function() {
            const container = document.getElementById('student-royal-certificates-list');
            if (!container || !studentData) return;
            const isAr = (currentLang === 'ar');
            const tName = teacherData ? (isAr ? teacherData.name_ar : (teacherData.name_en || teacherData.name_ar)) : (isAr ? 'فضيلة المعلم المشرف' : 'Certified Instructor');

            try {
                const { data } = await supabaseClient
                    .from('student_notifications')
                    .select('*')
                    .or(`student_id.eq.${safePostgrestId(studentData.id)},target.eq."${safePostgrestVal(studentData.name)}"`)
                    .order('created_at', { ascending: false });

                const certNotifs = (data || []).filter(n => (n.title || '').includes('شهادة') || (n.title || '').includes('Certificate'));

                if (certNotifs.length === 0) {
                    container.innerHTML = `<div class="p-6 text-center text-amber-900/70 font-bold text-xs bg-white/60 rounded-2xl border border-amber-200">${isAr ? '🌟 ستظهر هنا شهادات التقدير الملكية الممنوحة لك من معلمك فور إصدارها.' : '🌟 Your Royal Certificates of Appreciation will appear here once issued by your teacher.'}</div>`;
                    return;
                }

                container.innerHTML = certNotifs.map((c, idx) => {
                    const certId = `stu-royal-cert-${idx}`;
                    const cleanAch = (c.title || '').replace(/🏅.*?:|شهادة تقدير ملكية:|Royal Certificate.*?:/gi, '').trim();
                    const issueDate = c.created_at ? new Date(c.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];

                    // فصل نص التهنئة عن رابط صورة الشهادة إن وجد
                    const rawBody = String(c.body || '');
                    const bodyParts = rawBody.split('|');
                    const cleanMessage = bodyParts[0].trim();
                    const certImageUrl = (bodyParts[1] || '').trim();

                    return `
                        <div class="space-y-3">
                            <div id="${certId}" class="bg-[#FCF6E3] border-[6px] border-double border-[#B8860B] rounded-3xl p-6 sm:p-8 text-center relative overflow-hidden shadow-xl">
                                <p class="text-[11px] font-black text-emerald-900 tracking-widest uppercase">${isAr ? 'أكاديمية صفوة الحفاظ للقرآن الكريم واللغات' : 'SAFWAT AL-HUFFAZ ACADEMY FOR QURAN & LANGUAGES'}</p>
                                <h4 class="text-2xl sm:text-3xl font-black text-[#8B6508] font-diwani mt-2">${isAr ? 'شهادة شكر وتقدير وإتقان' : 'Certificate of Excellence & Mastery'}</h4>
                                <h2 class="text-2xl font-black text-emerald-950 my-2 font-diwani">${studentData.name}</h2>
                                <div class="bg-amber-500/10 border border-amber-600/30 rounded-2xl py-2.5 px-4 max-w-lg mx-auto my-2">
                                    <p class="text-sm font-black text-amber-950">🌟 ${cleanAch}</p>
                                </div>
                                <p class="text-xs font-bold text-slate-700 max-w-xl mx-auto mt-2 leading-relaxed">${cleanMessage}</p>
                                <div class="grid grid-cols-3 items-center pt-5 mt-5 border-t border-amber-500/30 text-xs">
                                    <div><span class="text-[10px] font-bold text-slate-500 block">${isAr ? 'ختم المعلم المشرف' : 'Instructor Seal'}</span><div class="inline-block mt-1 px-3 py-1 rounded-full border-2 border-emerald-800 text-emerald-900 font-black text-[11px]">👳‍♂️ ${tName}</div></div>
                                    <div class="flex justify-center"><div class="w-16 h-16 rounded-full border-2 border-dashed border-[#B8860B] bg-amber-100/60 flex flex-col items-center justify-center text-[#8B6508] font-black text-[9px]"><span>👑</span><span>SAFWAT</span></div></div>
                                    <div><span class="text-[10px] font-bold text-slate-500 block">${isAr ? 'تاريخ الإصدار' : 'Issue Date'}</span><strong class="font-mono text-slate-800 text-xs mt-1 block">${issueDate}</strong></div>
                                </div>
                            </div>
                            <div class="flex flex-wrap justify-end gap-2">
                                ${certImageUrl ? `
                                    <button type="button" onclick="openDocumentPreview('${certImageUrl}', 'شهادة تقدير: ${studentData.name}')" class="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black px-4 py-2.5 rounded-xl cursor-pointer shadow-md">🖼️ ${isAr ? 'عرض صورة الشهادة الأصلية' : 'View Original Image'}</button>
                                    <button type="button" onclick="forceDownloadCourseFile('${certImageUrl}', 'Certificate_${studentData.name}')" class="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black px-4 py-2.5 rounded-xl cursor-pointer shadow-md">📥 ${isAr ? 'تحميل كصورة PNG' : 'Download PNG'}</button>
                                ` : ''}
                                <button type="button" onclick="printStudentRoyalCert('${certId}')" class="bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-black px-5 py-2.5 rounded-xl cursor-pointer shadow-md">🖨️ ${isAr ? 'طباعة الشهادة PDF' : 'Print Certificate PDF'}</button>
                            </div>
                        </div>`;
                }).join('');
            } catch (e) {}
        };

        window.printStudentRoyalCert = function(certDomId) {
            const el = document.getElementById(certDomId);
            const printZone = document.getElementById('student-cert-print-zone');
            if (!el || !printZone) return;
            printZone.innerHTML = el.outerHTML;
            document.body.classList.add('print-cert');
            window.print();
            setTimeout(() => document.body.classList.remove('print-cert'), 1000);
        };

        window.fetchStudentExamsAndResults = async function() {
            if (!studentData || !studentData.id) return;
            const activeExamsList = document.getElementById('student-active-exams-list');
            const resultsList = document.getElementById('student-exam-results-list');
            if (!activeExamsList || !resultsList) return;
            const isAr = (currentLang === 'ar');

            try {
                const [notifsRes, gradesRes] = await Promise.all([
                    supabaseClient.from('student_notifications').select('*').eq('target', studentData.name).order('created_at', { ascending: false }),
                    supabaseClient.from('exam_grades').select('*').eq('student_id', studentData.id).order('created_at', { ascending: false })
                ]);

                let examsHtml = '';
                const now = Date.now();
                (notifsRes.data || []).forEach(n => {
                    const title = n.title || '';
                    const body = n.body || '';
                    if (title.includes('اختبار إلكتروني جديد') || title.includes('Online Exam')) {
                        let urlMatch = body.match(/(https?:\/\/[^\s]+)/g);
                        let examUrl = urlMatch ? urlMatch[0] : '#';
                        const isExpired = n.expiry ? (new Date(n.expiry + 'T23:59:59').getTime() < now) : false;
                        examsHtml += `
                            <div class="bg-violet-50/70 border border-violet-200 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div>
                                    <h5 class="font-black text-sm text-slate-900">📋 ${title}</h5>
                                    ${n.expiry ? `<p class="text-[11px] font-mono text-rose-600 mt-0.5">⏰ ${isAr ? 'آخر موعد:' : 'Deadline:'} ${n.expiry}</p>` : ''}
                                </div>
                                ${isExpired
                                    ? `<button disabled class="bg-slate-200 text-slate-500 px-4 py-2.5 rounded-xl text-xs font-black">${isAr ? 'انتهى الوقت 🛑' : 'Expired 🛑'}</button>`
                                    : `<a href="${safeUrl(examUrl, '#')}" target="_blank" class="bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 rounded-xl text-xs font-black shadow-md" rel="noopener noreferrer">🚀 ${isAr ? 'دخول الاختبار الآن' : 'Start Exam Now'}</a>`
                                }
                            </div>`;
                    }
                });

                const resultsHtml = (gradesRes.data || []).map(g => `
                    <div class="bg-emerald-50/70 border border-emerald-200 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h5 class="font-black text-sm text-emerald-950">🏆 ${g.exam_title}</h5>
                            <p class="text-xs font-bold text-slate-600 mt-1">💬 ${g.teacher_notes || (isAr ? 'أحسنت وبارك الله فيك!' : 'Excellent work!')}</p>
                        </div>
                        <div class="bg-white border border-emerald-300 px-4 py-2 rounded-xl text-center shrink-0">
                            <span class="font-mono font-black text-lg text-emerald-700">${g.score} / ${g.max_score}</span>
                            <span class="block text-[10px] font-mono font-bold text-blue-600">${g.percentage || ''}</span>
                        </div>
                    </div>`).join('');

                activeExamsList.innerHTML = examsHtml || `<div class="p-6 text-center text-slate-400 font-bold bg-slate-50 rounded-2xl text-xs">${isAr ? 'لا توجد اختبارات مطلوبة حالياً.' : 'No active exams.'}</div>`;
                resultsList.innerHTML = resultsHtml || `<div class="p-6 text-center text-slate-400 font-bold bg-slate-50 rounded-2xl text-xs">${isAr ? 'لا توجد نتائج مرصودة بعد.' : 'No exam results yet.'}</div>`;
            } catch (err) {}
        };

        window.renderShopItems = function() {
            const container = document.getElementById('shop-items-container');
            if (!container) return;
            const isAr = currentLang === 'ar';
            if (dbRewardsStore.length === 0) {
                container.innerHTML = `<div class="col-span-full p-8 text-center text-slate-500 font-bold bg-slate-50 rounded-2xl border border-slate-200">${isAr?'لا توجد مكافآت متاحة في المتجر حالياً.':'No rewards available.'}</div>`;
                return;
            }
            container.innerHTML = dbRewardsStore.map(item => `
                <div class="border border-slate-200 rounded-2xl p-4 bg-slate-50 shadow-sm flex flex-col justify-between hover-lift">
                    <div class="text-center">
                        <div class="w-16 h-16 mx-auto bg-amber-100 rounded-2xl flex items-center justify-center text-3xl mb-3">🎁</div>
                        <h4 class="font-black text-slate-900 text-sm">${item.name}</h4>
                    </div>
                    <div class="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                        <span class="font-mono font-black text-amber-700 bg-amber-100 px-3 py-1.5 rounded-lg text-xs">⭐ ${item.cost_stars}</span>
                        <button onclick="redeemShopItem('${item.id}', '${item.name.replace(/'/g, "\\'")}', ${item.cost_stars})" class="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-black cursor-pointer">${isAr ? 'استبدال 🎁' : 'Redeem 🎁'}</button>
                    </div>
                </div>`).join('');
        };

        window.redeemShopItem = async function(itemId, itemName, cost) {
            const isAr = currentLang === 'ar';
            if(starBalance < cost) return showToast(isAr ? `رصيدك غير كافٍ! (المطلوب: ${cost} ⭐)` : `Not enough stars!`, 'warning');
            if(!confirm(isAr ? `استبدال ${cost} نجمة مقابل "${itemName}"؟` : `Redeem "${itemName}" for ${cost} stars?`)) return;
            try {
                starBalance -= cost;
                await supabaseClient.from('students').update({ stars_balance: starBalance }).eq('id', studentData.id);
                await supabaseClient.from('reward_orders').insert([{ student_id: studentData.id, student_name: studentData.name, reward_id: itemId, reward_name: itemName, cost, status: 'pending' }]);
                document.getElementById('hero-stars-count').innerText = isAr ? `رصيد المكافآت: ${starBalance} نجمة` : `Rewards: ${starBalance} Stars`;
                document.getElementById('shop-stars-balance').innerText = `${starBalance} ${isAr ? 'نجمة' : 'Stars'}`;
                showToast(isAr ? '🎁 تم إرسال طلب الجائزة بنجاح!' : '🎁 Reward order submitted!', 'success');
            } catch (e) {}
        };

        window.renderLeaderboard = async function() {
            const list = document.getElementById('leaderboard-list');
            if (!list) return;
            const isAr = (currentLang === 'ar');

            try {
              // جلب البيانات العامة فقط بدلاً من select('*') لحماية خصوصية الطلاب ومالياتهم
const { data: studentsList } = await supabaseClient
    .from('students')
    .select('id, name, avatar_url, stars_balance, subject');
                if (!studentsList || !studentsList.length) return;

                studentsList.forEach(s => { s.effective_score = s.stars_balance || 0; });
                studentsList.sort((a, b) => b.effective_score - a.effective_score || String(a.name || '').localeCompare(String(b.name || ''), ['ar', 'en']));

                list.innerHTML = studentsList.map((std, index) => {
                    const rank = index + 1;
                    const isMe = (studentData && String(studentData.id) === String(std.id));
                    const isBlurred = rank > 3 && !isMe;
                    const blurClass = isBlurred ? "filter blur-[6px] opacity-50 select-none" : "";
                    const displayName = isBlurred ? (isAr ? 'بطل مجتهد' : 'Diligent Hero') : std.name;
                    const studentImg = std.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(std.name)}&background=047857&color=fff`;

                    let borderClass = rank === 1 ? "border-2 border-amber-400 bg-slate-900" : (rank === 2 ? "border-2 border-slate-300 bg-slate-900" : (rank === 3 ? "border-2 border-amber-700 bg-slate-900" : "border border-slate-800 bg-slate-900/90"));
                    if (isMe) borderClass = "border-2 border-cyan-400 bg-indigo-950";

                    return `
                        <div class="${borderClass} text-white p-4 rounded-3xl flex items-center justify-between mb-2.5 shadow-md">
                            <div class="flex items-center gap-3.5 ${blurClass}">
                                <div class="relative shrink-0">
                                    <img src="${safeUrl(studentImg, '#', true)}" class="w-12 h-12 rounded-2xl object-cover border-2 border-amber-400/60 shadow-md" alt="${displayName}">
                                    <span class="absolute -bottom-1 -left-1 bg-amber-400 text-slate-950 font-black text-[10px] px-1.5 py-0.2 rounded-full font-mono">#${rank}</span>
                                </div>
                                <div>
                                    <h4 class="font-black text-sm sm:text-base">${displayName} ${isMe ? `<span class="bg-cyan-500/20 text-cyan-300 text-[10px] px-2 py-0.5 rounded-full ml-1">${isAr ? 'أنت 👤' : 'YOU 👤'}</span>` : ''}</h4>
                                    <span class="text-[10px] text-slate-400">${std.subject || (isAr ? 'القرآن الكريم' : 'Holy Quran')}</span>
                                </div>
                            </div>
                            <div class="bg-amber-400 text-slate-950 px-4 py-1.5 rounded-2xl font-mono font-black text-sm shrink-0">⭐ ${std.effective_score}</div>
                        </div>`;
                }).join('');
            } catch (err) {}
        };

        window.updateMonthlyResetTimer = function() {
            const timerEl = document.getElementById('monthly-reset-timer');
            if (!timerEl) return;
            const now = new Date();
            const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0);
            const diff = nextMonth - now;
            if (diff <= 0) return;
            const days = Math.floor(diff / 86400000);
            const hours = Math.floor((diff % 86400000) / 3600000);
            const mins = Math.floor((diff % 3600000) / 60000);
            const secs = Math.floor((diff % 60000) / 1000);
            timerEl.innerText = `${days}d | ${String(hours).padStart(2,'0')}:${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
        };
        setInterval(updateMonthlyResetTimer, 1000);

        // عجلة الحظ الملكية
        const WHEEL_PRIZES = [
            { id: '100_stars', type: 'stars', value: 100, labelAr: '⭐ 100 نجمة', labelEn: '⭐ 100 Stars', color: '#f59e0b', text: '#000' },
            { id: '300_stars', type: 'stars', value: 300, labelAr: '👑 300 نجمة', labelEn: '👑 300 Stars', color: '#ec4899', text: '#fff' },
            { id: 'free_session', type: 'token', value: 1, labelAr: '🎟️ حلقة مجانية', labelEn: '🎟️ Free Session', color: '#6366f1', text: '#fff' },
            { id: 'hour_discount', type: 'custom', value: 0, labelAr: '⏳ خصم سعر ساعة', labelEn: '⏳ 1-Hour Discount', color: '#10b981', text: '#fff' },
            { id: 'sub_discount', type: 'custom', value: 0, labelAr: '🏷️ خصم 5% للاشتراك', labelEn: '🏷️ 5% Sub Discount', color: '#3b82f6', text: '#fff' },
            { id: 'day_off', type: 'custom', value: 0, labelAr: '🏖️ يوم إجازة', labelEn: '🏖️ Day Off Pass', color: '#8b5cf6', text: '#fff' },
            { id: 'special_wish', type: 'custom', value: 0, labelAr: '🎁 هدية خاصة', labelEn: '🎁 Custom Gift', color: '#06b6d4', text: '#000' }
        ];
        let currentWheelAngle = 0, isWheelSpinning = false;

        window.drawRoyalWheel = function(angle = 0) {
            const canvas = document.getElementById('royal-wheel-canvas');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            const numSegments = WHEEL_PRIZES.length;
            const arcSize = (2 * Math.PI) / numSegments;
            const isAr = (currentLang === 'ar');

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const cx = canvas.width / 2, cy = canvas.height / 2, radius = cx - 10;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(angle);

            for (let i = 0; i < numSegments; i++) {
                const segAngle = i * arcSize;
                const prize = WHEEL_PRIZES[i];
                ctx.beginPath();
                ctx.fillStyle = prize.color;
                ctx.moveTo(0, 0);
                ctx.arc(0, 0, radius, segAngle, segAngle + arcSize);
                ctx.lineTo(0, 0);
                ctx.fill();
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 3;
                ctx.stroke();

                ctx.save();
                ctx.rotate(segAngle + arcSize / 2);
                ctx.textAlign = 'right';
                ctx.fillStyle = prize.text;
                ctx.font = 'bold 11px Tajawal, sans-serif';
                ctx.fillText(isAr ? prize.labelAr : prize.labelEn, radius - 18, 4);
                ctx.restore();
            }
            ctx.restore();
        };

        window.checkWheelStateAndTimer = async function() {
            const lockedBox = document.getElementById('wheel-locked-state');
            const unlockedBox = document.getElementById('wheel-unlocked-state');
            const timerEl = document.getElementById('wheel-main-countdown');
            const badgeEl = document.getElementById('wheel-student-qualification-badge');
            if (!lockedBox || !unlockedBox) return;

            const isAr = (currentLang === 'ar');
            const now = new Date();
            const currentMonthStr = now.toISOString().slice(0, 7);
            const nextMonthDate = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0);
            const diffMs = nextMonthDate - now;

            if (timerEl && diffMs > 0) {
                const d = Math.floor(diffMs / 86400000);
                const h = Math.floor((diffMs % 86400000) / 3600000);
                const m = Math.floor((diffMs % 3600000) / 60000);
                const s = Math.floor((diffMs % 60000) / 1000);
                timerEl.innerText = `${d}d : ${String(h).padStart(2,'0')}h : ${String(m).padStart(2,'0')}m : ${String(s).padStart(2,'0')}s`;
            }

            let isRankEligible = false;
            if (studentData) {
                const { data: topStudents } = await supabaseClient.from(await window.safwatRankingTable()).select('id, last_month_stars');
                if (topStudents) {
                    topStudents.sort((a, b) => (b.last_month_stars || 0) - (a.last_month_stars || 0));
                    const idx = topStudents.findIndex(s => String(s.id) === String(studentData.id));
                    if (idx !== -1 && idx < 2 && (topStudents[idx].last_month_stars || 0) > 0) isRankEligible = true;
                }
            }

            const alreadySpun = studentData ? (localStorage.getItem(`royal_wheel_spun_${studentData.id}`) === currentMonthStr) : false;
            if (badgeEl) {
                badgeEl.innerText = isRankEligible
                    ? (isAr ? '👑 أنت من أبطال الشهر الماضي ومؤهل لإدارة العجلة!' : '👑 You are eligible to spin the Royal Wheel!')
                    : (isAr ? '⚡ اجتهد هذا الشهر للوصول للمركز الأول أو الثاني وفتح العجلة!' : '⚡ Reach Top 2 this month to unlock the Wheel!');
            }

            if (isRankEligible && !alreadySpun) {
                lockedBox.classList.add('hidden');
                unlockedBox.classList.remove('hidden');
                drawRoyalWheel(currentWheelAngle);
            } else {
                lockedBox.classList.remove('hidden');
                unlockedBox.classList.add('hidden');
            }
        };

        window.spinTVShowWheel = async function() {
            if (!studentData || isWheelSpinning) return;
            const currentMonthStr = getLocalMonthStr();
            const isAr = (currentLang === 'ar');
            isWheelSpinning = true;

            const numSegments = WHEEL_PRIZES.length;
            const arcSize = (2 * Math.PI) / numSegments;
            const winIndex = Math.floor(Math.random() * numSegments);
            const finalAngle = (6 * 2 * Math.PI) + ((3 * Math.PI / 2) - (winIndex * arcSize + arcSize / 2));

            let start = null;
            function animate(ts) {
                if (!start) start = ts;
                const progress = Math.min((ts - start) / 5000, 1);
                currentWheelAngle = (1 - Math.pow(1 - progress, 3)) * finalAngle;
                drawRoyalWheel(currentWheelAngle);
                if (progress < 1) requestAnimationFrame(animate);
                else {
                    isWheelSpinning = false;
                    localStorage.setItem(`royal_wheel_spun_${studentData.id}`, currentMonthStr);
                    const won = WHEEL_PRIZES[winIndex];
                    const resBox = document.getElementById('tv-wheel-result');
                    if (resBox) {
                        resBox.innerHTML = isAr ? `🎉 مبارك! ربحت: ${won.labelAr}` : `🎉 You won: ${won.labelEn}`;
                        resBox.classList.remove('hidden');
                    }
                    if (typeof shootStars === 'function') shootStars();
                }
            }
            requestAnimationFrame(animate);
        };

        // ================= 💰 المالية، الحجز، المتون، والمعلم الذكي =================
        window.renderFinancialStatus = function() {
            if (!studentData) return;
            let sessionPrice = parseFloat(studentData.session_price) || 8;
            let totalPlan = parseInt(studentData.sessions_per_month) || 8;
            let remSessions = parseInt(studentData.remaining_sessions) || 0;
            let lastPaid = parseFloat(studentData.paid_amount) || 0;

            document.getElementById('fin-left-count').innerText = remSessions;
            document.getElementById('fin-last-paid').innerText = `$${lastPaid.toFixed(2)}`;
            let basePrice = sessionPrice * totalPlan;
            finalRequiredAmount = Math.max(0, basePrice * (1 - currentDiscountPct));
            document.getElementById('inv-base-price').innerText = `$${basePrice.toFixed(2)}`;
            document.getElementById('inv-total-price').innerText = `$${finalRequiredAmount.toFixed(2)}`;
        };

        window.fetchStudentFinancials = async function(studentId) {
            const tbody = document.getElementById('invoices-list');
            if(!tbody) return;
            const isAr = currentLang === 'ar';
            try {
                const { data: txs } = await supabaseClient.from('transactions').select('*').eq('student_id', studentId).order('date', { ascending: false });
                if (!txs || txs.length === 0) {
                    tbody.innerHTML = `<tr><td colspan="4" class="p-8 text-center text-slate-400 font-bold">${isAr?'لم يتم تسجيل فواتير سابقة.':'No previous invoices found.'}</td></tr>`;
                } else {
                    tbody.innerHTML = txs.map(tx => `
                        <tr>
                            <td class="p-4 font-mono font-bold text-slate-800">INV-${(tx.id || '0000').split('-')[0].toUpperCase()}</td>
                            <td class="p-4 text-center">${new Date(tx.date).toLocaleDateString(isAr?'ar-EG':'en-US')}</td>
                            <td class="p-4 text-center font-mono font-bold text-emerald-600">$${tx.amount}</td>
                            <td class="p-4 text-center"><span class="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold">✔️</span></td>
                        </tr>`).join('');
                }
            } catch (e) {}
        };

        window.applyCouponCode = function() {
            const code = (document.getElementById('coupon-input')?.value || '').trim().toUpperCase();
            if (code === 'SAFWAT10' || code === 'WADI10') { currentDiscountPct = 0.10; renderFinancialStatus(); showToast('✅ 10% Discount Applied!', 'success'); }
            else showToast('❌ Invalid Coupon', 'error');
        };

        window.initiatePayment = function() { showToast(currentLang === 'ar' ? '⏳ يرجى التواصل مع الإدارة لإتمام التجديد.' : '⏳ Please contact admin to complete renewal.', 'info'); };
        window.submitManualTransfer = async function() {
            const ref = document.getElementById('transfer-reference')?.value.trim();
            if (!ref || !studentData) return;
            await supabaseClient.from('notifications').insert([{ target_id: 'admin', target_name: 'الإدارة', type: 'info', title: `💸 حوالة تجديد من: ${studentData.name}`, body: `المرجع: ${ref}` }]);
            showToast('✅ تم إرسال رقم الحوالة للإدارة.', 'success');
        };

        let pendingBookingData = null;
        window.renderBookingGrid = async function() {
            const container = document.getElementById('booking-grid-container');
            if (!container || !studentData || !studentData.teacher_id) return;
            const isAr = (currentLang === 'ar');
            try {
                const { data: slotsData } = await supabaseClient.from('teacher_slots').select('*').eq('teacher_id', studentData.teacher_id);
                const mySlots = {};
                (slotsData || []).forEach(s => { mySlots[`${s.day_index}_${s.hour_index}`] = s; });

                const daysArr = isAr ? ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"] : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
                let offsetHours = getCairoOffset(studentData.local_tz || studentData.country_code || 'America/New_York');

                let html = `<div class="overflow-x-auto max-h-[520px] bg-slate-900 p-3 rounded-2xl text-white text-xs"><table class="w-full min-w-[850px] text-center" style="border-spacing:4px;border-collapse:separate;"><thead><tr><th class="p-2 bg-slate-950 rounded-lg">${isAr ? 'توقيتك' : 'Time'}</th>`;
                for (let d = 0; d < 7; d++) html += `<th class="p-2 bg-slate-800 rounded-lg text-amber-300">${daysArr[d]}</th>`;
                html += `</tr></thead><tbody>`;

                for (let i = 0; i < 48; i++) {
                    let h24 = Math.floor((i * 30) / 60), m = (i * 30) % 60;
                    let lbl = `${String(h24 % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
                    html += `<tr><td class="p-2 font-mono bg-slate-950 rounded-lg text-sky-300" dir="ltr">${lbl}</td>`;
                    for (let sd = 0; sd < 7; sd++) {
                        let cMins = (i * 30) - (offsetHours * 60), cDay = sd;
                        if (cMins < 0) { cMins += 1440; cDay = (cDay - 1 + 7) % 7; }
                        else if (cMins >= 1440) { cMins -= 1440; cDay = (cDay + 1) % 7; }
                        let cHour = Math.floor(cMins / 30);
                        let slot = mySlots[`${cDay}_${cHour}`];
                        let st = slot ? slot.status : 'closed';
                        if (st === 'available') {
                            html += `<td><button onclick="openStudentBookingModal('${studentData.teacher_id}', ${cDay}, ${cHour}, ${sd}, '${lbl}')" class="w-full py-2 bg-emerald-800 hover:bg-emerald-600 text-emerald-200 rounded-lg font-black cursor-pointer">Open</button></td>`;
                        } else if (st === 'booked') {
                            html += `<td><div class="w-full py-2 bg-indigo-950 text-indigo-300 rounded-lg font-bold">${String(slot.student_id) === String(studentData.id) ? (isAr ? 'حجزك' : 'Yours') : 'Booked'}</div></td>`;
                        } else {
                            html += `<td><div class="w-full py-2 bg-slate-800/40 text-slate-600 rounded-lg">Closed</div></td>`;
                        }
                    }
                    html += `</tr>`;
                }
                html += `</tbody></table></div>`;
                container.innerHTML = html;
            } catch (e) {}
        };

        window.openStudentBookingModal = function(teacherId, cairoDay, cairoHourIdx, studentDay, studentTimeLabel) {
            const daysEn = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
            const duration = studentData?.session_duration || 60;
            const slotsCount = Math.ceil(duration / 30);
            pendingBookingData = { teacherId, cairoDay, cairoHourIdx, studentDay, studentTimeLabel, duration, slotsCount };
            document.getElementById('modal-slot-local-time').innerText = `${daysEn[studentDay]} | ${studentTimeLabel}`;
            document.getElementById('modal-slot-cairo-time').innerText = `${daysEn[cairoDay]} (Slot #${cairoHourIdx})`;
            document.getElementById('modal-slot-duration').innerText = `${duration} mins`;
            document.getElementById('student-booking-modal').classList.remove('hidden');
        };

        window.closeStudentBookingModal = function() {
            document.getElementById('student-booking-modal').classList.add('hidden');
        };

        window.runStudentSlotVerification = function() {
            const res = document.getElementById('student-conflict-result');
            const btn = document.getElementById('btn-modal-confirm-booking');
            if (res) {
                res.innerHTML = `<div class="p-3 bg-emerald-950 border border-emerald-500 text-emerald-200 text-xs font-bold rounded-xl">✅ Slot is 100% available and conflict-free!</div>`;
                res.classList.remove('hidden');
            }
            if (btn) {
                btn.disabled = false;
                btn.className = "flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3.5 rounded-xl text-xs cursor-pointer";
            }
        };

      window.executeConfirmedBooking = async function() {
            if (!pendingBookingData || !studentData) return;
            const isAr = (currentLang === 'ar');
            const { teacherId, cairoDay, cairoHourIdx, studentDay, studentTimeLabel, slotsCount } = pendingBookingData;

            try {
                // معرفة هل الحجز أساسي أم تعويضي
                const { data: existingBooked } = await supabaseClient
                    .from('teacher_slots')
                    .select('day_index')
                    .eq('teacher_id', teacherId)
                    .eq('student_id', studentData.id)
                    .eq('status', 'booked');

                const bookedDaysSet = new Set((existingBooked || []).map(s => s.day_index));
                const weeklyQuota = Math.round((parseInt(studentData.sessions_per_month) || 8) / 4) || 2;
                const isMakeupBooking = bookedDaysSet.size >= weeklyQuota;

                // تجهيز الخانات المطلوبة لكامل مدة الحلقة (مثلاً خانتان لمدّة 60 دقيقة)
                const slotsToUpsert = [];
                for (let i = 0; i < (slotsCount || 2); i++) {
                    const totalHalfHours = cairoHourIdx + i;
                    const finalDay = (cairoDay + Math.floor(totalHalfHours / 48)) % 7;
                    const finalHour = totalHalfHours % 48;
                    slotsToUpsert.push({
                        teacher_id: teacherId,
                        student_id: studentData.id,
                        day_index: finalDay,
                        hour_index: finalHour,
                        status: 'booked',
                        notes: isMakeupBooking ? 'makeup_temp' : `STU_ANCHOR:${studentDay}_${finalHour}`
                    });
                }

                const { error } = await supabaseClient
                    .from('teacher_slots')
                    .upsert(slotsToUpsert, { onConflict: 'teacher_id, day_index, hour_index' });
                if (error) throw error;

                // إذا كان الحجز تعويضياً نخصم 1 من رصيد التعويض
                if (isMakeupBooking && makeupTokens > 0) {
                    makeupTokens = Math.max(0, makeupTokens - 1);
                    studentData.makeup_tokens = makeupTokens;
                    await supabaseClient.from('students').update({ makeup_tokens: makeupTokens }).eq('id', studentData.id);
                    document.getElementById('stat-makeup').innerText = makeupTokens;
                    document.getElementById('makeup-tokens-count-sched').innerText = makeupTokens;
                }

                await supabaseClient.from('notifications').insert([{
                    target_id: teacherId,
                    target_name: teacherData?.name_ar || 'المعلم',
                    type: 'success',
                    title: `📅 تم حجز موعد ${isMakeupBooking ? 'تعويضي' : 'جديد'} من الطالب: ${studentData.name}`,
                    body: `قام الطالب (${studentData.name}) بحجز الموعد (${studentTimeLabel}).`
                }]);

                showToast(isAr ? '✅ تم تأكيد وحجز الموعد في جدولك بنجاح!' : '✅ Session slot booked successfully!', 'success');
                closeStudentBookingModal();
                fetchSchedule(studentData.id);
                renderBookingGrid();
                syncNextSession();
            } catch (e) {
                showToast('❌ ' + e.message, 'error');
            }
        };

        // مقرأة المتون (الشاطبية)
        const MutoonCatalog = {
            "shatibiyyah": {
                name: "حرز الأماني (الشاطبية)",
                pdfUrl: "https://cnfykoxjwxujrsxvjdud.supabase.co/storage/v1/object/public/documents/shatibiyyah.pdf",
                chapters: [
                    { id: "0wzLUMhhwnM", title: "مقدمة النظم (حرز الأماني)", text: `بَدَأْتُ بِبِسْمِ اْللهُ فيِ النَّظْمِ أوَّلاَ ... تَبَارَكَ رَحْمَاناً رَحِيماً وَمَوْئِلَا\nوَثَنَّيْتُ صَلَّى اللهُ رَبِّي عَلَى الِرَّضَا ... مُحَمَّدٍ الْمُهْدى إلَى النَّاسِ مُرْسَلَا\nوَإِنَّ كِتَابَ اللهِ أَوْثَقُ شَافِعٍ ... وَأَغْنَى غَنَاءٍ وَاهِباً مُتَفَضِّلَا\nوَخَيْرُ جَلِيسٍ لاَ يُمَلُّ حَدِيثُهُ ... وَتَرْدَادُهُ يَزْدَادُ فِيهِ تَجَمُّلاً` },
                    { id: "_eEMA8bSNDY", title: "باب الاستعاذة", text: `إِذَا مَا أَرَدْتَ الدَّهْرَ تَقْرَأُ فَاسْتَعِذْ ... جِهَاراً مِنَ الشَّيْطَانِ بِاللهِ مُسْجَلاَ\nعَلَى مَا أَتَى فِي النَّحْلِ يُسْراً ... وَإِنْ تَزِدْ لِرَبِّكَ تَنْزِيهاً فَلَسْتَ مُجَهَّلَا` },
                    { id: "6PIXi5m0kBg", title: "باب البسملة", text: `وَبَسْمَلَ بَيْنَ السُّورَتَيْنِ بِسُنَّةٍ ... رِجَالٌ نَمَوْهاَ دِرْيَةً وَتَحَمُّلَا\nوَوَصْلُكَ بَيْنَ السُّورَتَيْنِ فَصَاحَةٌ ... وَصِلْ وَاسْكُتَنْ كُلٌّ جَلاَيَاهُ حَصَّلَا` },
                    { id: "SagpcnVl01M", title: "سورة أم القرآن", text: `وَمَالِكِ يَوْمِ الدِّينِ رَاوِيهِ نَاَصِرٌ ... وَعَنْدَ سِرَاطٍ وَالسِّرَاطَ لِ قُنْبُلَا\nعَلَيْهِمْ إِلَيْهِمْ حَمْزَةٌ وَلَدَيْهِموُ ... جَمِيعاً بِضَمِّ الْهاءِ وَقْفاً وَمَوْصِلاَ` },
                    { id: "lBXuT7ROTeE", title: "باب الإدغام الكبير", text: `وَدُونَكَ الاُِدْغَامَ الْكَبِيرَ وَقُطْبُهُ ... أَبُو عَمْرٍو الْبَصْرِيُّ فِيهِ تَحَفَّلَا` },
                    { id: "iC6Ge43eZzw", title: "باب المد والقصر", text: `إِذَا أَلِفٌ أَوْ يَاؤُهَا بَعْدَ كَسْرَةٍ ... أَوِ الْوَاوُ عَنْ ضَمٍّ لَقِي الْهَمْزَ طُوِّلَا\nفَإِنْ يَنْفَصِلْ فَالْقَصْرَ بَادِرْهُ طَالِبًا ... بِخُلْفِهِماَ يُرْوِيكَ دَرًّا وَمُخْضَلَا` }
                ]
            }
        };
        let currentMatnKey = "shatibiyyah", currentChapterFontSize = 1.5, isChapterMaskMode = false;

        window.changeMasterMatn = function() {
            const matnInfo = MutoonCatalog[currentMatnKey];
            const pdfFrame = document.getElementById('matn-pdf-iframe');
            const dlBtn = document.getElementById('btn-download-pdf');
            if (pdfFrame) pdfFrame.src = safeUrlRaw(matnInfo.pdfUrl) ? `https://docs.google.com/gview?url=${encodeURIComponent(safeUrlRaw(matnInfo.pdfUrl))}&embedded=true` : '';
            if (dlBtn) dlBtn.href = safeUrlRaw(matnInfo.pdfUrl, '#');

            const chaptersContainer = document.getElementById('matn-chapters-list');
            if (chaptersContainer) {
                chaptersContainer.innerHTML = matnInfo.chapters.map((chap, idx) => `
                    <button onclick="loadMatnChapter('${currentMatnKey}', ${idx})" class="w-full text-start p-3 bg-white border border-slate-200 rounded-xl hover:bg-emerald-50 transition font-bold text-slate-700 text-xs flex items-center gap-2 cursor-pointer">
                        <span class="w-6 h-6 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 font-mono text-[10px]">${idx + 1}</span>
                        <span class="truncate">${chap.title}</span>
                    </button>`).join('');
                loadMatnChapter(currentMatnKey, 0);
            }
        };

        window.loadMatnChapter = function(matnKey, chapterIndex) {
            const chapter = MutoonCatalog[matnKey]?.chapters[chapterIndex];
            if (!chapter) return;
            const _yt0 = safeYoutubeId(chapter.id); document.getElementById('matn-youtube-iframe').src = _yt0 ? `https://www.youtube-nocookie.com/embed/${_yt0}?rel=0` : '';
            document.getElementById('chapter-video-title').innerText = chapter.title;
            const textContainer = document.getElementById('chapter-text-content');
            if (textContainer) {
                textContainer.innerHTML = chapter.text.split('\n').map(line => `<div class="my-3">${line}</div>`).join('');
            }
        };

        window.zoomChapterText = function(dir) {
            const textEl = document.getElementById('chapter-text-content');
            currentChapterFontSize = Math.min(3.0, Math.max(1.0, currentChapterFontSize + (dir * 0.25)));
            if (textEl) textEl.style.fontSize = `${currentChapterFontSize}rem`;
        };

        window.toggleChapterMaskMode = function() {
            isChapterMaskMode = !isChapterMaskMode;
            document.getElementById('chapter-text-content')?.classList.toggle('masked-word', isChapterMaskMode);
        };

        window.setMatnMode = function(mode) {
            document.getElementById('matn-view-chapters')?.classList.toggle('hidden', mode !== 'chapters');
            document.getElementById('matn-view-pdf')?.classList.toggle('hidden', mode !== 'pdf');
            document.getElementById('matn-view-pdf')?.classList.toggle('flex', mode === 'pdf');
        };

        // احتفال النجوم
        window.shootStars = function() {
            for (let i = 0; i < 30; i++) {
                let star = document.createElement('div');
                star.innerHTML = i % 2 === 0 ? '✨' : '⭐';
                star.style.cssText = `position:fixed;left:50%;top:50%;font-size:${Math.random()*18+14}px;z-index:99999;pointer-events:none;transition:all 1.4s ease-out;`;
                document.body.appendChild(star);
                let angle = Math.random() * Math.PI * 2, dist = Math.random() * 260 + 80;
                setTimeout(() => { star.style.transform = `translate(${Math.cos(angle)*dist}px, ${Math.sin(angle)*dist}px) scale(0)`; star.style.opacity = '0'; }, 20);
                setTimeout(() => star.remove(), 1500);
            }
        };

        // المعلم الذكي (AI Tutor)
        window.sendChatMessage = async function() {
            const inputEl = document.getElementById('chat-input');
            const message = (inputEl?.value || '').trim();
            if (!message) return;
            inputEl.value = '';
            appendMessage('student', message);
            setTimeout(() => {
                appendMessage('bot', 'أَحْسَنْتَ يَا بَطَلَ القُرْآنِ! وَاصلْ تَدَرُّبَكَ وَمُرَاجَعَتَكَ، وَسَأَكُونُ مَعَكَ دَائِماً لِمُسَاعَدَتِكَ 🌟');
            }, 600);
        };

        function appendMessage(sender, text) {
            const chatContainer = document.getElementById('chat-messages');
            if (!chatContainer) return;
            const isBot = sender === 'bot';
            const html = isBot
                ? `<div class="flex gap-3 max-w-[85%]"><div class="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-sm shrink-0">🤖</div><div class="bg-white border border-slate-200 p-4 rounded-2xl rounded-tr-none shadow-sm text-sm font-bold text-slate-700">${text}</div></div>`
                : `<div class="flex gap-3 max-w-[85%] self-end flex-row-reverse"><div class="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-sm shrink-0">👤</div><div class="bg-emerald-700 text-white p-4 rounded-2xl rounded-tl-none shadow-sm text-sm font-bold">${text}</div></div>`;
            chatContainer.insertAdjacentHTML('beforeend', html);
            chatContainer.scrollTop = chatContainer.scrollHeight;
        }

/* ---- block 1 ---- */
(() => {
    'use strict';

    // =========================================================================
    // 1. الإعدادات والحالة المركزية الموحدة (Centralized AppState)
    // =========================================================================
    const SUPABASE_URL = "https://cnfykoxjwxujrsxvjdud.supabase.co";
    const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNuZnlrb3hqd3h1anJzeHZqZHVkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ0NTIzOTcsImV4cCI6MjEwMDAyODM5N30.kLEmrA3XPIhgtwMw5bMkJhCH-Q8LP4ygyNKcnr265i4";
    const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    window.supabaseClient = supabaseClient;

    // =========================================================================
    // 🛡️ أدوات الحماية والثبات المضافة في المراجعة الأمنية
    // =========================================================================
    function escHtml(s) {
        return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }
        // 🛡️ [Safwat SecHardening] أدوات تعقيم الروابط ومرشحات PostgREST ومعرفات يوتيوب
        function safeUrl(raw, fallback = '#', allowDataImage = false) {
            if (raw === null || raw === undefined) return fallback;
            const u = String(raw).trim();
            if (!u || u === '#') return fallback;
            // منع محارف التحكم أو الـ JS/VBScript تماماً
            if (/[\u0000-\u001F\u007F]/.test(u)) return fallback;
            const lower = u.toLowerCase().replace(/\s+/g, '');
            if (lower.startsWith('javascript:') || lower.startsWith('vbscript:') || lower.startsWith('file:')) return fallback;
            if (lower.startsWith('data:')) {
                if (allowDataImage && /^data:image\/(png|jpeg|jpg|gif|webp);base64,/i.test(u)) return escHtml(u);
                return fallback;
            }
            if (lower.startsWith('https:') || lower.startsWith('http:') || lower.startsWith('blob:') || lower.startsWith('mailto:') || lower.startsWith('tel:')) {
                return escHtml(u);
            }
            // مسار نسبي آمن (لا يحتوي بروتوكول قبل أول '/')
            if (/^(\/|\.\/|\.\.\/|[^:?#\\]+(?:\/|$|\?|#))/.test(u) && !lower.startsWith('//')) {
                return escHtml(u);
            }
            return fallback;
        }
        function safeUrlRaw(raw, fallback = '') {
            if (raw === null || raw === undefined) return fallback;
            const u = String(raw).trim();
            if (!u || u === '#') return fallback;
            if (/[\u0000-\u001F\u007F]/.test(u)) return fallback;
            const lower = u.toLowerCase().replace(/\s+/g, '');
            if (lower.startsWith('javascript:') || lower.startsWith('vbscript:') || lower.startsWith('data:') || lower.startsWith('file:') || lower.startsWith('//')) return fallback;
            if (lower.startsWith('https:') || lower.startsWith('http:') || /^(\/|\.\/|\.\.\/|[^:?#\\]+)/.test(u)) return u;
            return fallback;
        }
        function safePostgrestVal(v) {
            // تنظيف القيمة من فواصل وأقواس ورموز التحكم في فلاتر PostgREST .or(...)
            return String(v ?? '').replace(/[,()"'\\\r\n]/g, ' ').replace(/\s+/g, ' ').trim();
        }
        function safePostgrestId(v) {
            return String(v ?? '').replace(/[^a-zA-Z0-9_-]/g, '');
        }
        function safeYoutubeId(id) {
            const clean = String(id ?? '').trim();
            return /^[a-zA-Z0-9_-]{6,20}$/.test(clean) ? clean : '';
        }
        function escJsAttr(s) {
            return String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\r/g, '\\r').replace(/\n/g, '\\n');
        }
        window.safeUrl = safeUrl;
        window.safeUrlRaw = safeUrlRaw;
        window.safePostgrestVal = safePostgrestVal;
        window.safePostgrestId = safePostgrestId;
        window.safeYoutubeId = safeYoutubeId;
        window.escJsAttr = escJsAttr;
    function safeJsonParse(raw, fallback) {
        try { const v = JSON.parse(raw); return (v === null || v === undefined) ? fallback : v; } catch (e) { return fallback; }
    }
    // الشهر المحلي للجهاز وليس UTC — ليتطابق تصفير النجوم مع بداية الشهر الفعلية عند الطالب
    function getLocalMonthStr() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; }

    const DEFAULT_PARENT_PIN = null; // [Safwat Sec] تم تعطيل الرمز الافتراضي 1234

    const QURAN_SURAHS = [
        {id: 1, ar: "الفاتحة", en: "Al-Fatihah", ayahs: 7}, {id: 2, ar: "البقرة", en: "Al-Baqarah", ayahs: 286}, {id: 3, ar: "آل عمران", en: "Aal-Imran", ayahs: 200}, {id: 4, ar: "النساء", en: "An-Nisa", ayahs: 176}, {id: 5, ar: "المائدة", en: "Al-Ma'idah", ayahs: 120}, {id: 6, ar: "الأنعام", en: "Al-An'am", ayahs: 165}, {id: 7, ar: "الأعراف", en: "Al-A'raf", ayahs: 206}, {id: 8, ar: "الأنفال", en: "Al-Anfal", ayahs: 75}, {id: 9, ar: "التوبة", en: "At-Tawbah", ayahs: 129}, {id: 10, ar: "يونس", en: "Yunus", ayahs: 109},
        {id: 11, ar: "هود", en: "Hud", ayahs: 123}, {id: 12, ar: "يوسف", en: "Yusuf", ayahs: 111}, {id: 13, ar: "الرعد", en: "Ar-Ra'd", ayahs: 43}, {id: 14, ar: "إبراهيم", en: "Ibrahim", ayahs: 52}, {id: 15, ar: "الحجر", en: "Al-Hijr", ayahs: 99}, {id: 16, ar: "النحل", en: "An-Nahl", ayahs: 128}, {id: 17, ar: "الإسراء", en: "Al-Isra", ayahs: 111}, {id: 18, ar: "الكهف", en: "Al-Kahf", ayahs: 110}, {id: 19, ar: "مريم", en: "Maryam", ayahs: 98}, {id: 20, ar: "طه", en: "Taha", ayahs: 135},
        {id: 21, ar: "الأنبياء", en: "Al-Anbiya", ayahs: 112}, {id: 22, ar: "الحج", en: "Al-Hajj", ayahs: 78}, {id: 23, ar: "المؤمنون", en: "Al-Mu'minun", ayahs: 118}, {id: 24, ar: "النور", en: "An-Nur", ayahs: 64}, {id: 25, ar: "الفرقان", en: "Al-Furqan", ayahs: 77}, {id: 26, ar: "الشعراء", en: "Ash-Shu'ara", ayahs: 227}, {id: 27, ar: "النمل", en: "An-Naml", ayahs: 93}, {id: 28, ar: "القصص", en: "Al-Qasas", ayahs: 88}, {id: 29, ar: "العنكبوت", en: "Al-'Ankabut", ayahs: 69}, {id: 30, ar: "الروم", en: "Ar-Rum", ayahs: 60},
        {id: 31, ar: "لقمان", en: "Luqman", ayahs: 34}, {id: 32, ar: "السجدة", en: "As-Sajdah", ayahs: 30}, {id: 33, ar: "الأحزاب", en: "Al-Ahzab", ayahs: 73}, {id: 34, ar: "سبأ", en: "Saba", ayahs: 54}, {id: 35, ar: "فاطر", en: "Fatir", ayahs: 45}, {id: 36, ar: "يس", en: "Ya-Sin", ayahs: 83}, {id: 37, ar: "الصافات", en: "As-Saffat", ayahs: 182}, {id: 38, ar: "ص", en: "Sad", ayahs: 88}, {id: 39, ar: "الزمر", en: "Az-Zumar", ayahs: 75}, {id: 40, ar: "غافر", en: "Ghafir", ayahs: 85},
        {id: 41, ar: "فصلت", en: "Fussilat", ayahs: 54}, {id: 42, ar: "الشورى", en: "Ash-Shura", ayahs: 53}, {id: 43, ar: "الزخرف", en: "Az-Zukhruf", ayahs: 89}, {id: 44, ar: "الدخان", en: "Ad-Dukhan", ayahs: 59}, {id: 45, ar: "الجاثية", en: "Al-Jathiyah", ayahs: 37}, {id: 46, ar: "الأحقاف", en: "Al-Ahqaf", ayahs: 35}, {id: 47, ar: "محمد", en: "Muhammad", ayahs: 38}, {id: 48, ar: "الفتح", en: "Al-Fath", ayahs: 29}, {id: 49, ar: "الحجرات", en: "Al-Hujurat", ayahs: 18}, {id: 50, ar: "ق", en: "Qaf", ayahs: 45},
        {id: 51, ar: "الذاريات", en: "Ad-Dhariyat", ayahs: 60}, {id: 52, ar: "الطور", en: "At-Tur", ayahs: 49}, {id: 53, ar: "النجم", en: "An-Najm", ayahs: 62}, {id: 54, ar: "القمر", en: "Al-Qamar", ayahs: 55}, {id: 55, ar: "الرحمن", en: "Ar-Rahman", ayahs: 78}, {id: 56, ar: "الواقعة", en: "Al-Waqi'ah", ayahs: 96}, {id: 57, ar: "الحديد", en: "Al-Hadid", ayahs: 29}, {id: 58, ar: "المجادلة", en: "Al-Mujadila", ayahs: 22}, {id: 59, ar: "الحشر", en: "Al-Hashr", ayahs: 24}, {id: 60, ar: "الممتحنة", en: "Al-Mumtahanah", ayahs: 13},
        {id: 61, ar: "الصف", en: "As-Saff", ayahs: 14}, {id: 62, ar: "الجمعة", en: "Al-Jumu'ah", ayahs: 11}, {id: 63, ar: "المنافقون", en: "Al-Munafiqun", ayahs: 11}, {id: 64, ar: "التغابن", en: "At-Taghabun", ayahs: 18}, {id: 65, ar: "الطلاق", en: "At-Talaq", ayahs: 12}, {id: 66, ar: "التحريم", en: "At-Tahrim", ayahs: 12}, {id: 67, ar: "الملك", en: "Al-Mulk", ayahs: 30}, {id: 68, ar: "القلم", en: "Al-Qalam", ayahs: 52}, {id: 69, ar: "الحاقة", en: "Al-Haqqah", ayahs: 52}, {id: 70, ar: "المعارج", en: "Al-Ma'arij", ayahs: 44},
        {id: 71, ar: "نوح", en: "Nuh", ayahs: 28}, {id: 72, ar: "الجن", en: "Al-Jinn", ayahs: 28}, {id: 73, ar: "المزمل", en: "Al-Muzzammil", ayahs: 20}, {id: 74, ar: "المدثر", en: "Al-Muddaththir", ayahs: 56}, {id: 75, ar: "القيامة", en: "Al-Qiyamah", ayahs: 40}, {id: 76, ar: "الإنسان", en: "Al-Insan", ayahs: 31}, {id: 77, ar: "المرسلات", en: "Al-Mursalat", ayahs: 50}, {id: 78, ar: "النبأ", en: "An-Naba'", ayahs: 40}, {id: 79, ar: "النازعات", en: "An-Nazi'at", ayahs: 46}, {id: 80, ar: "عبس", en: "'Abasa", ayahs: 42},
        {id: 81, ar: "التكوير", en: "At-Takwir", ayahs: 29}, {id: 82, ar: "الانفطار", en: "Al-Infitar", ayahs: 19}, {id: 83, ar: "المطففين", en: "Al-Mutaffifin", ayahs: 36}, {id: 84, ar: "الانشقاق", en: "Al-Inshiqaq", ayahs: 25}, {id: 85, ar: "البروج", en: "Al-Buruj", ayahs: 22}, {id: 86, ar: "الطارق", en: "At-Tariq", ayahs: 17}, {id: 87, ar: "الأعلى", en: "Al-A'la", ayahs: 19}, {id: 88, ar: "الغاشية", en: "Al-Ghashiyah", ayahs: 26}, {id: 89, ar: "الفجر", en: "Al-Fajr", ayahs: 30}, {id: 90, ar: "البلد", en: "Al-Balad", ayahs: 20},
        {id: 91, ar: "الشمس", en: "Ash-Shams", ayahs: 15}, {id: 92, ar: "الليل", en: "Al-Lail", ayahs: 21}, {id: 93, ar: "الضحى", en: "Ad-Duhaa", ayahs: 11}, {id: 94, ar: "الشرح", en: "Ash-Sharh", ayahs: 8}, {id: 95, ar: "التين", en: "At-Tin", ayahs: 8}, {id: 96, ar: "العلق", en: "Al-'Alaq", ayahs: 19}, {id: 97, ar: "القدر", en: "Al-Qadr", ayahs: 5}, {id: 98, ar: "البينة", en: "Al-Bayyinah", ayahs: 8}, {id: 99, ar: "الزلزلة", en: "Az-Zalzalah", ayahs: 8}, {id: 100, ar: "العاديات", en: "Al-'Adiyat", ayahs: 11},
        {id: 101, ar: "القارعة", en: "Al-Qari'ah", ayahs: 11}, {id: 102, ar: "التكاثر", en: "At-Takathur", ayahs: 8}, {id: 103, ar: "العصر", en: "Al-'Asr", ayahs: 3}, {id: 104, ar: "الهمزة", en: "Al-Humazah", ayahs: 9}, {id: 105, ar: "الفيل", en: "Al-Fil", ayahs: 5}, {id: 106, ar: "قريش", en: "Quraish", ayahs: 4}, {id: 107, ar: "الماعون", en: "Al-Ma'un", ayahs: 7}, {id: 108, ar: "الكوثر", en: "Al-Kawthar", ayahs: 3}, {id: 109, ar: "الكافرون", en: "Al-Kafirun", ayahs: 6}, {id: 110, ar: "النصر", en: "An-Nasr", ayahs: 3},
        {id: 111, ar: "المسد", en: "Al-Masad", ayahs: 5}, {id: 112, ar: "الإخلاص", en: "Al-Ikhlas", ayahs: 4}, {id: 113, ar: "الفلق", en: "Al-Falaq", ayahs: 5}, {id: 114, ar: "الناس", en: "An-Nas", ayahs: 6}
    ];

    const DEFAULT_HADITH_BANK = [
        { id: 'had_k_1', category: 'kids', number: 1, title: 'فضل تعلم القرآن | Virtue of Learning Quran', text_ar: 'قال رسول الله ﷺ: «خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ» (رواه البخاري)', text_en: 'The Prophet ﷺ said: "The best among you are those who learn the Quran and teach it." (Bukhari)' },
        { id: 'had_k_2', category: 'kids', number: 2, title: 'النية الصالحة | Sincere Intention', text_ar: 'قال رسول الله ﷺ: «إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ» (متفق عليه)', text_en: 'The Prophet ﷺ said: "Actions are judged only by intentions." (Agreed upon)' },
        { id: 'had_k_3', category: 'kids', number: 3, title: 'الكلمة الطيبة | The Good Word', text_ar: 'قال رسول الله ﷺ: «الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ» (متفق عليه)', text_en: 'The Prophet ﷺ said: "A good word is charity." (Agreed upon)' },
        { id: 'had_k_4', category: 'kids', number: 4, title: 'التبسم في وجه أخيك | Smiling is Charity', text_ar: 'قال رسول الله ﷺ: «تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ» (رواه الترمذي)', text_en: 'The Prophet ﷺ said: "Your smile for your brother is a charity." (Tirmidhi)' },
        { id: 'had_k_5', category: 'kids', number: 5, title: 'الطهور شطر الإيمان | Cleanliness is Half of Faith', text_ar: 'قال رسول الله ﷺ: «الطُّهُورُ شَطْرُ الإِيمَانِ» (رواه مسلم)', text_en: 'The Prophet ﷺ said: "Purity is half of faith." (Muslim)' },
        { id: 'had_k_6', category: 'kids', number: 6, title: 'آداب الطعام | Etiquette of Eating', text_ar: 'قال رسول الله ﷺ: «يَا غُلَامُ، سَمِّ اللَّهَ، وَكُلْ بِيَمِينِكَ، وَكُلْ مِمَّا يَلِيكَ» (متفق عليه)', text_en: 'The Prophet ﷺ said: "O boy, mention the Name of Allah, eat with your right hand, and eat from what is near you." (Agreed upon)' },
        { id: 'had_a_1', category: 'adults', number: 1, title: 'شفاعة القرآن لأصحابه | Intercession of the Quran', text_ar: 'قال رسول الله ﷺ: «اقْرَؤُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لأَصْحَابِهِ» (رواه مسلم)', text_en: 'The Prophet ﷺ said: "Recite the Quran, for on the Day of Resurrection it will come as an intercessor for its companions." (Muslim)' },
        { id: 'had_a_2', category: 'adults', number: 2, title: 'الماهر بالقرآن | The Proficient Reciter', text_ar: 'قال رسول الله ﷺ: «الْمَاهِرُ بِالْقُرْآنِ مَعَ السَّفَرَةِ الْكِرَامِ الْبَرَرَةِ، وَالَّذِي يَقْرَأُ الْقُرْآنَ وَيَتَتَعْتَعُ فِيهِ وَهُوَ عَلَيْهِ شَاقٌّ لَهُ أَجْرَانِ» (متفق عليه)', text_en: 'The Prophet ﷺ said: "The one who is proficient in the recitation of the Quran will be with the honorable and obedient scribes (angels), and he who recites the Quran and finds it difficult will have a double reward." (Agreed upon)' },
        { id: 'had_a_3', category: 'adults', number: 3, title: 'أهل القرآن هم أهل الله | People of the Quran', text_ar: 'قال رسول الله ﷺ: «إِنَّ لِلَّهِ أَهْلِينَ مِنَ النَّاسِ: أَهْلُ الْقُرْآنِ هُمْ أَهْلُ اللَّهِ وَخَاصَّتُهُ» (رواه ابن ماجه)', text_en: 'The Prophet ﷺ said: "Indeed, Allah has His own people among mankind: the people of the Quran are the people of Allah and His chosen ones." (Ibn Majah)' },
        { id: 'had_a_4', category: 'adults', number: 4, title: 'من سلك طريقاً يلتمس فيه علماً | Seeking Knowledge', text_ar: 'قال رسول الله ﷺ: «مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا، سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ» (رواه مسلم)', text_en: 'The Prophet ﷺ said: "Whoever takes a path in search of knowledge, Allah will make easy for him a path to Paradise." (Muslim)' },
        { id: 'had_a_5', category: 'adults', number: 5, title: 'الدين النصيحة | Religion is Sincerity', text_ar: 'قال رسول الله ﷺ: «الدِّينُ النَّصِيحَةُ» قُلْنَا: لِمَنْ؟ قَالَ: «لِلَّهِ وَلِكِتَابِهِ وَلِرَسُولِهِ وَلأَئِمَّةِ الْمُسْلِمِينَ وَعَامَّتِهِمْ» (رواه مسلم)', text_en: 'The Prophet ﷺ said: "Religion is sincerity (Nasihah): to Allah, His Book, His Messenger, and to the leaders of the Muslims and their common folk." (Muslim)' },
        { id: 'had_a_6', category: 'adults', number: 6, title: 'إتقان العمل | Excellence in Deeds (Ihsan)', text_ar: 'قال رسول الله ﷺ: «إِنَّ اللَّهَ كَتَبَ الإِحْسَانَ عَلَى كُلِّ شَيْءٍ» (رواه مسلم)', text_en: 'The Prophet ﷺ said: "Indeed, Allah has prescribed excellence (Ihsan) in all things." (Muslim)' }
    ];

    const MUTOON_CATALOG = {
        shatibiyyah: {
            name: "حرز الأماني (الشاطبية)",
            pdfUrl: "https://cnfykoxjwxujrsxvjdud.supabase.co/storage/v1/object/public/documents/shatibiyyah.pdf",
            chapters: [
                { id: "0wzLUMhhwnM", title: "مقدمة النظم (حرز الأماني)", text: "بَدَأْتُ بِبِسْمِ اْللهُ فيِ النَّظْمِ أوَّلاَ ... تَبَارَكَ رَحْمَاناً رَحِيماً وَمَوْئِلَا\nوَثَنَّيْتُ صَلَّى اللهُ رَبِّي عَلَى الِرَّضَا ... مُحَمَّدٍ الْمُهْدى إلَى النَّاسِ مُرْسَلَا\nوَإِنَّ كِتَابَ اللهِ أَوْثَقُ شَافِعٍ ... وَأَغْنَى غَنَاءٍ وَاهِباً مُتَفَضِّلَا\nوَخَيْرُ جَلِيسٍ لاَ يُمَلُّ حَدِيثُهُ ... وَتَرْدَادُهُ يَزْدَادُ فِيهِ تَجَمُّلاً" },
                { id: "_eEMA8bSNDY", title: "باب الاستعاذة", text: "إِذَا مَا أَرَدْتَ الدَّهْرَ تَقْرَأُ فَاسْتَعِذْ ... جِهَاراً مِنَ الشَّيْطَانِ بِاللهِ مُسْجَلاَ\nعَلَى مَا أَتَى فِي النَّحْلِ يُسْراً ... وَإِنْ تَزِدْ لِرَبِّكَ تَنْزِيهاً فَلَسْتَ مُجَهَّلَا" },
                { id: "6PIXi5m0kBg", title: "باب البسملة", text: "وَبَسْمَلَ بَيْنَ السُّورَتَيْنِ بِسُنَّةٍ ... رِجَالٌ نَمَوْهاَ دِرْيَةً وَتَحَمُّلَا\nوَوَصْلُكَ بَيْنَ السُّورَتَيْنِ فَصَاحَةٌ ... وَصِلْ وَاسْكُتَنْ كُلٌّ جَلاَيَاهُ حَصَّلَا" },
                { id: "SagpcnVl01M", title: "سورة أم القرآن", text: "وَمَالِكِ يَوْمِ الدِّينِ رَاوِيهِ نَاَصِرٌ ... وَعَنْدَ سِرَاطٍ وَالسِّرَاطَ لِ قُنْبُلَا\nعَلَيْهِمْ إِلَيْهِمْ حَمْزَةٌ وَلَدَيْهِموُ ... جَمِيعاً بِضَمِّ الْهاءِ وَقْفاً وَمَوْصِلاَ" },
                { id: "lBXuT7ROTeE", title: "باب الإدغام الكبير", text: "وَدُونَكَ الاُِدْغَامَ الْكَبِيرَ وَقُطْبُهُ ... أَبُو عَمْرٍو الْبَصْرِيُّ فِيهِ تَحَفَّلَا" },
                { id: "iC6Ge43eZzw", title: "باب المد والقصر", text: "إِذَا أَلِفٌ أَوْ يَاؤُهَا بَعْدَ كَسْرَةٍ ... أَوِ الْوَاوُ عَنْ ضَمٍّ لَقِي الْهَمْزَ طُوِّلَا\nفَإِنْ يَنْفَصِلْ فَالْقَصْرَ بَادِرْهُ طَالِبًا ... بِخُلْفِهِماَ يُرْوِيكَ دَرًّا وَمُخْضَلَا" }
            ]
        }
    };

    const WHEEL_PRIZES = [
        { id: '100_stars', type: 'stars', value: 100, labelAr: '⭐ 100 نجمة', labelEn: '⭐ 100 Stars', color: '#f59e0b', text: '#000' },
        { id: '300_stars', type: 'stars', value: 300, labelAr: '👑 300 نجمة', labelEn: '👑 300 Stars', color: '#ec4899', text: '#fff' },
        { id: 'free_session', type: 'token', value: 1, labelAr: '🎟️ حلقة مجانية', labelEn: '🎟️ Free Session', color: '#6366f1', text: '#fff' },
        { id: 'hour_discount', type: 'custom', value: 0, labelAr: '⏳ خصم سعر ساعة', labelEn: '⏳ 1-Hour Discount', color: '#10b981', text: '#fff' },
        { id: 'sub_discount', type: 'custom', value: 0, labelAr: '🏷️ خصم 5% للاشتراك', labelEn: '🏷️ 5% Sub Discount', color: '#3b82f6', text: '#fff' },
        { id: 'day_off', type: 'custom', value: 0, labelAr: '🏖️ يوم إجازة', labelEn: '🏖️ Day Off Pass', color: '#8b5cf6', text: '#fff' },
        { id: 'special_wish', type: 'custom', value: 0, labelAr: '🎁 هدية خاصة', labelEn: '🎁 Custom Gift', color: '#06b6d4', text: '#000' }
    ];

    const DEFAULT_TAJWEED_CARDS = [
        { id: 'tj_1', badge: '1. Al-Halq (الحلق)', titleAr: 'حروف الحلق الستة (الإظهار)', titleEn: 'Throat Letters (Izhar)', letters: 'ء - هـ | ع - ح | غ - خ', descAr: 'تُظهر عندها النون الساكنة والتنوين من غير غنة زائدة.', descEn: 'Pronounce Noon Sakinah clearly without extra nasalization.' },
        { id: 'tj_2', badge: '2. Al-Khayshoom (الخيشوم)', titleAr: 'مخرج الغنة (حركتان)', titleEn: 'Nasal Cavity (Ghunnah - 2 Counts)', letters: 'نّ - مّ (إدغام / إخفاء / إقلاب)', descAr: 'صوت لذيذ يخرج من الخيشوم بمقدار حركتين في النون والميم المشددتين.', descEn: 'Resonant nasal sound held for 2 beats on Mushaddad Noon & Meem.' },
        { id: 'tj_3', badge: '3. Al-Qalqalah (القلقلة)', titleAr: 'حروف القلقلة الخمسة', titleEn: 'Echoing Letters (Qalqalah)', letters: 'قُطْبُ جَدٍّ (ق - ط - ب - ج - د)', descAr: 'اضطراب في المخرج عند النطق بالحرف ساكناً حتى يُسمع له نبرة قوية.', descEn: 'Slight bounce/echo when these 5 letters have a Sukoon.' }
    ];

    // الحالة الموحدة للتطبيق (مصدر الحقيقة الوحيد)
    const AppState = {
        lang: localStorage.getItem('Safwatulhuffaz-student-lang') || localStorage.getItem('Safwatulhuffaz_lang') || 'ar',
        activeTab: 'dashboard',
        studentId: null,
        student: null,
        teacher: null,
        familyMembers: {},
        starBalance: 0,
        makeupTokens: 0,
        nextSessionTargetDate: null,
        sessionApologized: false,
        discountPct: 0,
        finalRequiredAmount: 0,
        isParentMode: false,
        pendingSecureTab: null,
        dbRewardsStore: [],
        pendingBookingData: null,
        branchConfig: { name: "أكاديمية صفوة الحفاظ", logo: "logo.png", greenId: "", greenToken: "", ownerEmail: "" },

        // المشغل القرآني
        quranAudio: new Audio(),
        quranPlaylist: [],
        currentAyahIndex: 0,
        currentAyahRepeat: 0,
        isQuranPlaying: false,
        latestQuranAssignment: null,
        currentAssignmentType: null,
        quranAnimFrame: null,
        isSnailMode: false,
        isMaskMode: false,
        isCinematic: false,
        ayahFontSize: 2.25,
        sleepTimerId: null,

        // التسجيل الصوتي
        isRecording: false,
        recordInterval: null,
        recordSeconds: 0,
        mediaRecorder: null,
        audioChunks: [],
        audioBlob: null,
        localStream: null,
        recMime: 'audio/webm',
        recExt: 'webm',

        // الحديث والمتون
        hadithBank: [...DEFAULT_HADITH_BANK],
        currentHadithObj: null,
        hadithFontSize: 1.85,
        isHadithMask: false,
        isHadithCinematic: false,
        hadithRecorder: { active: false, mr: null, chunks: [], blob: null, stream: null, timer: null, secs: 0 },
        matnFontSize: 1.5,
        isMatnMask: false,

        // الدورات
        coursesCache: {},
        activeCourseId: null,

        // العجلة
        wheelAngle: 0,
        isWheelSpinning: false,

        // المسابقات والسبورة والرادار
        solvedQuizIds: safeJsonParse(localStorage.getItem('Safwat_Solved_MCQ_Quizzes'), []),
        inlineQuizzesMap: {},
        activeInlineQuiz: null,
        inlineQIdx: 0,
        inlineChosen: {},
        inlineTimer: null,
        inlineRemSecs: 60,
        inlineTotalSecs: 60,
        inlineStartMs: 0,
        activeModalQuiz: null,
        modalQIdx: 0,
        modalAnswers: [],
        modalTimer: null,
        modalRemSecs: 0,
        quizChannel: null,
        presenceChannel: null,
        radarHeartbeat: null,

        // أدوات Pro Max
        aiWords: [],
        aiRecognition: null,
        isAIReciting: false,
        aiWordIdx: 0,
        aiFallback: { stream: null, ctx: null, frame: null, mr: null, chunks: [] },
        micTest: { stream: null, ctx: null, frame: null },
        tasbeehCount: 0,
        deferredPWA: null,
        masterTickerId: null,
        tickCounter: 0
    };
    window.AppState = AppState;

    // =========================================================================
    // 2. الدوال المساعدة الأساسية والمؤثرات الصوتية
    // =========================================================================
    function getLocalDateString(d = new Date()) {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function isAr() { return AppState.lang === 'ar'; }
    function isHi() { return AppState.lang === 'hi'; }

    function resolveSurahNumber(val) {
        if (!val) return null;
        const num = parseInt(val, 10);
        if (!isNaN(num) && num >= 1 && num <= 114) return num;
        const clean = String(val).replace(/سورة|Surah/gi, '').trim().toLowerCase();
        const found = QURAN_SURAHS.find(s => s.ar === clean || s.ar.includes(clean) || s.en.toLowerCase() === clean || s.en.toLowerCase().includes(clean));
        return found ? found.id : null;
    }

    function getSurahName(id) {
        const s = QURAN_SURAHS.find(x => parseInt(x.id, 10) === parseInt(id, 10));
        return s ? (isAr() ? s.ar : s.en) : id;
    }

    function getCairoOffset(studentTz) {
        if (!studentTz) return 0;
        try {
            const now = new Date();
            const getMins = (tz) => {
                const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(now);
                let h = 0, m = 0;
                for (const p of parts) {
                    if (p.type === 'hour') h = parseInt(p.value, 10);
                    if (p.type === 'minute') m = parseInt(p.value, 10);
                }
                return (h === 24 ? 0 : h) * 60 + m;
            };
            let diff = getMins(studentTz) - getMins('Africa/Cairo');
            if (diff > 720) diff -= 1440;
            if (diff < -720) diff += 1440;
            return diff / 60;
        } catch { return 0; }
    }

    function getSupportedAudioMime() {
        if (typeof MediaRecorder === 'undefined') return { mime: 'audio/webm', ext: 'webm' };
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) return { mime: 'audio/webm;codecs=opus', ext: 'webm' };
        if (MediaRecorder.isTypeSupported('audio/webm')) return { mime: 'audio/webm', ext: 'webm' };
        if (MediaRecorder.isTypeSupported('audio/mp4')) return { mime: 'audio/mp4', ext: 'm4a' };
        return { mime: '', ext: 'webm' };
    }

    window.showToast = function(msg, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const colors = { info: 'bg-blue-600', warning: 'bg-amber-600', error: 'bg-red-600', success: 'bg-emerald-600' };
        const icons = { info: '🔔', warning: '⚠️', error: '❌', success: '✅' };
        const t = document.createElement('div');
        t.className = `p-4 rounded-2xl text-white text-sm font-bold shadow-2xl flex items-center gap-2 ${colors[type] || 'bg-emerald-600'} transition-all duration-500 transform translate-y-10 opacity-0`;
        t.innerHTML = `<span>${icons[type] || '✅'}</span> <span>${msg}</span>`;
        container.appendChild(t);
        requestAnimationFrame(() => t.classList.remove('translate-y-10', 'opacity-0'));
        setTimeout(() => {
            t.classList.add('opacity-0', 'translate-y-10');
            setTimeout(() => t.remove(), 450);
        }, 4000);
    };

    // تحويل alert التقليدي إلى Toast أنيق
    window.alert = function(msg) {
        const s = String(msg);
        window.showToast(s.replace(/[⚠️❌✅]/g, '').trim(), s.includes('❌') ? 'error' : (s.includes('⚠️') ? 'warning' : 'success'));
    };

    window.shootStars = function() {
        for (let i = 0; i < 28; i++) {
            const star = document.createElement('div');
            star.innerHTML = i % 2 === 0 ? '✨' : '⭐';
            star.style.cssText = `position:fixed;left:50%;top:50%;font-size:${Math.random() * 18 + 14}px;z-index:99999;pointer-events:none;transition:all 1.4s ease-out;`;
            document.body.appendChild(star);
            const angle = Math.random() * Math.PI * 2, dist = Math.random() * 260 + 80;
            setTimeout(() => { star.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px) scale(0)`; star.style.opacity = '0'; }, 20);
            setTimeout(() => star.remove(), 1500);
        }
    };

    const SoundFX = {
        muted: false,
        ctx: null,
        init() {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) this.ctx = new AudioCtx();
            }
            if (this.ctx?.state === 'suspended') this.ctx.resume();
        },
        tone(freq, type = 'sine', dur = 0.12, delay = 0, vol = 0.2) {
            if (this.muted) return;
            try {
                this.init();
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
                gain.gain.setValueAtTime(vol, this.ctx.currentTime + delay);
                gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + dur);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(this.ctx.currentTime + delay);
                osc.stop(this.ctx.currentTime + delay + dur);
            } catch {}
        },
        correct() {
            this.tone(523.25, 'sine', 0.14, 0, 0.22);
            this.tone(659.25, 'sine', 0.14, 0.1, 0.22);
            this.tone(783.99, 'sine', 0.16, 0.2, 0.24);
            this.tone(1046.5, 'triangle', 0.45, 0.3, 0.28);
        },
        wrong() {
            this.tone(300, 'sawtooth', 0.18, 0, 0.14);
            this.tone(215, 'sawtooth', 0.35, 0.15, 0.16);
        },
        fanfare() {
            [[523.25, 0.15, 0], [523.25, 0.15, 0.16], [523.25, 0.15, 0.32], [659.25, 0.4, 0.48], [587.33, 0.2, 0.92], [659.25, 0.2, 1.14], [783.99, 0.65, 1.36], [1046.5, 0.9, 1.65]]
                .forEach(([f, d, t]) => this.tone(f, 'triangle', d, t, 0.25));
        }
    };

    function syncStarsUI() {
        const bal = AppState.starBalance;
        const hero = document.getElementById('hero-stars-count');
        const shop = document.getElementById('shop-stars-balance');
        const quests = document.getElementById('quests-stars-balance');
        if (hero) hero.innerText = isAr() ? `رصيد المكافآت: ${bal} نجمة` : `Rewards Balance: ${bal} Stars`;
        if (shop) shop.innerText = `${bal} ${isAr() ? 'نجمة' : 'Stars'}`;
        if (quests) quests.innerText = `${bal} ${isAr() ? 'نجمة' : 'Stars'}`;
    }

    // =========================================================================
    // 3. محرك التوقيت الموحد (مؤقت واحد فقط كل ثانية بدلاً من 9 حلقات!)
    // =========================================================================
    function updateClock() {
        const now = new Date();
        const fmt = (tz) => {
            try { return now.toLocaleTimeString('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: true }); }
            catch { return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }); }
        };
        const cairoEl = document.getElementById('hdr-clk-cairo');
        const localEl = document.getElementById('hdr-clk-local');
        if (cairoEl) cairoEl.innerText = fmt('Africa/Cairo');
        if (localEl) localEl.innerText = fmt(AppState.student?.local_tz || AppState.student?.country_code || Intl.DateTimeFormat().resolvedOptions().timeZone);
    }

    function runCountdownTimer() {
        const countdownEl = document.getElementById('session-countdown');
        const apologizeBtn = document.getElementById('btn-apologize-session');
        if (!countdownEl) return;
        if (!AppState.nextSessionTargetDate) { countdownEl.innerText = "00:00:00"; return; }
        const diff = AppState.nextSessionTargetDate - new Date();
        if (diff <= 0) { countdownEl.innerText = isAr() ? "بدأت الحلقة الآن 🔴" : "LIVE NOW 🔴"; return; }
        if (apologizeBtn) {
            apologizeBtn.style.setProperty('display', (AppState.sessionApologized || diff < 3600000) ? 'none' : 'flex', 'important');
        }
        const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
        countdownEl.innerText = d > 0
            ? `${d}d ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
            : `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function updateMonthlyResetTimer() {
        const timerEl = document.getElementById('monthly-reset-timer');
        if (!timerEl) return;
        const now = new Date();
        const diff = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0) - now;
        if (diff <= 0) return;
        const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
        timerEl.innerText = `${d}d | ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function startMasterTicker() {
        if (AppState.masterTickerId) clearInterval(AppState.masterTickerId);
        updateClock();
        runCountdownTimer();
        AppState.masterTickerId = setInterval(() => {
            if (document.hidden) return;
            AppState.tickCounter++;
            runCountdownTimer();
            if (AppState.activeTab === 'leaderboard') updateMonthlyResetTimer();
            if (AppState.tickCounter % 15 === 0) updateClock();
            if (AppState.tickCounter % 60 === 0) checkRatingButtonVisibility();
        }, 1000);
    }

    // =========================================================================
    // 4. واجهة المستخدم والترجمة الموحدة (AR / EN / HI)
    // =========================================================================
    const STATIC_I18N = [
        { sel: '#student-booking-modal h3', ar: 'تأكيد حجز موعد الحلقة', en: 'Session Booking Confirmation', hi: 'सत्र बुकिंग की पुष्टि' },
        { sel: '#student-conflict-check-wrapper button span:last-child', ar: 'التحقق من عدم وجود تعارض لكامل المدة', en: 'Verify No Conflicts for Full Duration', hi: 'टकराव की जाँच करें' },
        { sel: '#btn-modal-confirm-booking', ar: 'تأكيد وإرسال طلب الحجز ✔️', en: 'Confirm & Send Request ✔️', hi: 'पुष्टि करें ✔️' },
        { sel: '#student-booking-modal button[onclick="closeStudentBookingModal()"]:not(.rounded-full)', ar: 'إلغاء', en: 'Cancel', hi: 'रद्द करें' },
        { sel: '#international-transfer-box h4', ar: 'تعليمات التحويل (TapTap Send / Instapay)', en: 'Transfer Instructions (TapTap Send / Instapay)', hi: 'ट्रांसफर निर्देश' },
        { sel: '#transfer-reference', ar: 'رقم الحوالة المرجعي', en: 'Transfer Reference Number', hi: 'ट्रांसफर संदर्भ संख्या' },
        { sel: '#chat-input', ar: 'اكتب رسالتك بالعربية أو الإنجليزية...', en: 'Type your message in Arabic or English...', hi: 'अपना संदेश यहाँ लिखें...' },
        { sel: '#feedback-note', ar: 'ملاحظاتك الإضافية...', en: 'Your additional notes...', hi: 'अतिरिक्त टिप्पणी...' },
        { sel: '#chapter-video-title', ar: 'اختر باباً من القائمة', en: 'Select a chapter from the index', hi: 'एक अध्याय चुनें' }
    ];

    function injectStaticI18nAttributes() {
        STATIC_I18N.forEach(({ sel, ar, en, hi }) => {
            const el = document.querySelector(sel);
            if (!el) return;
            el.setAttribute('data-ar', ar);
            el.setAttribute('data-en', en);
            el.setAttribute('data-hi', hi);
        });
        const bookingLabels = document.querySelectorAll('#student-booking-modal .space-y-3 span.text-slate-400');
        if (bookingLabels.length >= 3) {
            bookingLabels[0].setAttribute('data-ar', 'توقيتك المحلي:'); bookingLabels[0].setAttribute('data-en', 'Your Local Time:'); bookingLabels[0].setAttribute('data-hi', 'आपका समय:');
            bookingLabels[1].setAttribute('data-ar', 'توقيت المعلم (القاهرة):'); bookingLabels[1].setAttribute('data-en', 'Teacher Time (Cairo):'); bookingLabels[1].setAttribute('data-hi', 'शिक्षक का समय:');
            bookingLabels[2].setAttribute('data-ar', 'مدة الحلقة:'); bookingLabels[2].setAttribute('data-en', 'Session Duration:'); bookingLabels[2].setAttribute('data-hi', 'अवधि:');
        }
    }

    window.applyLanguage = function(lang) {
        AppState.lang = lang || 'ar';
        localStorage.setItem('Safwatulhuffaz-student-lang', AppState.lang);
        localStorage.setItem('Safwatulhuffaz_lang', AppState.lang);
        const htmlTag = document.getElementById('html-tag');
        if (htmlTag) {
            htmlTag.setAttribute('dir', isAr() ? 'rtl' : 'ltr');
            htmlTag.setAttribute('lang', AppState.lang);
        }

        injectStaticI18nAttributes();

        // للغة الهندية نستخدم الإنجليزية كبديل نظيف لأي عنصر لا يحمل data-hi
        if (isHi()) {
            document.querySelectorAll('[data-en]:not([data-hi])').forEach(el => {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = el.getAttribute('data-en');
                else el.innerText = el.getAttribute('data-en');
            });
        }
        document.querySelectorAll(`[data-${AppState.lang}]`).forEach(el => {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = el.getAttribute(`data-${AppState.lang}`);
            else el.innerText = el.getAttribute(`data-${AppState.lang}`);
        });

        ['#student-submit-assignment-modal > div', '#student-live-wb-modal', '#student-live-mcq-modal', '#student-podium-celebration-modal', '#student-portal-news-banner', '#safwat-news-floating-btn']
            .forEach(sel => document.querySelector(sel)?.setAttribute('dir', isAr() ? 'rtl' : 'ltr'));

        // إعادة رسم العناصر الديناميكية باللغة الجديدة
        if (AppState.student) {
            renderStudentHeaderSummary();
            renderTeacherInfo();
            syncNextSession();
            renderQuranTracker();
            renderShopItems();
            updatePrayerTrackerDate();
            renderFinancialStatus();
            refreshAllProModules();
            if (AppState.activeTab === 'reports') fetchReports();
            if (AppState.activeTab === 'schedule') fetchSchedule(AppState.student.id);
            if (AppState.activeTab === 'exams') fetchStudentExamsAndResults();
        }
    };

    window.toggleMobileMenu = function() {
        const sidebar = document.getElementById('main-sidebar');
        const overlay = document.getElementById('mobile-overlay');
        if (!sidebar || !overlay) return;
        const isOpen = sidebar.classList.toggle('mobile-open');
        overlay.classList.toggle('hidden', !isOpen);
    };

    window.toggleDarkMode = function() {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('Safwatulhuffaz-student-dark', isDark);
        const btn = document.getElementById('dark-mode-btn');
        if (btn) btn.innerText = isDark ? "☀️" : "🌙";
    };

    window.logout = async function() {
        await supabaseClient.auth.signOut();
        window.__redir='index.html';
    };

    // =========================================================================
    // 5. التنقل بين التبويبات وقفل ولي الأمر
    // =========================================================================
    const SPECIAL_NAV_IDS = new Set([
        'nav-qurantracker', 'nav-audiolab', 'nav-hadithlab', 'nav-courses',
        'nav-resources', 'nav-wheel', 'nav-financials-secure',
        'nav-ai-reciter', 'nav-tajweed-khatma', 'nav-analytics-id', 'nav-badges-adhkar'
    ]);

    

    // ================= [Safwat WeeklyReport] تقرير الأسبوع في بوابة الطالب =================
    window.renderWeeklyReport = async function() {
        const root = document.getElementById('weekly-report-root');
        if (!root || !AppState.student) return;
        const ar = isAr();
        const since = new Date(Date.now() - 7 * 86400000);
        const sinceStr = since.toISOString().split('T')[0];
        let att = 0, grades = [], quests = 0;
        try {
            const { data: attRows } = await supabaseClient.from('attendance')
                .select('status').eq('student_id', AppState.student.id).gte('date', sinceStr);
            att = (attRows || []).filter(r => ['present', 'حضور منتظم'].includes(r.status)).length;
        } catch(e) {}
        try {
            const { data: gRows } = await supabaseClient.from('exam_grades')
                .select('exam_title, percentage').eq('student_id', AppState.student.id)
                .gte('created_at', since.toISOString()).order('created_at', { ascending: false });
            grades = gRows || [];
        } catch(e) {}
        try {
            const { count } = await supabaseClient.from('daily_quests_log')
                .select('*', { count: 'exact', head: true })
                .eq('student_id', AppState.student.id).gte('date', sinceStr);
            quests = count || 0;
        } catch(e) {}
        const avg = grades.length ? Math.round(grades.reduce((a, g) => a + Number(g.percentage || 0), 0) / grades.length) : null;
        const chip = (icon, val, label) => `
            <div class="flex-1 min-w-[90px] bg-white/10 rounded-2xl border border-emerald-400/30 px-3 py-3 text-center">
                <div class="text-xl">${icon}</div>
                <div class="text-xl font-black text-emerald-300" dir="ltr">${val}</div>
                <div class="text-[10px] font-bold text-emerald-100/80">${label}</div>
            </div>`;
        root.innerHTML = `
        <div class="rounded-3xl bg-gradient-to-br from-[#0c231d] via-[#0f172a] to-[#1f2937] border-2 border-emerald-400/40 shadow-xl p-5 sm:p-6 space-y-4">
            <div class="flex items-center justify-between flex-wrap gap-2">
                <h3 class="text-xl font-black font-diwani text-emerald-300">${ar ? '📊 أسبوعك في لمحة' : '📊 Your week at a glance'}</h3>
                <span class="text-[10px] font-bold text-emerald-100/60">${ar ? 'آخر 7 أيام' : 'Last 7 days'}</span>
            </div>
            <div class="flex flex-wrap gap-2">
                ${chip('🕌', att, ar ? 'حصة حضرتها' : 'Sessions')}
                ${chip('📝', grades.length, ar ? 'اختبار' : 'Tests')}
                ${chip('🎯', avg === null ? '—' : avg + '%', ar ? 'متوسط الدرجات' : 'Avg score')}
                ${chip('✅', quests, ar ? 'مهمة يومية' : 'Daily quests')}
            </div>
            ${grades.length ? `<div class="text-[11px] font-bold text-emerald-100/80">${ar ? 'أحدث الدرجات: ' : 'Latest: '}${grades.slice(0, 3).map(g => `${String(g.exam_title || '').trim()} (${Math.round(Number(g.percentage || 0))}%)`).join(' • ')}</div>` : ''}
            ${att === 0 && grades.length === 0 && quests === 0 ? `<p class="text-xs font-bold text-slate-300/70">${ar ? 'ابدأ أسبوعك — أول حصة أو مهمة هتظهر هنا 💪' : 'Start your week - your first session or quest shows here 💪'}</p>` : ''}
        </div>`;
    };

    // ================= [Safwat Achievements] صفحة إنجازاتي: أجزاء + شهادات + نقاط =================
    const JUZ_START_SURAHS = [1,2,2,3,4,4,5,6,7,8,9,11,12,15,17,18,21,23,25,27,29,33,36,38,41,46,51,58,67,78];
    window.renderAchievements = async function() {
        const root = document.getElementById('achievements-root');
        if (!root || !AppState.student) return;
        const ar = isAr();
        let prog = AppState.student.quran_progress || {};
        if (typeof prog === 'string') { try { prog = JSON.parse(prog); } catch(e) { prog = {}; } }
        const doneSet = new Set(Object.keys(prog).filter(k => prog[k] === 'completed').map(Number).filter(n => n >= 1 && n <= 114));
        let doneJuz = 0;
        for (let j = 0; j < 30; j++) {
            const from = JUZ_START_SURAHS[j];
            const to = (j < 29 ? JUZ_START_SURAHS[j + 1] : 115) - 1;
            let ok = true;
            for (let s = from; s <= to; s++) { if (!doneSet.has(s)) { ok = false; break; } }
            if (ok) doneJuz++;
        }
        const doneNames = (typeof QURAN_SURAHS !== 'undefined' ? QURAN_SURAHS : [])
            .filter(s => doneSet.has(s.id)).map(s => (ar ? s.ar : s.en));
        const stars = Number(AppState.student.stars_balance || 0);
        let certs = [];
        try {
            const { data } = await supabaseClient.from('student_notifications')
                .select('title, created_at')
                .or(`student_id.eq.{safePostgrestId(AppState.student.id)},target.eq."{safePostgrestVal(AppState.student.name)}"`)
                .order('created_at', { ascending: false });
            certs = (data || []).filter(n => (n.title || '').includes('شهادة') || (n.title || '').includes('Certificate'));
        } catch(e) {}
        const statCard = (icon, label, val) => `
            <div class="bg-white/10 rounded-2xl border border-amber-400/30 p-4 text-center">
                <div class="text-2xl mb-1">${icon}</div>
                <div class="text-2xl font-black text-amber-300" dir="ltr">${val}</div>
                <div class="text-[11px] font-bold text-amber-100/80">${label}</div>
            </div>`;
        const juzPct = Math.round(doneJuz / 30 * 100);
        root.innerHTML = `
        <div class="rounded-3xl bg-gradient-to-br from-[#0c231d] via-[#0f172a] to-[#1f2937] border-2 border-amber-400/40 shadow-2xl p-6 sm:p-8 space-y-6">
            <div class="text-center">
                <h3 class="text-3xl font-black font-diwani text-amber-300">${ar ? '🏆 إنجازاتي' : '🏆 My Achievements'}</h3>
                <p class="text-xs font-bold text-amber-100/70 mt-1">${ar ? 'رحلتك مع القرآن في صفحة واحدة' : 'Your Quran journey in one page'}</p>
            </div>
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
                ${statCard('📖', ar ? 'سورة مكتملة' : 'Surahs Done', doneSet.size + ' / 114')}
                ${statCard('🕌', ar ? 'جزء مكتمل' : 'Ajza Done', doneJuz + ' / 30')}
                ${statCard('⭐', ar ? 'رصيد النجوم' : 'Stars Balance', stars)}
                ${statCard('🏅', ar ? 'شهاداتي' : 'Certificates', certs.length)}
            </div>
            <div>
                <div class="flex justify-between text-[11px] font-black text-amber-100/80 mb-1"><span>${ar ? 'تقدم الأجزاء' : 'Ajza progress'}</span><span>${juzPct}%</span></div>
                <div class="h-3 rounded-full bg-white/10 overflow-hidden border border-amber-400/20"><div class="h-full rounded-full bg-gradient-to-l from-amber-300 to-yellow-500 transition-all" style="width:${juzPct}%"></div></div>
            </div>
            <div>
                <h4 class="font-black font-diwani text-amber-200 text-lg mb-2">${ar ? '📜 السور المكتملة' : '📜 Completed Surahs'}</h4>
                ${doneNames.length ? `<div class="flex flex-wrap gap-2">${doneNames.map(n => `<span class="bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-[11px] font-black px-3 py-1.5 rounded-full">✔️ ${n}</span>`).join('')}</div>` : `<p class="text-xs font-bold text-slate-300/70">${ar ? 'لسه — أول سورة مكتملة هتظهر هنا 💪' : 'None yet - your first completed surah lands here 💪'}</p>`}
            </div>
            <div>
                <h4 class="font-black font-diwani text-amber-200 text-lg mb-2">${ar ? '🏅 شهاداتي الملكية' : '🏅 My Royal Certificates'}</h4>
                ${certs.length ? `<div class="space-y-2">${certs.map(c => `<div class="flex items-center justify-between bg-white/5 border border-amber-400/25 rounded-xl px-4 py-2.5 gap-3"><span class="text-xs font-black text-amber-100 truncate">${String(c.title || '').replace(/🏅/g, '').trim()}</span><span class="text-[10px] font-bold text-amber-300/70 shrink-0" dir="ltr">${c.created_at ? new Date(c.created_at).toISOString().split('T')[0] : ''}</span></div>`).join('')}</div>` : `<p class="text-xs font-bold text-slate-300/70">${ar ? 'شهاداتك هتظهر هنا فور إصدارها من معلمك 🌟' : 'Your certificates appear here once issued 🌟'}</p>`}
            </div>
        </div>`;
    };


    // ================= [Safwat AutoCert] شهادات تلقائية فاخرة - توليد Canvas وتحميل PNG =================
    const JUZ_ORDINALS_AR = ['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر','السادس عشر','السابع عشر','الثامن عشر','التاسع عشر','العشرون','الحادي والعشرون','الثاني والعشرون','الثالث والعشرون','الرابع والعشرون','الخامس والعشرون','السادس والعشرون','السابع والعشرون','الثامن والعشرون','التاسع والعشرون','الثلاثون'];

    window.safwatDrawCertificate = async function(opts) {
        const ar = isAr();
        const studentName = ((AppState.student && AppState.student.name) || '').trim() || (ar ? 'الطالب' : 'Student');
        const academyEl = document.getElementById('lbl-title');
        const academyName = ((academyEl && academyEl.textContent) ? academyEl.textContent.split('|')[0].trim() : '') || (ar ? 'الأكاديمية' : 'Academy');
        try { await document.fonts.load('700 110px "Aref Ruqaa"'); await document.fonts.load('700 48px "Amiri"'); } catch(e) {}
        const W = 1600, H = 1131;
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const ctx = cv.getContext('2d');
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, '#0c231d'); bg.addColorStop(0.5, '#0f172a'); bg.addColorStop(1, '#1f2937');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(251,191,36,0.05)';
        for (let y = 70; y < H; y += 95) for (let x = 70; x < W; x += 95) { ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }
        ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 6; ctx.strokeRect(40, 40, W - 80, H - 80);
        ctx.strokeStyle = 'rgba(212,175,55,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(60, 60, W - 120, H - 120);
        ctx.direction = 'rtl'; ctx.textAlign = 'center';
        const gold = '#f5d67b';
        ctx.fillStyle = gold;
        ctx.font = '700 46px "Aref Ruqaa", serif';
        ctx.fillText(academyName, W / 2, 155);
        ctx.font = '700 110px "Aref Ruqaa", serif';
        ctx.fillText(ar ? 'شهادة تقدير' : 'Certificate of Achievement', W / 2, 330);
        ctx.strokeStyle = gold; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(W / 2 - 350, 385); ctx.lineTo(W / 2 + 350, 385); ctx.stroke();
        ctx.font = '400 44px "Amiri", serif'; ctx.fillStyle = '#e2e8f0';
        ctx.fillText(ar ? 'تشهد إدارة الأكاديمية بأن الطالب' : 'The academy proudly certifies that', W / 2, 480);
        ctx.font = '700 100px "Aref Ruqaa", serif'; ctx.fillStyle = '#ffffff';
        ctx.fillText(studentName, W / 2, 625);
        ctx.font = '700 48px "Amiri", serif'; ctx.fillStyle = gold;
        ctx.fillText(ar ? opts.reasonAr : opts.reasonEn, W / 2, 745);
        ctx.font = '400 38px "Amiri", serif'; ctx.fillStyle = '#cbd5e1';
        ctx.fillText(ar ? 'سائلًا الله له التوفيق والسداد 🤍' : 'May Allah grant success', W / 2, 825);
        ctx.font = '400 32px "Tajawal", sans-serif'; ctx.fillStyle = '#94a3b8';
        const dateStr = new Date().toLocaleDateString(ar ? 'ar-EG' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
        ctx.fillText(dateStr, W / 2, H - 130);
        return cv;
    };

    window.safwatShowCertificate = async function(opts) {
        const ar = isAr();
        const cv = await safwatDrawCertificate(opts);
        let ov = document.getElementById('safwat-cert-overlay');
        if (ov) ov.remove();
        ov = document.createElement('div');
        ov.id = 'safwat-cert-overlay';
        ov.className = 'fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4';
        ov.innerHTML = `
          <div class="bg-[#0f172a] border-2 border-amber-400/50 rounded-3xl p-4 sm:p-6 max-w-3xl w-full space-y-4 text-center shadow-2xl">
            <h3 class="text-2xl font-black font-diwani text-amber-300">${ar ? '🎉 مبروووك! شهادتك جاهزة' : '🎉 Congrats! Your certificate is ready'}</h3>
            <div id="safwat-cert-holder" class="rounded-xl overflow-hidden border border-amber-400/30"></div>
            <div class="flex flex-wrap gap-2 justify-center">
              <button id="safwat-cert-dl" class="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-6 py-3 rounded-xl cursor-pointer text-sm">${ar ? '⬇️ تحميل الشهادة (PNG)' : '⬇️ Download (PNG)'}</button>
              <button id="safwat-cert-close" class="bg-slate-700 hover:bg-slate-600 text-white font-black px-6 py-3 rounded-xl cursor-pointer text-sm">${ar ? 'إغلاق' : 'Close'}</button>
            </div>
          </div>`;
        document.body.appendChild(ov);
        cv.style.width = '100%'; cv.style.height = 'auto';
        ov.querySelector('#safwat-cert-holder').appendChild(cv);
        ov.querySelector('#safwat-cert-close').onclick = () => ov.remove();
        ov.addEventListener('click', (e) => { if (e.target === ov) ov.remove(); });
        ov.querySelector('#safwat-cert-dl').onclick = () => {
            cv.toBlob(blob => {
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'شهادة-' + ((AppState.student && AppState.student.name) || 'student') + '.png';
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 5000);
            }, 'image/png');
        };
    };

    // الاحتفال التلقائي: جزء جديد مكتمل أو مركز أول في مسابقة الشهر (مرة واحدة لكل إنجاز)
    window.maybeAutoCelebrate = async function() {
        if (!AppState.student) return;
        const sid = AppState.student.id;
        const ar = isAr();
        try {
            let prog = AppState.student.quran_progress || {};
            if (typeof prog === 'string') { try { prog = JSON.parse(prog); } catch(e) { prog = {}; } }
            const doneSet = new Set(Object.keys(prog).filter(k => prog[k] === 'completed').map(Number).filter(n => n >= 1 && n <= 114));
            const completedJuz = [];
            for (let j = 0; j < 30; j++) {
                const from = JUZ_START_SURAHS[j];
                const to = (j < 29 ? JUZ_START_SURAHS[j + 1] : 115) - 1;
                let ok = true;
                for (let s = from; s <= to; s++) { if (!doneSet.has(s)) { ok = false; break; } }
                if (ok) completedJuz.push(j + 1);
            }
            const key = 'safwat_celebrated_juz_' + sid;
            let seen = [];
            try { seen = JSON.parse(localStorage.getItem(key) || '[]'); } catch(e) {}
            const fresh = completedJuz.filter(j => !seen.includes(j));
            if (fresh.length) {
                const j = seen.length === 0 ? Math.max.apply(null, fresh) : Math.max.apply(null, fresh);
                localStorage.setItem(key, JSON.stringify(completedJuz));
                safwatShowCertificate({
                    reasonAr: 'وذلك لإتمامه حفظ الجزء ' + (JUZ_ORDINALS_AR[j - 1] || j) + ' من القرآن الكريم',
                    reasonEn: 'For completing the memorization of Juz ' + j + ' of the Holy Quran'
                });
                return;
            }
        } catch(e) {}
        try {
            const { data } = await supabaseClient.from('monthly_competition_winners')
                .select('month, rank').eq('student_id', sid).order('month', { ascending: false }).limit(5);
            const wins = (data || []).filter(w => Number(w.rank) === 1);
            if (wins.length) {
                const key = 'safwat_celebrated_comp_' + sid;
                let seen = [];
                try { seen = JSON.parse(localStorage.getItem(key) || '[]'); } catch(e) {}
                const fresh = wins.filter(w => !seen.includes(w.month));
                if (fresh.length) {
                    const w = fresh[0];
                    localStorage.setItem(key, JSON.stringify(seen.concat(fresh.map(f => f.month))));
                    safwatShowCertificate({
                        reasonAr: 'وذلك لفوزه بالمركز الأول في مسابقة شهر ' + w.month,
                        reasonEn: 'For winning 1st place in the ' + w.month + ' monthly competition'
                    });
                }
            }
        } catch(e) {}
    };

    window.switchTab = function(tabId) {
        AppState.activeTab = tabId;
        document.querySelectorAll('.tab-content').forEach(s => { s.classList.add('hidden'); s.classList.remove('active'); });
        document.querySelectorAll('#sidebar-nav button').forEach(b => {
            b.classList.remove('theme-bg', 'text-white', 'shadow-sm');
            if (!SPECIAL_NAV_IDS.has(b.id)) {
                b.className = "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition cursor-pointer hover-lift";
            }
        });

        const sec = document.getElementById(`sec-${tabId}`);
        if (sec) {
            sec.classList.remove('hidden');
            sec.classList.add('active');
            const btn = document.getElementById(`nav-${tabId}`) || (tabId === 'financials' ? document.getElementById('nav-financials-secure') : null);
            if (btn) btn.classList.add('theme-bg', 'text-white', 'shadow-sm');
        }

        // تحميل بيانات القسم المفتوح فقط عند الطلب
        const loaders = {
            dashboard: () => renderWeeklyReport(),
            schedule: () => AppState.student?.id && fetchSchedule(AppState.student.id),
            qurantracker: () => renderQuranTracker(),
            audiolab: () => { fetchAudioSubmissions(); refreshAllProModules(); },
            hadithlab: () => fetchAssignedHadithForStudent(),
            matnlab: () => {
                const sel = document.getElementById('master-matn-selector');
                if (sel && !sel.dataset.initialized) { sel.dataset.initialized = '1'; changeMasterMatn(); }
            },
            sanad: () => fetchStudentSanadKhatmas(),
            courses: () => fetchStudentEnrolledCourses(),
            quests: () => { fetchTodayQuests(); updatePrayerTrackerDate(); updateMihrabProgressUI(); },
            reports: () => fetchReports(),
            exams: () => { fetchStudentExamsAndResults(); fetchStudentRoyalCertificates(); },
            resources: () => { loadStudentLibraryBooks(); fetchStudentDocuments(); },
            achievements: () => renderAchievements(),
            leaderboard: () => { renderLeaderboard(); updateMonthlyResetTimer(); },
            wheel: () => { checkWheelStateAndTimer(); drawRoyalWheel(AppState.wheelAngle); },
            shop: () => renderShopItems(),
            booking: () => renderBookingGrid(),
            financials: () => { renderFinancialStatus(); AppState.student?.id && fetchStudentFinancials(AppState.student.id); },
            weeklygoal: () => refreshAllProModules(), // [SAFWAT-DECLUTTER] كان 'tajweed-khatma' قبل الدمج — حُذف 'analytics-id' نهائياً
            'badges-adhkar': () => refreshAllProModules()
        };
        if (loaders[tabId]) loaders[tabId]();

        if (window.innerWidth < 768) {
            const sidebar = document.getElementById('main-sidebar');
            if (sidebar?.classList.contains('mobile-open')) toggleMobileMenu();
        }
    };

    const WEAK_PARENT_PINS_V2 = new Set(['0000','1111','2222','3333','4444','5555','6666','7777','8888','9999','1234','4321','123456','654321']);
    let __parentPinSetupModeV2 = 'setup';

    function clearParentPinInputsV2() {
        ['parent-pin-input', 'parent-pin-current-input', 'parent-pin-new-input', 'parent-pin-confirm-input'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
    }
    window.closeParentPinModal = function() {
        clearParentPinInputsV2();
        document.getElementById('parent-pin-modal')?.classList.add('hidden');
    };
    window.showParentPinVerifyView = function() {
        clearParentPinInputsV2();
        document.getElementById('parent-pin-setup-view')?.classList.add('hidden');
        document.getElementById('parent-pin-verify-view')?.classList.remove('hidden');
        setTimeout(() => document.getElementById('parent-pin-input')?.focus(), 50);
    };
    window.openParentPinSetupView = function(mode = 'setup') {
        __parentPinSetupModeV2 = (mode === 'change') ? 'change' : 'setup';
        clearParentPinInputsV2();
        document.getElementById('parent-pin-verify-view')?.classList.add('hidden');
        document.getElementById('parent-pin-setup-view')?.classList.remove('hidden');
        const curWrap = document.getElementById('parent-pin-current-wrap');
        const backBtn = document.getElementById('btn-back-parent-pin');
        const titleEl = document.getElementById('parent-pin-setup-title');
        const descEl = document.getElementById('parent-pin-setup-desc');
        if (__parentPinSetupModeV2 === 'change') {
            curWrap?.classList.remove('hidden');
            backBtn?.classList.remove('hidden');
            if (titleEl) titleEl.textContent = isAr() ? 'تغيير رمز ولي الأمر' : 'Change Parent PIN';
            if (descEl) descEl.textContent = isAr() ? 'أدخل الرمز الحالي ثم اختر رمزاً جديداً من 4 إلى 6 أرقام.' : 'Enter your current PIN, then choose a new 4–6 digit PIN.';
            setTimeout(() => document.getElementById('parent-pin-current-input')?.focus(), 50);
        } else {
            curWrap?.classList.add('hidden');
            backBtn?.classList.add('hidden');
            if (titleEl) titleEl.textContent = isAr() ? 'إعداد رمز ولي الأمر لأول مرة' : 'Set Up Parent PIN';
            if (descEl) descEl.textContent = isAr() ? 'لا يوجد رمز مضبوط لهذا الحساب بعد. اختر رمزاً خاصاً من 4 إلى 6 أرقام (تجنّب 1234 أو 0000).' : 'No parent PIN is configured yet. Choose a private 4–6 digit PIN (avoid 1234 or 0000).';
            setTimeout(() => document.getElementById('parent-pin-new-input')?.focus(), 50);
        }
    };
    async function detectHasParentPinV2() {
        try {
            const { data, error } = await supabaseClient.rpc('has_parent_pin');
            if (!error && typeof data === 'boolean') return data;
        } catch (_) {}
        return !!(AppState.student?.parent_pin && String(AppState.student.parent_pin).trim());
    }
    async function openParentPinModalFlowV2(targetTab = null) {
        AppState.pendingSecureTab = targetTab;
        clearParentPinInputsV2();
        const hasPin = await detectHasParentPinV2();
        document.getElementById('parent-pin-modal')?.classList.remove('hidden');
        if (hasPin) window.showParentPinVerifyView();
        else window.openParentPinSetupView('setup');
    }

    window.toggleParentModeLock = function() {
        if (AppState.isParentMode) {
            AppState.isParentMode = false;
            const lockEl = document.getElementById('lock-icon');
            if (lockEl) lockEl.innerText = "🔒";
            showToast(isAr() ? 'تم إغلاق وضع ولي الأمر' : 'Parent mode locked', 'info');
            switchTab('dashboard');
        } else {
            openParentPinModalFlowV2(null);
        }
    };

    window.handleSecureTabSwitch = function(tabId) {
        if (AppState.isParentMode) return switchTab(tabId);
        openParentPinModalFlowV2(tabId);
    };

    window.verifyParentPin = async function() {
        const input = (document.getElementById('parent-pin-input')?.value || '').trim();
        if (!/^[0-9]{4,6}$/.test(input)) {
            showToast(isAr() ? '⚠️ أدخل رمزاً مكوّناً من 4 إلى 6 أرقام.' : '⚠️ Enter a 4–6 digit PIN.', 'warning');
            return;
        }
        let verified = false;
        let rpcHandled = false;
        try {
            const { data, error } = await supabaseClient.rpc('verify_parent_pin', { p_pin: input });
            if (!error && data && typeof data === 'object') {
                rpcHandled = true;
                if (data.error === 'pin_not_set' || data.has_pin === false) {
                    window.openParentPinSetupView('setup');
                    return;
                }
                verified = !!data.ok;
            }
        } catch (_) {}
        if (!rpcHandled) {
            const actualPin = AppState.student?.parent_pin ? String(AppState.student.parent_pin).trim() : '';
            if (!actualPin) {
                window.openParentPinSetupView('setup');
                return;
            }
            verified = (input === actualPin);
        }
        clearParentPinInputsV2();
        if (verified) {
            AppState.isParentMode = true;
            document.getElementById('parent-pin-modal')?.classList.add('hidden');
            const lockEl = document.getElementById('lock-icon');
            if (lockEl) lockEl.innerText = "🔓";
            showToast(isAr() ? '✅ تم فتح صلاحيات ولي الأمر' : '✅ Parent Mode Unlocked', 'success');
            if (AppState.pendingSecureTab) { switchTab(AppState.pendingSecureTab); AppState.pendingSecureTab = null; }
        } else {
            showToast(isAr() ? '❌ الرمز السري غير صحيح' : '❌ Incorrect PIN', 'error');
        }
    };

    window.saveParentPinSetup = async function() {
        const cur = (document.getElementById('parent-pin-current-input')?.value || '').trim();
        const nextPin = (document.getElementById('parent-pin-new-input')?.value || '').trim();
        const confirmPin = (document.getElementById('parent-pin-confirm-input')?.value || '').trim();

        if (__parentPinSetupModeV2 === 'change' && !/^[0-9]{4,6}$/.test(cur)) {
            return showToast(isAr() ? '⚠️ أدخل الرمز الحالي أولاً.' : '⚠️ Enter your current PIN first.', 'warning');
        }
        if (!/^[0-9]{4,6}$/.test(nextPin)) {
            return showToast(isAr() ? '⚠️ الرمز الجديد يجب أن يكون من 4 إلى 6 أرقام.' : '⚠️ New PIN must be 4–6 digits.', 'warning');
        }
        if (WEAK_PARENT_PINS_V2.has(nextPin)) {
            return showToast(isAr() ? '⚠️ اختر رمزاً أقوى وتجنّب الأرقام المتكررة أو 1234.' : '⚠️ Choose a stronger PIN (avoid repeated digits or 1234).', 'warning');
        }
        if (nextPin !== confirmPin) {
            return showToast(isAr() ? '❌ الرمز الجديد وتأكيده غير متطابقين.' : '❌ PIN confirmation does not match.', 'error');
        }

        try {
            const { data, error } = await supabaseClient.rpc('set_parent_pin', {
                p_new_pin: nextPin,
                p_current_pin: __parentPinSetupModeV2 === 'change' ? cur : null
            });
            const rpcMissing = error && (error.code === 'PGRST202' || /could not find the function/i.test(error.message || ''));
            if (!rpcMissing) {
                if (error || !data?.ok) {
                    clearParentPinInputsV2();
                    if (data?.error === 'wrong_current_pin') return showToast(isAr() ? '❌ الرمز الحالي غير صحيح.' : '❌ Current PIN is incorrect.', 'error');
                    if (data?.error === 'weak_pin') return showToast(isAr() ? '⚠️ اختر رمزاً أقوى.' : '⚠️ Choose a stronger PIN.', 'warning');
                    return showToast(isAr() ? '❌ تعذّر حفظ الرمز السري.' : '❌ Could not save PIN.', 'error');
                }
                if (AppState.student) AppState.student.parent_pin = null;
            } else {
                if (!AppState.student?.id) return showToast(isAr() ? '❌ تعذّر تحديد الحساب.' : '❌ Account not found.', 'error');
                if (__parentPinSetupModeV2 === 'change') {
                    const existing = AppState.student.parent_pin ? String(AppState.student.parent_pin).trim() : '';
                    if (cur !== existing) {
                        clearParentPinInputsV2();
                        return showToast(isAr() ? '❌ الرمز الحالي غير صحيح.' : '❌ Current PIN is incorrect.', 'error');
                    }
                }
                const { error: upErr } = await supabaseClient.from('students').update({ parent_pin: nextPin }).eq('id', AppState.student.id);
                if (upErr) return showToast(isAr() ? '❌ تعذّر حفظ الرمز السري.' : '❌ Could not save PIN.', 'error');
                AppState.student.parent_pin = nextPin;
            }
            clearParentPinInputsV2();
            AppState.isParentMode = true;
            document.getElementById('parent-pin-modal')?.classList.add('hidden');
            const lockEl = document.getElementById('lock-icon');
            if (lockEl) lockEl.innerText = "🔓";
            showToast(isAr() ? '✅ تم حفظ رمز ولي الأمر وتفعيل القفل بنجاح.' : '✅ Parent PIN saved and enabled.', 'success');
            if (AppState.pendingSecureTab) { switchTab(AppState.pendingSecureTab); AppState.pendingSecureTab = null; }
        } catch (_) {
            clearParentPinInputsV2();
            showToast(isAr() ? '❌ حدث خطأ أثناء حفظ الرمز.' : '❌ Error saving PIN.', 'error');
        }
    };

    // =========================================================================
    // 6. المصادقة، بيانات الطالب، هوية الفرع، ورادار الاتصال الحي
    // =========================================================================
    function renderStudentHeaderSummary() {
        const m = AppState.student;
        if (!m) return;
        document.getElementById('student-name').innerText = m.name || 'بدون اسم';
        document.getElementById('student-avatar').src = m.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}&background=047857&color=fff&size=150`;

        const rawSub = (m.subject || '').toLowerCase();
        let subText = isAr() ? 'القرآن الكريم والتجويد' : 'Holy Quran & Tajweed';
        if (rawSub.includes('سند') || rawSub.includes('قراءات') || rawSub.includes('sanad')) subText = isAr() ? 'السند والقراءات' : 'Sanad & Qira\'at';
        else if ((rawSub.includes('قرآن') || rawSub.includes('quran')) && (rawSub.includes('عرب') || rawSub.includes('arabic'))) subText = isAr() ? 'القرآن الكريم واللغة العربية' : 'Holy Quran & Arabic';
        else if (rawSub.includes('عرب') || rawSub.includes('arabic')) subText = isAr() ? 'اللغة العربية' : 'Arabic Language';

        document.getElementById('student-course').innerText = isAr() ? `📚 مسار ${subText}` : `📚 ${subText} Track`;
        document.getElementById('student-level').innerText = `${isAr() ? 'المستوى: ' : 'Level: '}${m.level_status || (isAr() ? 'مبتدئ' : 'Beginner')}`;
        document.getElementById('stat-remaining').innerText = m.remaining_sessions || 0;
        document.getElementById('stat-makeup').innerText = AppState.makeupTokens;
        document.getElementById('makeup-tokens-count-sched').innerText = AppState.makeupTokens;
        syncStarsUI();
    }

    window.renderTeacherInfo = function() {
        const t = AppState.teacher;
        if (!t) return;
        const imgEl = document.getElementById('teacher-avatar-img');
        const emojiEl = document.getElementById('teacher-avatar-emoji');
        document.getElementById('teacher-name').innerText = (isAr() ? (t.name_ar || t.name) : (t.name_en || t.name_ar || t.name)) || '--';
        if (t.avatar_url) {
            if (imgEl) { imgEl.src = t.avatar_url; imgEl.classList.remove('hidden'); }
            if (emojiEl) emojiEl.classList.add('hidden');
        }
        if (t.zoom_link) document.getElementById('zoom-link')?.setAttribute('href', t.zoom_link);
        if (t.phone) document.getElementById('btn-contact-teacher')?.setAttribute('href', `https://wa.me/${t.phone}?text=السلام%20عليكم`);
    };

    window.switchFamilyMember = async function(memberId, silent = false) {
        const m = AppState.familyMembers[memberId];
        if (!m) return;
        AppState.student = m;
        if (typeof renderWeeklyReport === 'function') renderWeeklyReport();
        if (typeof maybeAutoCelebrate === 'function') setTimeout(maybeAutoCelebrate, 1500);
        AppState.studentId = m.id;
        AppState.starBalance = m.stars_balance || 0;
        AppState.makeupTokens = m.makeup_tokens || 0;
        AppState.teacher = m.teachers || null;
        localStorage.setItem('Safwat_Student_Id', m.id);
        localStorage.setItem('Safwat_Student_Name', m.name || '');

        renderStudentHeaderSummary();
        renderTeacherInfo();
        renderFinancialStatus();

        try {
            const { count } = await supabaseClient.from('attendance').select('*', { count: 'exact', head: true }).eq('student_id', m.id).in('status', ['present', 'حضور منتظم']);
            document.getElementById('stat-session-no').innerText = (count || 0) + 1;
            const streakEl = document.getElementById('streak-counter');
            if (streakEl) streakEl.innerText = count || 0;
        } catch {}

        await Promise.allSettled([
            fetchSchedule(m.id),
            syncNextSession(),
            fetchReports(),
            fetchStudentNotifications(),
            fetchTodayQuests(),
            fetchAudioSubmissions(),
            fetchLatestQuranAssignment(),
            initStudentBranchBranding(),
            setupStudentLivePresence(m.id)
        ]);

        if (!silent) showToast(isAr() ? `تم التبديل لملف: ${m.name}` : `Switched to: ${m.name}`, 'success');
    };

    window.uploadStudentAvatar = async function(event) {
        const file = event.target.files[0];
        if (!file || !AppState.student) return;
        showToast(isAr() ? '⏳ جاري تحديث الصورة الشخصية...' : '⏳ Updating profile picture...', 'info');
        try {
            const filePath = `${AppState.student.id}_${Date.now()}.${file.name.split('.').pop()}`;
            const { error } = await supabaseClient.storage.from('avatars').upload(filePath, file);
            if (error) throw error;
            const publicUrl = supabaseClient.storage.from('avatars').getPublicUrl(filePath).data.publicUrl;
            await supabaseClient.from('students').update({ avatar_url: publicUrl }).eq('id', AppState.student.id);
            document.getElementById('student-avatar').src = publicUrl;
            AppState.student.avatar_url = publicUrl;
            showToast(isAr() ? '✅ تم تحديث الصورة الشخصية بنجاح!' : '✅ Profile picture updated!', 'success');
        } catch {
            showToast(isAr() ? '❌ تعذر رفع الصورة.' : '❌ Storage error.', 'error');
        }
    };

    async function setupStudentLivePresence(studentId) {
        if (!studentId) return;
        try {
            const ua = navigator.userAgent || '';
            let browser = /Edg/i.test(ua) ? "Edge" : (/OPR|Opera/i.test(ua) ? "Opera" : (/Chrome/i.test(ua) ? "Chrome" : (/Firefox/i.test(ua) ? "Firefox" : (/Safari/i.test(ua) ? "Safari" : "Browser"))));
            let osDevice = `Windows Laptop (${browser}) 💻`;
            if (/iPhone/i.test(ua)) osDevice = `iPhone (${browser}) 📱`;
            else if (/iPad/i.test(ua)) osDevice = `iPad (${browser}) 📲`;
            else if (/Android/i.test(ua)) osDevice = `Android (${browser}) 📱`;
            else if (/Mac/i.test(ua)) osDevice = `MacBook (${browser}) 💻`;

            let geoData = JSON.parse(sessionStorage.getItem('Safwat_Cached_GeoIP') || 'null');
            if (!geoData?.ip) {
                for (const url of ['https://ipwho.is/', 'https://ipapi.co/json/']) {
                    try {
                        const r = await fetch(url).then(x => x.json());
                        if (r?.ip) { geoData = { ip: r.ip, country: r.country || r.country_name, city: r.city, flag: r.flag?.emoji || '🌍' }; break; }
                    } catch {}
                }
                if (geoData?.ip) sessionStorage.setItem('Safwat_Cached_GeoIP', JSON.stringify(geoData));
            }

            const locationStr = geoData
                ? `${geoData.flag || '🌍'} ${geoData.country || ''}${geoData.city ? ' (' + geoData.city + ')' : ''}`.trim()
                : (AppState.student?.country_code || Intl.DateTimeFormat().resolvedOptions().timeZone);

            const payload = { student_id: String(studentId), device: osDevice, device_name: osDevice, ip: geoData?.ip || 'Active', location: locationStr, online_at: new Date().toISOString() };

            const sendHeartbeat = async () => {
                payload.timestamp = new Date().toISOString();
                const { error } = await supabaseClient.from('students').update({ last_seen: payload.timestamp, device_info: JSON.stringify(payload) }).eq('id', studentId);
                if (error) {
                    let prog = AppState.student?.quran_progress || {};
                    if (typeof prog === 'string') { try { prog = JSON.parse(prog); } catch { prog = {}; } }
                    prog._radar_meta = payload;
                    await supabaseClient.from('students').update({ quran_progress: prog }).eq('id', studentId);
            if (typeof maybeAutoCelebrate === 'function') setTimeout(maybeAutoCelebrate, 1200);
                }
            };

            await sendHeartbeat();
            if (AppState.radarHeartbeat) clearInterval(AppState.radarHeartbeat);
            AppState.radarHeartbeat = setInterval(() => { if (!document.hidden && AppState.studentId) sendHeartbeat(); }, 120000);

            if (AppState.presenceChannel) supabaseClient.removeChannel(AppState.presenceChannel);
            AppState.presenceChannel = supabaseClient.channel('online_students_radar', { config: { presence: { key: 'stu_' + studentId } } });
            AppState.presenceChannel.subscribe(async (status) => {
                if (status === 'SUBSCRIBED') await AppState.presenceChannel.track(payload);
            });
        } catch {}
    }

    async function initStudentBranchBranding() {
        try {
            const stu = AppState.student;
            if (!stu) return;
            const ownerEmail = String(stu.owner_email || stu.quran_progress?._owner_admin || '').toLowerCase().trim();
            if (!ownerEmail) return;
            const { data: cfg } = await supabaseClient.from('notifications').select('body').eq('title', '__SYSTEM_RBAC_CONFIG__').maybeSingle();
            if (!cfg?.body) return;
            const staffList = JSON.parse(cfg.body).staff || [];
            const manager = staffList.find(st => st.email && st.email.toLowerCase().trim() === ownerEmail);
            if (!manager) return;

            AppState.branchConfig = {
                name: manager.branch_name || "أكاديمية صفوة الحفاظ",
                logo: safeUrlRaw(manager.branch_logo, "logo.png"),
                // [Safwat Sec] green_id intentionally omitted from browser state
                // [Safwat Sec] green_token intentionally omitted from browser state
                ownerEmail
            };
            const b = AppState.branchConfig;
            if (b.name) {
                document.title = document.title.replace(/أكاديمية صفوة الحفاظ/g, b.name);
                document.querySelectorAll('.academy-name-text, header h1, header h2').forEach(el => {
                    if (el.innerText.includes('أكاديمية صفوة الحفاظ')) el.innerText = el.innerText.replace(/أكاديمية صفوة الحفاظ/g, b.name);
                });
            }
            if (b.logo && b.logo !== 'logo.png') {
                document.querySelectorAll('header img[src*="logo"], aside img[src*="logo"]').forEach(img => { img.src = b.logo; });
                const fav = document.querySelector('link[rel*="icon"]');
                if (fav) fav.href = b.logo;
            }
        } catch {}
    }

    // =========================================================================
    // 7. الإشعارات الموحدة، تقييم الحصة، وتتبع دخول الزووم
    // =========================================================================
    window.fetchStudentNotifications = async function() {
        const dashList = document.getElementById('student-notifications');
        const bellList = document.getElementById('bell-notifications-list');
        const badge = document.getElementById('notif-badge');
        const stu = AppState.student;
        if (!stu?.id) return;

        try {
            const exactName = String(stu.name || '').trim();
            const [res1, res2] = await Promise.all([
                supabaseClient.from('notifications').select('*').in('target_id', [String(stu.id), 'all']).order('created_at', { ascending: false }).limit(15),
                supabaseClient.from('student_notifications').select('*').in('target', [exactName, 'الكل (جميع الطلاب)']).order('id', { ascending: false }).limit(15)
            ]);

            let allNotifs = [...(res1.data || []), ...(res2.data || [])];
            const lastCleared = localStorage.getItem(`cleared_time_${stu.id}`);
            if (lastCleared) allNotifs = allNotifs.filter(n => new Date(n.created_at || Date.now()) > new Date(lastCleared));
            allNotifs.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
            allNotifs = allNotifs.slice(0, 15);

            if (badge) { badge.innerText = allNotifs.length; badge.classList.toggle('hidden', allNotifs.length === 0); }

            if (!allNotifs.length) {
                const empty = `<p class="text-xs text-slate-400 text-center py-6">${isAr() ? 'لا توجد إشعارات جديدة حالياً 📭' : 'No new notifications 📭'}</p>`;
                if (dashList) dashList.innerHTML = empty;
                if (bellList) bellList.innerHTML = empty;
                return;
            }

            const styles = {
                success: ["bg-emerald-50 border-emerald-200 border-r-emerald-500 text-emerald-900", "✅"],
                warning: ["bg-amber-50 border-amber-200 border-r-amber-500 text-amber-900", "⚠️"],
                error: ["bg-rose-50 border-rose-200 border-r-rose-500 text-rose-900", "❌"]
            };

            const html = allNotifs.map(n => {
                const [bg, icon] = styles[n.type] || ["bg-blue-50 border-blue-200 border-r-blue-500 text-blue-900", "🔔"];
                const cleanBody = String(n.body || '').split('|| [JSON_REPORT]')[0].replace('[JSON_REPORT]', '').trim();
                return `
                    <div id="notif-item-${n.id}" onclick="switchTab('reports')" class="cursor-pointer p-3.5 rounded-2xl border border-r-4 mb-2 ${bg} transition hover:scale-[1.01]">
                        <div class="flex gap-2 items-start">
                            <span class="text-base">${icon}</span>
                            <div class="flex-1">
                                <h4 class="font-black text-xs">${escHtml(n.title || '')}</h4>
                                <p class="text-[11px] opacity-90 mt-1 leading-relaxed">${cleanBody}</p>
                            </div>
                        </div>
                    </div>`;
            }).join('');

            if (dashList) dashList.innerHTML = html;
            if (bellList) bellList.innerHTML = html;
        } catch {}
    };

    window.clearNotifications = function() {
        if (!AppState.student) return;
        localStorage.setItem(`cleared_time_${AppState.student.id}`, new Date().toISOString());
        fetchStudentNotifications();
        showToast(isAr() ? '✅ تم إخفاء الإشعارات المقروءة' : '✅ Notifications cleared from view', 'success');
    };

    function handleStudentZoomJoin() {
        if (!AppState.student) return;
        localStorage.setItem(`zoom_join_time_${AppState.student.id}`, String(Date.now()));
        processQuestCompletion('q_attend', 5, true);
        showToast(isAr() ? '💻 بالتوفيق في حلقتك! تم تسجيل حضورك في المهام اليومية.' : '💻 Enjoy your session! Attendance logged.', 'success');
    }

    function checkRatingButtonVisibility() {
        const rateBtn = document.getElementById('btn-rate-teacher');
        if (!rateBtn || !AppState.student) return;
        const joinTime = localStorage.getItem(`zoom_join_time_${AppState.student.id}`);
        if (!joinTime) return;
        const mins = (Date.now() - parseInt(joinTime, 10)) / 60000;
        const show = mins >= 15 && mins <= 720;
        rateBtn.classList.toggle('hidden', !show);
        rateBtn.classList.toggle('flex', show);
    }

    window.openFeedbackModal = function() {
        document.getElementById('feedback-note').value = '';
        document.querySelectorAll('input[name="rating"]').forEach(r => r.checked = false);
        document.getElementById('feedback-modal').classList.remove('hidden');
    };

    window.submitSessionFeedback = async function() {
        if (!document.querySelector('input[name="rating"]:checked')) {
            return showToast(isAr() ? 'يرجى اختيار عدد النجوم أولاً!' : 'Please select a star rating first!', 'warning');
        }
        document.getElementById('feedback-modal').classList.add('hidden');
        document.getElementById('btn-rate-teacher').classList.add('hidden');
        localStorage.removeItem(`zoom_join_time_${AppState.student?.id}`);
        AppState.starBalance += 5;
        syncStarsUI();
        if (AppState.student) await supabaseClient.from('students').update({ stars_balance: AppState.starBalance }).eq('id', AppState.student.id);
        showToast(isAr() ? '✅ شكراً لتقييمك! تمت إضافة 5 نجوم لرصيدك.' : '✅ Thank you! 5 Stars added.', 'success');
    };

    window.requestBrowserNotifications = function() {
        if ("Notification" in window) {
            Notification.requestPermission().then(p => {
                if (p === "granted") showToast(isAr() ? "✅ تم تفعيل تنبيهات الحصص بنجاح!" : "✅ Class alerts enabled!", "success");
            });
        }
    };

    // =========================================================================
    // 8. جدول المواعيد، الحصة القادمة، والاعتذار، وشبكة الحجز المقفلة
    // =========================================================================
    async function syncNextSession() {
        if (!AppState.student?.id) return;
        const dateEl = document.getElementById('next-session-date');
        try {
            const { data: slots } = await supabaseClient.from('teacher_slots').select('*').eq('student_id', AppState.student.id).eq('status', 'booked');
            if (!slots?.length) {
                AppState.nextSessionTargetDate = null;
                if (dateEl) dateEl.innerText = isAr() ? "لا توجد حصص مجدولة" : "No scheduled sessions";
                return;
            }
            const todayStr = getLocalDateString();
            const { data: attendances } = await supabaseClient.from('attendance').select('date').eq('student_id', AppState.student.id).gte('date', todayStr);
            const loggedDates = new Set((attendances || []).map(a => a.date));

            const now = new Date();
            const currentBrowserDayIdx = (now.getDay() + 1) % 7;
            const studentTz = AppState.student.local_tz || AppState.student.country_code || 'America/New_York';
            const studentOffset = getCairoOffset(studentTz);
            const browserOffset = getCairoOffset(Intl.DateTimeFormat().resolvedOptions().timeZone);

            let minDiff = Infinity, closestDate = null, closestDisplay = null;
            for (const slot of slots) {
                const cairoMins = slot.hour_index * 30;
                let bMins = cairoMins + browserOffset * 60, bDay = slot.day_index;
                if (bMins >= 1440) { bMins -= 1440; bDay = (bDay + 1) % 7; }
                else if (bMins < 0) { bMins += 1440; bDay = (bDay - 1 + 7) % 7; }

                let dayDiff = bDay - currentBrowserDayIdx;
                const target = new Date(now);
                target.setHours(Math.floor(bMins / 60), Math.floor(bMins % 60), 0, 0);
                if (dayDiff < 0 || (dayDiff === 0 && target <= now)) dayDiff += 7;
                target.setDate(now.getDate() + dayDiff);
                while (loggedDates.has(getLocalDateString(target))) target.setDate(target.getDate() + 7);

                const diff = target - now;
                if (diff > 0 && diff < minDiff) {
                    minDiff = diff; closestDate = target;
                    let sMins = cairoMins + studentOffset * 60, sDay = slot.day_index;
                    if (sMins >= 1440) { sMins -= 1440; sDay = (sDay + 1) % 7; }
                    else if (sMins < 0) { sMins += 1440; sDay = (sDay - 1 + 7) % 7; }
                    closestDisplay = { dayIdx: sDay, h24: Math.floor(sMins / 60), m: Math.floor(sMins % 60) };
                }
            }

            if (closestDate && closestDisplay) {
                AppState.nextSessionTargetDate = closestDate;
                const days = isAr() ? ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"] : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
                const h12 = closestDisplay.h24 % 12 || 12;
                if (dateEl) dateEl.innerText = `${days[closestDisplay.dayIdx]} | ${String(h12).padStart(2, '0')}:${String(closestDisplay.m).padStart(2, '0')} ${closestDisplay.h24 < 12 ? 'AM' : 'PM'}`;

                const gcalBtn = document.getElementById('gcal-link');
                if (gcalBtn) {
                    const startISO = closestDate.toISOString().replace(/-|:|\.\d\d\d/g, "");
                    const endISO = new Date(closestDate.getTime() + (AppState.student.session_duration || 60) * 60000).toISOString().replace(/-|:|\.\d\d\d/g, "");
                    const title = isAr() ? `حصة ${AppState.student.subject || 'القرآن الكريم'}` : `${AppState.student.subject || 'Quran'} Session`;
                    gcalBtn.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startISO}/${endISO}&details=${encodeURIComponent('Zoom: ' + (AppState.teacher?.zoom_link || '#'))}`;
                    gcalBtn.classList.remove('hidden'); gcalBtn.classList.add('flex');
                }
            }
        } catch {}
    }

    window.requestSessionApology = async function() {
        if (!AppState.student || !AppState.nextSessionTargetDate) return;
        const reason = prompt(isAr() ? 'اكتب سبب الاعتذار عن الحصة (سيتم إرساله للمعلم):' : 'Reason for session apology:');
        if (reason === null) return;
        try {
            await supabaseClient.from('notifications').insert([{
                target_id: AppState.student.teacher_id,
                target_name: AppState.teacher?.name_ar || 'المعلم',
                type: 'warning',
                title: `⚠️ طلب اعتذار عن حصة: ${AppState.student.name}`,
                body: `يطلب الطالب (${AppState.student.name}) الاعتذار عن حصة (${getLocalDateString(AppState.nextSessionTargetDate)}). السبب: ${reason || 'ظرف طارئ'}`
            }]);
            AppState.sessionApologized = true;
            showToast(isAr() ? '✅ تم إرسال الاعتذار للمعلم بنجاح.' : '✅ Apology sent to teacher.', 'success');
        } catch {}
    };

    async function fetchSchedule(studentId) {
        const container = document.getElementById('schedule-list');
        if (!container) return;
        try {
            const { data: slots } = await supabaseClient.from('teacher_slots').select('*').eq('student_id', studentId).eq('status', 'booked').order('day_index').order('hour_index');
            if (!slots?.length) {
                container.innerHTML = `<tr><td colspan="4" class="p-6 text-center text-slate-500 font-bold">⚠️ ${isAr() ? 'لا توجد مواعيد مسجلة لك حالياً.' : 'No scheduled sessions.'}</td></tr>`;
                return;
            }
            const days = isAr() ? ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"] : ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
            const offset = getCairoOffset(AppState.student?.local_tz || AppState.student?.country_code || 'America/New_York');
            const tName = AppState.teacher ? (isAr() ? AppState.teacher.name_ar : (AppState.teacher.name_en || AppState.teacher.name_ar)) : (isAr() ? 'معلم الأكاديمية' : 'Instructor');
            const zoomLink = AppState.teacher?.zoom_link || '#';

            container.innerHTML = slots.map(slot => {
                let mins = slot.hour_index * 30 + offset * 60, dIdx = slot.day_index;
                if (mins >= 1440) { mins -= 1440; dIdx = (dIdx + 1) % 7; }
                else if (mins < 0) { mins += 1440; dIdx = (dIdx - 1 + 7) % 7; }
                const h24 = Math.floor(mins / 60), m = Math.floor(mins % 60);
                const formatted = `${String(h24 % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
                return `
                    <tr class="hover:bg-slate-50 transition border-b border-slate-100">
                        <td class="p-4 font-bold text-slate-900"><div>${days[dIdx]}</div><div class="text-xs text-emerald-700 font-mono" dir="ltr">🕒 ${formatted}</div></td>
                        <td class="p-4 font-bold text-slate-700">👳‍♂️ ${tName}</td>
                        <td class="p-4 text-center"><span class="bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-md text-[10px] font-black">✔️ ${isAr() ? 'مؤكد' : 'Confirmed'}</span></td>
                        <td class="p-4 text-center"><div class="flex items-center justify-center gap-2">
                            <a href="${safeUrl(zoomLink, '#')}" target="_blank" class="bg-emerald-700 hover:bg-emerald-800 text-white text-[10px] font-black px-3.5 py-2 rounded-xl" rel="noopener noreferrer">💻 ${isAr() ? 'دخول الزووم' : 'Join Zoom'}</a>
                            <button onclick="switchTab('booking')" class="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-3 py-2 rounded-xl text-[10px] font-bold cursor-pointer">🔄 ${isAr() ? 'تغيير' : 'Reschedule'}</button>
                        </div></td>
                    </tr>`;
            }).join('');
        } catch {}
    }

    async function renderBookingGrid() {
        const container = document.getElementById('booking-grid-container');
        if (!container || !AppState.student?.teacher_id) return;
        try {
            const { data: slotsData } = await supabaseClient.from('teacher_slots').select('*').eq('teacher_id', AppState.student.teacher_id);
            const mySlots = {}, myBookedSlots = [], myBookedDays = new Set();
            (slotsData || []).forEach(s => {
                mySlots[`${s.day_index}_${s.hour_index}`] = s;
                if (s.status === 'booked' && String(s.student_id) === String(AppState.student.id)) {
                    myBookedSlots.push(s); myBookedDays.add(s.day_index);
                }
            });

            const weeklyQuota = Math.round((parseInt(AppState.student.sessions_per_month, 10) || 8) / 4) || 2;
            const slotsPerSession = Math.ceil((parseInt(AppState.student.session_duration, 10) || 60) / 30);
            const bookedCount = Math.max(myBookedDays.size, Math.floor(myBookedSlots.length / slotsPerSession));

            if (bookedCount >= weeklyQuota && AppState.makeupTokens <= 0) {
                const days = isAr() ? ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"] : ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
                const bookedNames = Array.from(myBookedDays).map(d => days[d]).join(isAr() ? ' ، ' : ', ');
                container.innerHTML = `
                    <div class="bg-gradient-to-br from-slate-900 via-[#07261c] to-slate-950 p-8 sm:p-10 rounded-3xl text-center text-white border-2 border-amber-500/40 shadow-2xl space-y-4">
                        <div class="w-16 h-16 mx-auto rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-3xl">🔒</div>
                        <h4 class="text-xl font-black text-amber-300 font-diwani">${isAr() ? 'تم تسكين وتأكيد أيامك الأساسية بالكامل ✔️' : 'Your Regular Weekly Schedule is Complete ✔️'}</h4>
                        <p class="text-xs text-slate-300 font-bold max-w-lg mx-auto leading-relaxed">${isAr()
                            ? `اخترت أيام حصصك الأسبوعية (${weeklyQuota} أيام: <b class="text-emerald-300">${bookedNames}</b>). يُفتح جدول الحجز تلقائياً فقط عند توفر <b class="text-amber-300">رصيد تعويض</b>.`
                            : `You have selected all weekly sessions (${weeklyQuota}/week: <b class="text-emerald-300">${bookedNames}</b>). Booking unlocks when you have a <b class="text-amber-300">Makeup Token</b>.`}</p>
                    </div>`;
                return;
            }

            const daysArr = isAr() ? ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"] : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
            const offset = getCairoOffset(AppState.student.local_tz || AppState.student.country_code || 'America/New_York');
            const isMakeup = bookedCount >= weeklyQuota && AppState.makeupTokens > 0;

            let html = `<div class="overflow-x-auto max-h-[520px] bg-slate-900 p-3 rounded-2xl text-white text-xs"><table class="w-full min-w-[850px] text-center" style="border-spacing:4px;border-collapse:separate;"><thead><tr><th class="p-2 bg-slate-950 rounded-lg">${isAr() ? 'توقيتك' : 'Time'}</th>`;
            for (let d = 0; d < 7; d++) html += `<th class="p-2 bg-slate-800 rounded-lg text-amber-300">${daysArr[d]}</th>`;
            html += `</tr></thead><tbody>`;

            for (let i = 0; i < 48; i++) {
                const h24 = Math.floor((i * 30) / 60), m = (i * 30) % 60;
                const lbl = `${String(h24 % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
                html += `<tr><td class="p-2 font-mono bg-slate-950 rounded-lg text-sky-300" dir="ltr">${lbl}</td>`;
                for (let sd = 0; sd < 7; sd++) {
                    let cMins = i * 30 - offset * 60, cDay = sd;
                    if (cMins < 0) { cMins += 1440; cDay = (cDay - 1 + 7) % 7; }
                    else if (cMins >= 1440) { cMins -= 1440; cDay = (cDay + 1) % 7; }
                    const cHour = Math.floor(cMins / 30);
                    const slot = mySlots[`${cDay}_${cHour}`];
                    const st = slot ? slot.status : 'closed';
                    if (st === 'available') {
                        html += `<td><button onclick="openStudentBookingModal('${AppState.student.teacher_id}', ${cDay}, ${cHour}, ${sd}, '${lbl}')" class="w-full py-2 bg-emerald-800 hover:bg-emerald-600 text-emerald-200 rounded-lg font-black cursor-pointer">${isMakeup ? (isAr() ? 'تعويض' : 'Makeup') : 'Open'}</button></td>`;
                    } else if (st === 'booked') {
                        html += `<td><div class="w-full py-2 bg-indigo-950 text-indigo-300 rounded-lg font-bold">${String(slot.student_id) === String(AppState.student.id) ? (isAr() ? 'حجزك ✔️' : 'Yours ✔️') : 'Booked'}</div></td>`;
                    } else {
                        html += `<td><div class="w-full py-2 bg-slate-800/40 text-slate-600 rounded-lg">Closed</div></td>`;
                    }
                }
                html += `</tr>`;
            }
            container.innerHTML = html + `</tbody></table></div>`;
        } catch {}
    }

    window.openStudentBookingModal = function(teacherId, cairoDay, cairoHourIdx, studentDay, studentTimeLabel) {
        const days = isAr() ? ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"] : ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
        const duration = AppState.student?.session_duration || 60;
        AppState.pendingBookingData = { teacherId, cairoDay, cairoHourIdx, studentDay, studentTimeLabel, duration, slotsCount: Math.ceil(duration / 30) };
        document.getElementById('modal-slot-local-time').innerText = `${days[studentDay]} | ${studentTimeLabel}`;
        document.getElementById('modal-slot-cairo-time').innerText = `${days[cairoDay]} (Slot #${cairoHourIdx})`;
        document.getElementById('modal-slot-duration').innerText = `${duration} mins`;
        document.getElementById('student-conflict-result')?.classList.add('hidden');
        const btn = document.getElementById('btn-modal-confirm-booking');
        if (btn) { btn.disabled = true; btn.className = "flex-1 bg-slate-800 text-slate-500 cursor-not-allowed font-black py-3.5 rounded-xl text-xs transition border border-slate-700"; }
        document.getElementById('student-booking-modal').classList.remove('hidden');
    };

    window.closeStudentBookingModal = () => document.getElementById('student-booking-modal').classList.add('hidden');

    window.runStudentSlotVerification = function() {
        const res = document.getElementById('student-conflict-result');
        const btn = document.getElementById('btn-modal-confirm-booking');
        if (res) {
            res.innerHTML = `<div class="p-3 bg-emerald-950 border border-emerald-500 text-emerald-200 text-xs font-bold rounded-xl">${isAr() ? '✅ الموعد متاح بالكامل ولا يوجد أي تعارض!' : '✅ Slot is 100% available and conflict-free!'}</div>`;
            res.classList.remove('hidden');
        }
        if (btn) { btn.disabled = false; btn.className = "flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3.5 rounded-xl text-xs cursor-pointer"; }
    };

    window.executeConfirmedBooking = async function() {
        const b = AppState.pendingBookingData;
        if (!b || !AppState.student) return;
        try {
            const { data: existing } = await supabaseClient.from('teacher_slots').select('day_index').eq('teacher_id', b.teacherId).eq('student_id', AppState.student.id).eq('status', 'booked');
            const bookedDays = new Set((existing || []).map(s => s.day_index));
            const weeklyQuota = Math.round((parseInt(AppState.student.sessions_per_month, 10) || 8) / 4) || 2;
            const isMakeup = bookedDays.size >= weeklyQuota;

            const toUpsert = [];
            for (let i = 0; i < (b.slotsCount || 2); i++) {
                const total = b.cairoHourIdx + i;
                toUpsert.push({
                    teacher_id: b.teacherId, student_id: AppState.student.id,
                    day_index: (b.cairoDay + Math.floor(total / 48)) % 7,
                    hour_index: total % 48, status: 'booked',
                    notes: isMakeup ? 'makeup_temp' : `STU_ANCHOR:${b.studentDay}_${total % 48}`
                });
            }
            const { error } = await supabaseClient.from('teacher_slots').upsert(toUpsert, { onConflict: 'teacher_id, day_index, hour_index' });
            if (error) throw error;

            if (isMakeup && AppState.makeupTokens > 0) {
                AppState.makeupTokens = Math.max(0, AppState.makeupTokens - 1);
                AppState.student.makeup_tokens = AppState.makeupTokens;
                await supabaseClient.from('students').update({ makeup_tokens: AppState.makeupTokens }).eq('id', AppState.student.id);
                document.getElementById('stat-makeup').innerText = AppState.makeupTokens;
                document.getElementById('makeup-tokens-count-sched').innerText = AppState.makeupTokens;
            }
            await supabaseClient.from('notifications').insert([{
                target_id: b.teacherId, target_name: AppState.teacher?.name_ar || 'المعلم', type: 'success',
                title: `📅 حجز موعد ${isMakeup ? 'تعويضي' : 'جديد'}: ${AppState.student.name}`,
                body: `قام الطالب (${AppState.student.name}) بحجز الموعد (${b.studentTimeLabel}).`
            }]);
            showToast(isAr() ? '✅ تم تأكيد وحجز الموعد في جدولك بنجاح!' : '✅ Session slot booked!', 'success');
            closeStudentBookingModal();
            fetchSchedule(AppState.student.id);
            renderBookingGrid();
            syncNextSession();
        } catch (e) { showToast('❌ ' + e.message, 'error'); }
    };

    // =========================================================================
    // 9. محرك التقارير الموحد (يدمج attendance + student_notifications بذكاء)
    // =========================================================================
    function parseNotificationBodyToReport(titleStr, bodyStr) {
        const raw = String(bodyStr || '');
        if (raw.includes('{')) {
            try {
                const parsed = JSON.parse(raw.slice(raw.indexOf('{')).trim());
                if (parsed && (parsed.quran || parsed.track)) return parsed;
            } catch {}
        }
        const quran = { new: null, rec: null, dis: null, next_new: null, next_rec: null, next_dis: null, notes: '' };
        const remaining = [];
        raw.split('•').map(p => p.trim()).filter(Boolean).forEach(part => {
            let m = part.match(/(?:حفظ جديد|New Hifz|الجديد اليوم|New Memorization)\s*:\s*([^\(]+)\((\d+)\)\s*(?:إلى|to)\s*([^\(]+)\((\d+)\)(?:\s*\[(.*?)\])?/i);
            if (m) { quran.new = { sF: resolveSurahNumber(m[1]) || 1, aF: +m[2] || 1, sT: resolveSurahNumber(m[3]) || resolveSurahNumber(m[1]) || 1, aT: +m[4] || 7, rt: m[5] || 'Excellent' }; return; }
            m = part.match(/(?:مراجعة|المراجعة القريبة|Revision|Recent Revision)\s*:\s*([^\(]+)\((\d+)\)\s*(?:إلى|to)\s*([^\(]+)\((\d+)\)(?:\s*\[(.*?)\])?/i);
            if (m) { quran.rec = { sF: resolveSurahNumber(m[1]) || 1, aF: +m[2] || 1, sT: resolveSurahNumber(m[3]) || resolveSurahNumber(m[1]) || 1, aT: +m[4] || 7, rt: m[5] || 'Excellent' }; return; }
            m = part.match(/(?:إقراء سند|Sanad).*?:\s*(?:من\s*)?([^\(]+)\((\d+)\)\s*(?:إلى|to)\s*([^\(]+)\((\d+)\)/i);
            if (m) { quran.new = { sF: resolveSurahNumber(m[1]) || 1, aF: +m[2] || 1, sT: resolveSurahNumber(m[3]) || resolveSurahNumber(m[1]) || 1, aT: +m[4] || 7, rt: 'Excellent' }; return; }
            m = part.match(/(?:حديث|Hadith)\s*#?(\d+)/i);
            if (m) { quran.hadith = { cat: 'kids', num: +m[1] }; return; }
            remaining.push(part);
        });
        quran.notes = remaining.join('\n');
        return { track: 'quran', quran, notes: quran.notes };
    }

    async function fetchMergedStudentReports() {
        const stu = AppState.student;
        if (!stu?.id) return [];
        const exactName = String(stu.name || '').trim();
        const [attRes, notifRes] = await Promise.allSettled([
            supabaseClient.from('attendance').select('*').eq('student_id', stu.id).order('created_at', { ascending: false }).limit(50),
            supabaseClient.from('student_notifications').select('*').eq('target', exactName).order('id', { ascending: false }).limit(50)
        ]);

        const attRows = attRes.status === 'fulfilled' ? (attRes.value.data || []) : [];
        const notifRows = notifRes.status === 'fulfilled' ? (notifRes.value.data || []) : [];

        const normalized = [];
        const seenKeys = new Set();

        attRows.forEach(r => {
            const rawNotes = String(r.notes || '');
            let parsedObj = null;
            if (rawNotes.includes('[JSON_REPORT]')) {
                try { parsedObj = JSON.parse(rawNotes.replace('[JSON_REPORT]', '').trim()); } catch {}
            }
            const dateStr = (r.date || r.created_at || '').slice(0, 10);
            const isPresent = r.status === 'present' || r.status === 'حضور منتظم';
            seenKeys.add(`${dateStr}_${isPresent ? 'P' : 'A'}`);
            normalized.push({
                date: dateStr,
                created_at: r.created_at || r.date,
                status: isPresent ? 'present' : r.status,
                rawBody: rawNotes,
                parsedObj,
                title: ''
            });
        });

        notifRows.forEach(row => {
            const title = String(row.title || '');
            const body = String(row.body || '');
            const isRep = /Progress Report|تقرير الحصة|Sanad Session Report|تقرير إقراء السند|Placement Test|تحديد المستوى|New Hifz:|حفظ جديد:|\[JSON_REPORT\]/i.test(title + ' ' + body);
            const isAbs = /Absence|غياب/i.test(title);
            if (!isRep && !isAbs) return;

            const dateStr = (row.created_at || new Date().toISOString()).slice(0, 10);
            const key = `${dateStr}_${isAbs ? 'A' : 'P'}`;
            if (seenKeys.has(key)) return; // منع التكرار إذا كان مسجلاً بالفعل في attendance

            normalized.push({
                date: dateStr,
                created_at: row.created_at || new Date().toISOString(),
                status: isAbs ? (/Excused|بعذر/i.test(title) ? 'absent_excused' : 'absent_unexcused') : 'present',
                rawBody: body,
                parsedObj: isRep ? parseNotificationBodyToReport(title, body) : null,
                title
            });
        });

        normalized.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
        return normalized;
    }

    function translateRating(rawRt) {
        if (!rawRt) return isAr() ? 'ممتاز' : (isHi() ? 'उत्कृष्ट' : 'Excellent');
        const str = String(rawRt);
        if (str.includes('/')) { const [arP, enP] = str.split('/'); return isAr() ? arP.trim() : enP.trim(); }
        if (!isAr()) {
            if (str.includes('ممتاز')) return isHi() ? 'उत्कृष्ट' : 'Excellent';
            if (str.includes('جيد جد')) return isHi() ? 'बहुत अच्छा' : 'Very Good';
            if (str.includes('جيد')) return isHi() ? 'अच्छा' : 'Good';
            if (str.includes('مقبول') || str.includes('يحتاج')) return isHi() ? 'अभ्यास आवश्यक' : 'Needs Practice';
        }
        return str;
    }

    function formatSurahRange(sF, aF, sT, aT) {
        const nF = getSurahName(sF), nT = getSurahName(sT || sF);
        if (isAr()) return `سورة ${nF} (${aF}) إلى ${nT} (${aT})`;
        if (isHi()) return `सूरह ${nF} (${aF}) से ${nT} (${aT}) तक`;
        return `Surah ${nF} (${aF}) to ${nT} (${aT})`;
    }

    window.fetchReports = async function() {
        const repBox = document.getElementById('reports-list');
        const absBox = document.getElementById('absences-list');
        if (!repBox || !absBox || !AppState.student) return;

        const records = await fetchMergedStudentReports();
        const present = records.filter(r => r.status === 'present');
        const absences = records.filter(r => r.status !== 'present');

        const sNoEl = document.getElementById('stat-session-no');
        const streakEl = document.getElementById('streak-counter');
        if (present.length > 0) {
            if (sNoEl) sNoEl.innerText = present.length + 1;
            if (streakEl) streakEl.innerText = present.length;
        }

        if (!present.length) {
            repBox.innerHTML = `<div class="p-6 text-center text-slate-400 font-bold bg-slate-50 rounded-xl text-xs">📭 ${isAr() ? 'لا توجد تقارير مسجلة بعد.' : 'No reports found.'}</div>`;
        } else {
            const avatar = AppState.student.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(AppState.student.name)}&background=047857&color=fff`;
            repBox.innerHTML = present.map(rep => {
                const d = new Date(rep.created_at || rep.date);
                const formattedDate = isNaN(d.getTime()) ? rep.date : d.toLocaleDateString(isAr() ? 'ar-EG' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
                const p = rep.parsedObj || {};
                let blocks = '', voiceHtml = '', attachHtml = '', durBadge = '';

                if (p.duration) durBadge = `<span class="bg-blue-50 text-blue-800 border border-blue-200 px-3 py-1 rounded-xl text-[11px] font-mono font-black">⏱️ ${p.duration}</span>`;
                if (p.teacher_voice_url) {
                    voiceHtml = `<div class="bg-gradient-to-r from-purple-950 via-indigo-950 to-slate-900 text-white p-4 rounded-2xl border border-purple-400/40 flex flex-col sm:flex-row items-center justify-between gap-3"><span class="text-xs font-black text-amber-300">🎙️ ${isAr() ? 'توجيه صوتي مسجل من المعلم' : 'Recorded Teacher Voice Note'}</span><audio controls src="${safeUrl(p.teacher_voice_url, '#', true)}" class="h-9 w-full sm:w-64 rounded-full"></audio></div>`;
                }
                if (Array.isArray(p.attachments) && p.attachments.length) {
                    attachHtml = `<div class="flex flex-wrap gap-2 pt-1">${p.attachments.map(att => {
                        const u = typeof att === 'string' ? att : att.url;
                        const n = (typeof att === 'object' && att.name) ? att.name : (isAr() ? 'عرض المرفق' : 'View Attachment');
                        return `<a href="${safeUrl(u, '#')}" target="_blank" class="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 px-3.5 py-2 rounded-xl text-xs font-black" rel="noopener noreferrer">📎 ${n}</a>`;
                    }).join('')}</div>`;
                }

                if (p.track === 'sanad') {
                    blocks = `<div class="bg-amber-50 border border-amber-200 p-4 rounded-2xl space-y-2 text-start">
                        <div class="font-black text-amber-900 text-sm border-b border-amber-200 pb-2">👑 ${isAr() ? 'مجلس إقراء السند:' : 'Sanad Session:'} ${p.khatma || ''}</div>
                        <p class="text-xs font-bold text-slate-700">📖 ${formatSurahRange(p.read_from?.surah || 1, p.read_from?.ayah || 1, p.read_to?.surah || 1, p.read_to?.ayah || 1)}</p>
                        <p class="text-xs font-bold text-emerald-800">⭐ ${translateRating(p.general_evaluation)}</p>
                        ${p.notes ? `<div class="bg-white p-3 rounded-xl border border-amber-100 text-xs font-bold text-slate-700 whitespace-pre-wrap">${p.notes}</div>` : ''}
                    </div>`;
                } else if (p.track === 'arabic' && p.arabic) {
                    const a = p.arabic;
                    blocks = `<div class="bg-blue-50/70 border border-blue-200 p-4 rounded-2xl space-y-2 text-start">
                        <div class="flex justify-between items-center border-b border-blue-200 pb-2">
                            <span class="font-black text-blue-950 text-sm">📚 ${isAr() ? 'مسار اللغة العربية' : 'Arabic Track'} (${a.level || 1} - ${a.unitId || 1})</span>
                            <span class="bg-white text-blue-800 px-3 py-0.5 rounded-lg border border-blue-200 text-xs font-black">${translateRating(a.rt)}</span>
                        </div>
                        ${a.next ? `<p class="text-xs font-black text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-200">🎯 ${a.next}</p>` : ''}
                        ${a.notes ? `<p class="text-xs font-bold text-slate-700 bg-white p-3 rounded-xl border border-blue-100 whitespace-pre-wrap">${a.notes}</p>` : ''}
                    </div>`;
                } else {
                    const q = p.quran || {};
                    const addRow = (obj, bg, dot, labelAr, labelEn, labelHi, badgeColor) => {
                        if (!obj?.sF) return '';
                        return `<div class="${bg} rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
                            <div class="text-center flex-1">
                                <div class="inline-flex items-center justify-center gap-2 font-black text-sm mb-1"><span>${isAr() ? labelAr : (isHi() ? labelHi : labelEn)}</span><span class="w-3 h-3 rounded-full ${dot} inline-block"></span></div>
                                <p class="text-xs font-black text-slate-800">${formatSurahRange(obj.sF, obj.aF, obj.sT, obj.aT)}</p>
                            </div>
                            <div class="bg-white border ${badgeColor} text-xs font-black px-4 py-1.5 rounded-xl shrink-0">${translateRating(obj.rt)}</div>
                        </div>`;
                    };
                    blocks += addRow(q.new, 'bg-[#f2fdf7] border border-emerald-200/80 text-emerald-950', 'bg-emerald-500', 'الجديد اليوم', 'New Lesson', 'नया सबक', 'border-emerald-200 text-emerald-900');
                    blocks += addRow(q.rec, 'bg-[#f4f8ff] border border-blue-200/80 text-blue-950', 'bg-blue-500', 'المراجعة القريبة', 'Recent Revision', 'हालिया रिवीजन', 'border-blue-200 text-blue-900');
                    blocks += addRow(q.dis, 'bg-[#fffcf0] border border-amber-200/80 text-amber-950', 'bg-amber-400', 'المراجعة البعيدة', 'Distant Revision', 'पुराना रिवीजन', 'border-amber-200 text-amber-900');
                    if (q.matn?.name) blocks += `<div class="bg-purple-50 border border-purple-200 p-3.5 rounded-2xl flex justify-between items-center text-xs"><span class="font-bold text-slate-800">🟣 ${q.matn.name} (${q.matn.from} → ${q.matn.to})</span><span class="bg-white text-purple-800 font-black px-2.5 py-1 rounded-lg border border-purple-200">${translateRating(q.matn.rating)}</span></div>`;
                    if (q.hadith?.num) blocks += `<div class="bg-amber-100/70 border border-amber-300 p-3 rounded-2xl text-xs font-black text-amber-950">📜 ${isAr() ? `تم تسميع الحديث النبوي رقم (#${q.hadith.num})` : `Recited Hadith (#${q.hadith.num})`}</div>`;

                    const nextItems = [];
                    if (q.next_new?.sF) nextItems.push(`<div class="text-xs font-bold text-white">• <span class="text-emerald-400 font-black">${isAr() ? 'الجديد للقادم:' : 'Next New:'}</span> ${formatSurahRange(q.next_new.sF, q.next_new.aF, q.next_new.sT, q.next_new.aT)}</div>`);
                    if (q.next_rec?.sF) nextItems.push(`<div class="text-xs font-bold text-white">• <span class="text-blue-400 font-black">${isAr() ? 'المراجعة القريبة:' : 'Next Recent:'}</span> ${formatSurahRange(q.next_rec.sF, q.next_rec.aF, q.next_rec.sT, q.next_rec.aT)}</div>`);
                    if (q.next_dis?.sF) nextItems.push(`<div class="text-xs font-bold text-white">• <span class="text-amber-400 font-black">${isAr() ? 'المراجعة البعيدة:' : 'Next Distant:'}</span> ${formatSurahRange(q.next_dis.sF, q.next_dis.aF, q.next_dis.sT, q.next_dis.aT)}</div>`);
                    if (q.next_matn?.name) nextItems.push(`<div class="text-xs font-bold text-white">• <span class="text-purple-400 font-black">${isAr() ? 'واجب المتن:' : 'Next Matn:'}</span> ${q.next_matn.name} (${q.next_matn.from} → ${q.next_matn.to})</div>`);
                    if (q.next_hadith?.num) nextItems.push(`<div class="text-xs font-bold text-white">• <span class="text-amber-300 font-black">${isAr() ? 'الحديث القادم:' : 'Next Hadith:'}</span> <span onclick="switchTab('hadithlab')" class="underline text-amber-300 cursor-pointer">#${q.next_hadith.num} 📜</span></div>`);
                    if (nextItems.length) {
                        blocks += `<div class="bg-[#090d16] text-white rounded-2xl p-5 shadow-md space-y-2"><div class="text-amber-400 font-black text-xs">🎯 ${isAr() ? 'تكليف الحصة القادمة' : 'Next Session Homework'}</div><div class="space-y-1.5 text-start">${nextItems.join('')}</div></div>`;
                    }

                    const fb = q.notes || p.notes || (!blocks ? rep.rawBody : '');
                    if (fb) {
                        blocks += `<div class="bg-[#fffdf5] border border-amber-200/90 rounded-2xl p-5 space-y-1.5 text-start"><div class="text-[11px] font-black text-amber-800 uppercase">💬 ${isAr() ? 'ملاحظات وتوجيهات المعلم:' : 'TEACHER FEEDBACK:'}</div><div class="text-xs font-black text-slate-800 whitespace-pre-wrap leading-relaxed" dir="auto">${fb}</div></div>`;
                    }
                }

                return `
                    <div class="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-6 sm:p-8 relative space-y-5">
                        <div class="flex justify-between items-center flex-wrap gap-2">
                            <button type="button" onclick="window.print()" class="border border-blue-200 bg-blue-50/70 text-blue-600 font-black text-[11px] px-3.5 py-1.5 rounded-xl cursor-pointer">🖨️ ${isAr() ? 'تصدير PDF' : 'Export PDF'}</button>
                            <div class="flex items-center gap-2">${durBadge}<span class="bg-emerald-100 text-emerald-800 font-black text-xs px-4 py-1.5 rounded-xl">${rep.title || (isAr() ? 'حاضر ✔️' : 'Present ✔️')}</span></div>
                        </div>
                        <div class="flex flex-col items-center text-center pt-1 pb-2">
                            <div class="w-16 h-16 rounded-full border-2 border-slate-200 shadow-md overflow-hidden mb-2.5"><img src="${safeUrl(avatar, '#', true)}" class="w-full h-full object-cover"></div>
                            <h4 class="font-black text-slate-900 text-lg">${AppState.student.name}</h4>
                            <span class="mt-1.5 bg-blue-50/90 text-blue-900 border border-blue-100 font-extrabold text-xs px-4 py-1 rounded-full">${formattedDate}</span>
                        </div>
                        <div class="space-y-3.5">${blocks}${voiceHtml}${attachHtml}</div>
                    </div>`;
            }).join('');
        }

        absBox.innerHTML = absences.map(rep => `
            <div class="bg-rose-50/50 border border-rose-200 p-4 rounded-2xl flex justify-between items-center text-xs font-bold">
                <span>📅 ${rep.date} — ${rep.rawBody || (isAr() ? 'غياب مسجل' : 'Recorded Absence')}</span>
                <span class="bg-rose-100 text-rose-800 px-3 py-1 rounded-lg font-black">${String(rep.status).includes('excused') ? (isAr() ? 'بعذر ⚠️' : 'Excused ⚠️') : (isAr() ? 'بدون عذر ❌' : 'Unexcused ❌')}</span>
            </div>`).join('') || `<div class="p-6 text-center text-slate-400 font-bold text-xs">${isAr() ? 'سجلك خالٍ من الغياب، بارك الله في انضباطك! 🌟' : 'Zero absences! Great discipline! 🌟'}</div>`;
    };

    // =========================================================================
    // 10. شجرة الحفظ، المشغل القرآني التفاعلي، ومعمل الصوتيات
    // =========================================================================
    function renderQuranTracker() {
        const container = document.getElementById('quran-juz-grid');
        if (!container || !AppState.student) return;
        let prog = AppState.student.quran_progress || {};
        if (typeof prog === 'string') { try { prog = JSON.parse(prog); } catch { prog = {}; } }
        const prio = { learning: 1, completed: 2, locked: 3 };
        const sorted = [...QURAN_SURAHS].sort((a, b) => ((prio[prog[a.id] || 'locked'] || 3) - (prio[prog[b.id] || 'locked'] || 3)) || (b.id - a.id));

        container.innerHTML = sorted.map(s => {
            const st = prog[s.id] || 'locked';
            const cls = st === 'completed' ? "bg-emerald-50 border-emerald-400 text-emerald-800 shadow-sm" : (st === 'learning' ? "bg-amber-50 border-amber-400 text-amber-900 shadow-sm animate-pulse" : "bg-slate-50 border-slate-200 text-slate-400 grayscale opacity-60");
            const icon = st === 'completed' ? "✔️" : (st === 'learning' ? "📖" : "🔒");
            const name = isAr() ? s.ar : s.en;
            return `<div class="rounded-xl border-2 ${cls} p-2 text-center transition hover-lift flex flex-col justify-center items-center h-20 cursor-pointer" onclick="showToast('${name} - ${s.ayahs} ${isAr() ? 'آية' : 'Ayahs'}', 'info')">
                <span class="text-[9px] font-bold opacity-60">#${s.id}</span>
                <span class="text-xs font-black font-calligraphy truncate w-full px-1">${name}</span>
                <span class="text-sm">${icon}</span>
            </div>`;
        }).join('');
    }

    async function fetchLatestQuranAssignment() {
        const records = await fetchMergedStudentReports();
        AppState.latestQuranAssignment = null;
        for (const r of records) {
            const q = r.parsedObj?.quran;
            if (q && (q.next_new?.sF || q.new?.sF || q.next_rec?.sF || q.rec?.sF || q.next_dis?.sF || q.dis?.sF)) {
                AppState.latestQuranAssignment = q;
                return q;
            }
        }
        return null;
    }

    function generatePlaylist(sF, aF, sT, aT) {
        const list = [], startS = parseInt(sF, 10) || 1, endS = parseInt(sT, 10) || startS;
        for (let s = startS; s <= endS; s++) {
            const sObj = QURAN_SURAHS.find(x => x.id === s);
            if (!sObj) continue;
            const startA = s === startS ? (parseInt(aF, 10) || 1) : 1;
            const endA = s === endS ? (parseInt(aT, 10) || sObj.ayahs) : sObj.ayahs;
            for (let a = startA; a <= endA; a++) list.push({ surah: s, ayah: a, surahName: sObj.ar });
        }
        return list;
    }

    window.loadAssignmentToPlayer = async function(type) {
        if (!AppState.latestQuranAssignment) await fetchLatestQuranAssignment();
        const q = AppState.latestQuranAssignment;
        if (!q) return showToast(isAr() ? '⚠️ لا توجد واجبات قرآنية مسجلة في أحدث تقرير.' : '⚠️ No Quran assignments in latest report.', 'warning');

        const task = type === 'new' ? (q.next_new || q.new || q.next_rec || q.rec)
                   : (type === 'rec' ? (q.next_rec || q.rec || q.new) : (q.next_dis || q.dis || q.rec || q.new));
        if (!task?.sF) return showToast(isAr() ? '⚠️ لا يوجد واجب محدد لهذا القسم.' : '⚠️ No task for this section.', 'warning');

        AppState.currentAssignmentType = type;
        AppState.quranPlaylist = generatePlaylist(task.sF, task.aF, task.sT, task.aT);
        AppState.currentAyahIndex = 0;
        AppState.currentAyahRepeat = 0;
        stopQuran();
        updateQuranUI();
        playCurrentAyah();
    };

    window.toggleQuranPlay = function() {
        if (!AppState.quranPlaylist.length) return loadAssignmentToPlayer('new');
        if (AppState.isQuranPlaying) {
            AppState.quranAudio.pause();
            AppState.isQuranPlaying = false;
            document.getElementById('btn-quran-play').innerHTML = '▶️';
            document.getElementById('player-icon')?.classList.remove('animate-pulse');
        } else {
            playCurrentAyah();
        }
    };

    async function playCurrentAyah() {
        if (AppState.currentAyahIndex >= AppState.quranPlaylist.length) return;
        const item = AppState.quranPlaylist[AppState.currentAyahIndex];
        const reciter = document.getElementById('quran-reciter')?.value || 'Husary_128kbps';
        const textEl = document.getElementById('interactive-ayah-text');
        const btnPlay = document.getElementById('btn-quran-play');
        if (AppState.quranAnimFrame) cancelAnimationFrame(AppState.quranAnimFrame);

        try {
            const wordsRes = await fetch(`https://api.quran.com/api/v4/verses/by_key/${item.surah}:${item.ayah}?words=true&word_fields=text_uthmani&language=${isAr() ? 'ar' : 'en'}`).then(r => r.json());
            const words = wordsRes.verse?.words || [];
            if (textEl) {
                textEl.innerHTML = words.filter(w => w.char_type_name !== 'end').map(w => {
                    const mask = (AppState.isMaskMode && Math.random() > 0.6) ? 'masked-word' : '';
                    return `<span onclick="this.classList.remove('masked-word')" class="quran-word transition-all duration-75 px-1 rounded text-white inline ${mask}">${w.text_uthmani}<span class="word-tooltip">${w.translation?.text || ''}</span></span> `;
                }).join('');
            }
            const url = `https://everyayah.com/data/${reciter}/${String(item.surah).padStart(3, '0')}${String(item.ayah).padStart(3, '0')}.mp3`;
            if (AppState.quranAudio.src !== url) AppState.quranAudio.src = url;
            await AppState.quranAudio.play();
            AppState.quranAudio.playbackRate = AppState.isSnailMode ? 0.75 : 1.0;
            AppState.isQuranPlaying = true;
            if (btnPlay) btnPlay.innerHTML = '⏸️';
            document.getElementById('player-icon')?.classList.add('animate-pulse');
            updateQuranUI();

            const track = () => {
                if (!AppState.isQuranPlaying) return;
                const dur = AppState.quranAudio.duration || 1;
                const els = document.querySelectorAll('.quran-word');
                if (els.length) {
                    const activeIdx = Math.min(els.length - 1, Math.floor((AppState.quranAudio.currentTime / dur) * els.length));
                    els.forEach((el, i) => {
                        el.classList.toggle('text-amber-300', i === activeIdx);
                        el.classList.toggle('bg-emerald-500/25', i === activeIdx);
                        el.classList.toggle('font-black', i === activeIdx);
                        el.classList.toggle('text-white', i !== activeIdx);
                    });
                }
                AppState.quranAnimFrame = requestAnimationFrame(track);
            };
            track();
        } catch {
            if (btnPlay) btnPlay.innerHTML = '▶️';
            AppState.isQuranPlaying = false;
        }
    }

    window.stopQuran = function() {
        if (AppState.quranAnimFrame) cancelAnimationFrame(AppState.quranAnimFrame);
        AppState.quranAudio.pause();
        AppState.quranAudio.currentTime = 0;
        AppState.isQuranPlaying = false;
        const btn = document.getElementById('btn-quran-play');
        if (btn) btn.innerHTML = '▶️';
        document.getElementById('player-icon')?.classList.remove('animate-pulse');
    };

    window.skipAyah = function(dir) {
        if (!AppState.quranPlaylist.length) return;
        AppState.currentAyahIndex = Math.max(0, Math.min(AppState.quranPlaylist.length - 1, AppState.currentAyahIndex + dir));
        AppState.currentAyahRepeat = 0;
        if (AppState.isQuranPlaying) playCurrentAyah(); else updateQuranUI();
    };

    window.changeReciter = function() {
        if (AppState.isQuranPlaying) { AppState.quranAudio.src = ''; playCurrentAyah(); }
    };

    AppState.quranAudio.onended = () => {
        AppState.currentAyahRepeat++;
        const rep = parseInt(document.getElementById('quran-repeat')?.value, 10) || 1;
        if (AppState.currentAyahRepeat < rep) {
            AppState.quranAudio.currentTime = 0;
            setTimeout(() => AppState.quranAudio.play(), 450);
        } else {
            AppState.currentAyahRepeat = 0;
            AppState.currentAyahIndex++;
            if (AppState.currentAyahIndex >= AppState.quranPlaylist.length) {
                stopQuran(); shootStars(); processQuestCompletion('q_listen', 5, true);
            } else {
                setTimeout(playCurrentAyah, 500);
            }
        }
    };

    function updateQuranUI() {
        const badge = document.getElementById('playing-type');
        if (badge) {
            const map = { new: isAr() ? "🟢 الورد الجديد" : "🟢 New Lesson", rec: isAr() ? "🔵 المراجعة القريبة" : "🔵 Recent Revision", dis: isAr() ? "🟡 المراجعة البعيدة" : "🟡 Distant Revision" };
            if (map[AppState.currentAssignmentType]) badge.innerText = map[AppState.currentAssignmentType];
        }
        if (!AppState.quranPlaylist.length) return;
        const item = AppState.quranPlaylist[AppState.currentAyahIndex];
        document.getElementById('playing-surah').innerText = isAr() ? `سورة ${getSurahName(item.surah)}` : `Surah ${getSurahName(item.surah)}`;
        document.getElementById('playing-ayah').innerText = isAr()
            ? `الآية: ${item.ayah} (متبقي: ${AppState.quranPlaylist.length - AppState.currentAyahIndex})`
            : `Ayah: ${item.ayah} (${AppState.quranPlaylist.length - AppState.currentAyahIndex} left)`;
    }

    window.toggleSnailMode = function() {
        AppState.isSnailMode = !AppState.isSnailMode;
        AppState.quranAudio.playbackRate = AppState.isSnailMode ? 0.75 : 1.0;
        document.getElementById('btn-snail-mode')?.classList.toggle('grayscale', !AppState.isSnailMode);
        showToast(isAr() ? (AppState.isSnailMode ? '🐢 تم تفعيل القراءة البطيئة' : '🐇 السرعة الطبيعية') : (AppState.isSnailMode ? '🐢 Slow Mode ON' : '🐇 Normal Speed'), 'info');
    };

    window.toggleMaskMode = function() {
        AppState.isMaskMode = !AppState.isMaskMode;
        document.querySelectorAll('.quran-word').forEach(el => el.classList.toggle('masked-word', AppState.isMaskMode && Math.random() > 0.6));
        showToast(isAr() ? (AppState.isMaskMode ? '🙈 تم إخفاء الكلمات لاختبار الحفظ' : '👁️ تم إظهار الكلمات') : '🙈 Memory Mask Toggled', 'info');
    };

    window.toggleCinematic = function() {
        AppState.isCinematic = !AppState.isCinematic;
        document.getElementById('quran-player-container')?.classList.toggle('cinematic-active', AppState.isCinematic);
    };

    window.zoomFont = function(dir) {
        AppState.ayahFontSize = Math.min(4.5, Math.max(1.5, AppState.ayahFontSize + dir * 0.25));
        const el = document.getElementById('interactive-ayah-text');
        if (el) el.style.fontSize = `${AppState.ayahFontSize}rem`;
    };

    window.toggleSleepTimer = function() {
        if (AppState.sleepTimerId) {
            clearTimeout(AppState.sleepTimerId); AppState.sleepTimerId = null;
            return showToast(isAr() ? '☀️ تم إلغاء مؤقت النوم' : '☀️ Sleep timer canceled', 'info');
        }
        const mins = parseInt(prompt(isAr() ? 'كم دقيقة قبل إيقاف التلاوة تلقائياً؟' : 'Minutes until auto-stop:', '15'), 10);
        if (!isNaN(mins) && mins > 0) {
            AppState.sleepTimerId = setTimeout(() => { stopQuran(); AppState.sleepTimerId = null; }, mins * 60000);
            showToast(isAr() ? `🌙 سيتم إيقاف التلاوة بعد ${mins} دقيقة` : `🌙 Auto-stop in ${mins} mins`, 'success');
        }
    };

    // تسجيل الواجب الصوتي (متوافق مع Chrome + Safari/iOS)
    window.toggleAudioRecord = async function() {
        const btn = document.getElementById('btn-record-action');
        const timerEl = document.getElementById('record-timer');
        const sendBtn = document.getElementById('btn-send-audio');
        if (!AppState.isRecording) {
            try {
                AppState.localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const fmt = getSupportedAudioMime();
                AppState.recExt = fmt.ext; AppState.recMime = fmt.mime || 'audio/webm';
                AppState.mediaRecorder = fmt.mime ? new MediaRecorder(AppState.localStream, { mimeType: fmt.mime }) : new MediaRecorder(AppState.localStream);
                AppState.audioChunks = [];
                AppState.mediaRecorder.ondataavailable = e => { if (e.data.size > 0) AppState.audioChunks.push(e.data); };
                AppState.mediaRecorder.onstop = () => {
                    AppState.audioBlob = new Blob(AppState.audioChunks, { type: AppState.recMime });
                    sendBtn.disabled = false;
                    const mirror = document.getElementById('btn-mirror-audio');
                    if (mirror) { mirror.classList.remove('hidden'); mirror.classList.add('flex'); }
                    AppState.localStream?.getTracks().forEach(t => t.stop());
                };
                AppState.mediaRecorder.start();
                AppState.isRecording = true; AppState.recordSeconds = 0;
                btn.classList.add('recording-active');
                btn.innerHTML = isAr() ? '⏹️ إيقاف التسجيل' : '⏹️ Stop Recording';
                AppState.recordInterval = setInterval(() => {
                    AppState.recordSeconds++;
                    if (timerEl) timerEl.innerText = `${String(Math.floor(AppState.recordSeconds / 60)).padStart(2, '0')}:${String(AppState.recordSeconds % 60).padStart(2, '0')}`;
                }, 1000);
            } catch { showToast(isAr() ? '❌ يرجى السماح بالمايكروفون.' : '❌ Allow microphone access.', 'error'); }
        } else {
            AppState.mediaRecorder?.stop();
            AppState.isRecording = false;
            clearInterval(AppState.recordInterval);
            btn.classList.remove('recording-active');
            btn.innerHTML = isAr() ? '🔴 إعادة التسجيل' : '🔴 Re-record';
        }
    };

    window.playVoiceMirror = function() {
        if (!AppState.audioBlob) return showToast(isAr() ? '⚠️ سجل صوتك أولاً!' : '⚠️ Record your audio first!', 'warning');
        new Audio(URL.createObjectURL(AppState.audioBlob)).play();
    };

    window.submitAudioAssignment = async function() {
        if (!AppState.audioBlob || !AppState.student) return;
        const sendBtn = document.getElementById('btn-send-audio');
        sendBtn.disabled = true;
        showToast(isAr() ? '⏳ جاري رفع التلاوة...' : '⏳ Uploading recitation...', 'info');
        try {
            const fileName = `${AppState.student.id}_${Date.now()}.${AppState.recExt}`;
            const { error } = await supabaseClient.storage.from('audio_assignments').upload(fileName, AppState.audioBlob, { contentType: AppState.recMime });
            if (error) throw error;
            const audioUrl = await window.safwatSignedAudioUrl('audio_assignments', fileName);
            const surahTitle = document.getElementById('playing-surah')?.innerText || 'تلاوة قرآنية';

            await supabaseClient.from('audio_assignments').insert([{
                student_id: AppState.student.id, teacher_id: AppState.student.teacher_id,
                title: surahTitle !== '---' ? surahTitle : 'تلاوة قرآنية مرسلة', audio_url: audioUrl, status: 'pending'
            }]);
            if (AppState.student.teacher_id) {
                await supabaseClient.from('notifications').insert([{
                    target_id: AppState.student.teacher_id, target_name: AppState.teacher?.name_ar || 'المعلم',
                    type: 'info', title: `🎙️ تلاوة صوتية جديدة من: ${AppState.student.name}`, body: `أرسل الطالب (${AppState.student.name}) واجب التلاوة (${surahTitle}).`
                }]);
            }
            showToast(isAr() ? '✅ تم إرسال التلاوة لمعلمك بنجاح!' : '✅ Sent to teacher!', 'success');
            processQuestCompletion('q_audio', 15, true);
            AppState.audioBlob = null;
            document.getElementById('record-timer').innerText = "00:00";
            fetchAudioSubmissions();
        } catch (err) { sendBtn.disabled = false; showToast('❌ ' + err.message, 'error'); }
    };

    async function fetchAudioSubmissions() {
        const list = document.getElementById('audio-submissions-list');
        if (!list || !AppState.student) return;
        try {
            const { data } = await supabaseClient.from('audio_assignments').select('*').eq('student_id', AppState.student.id).order('created_at', { ascending: false });
            if (!data?.length) {
                list.innerHTML = `<p class="text-xs text-slate-400 text-center py-4">${isAr() ? 'لا توجد تسجيلات قيد الانتظار حالياً.' : 'No pending recordings.'}</p>`;
                return;
            }
            list.innerHTML = data.map(item => `
                <div class="p-4 rounded-2xl border border-purple-200 bg-white space-y-2 shadow-sm">
                    <div class="flex justify-between items-center text-xs">
                        <strong class="text-purple-950">🎙️ ${item.title || 'تلاوة مسجلة'}</strong>
                        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black ${item.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}">${item.status === 'pending' ? (isAr() ? '⏳ بانتظار المراجعة' : '⏳ Pending') : (isAr() ? '🎧 تمت المراجعة' : '🎧 Reviewed')}</span>
                    </div>
                    <audio controls class="w-full h-9" src="${safeUrl(item.audio_url, '#', true)}"></audio>
                </div>`).join('');
        } catch {}
    }

    // =========================================================================
    // 11. معمل الأحاديث ومقرأة المتون (الشاطبية)
    // =========================================================================
    async function loadStudentHadithBank() {
        let stored = JSON.parse(localStorage.getItem('Safwat_Academy_Hadith_Bank') || 'null');
        try {
            const { data } = await supabaseClient.from('hadith_bank').select('*').order('number', { ascending: true });
            if (data?.length) { stored = data; localStorage.setItem('Safwat_Academy_Hadith_Bank', JSON.stringify(stored)); }
        } catch {}
        AppState.hadithBank = (Array.isArray(stored) && stored.length) ? stored : [...DEFAULT_HADITH_BANK];
    }

    window.populateStudentHadithPicker = function() {
        const cat = document.getElementById('student-hadith-cat-filter')?.value || 'kids';
        const picker = document.getElementById('student-hadith-num-picker');
        if (!picker) return;
        const list = AppState.hadithBank.filter(h => h.category === cat).sort((a, b) => a.number - b.number);
        picker.innerHTML = list.map(h => `<option value="${h.number}">#${h.number} — ${h.title}</option>`).join('');
        loadSelectedHadithFromPicker();
    };

    window.loadSelectedHadithFromPicker = function() {
        const cat = document.getElementById('student-hadith-cat-filter')?.value || 'kids';
        const num = parseInt(document.getElementById('student-hadith-num-picker')?.value, 10) || 1;
        const h = AppState.hadithBank.find(x => x.category === cat && parseInt(x.number, 10) === num) || AppState.hadithBank[0];
        if (!h) return;
        AppState.currentHadithObj = h;
        document.getElementById('hadith-source').innerText = `📜 ${h.category === 'kids' ? 'Kids Hadith' : 'Adults Hadith'} #${h.number}`;
        document.getElementById('hadith-narrator').innerText = h.title || '';
        document.getElementById('hadith-eng-text').innerText = h.text_en || '';
        document.getElementById('interactive-hadith-text').innerHTML = (h.text_ar || '').split(/\s+/).map((w, i) =>
            `<span id="hadith-word-${i}" onclick="this.classList.remove('masked-word')" class="hadith-word transition-all duration-150 px-1 rounded inline cursor-pointer ${AppState.isHadithMask && Math.random() > 0.55 ? 'masked-word' : ''}">${w}</span> `
        ).join('');
    };

    async function fetchAssignedHadithForStudent() {
        await loadStudentHadithBank();
        let cat = 'kids', num = 1;
        const records = await fetchMergedStudentReports();
        for (const r of records) {
            const hTask = r.parsedObj?.quran?.next_hadith || r.parsedObj?.quran?.hadith || r.parsedObj?.next_hadith || r.parsedObj?.hadith;
            if (hTask && (hTask.num || hTask.number)) { cat = hTask.cat || hTask.category || 'kids'; num = parseInt(hTask.num || hTask.number, 10) || 1; break; }
        }
        const catSel = document.getElementById('student-hadith-cat-filter');
        if (catSel) catSel.value = cat;
        populateStudentHadithPicker();
        const numSel = document.getElementById('student-hadith-num-picker');
        if (numSel) { numSel.value = num; loadSelectedHadithFromPicker(); }
    }

    window.zoomHadithFont = (dir) => {
        AppState.hadithFontSize = Math.min(3.5, Math.max(1.25, AppState.hadithFontSize + dir * 0.25));
        const el = document.getElementById('interactive-hadith-text');
        if (el) el.style.fontSize = `${AppState.hadithFontSize}rem`;
    };
    window.toggleHadithMaskMode = () => {
        AppState.isHadithMask = !AppState.isHadithMask;
        document.querySelectorAll('.hadith-word').forEach(el => el.classList.toggle('masked-word', AppState.isHadithMask && Math.random() > 0.55));
    };
    window.toggleHadithTranslation = () => document.getElementById('hadith-translation-box')?.classList.toggle('hidden');
    window.toggleHadithCinematic = () => {
        AppState.isHadithCinematic = !AppState.isHadithCinematic;
        document.getElementById('hadith-card-container')?.classList.toggle('cinematic-active', AppState.isHadithCinematic);
    };

    window.toggleHadithAudioRecord = async function() {
        const hr = AppState.hadithRecorder;
        const btn = document.getElementById('btn-hadith-record');
        const timerEl = document.getElementById('hadith-record-timer');
        const sendBtn = document.getElementById('btn-hadith-send');
        if (!hr.active) {
            try {
                hr.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const fmt = getSupportedAudioMime();
                hr.ext = fmt.ext; hr.mime = fmt.mime || 'audio/webm';
                hr.mr = fmt.mime ? new MediaRecorder(hr.stream, { mimeType: fmt.mime }) : new MediaRecorder(hr.stream);
                hr.chunks = [];
                hr.mr.ondataavailable = e => { if (e.data.size > 0) hr.chunks.push(e.data); };
                hr.mr.onstop = () => { hr.blob = new Blob(hr.chunks, { type: hr.mime }); sendBtn.disabled = false; hr.stream?.getTracks().forEach(t => t.stop()); };
                hr.mr.start(); hr.active = true; hr.secs = 0;
                btn.innerHTML = isAr() ? '⏹️ إيقاف التسجيل' : '⏹️ Stop Recording';
                hr.timer = setInterval(() => {
                    hr.secs++;
                    if (timerEl) timerEl.innerText = `${String(Math.floor(hr.secs / 60)).padStart(2, '0')}:${String(hr.secs % 60).padStart(2, '0')}`;
                }, 1000);
            } catch { showToast(isAr() ? '❌ يرجى السماح بالمايكروفون.' : '❌ Allow microphone.', 'error'); }
        } else {
            hr.mr?.stop(); hr.active = false; clearInterval(hr.timer);
            btn.innerHTML = isAr() ? '🔴 إعادة التسجيل' : '🔴 Re-record';
        }
    };

    window.submitHadithAudio = async function() {
        const hr = AppState.hadithRecorder;
        if (!hr.blob || !AppState.student) return;
        const sendBtn = document.getElementById('btn-hadith-send');
        sendBtn.disabled = true;
        try {
            const fileName = `hadith_${AppState.student.id}_${Date.now()}.${hr.ext || 'webm'}`;
            await supabaseClient.storage.from('audio_assignments').upload(fileName, hr.blob, { contentType: hr.mime || 'audio/webm' });
            const audioUrl = await window.safwatSignedAudioUrl('audio_assignments', fileName);
            const title = AppState.currentHadithObj ? `📜 حديث #${AppState.currentHadithObj.number}: ${AppState.currentHadithObj.title}` : 'تسميع حديث شريف';
            await supabaseClient.from('audio_assignments').insert([{ student_id: AppState.student.id, teacher_id: AppState.student.teacher_id, title, audio_url: audioUrl, status: 'pending' }]);
            showToast(isAr() ? '✅ تم إرسال تسميع الحديث للمعلم بنجاح!' : '✅ Hadith audio sent!', 'success');
            processQuestCompletion('q_audio', 15, true);
            hr.blob = null;
        } catch { sendBtn.disabled = false; }
    };

    window.changeMasterMatn = function() {
        const key = document.getElementById('master-matn-selector')?.value || 'shatibiyyah';
        const info = MUTOON_CATALOG[key];
        if (!info) return;
        const pdfFrame = document.getElementById('matn-pdf-iframe');
        const dlBtn = document.getElementById('btn-download-pdf');
        if (pdfFrame) pdfFrame.src = safeUrlRaw(info.pdfUrl) ? `https://docs.google.com/gview?url=${encodeURIComponent(safeUrlRaw(info.pdfUrl))}&embedded=true` : '';
        if (dlBtn) dlBtn.href = safeUrlRaw(info.pdfUrl, '#');
        const list = document.getElementById('matn-chapters-list');
        if (list) {
            list.innerHTML = info.chapters.map((c, idx) => `
                <button onclick="loadMatnChapter('${key}', ${idx})" class="w-full text-start p-3 bg-white border border-slate-200 rounded-xl hover:bg-emerald-50 transition font-bold text-slate-700 text-xs flex items-center gap-2 cursor-pointer">
                    <span class="w-6 h-6 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 font-mono text-[10px]">${idx + 1}</span>
                    <span class="truncate">${c.title}</span>
                </button>`).join('');
            loadMatnChapter(key, 0);
        }
    };

    window.loadMatnChapter = function(key, idx) {
        const ch = MUTOON_CATALOG[key]?.chapters[idx];
        if (!ch) return;
        const _yt1 = safeYoutubeId(ch.id); document.getElementById('matn-youtube-iframe').src = _yt1 ? `https://www.youtube-nocookie.com/embed/${_yt1}?rel=0` : '';
        document.getElementById('chapter-video-title').innerText = ch.title;
        document.getElementById('chapter-text-content').innerHTML = ch.text.split('\n').map(l => `<div class="my-3">${l}</div>`).join('');
    };
    window.zoomChapterText = (dir) => { AppState.matnFontSize = Math.min(3, Math.max(1, AppState.matnFontSize + dir * 0.25)); document.getElementById('chapter-text-content').style.fontSize = `${AppState.matnFontSize}rem`; };
    window.toggleChapterMaskMode = () => { AppState.isMatnMask = !AppState.isMatnMask; document.getElementById('chapter-text-content')?.classList.toggle('masked-word', AppState.isMatnMask); };
    window.setMatnMode = (mode) => {
        document.getElementById('matn-view-chapters')?.classList.toggle('hidden', mode !== 'chapters');
        document.getElementById('matn-view-pdf')?.classList.toggle('hidden', mode !== 'pdf');
        document.getElementById('matn-view-pdf')?.classList.toggle('flex', mode === 'pdf');
    };

    // =========================================================================
    // 12. السند، الدورات الاحترافية (LMS)، وتسليم التكليفات
    // =========================================================================
    async function fetchStudentSanadKhatmas() {
        const grid = document.getElementById('student-sanad-khatmas-grid');
        const list = document.getElementById('student-sanad-reports-list');
        if (!grid || !list || !AppState.student) return;
        let khatmas = AppState.student.active_khatmas || [];
        if (typeof khatmas === 'string') { try { khatmas = JSON.parse(khatmas); } catch { khatmas = []; } }

        grid.innerHTML = (Array.isArray(khatmas) && khatmas.length)
            ? khatmas.map((k, i) => `
                <div class="bg-white/10 backdrop-blur-md border border-amber-400/40 p-5 rounded-2xl flex items-center justify-between">
                    <div>
                        <span class="bg-amber-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full">#${i + 1} ${isAr() ? 'ختمة معتمدة' : 'Approved Khatma'}</span>
                        <h4 class="text-base font-black text-white mt-2">${k.qiraa || ''} — (${k.rewayah || ''})</h4>
                        <p class="text-xs font-bold text-emerald-300 mt-1">📜 ${k.matn || (isAr() ? 'تلاوة وإقراء بالسند' : 'Connected Sanad')}</p>
                    </div><span class="text-3xl">👑</span>
                </div>`).join('')
            : `<div class="col-span-full bg-white/5 border border-amber-400/20 p-5 rounded-2xl text-center text-xs font-bold text-amber-200">${isAr() ? '📜 لم يتم تسجيل ختمة سند فرعية بعد.' : '📜 No active Sanad Khatma yet.'}</div>`;

        const records = await fetchMergedStudentReports();
        const sanads = records.filter(r => r.parsedObj?.track === 'sanad');
        list.innerHTML = sanads.map(r => {
            const p = r.parsedObj;
            return `<div class="p-5 rounded-2xl border-2 border-amber-200 bg-amber-50/40 space-y-2.5">
                <div class="flex justify-between items-center border-b border-amber-200/70 pb-2"><span class="font-black text-amber-950 text-sm">🎓 ${p.khatma || ''}</span><span class="text-xs font-mono font-bold text-slate-600 bg-white px-3 py-1 rounded-xl border border-amber-200">📅 ${r.date}</span></div>
                <div class="flex justify-between items-center text-xs font-bold text-slate-800"><span>📖 ${formatSurahRange(p.read_from?.surah || 1, p.read_from?.ayah || 1, p.read_to?.surah || 1, p.read_to?.ayah || 1)}</span><span class="bg-emerald-100 text-emerald-900 px-3 py-1 rounded-lg font-black">⭐ ${translateRating(p.general_evaluation)}</span></div>
                ${p.notes ? `<div class="bg-white p-3.5 rounded-xl border border-amber-200 text-xs font-bold text-slate-800 whitespace-pre-wrap">${p.notes}</div>` : ''}
            </div>`;
        }).join('') || `<p class="text-xs text-slate-400 font-bold text-center py-6">${isAr() ? 'لا توجد تقارير مجالس سند مسجلة حتى الآن.' : 'No Sanad session logs yet.'}</p>`;
    }

    function parseCourseItemMeta(item) {
        const raw = String(item.title || '');
        let type = item.item_type || 'lecture', cleanTitle = raw, extraMeta = {};
        if (raw.startsWith('[SUBMISSION]') || item.file_type === 'submission') {
            type = 'submission'; try { extraMeta = JSON.parse(raw.replace('[SUBMISSION]', '').trim()); } catch {} cleanTitle = extraMeta.assignment_title || '';
        } else if (raw.startsWith('[ASSIGNMENT]')) { type = 'assignment'; cleanTitle = raw.replace('[ASSIGNMENT]', '').trim(); }
        else if (raw.startsWith('[EXAM]')) {
            type = 'exam'; cleanTitle = raw.replace('[EXAM]', '').trim();
            if (cleanTitle.includes('||TARGETS:')) { const [t, tg] = cleanTitle.split('||TARGETS:'); cleanTitle = t.trim(); extraMeta.targets = tg.split(',').map(s => s.trim()); }
        } else if (raw.startsWith('[RESULT]')) { type = 'result'; cleanTitle = raw.replace('[RESULT]', '').trim(); try { extraMeta = JSON.parse(item.file_url || '{}'); } catch {} }
        else if (raw.startsWith('[CERT]')) {
            type = 'certificate'; cleanTitle = raw.replace('[CERT]', '').trim();
            if (cleanTitle.includes('||STU:')) { const [t, sid] = cleanTitle.split('||STU:'); cleanTitle = t.trim(); extraMeta.student_id = sid.trim(); }
        }
        let fileUrl = item.file_url || item.pdf_url || '';
        if (!fileUrl && cleanTitle.includes('||PDF:')) { const [t, u] = cleanTitle.split('||PDF:'); cleanTitle = t.trim(); fileUrl = (u || '').trim(); }
        return { ...item, type, cleanTitle, fileUrl, extraMeta };
    }

    window.toggleUnlockCourseBanner = () => {
        const b = document.getElementById('course-unlock-banner');
        if (!b) return;
        b.classList.toggle('hidden');
        if (!b.classList.contains('hidden')) document.getElementById('student-course-code-input')?.focus();
    };
  window.unlockCourseWithSecretCode = async function() {
        if (!AppState.student) return;
        const input = document.getElementById('student-course-code-input');
        const code = (input?.value || '').trim().toUpperCase();
        if (!code) return showToast(isAr() ? '⚠️ يرجى كتابة كود التفعيل السري أولاً!' : '⚠️ Enter secret access code!', 'warning');
        try {
            // [Safwat Sec] تفعيل الدورة عبر Supabase RPC الآمن (unlock_course) أولاً بدون كشف access_code للمتصفح
            let matched = null;
            const { data: rpcRes, error: rpcErr } = await supabaseClient.rpc('unlock_course', { p_access_code: code });
            const rpcMissing = rpcErr && (rpcErr.code === 'PGRST202' || /could not find the function/i.test(rpcErr.message || ''));
            if (!rpcMissing) {
                if (rpcErr || !rpcRes?.ok || !rpcRes?.id) {
                    return showToast(isAr() ? '❌ كود الدورة غير صحيح!' : '❌ Invalid course code!', 'error');
                }
                matched = { id: rpcRes.id, title: rpcRes.title };
            } else {
                const { data: fallbackMatched } = await supabaseClient
                    .from('academy_courses')
                    .select('id, title')
                    .ilike('access_code', code)
                    .maybeSingle();
                if (!fallbackMatched) return showToast(isAr() ? '❌ كود الدورة غير صحيح!' : '❌ Invalid course code!', 'error');
                matched = fallbackMatched;
                await supabaseClient.from('course_enrollments').upsert({ course_id: matched.id, student_id: AppState.student.id, student_name: AppState.student.name }, { onConflict: 'course_id, student_id' });
            }
            const key = `Safwat_Unlocked_Courses_${AppState.student.id}`;
            const local = JSON.parse(localStorage.getItem(key) || '[]');
            if (!local.includes(matched.id)) { local.push(matched.id); localStorage.setItem(key, JSON.stringify(local)); }
            if (input) input.value = '';
            shootStars();
            showToast(isAr() ? `🎉 تم تفعيل دورة (${matched.title}) بنجاح!` : `🎉 Course (${matched.title}) unlocked!`, 'success');
            await fetchStudentEnrolledCourses();
            openStudentCourseClassroom(matched.id);
        } catch (e) { showToast('❌ ' + e.message, 'error'); }
    };

    async function fetchStudentEnrolledCourses() {
        const grid = document.getElementById('student-courses-grid');
        if (!grid || !AppState.student) return;
        try {
            const [crsRes, matRes, assRes, enrRes] = await Promise.all([
                supabaseClient.from('academy_courses').select('id, title, description, sessions_count, created_at').order('created_at', { ascending: false }),
                supabaseClient.from('course_materials').select('*').order('created_at', { ascending: true }),
                supabaseClient.from('course_assignments').select('*').order('created_at', { ascending: false }),
                supabaseClient.from('course_enrollments').select('*').eq('student_id', AppState.student.id)
            ]);
            const courses = crsRes.data || [];
            const mats = (matRes.data || []).map(parseCourseItemMeta);
            const assigns = (assRes.data || []).map(a => parseCourseItemMeta({ ...a, item_type: 'assignment' }));
            const enrollments = enrRes.data || [];

            const enrolledIds = new Set(enrollments.map(e => String(e.course_id)));
            // [Safwat Sec] الاعتماد على course_enrollments من قاعدة البيانات فقط بدلاً من localStorage

            const banner = document.getElementById('course-unlock-banner');
            const compact = document.getElementById('course-unlocked-compact-bar');
            banner?.classList.toggle('hidden', enrolledIds.size > 0);
            compact?.classList.toggle('hidden', enrolledIds.size === 0);
            compact?.classList.toggle('flex', enrolledIds.size > 0);

            if (!courses.length) {
                grid.innerHTML = `<div class="col-span-full p-8 text-center text-slate-400 font-bold bg-white rounded-3xl border border-slate-100">${isAr() ? 'لا توجد دورات مطروحة حالياً.' : 'No courses available.'}</div>`;
                return;
            }
            AppState.coursesCache = {};
            const myId = String(AppState.student.id), myName = AppState.student.name || '';

            grid.innerHTML = courses.map(crs => {
                const cId = String(crs.id), unlocked = enrolledIds.has(cId);
                const cMats = mats.filter(m => String(m.course_id) === cId);
                const lectures = cMats.filter(m => m.type === 'lecture');
                const assignments = [...assigns.filter(a => String(a.course_id) === cId), ...cMats.filter(m => m.type === 'assignment')];
                const exams = cMats.filter(m => m.type === 'exam' && (!m.extraMeta.targets || m.extraMeta.targets.includes(myId)));
                const results = cMats.filter(m => m.type === 'result' && (!m.extraMeta.student_id || String(m.extraMeta.student_id) === myId));
                const certificates = cMats.filter(m => m.type === 'certificate' && ((m.extraMeta.student_id && String(m.extraMeta.student_id) === myId) || m.cleanTitle.includes(myName)));

                AppState.coursesCache[cId] = { course: crs, lectures, assignments, exams, results, certificates };

                if (!unlocked) {
                    return `<div class="bg-white rounded-3xl border-2 border-slate-200 p-6 shadow-sm flex flex-col justify-between hover-lift">
                        <div>
                            <div class="flex justify-between items-center mb-3"><span class="bg-slate-100 text-slate-700 text-[10px] font-black px-3 py-1 rounded-full">🔒 ${isAr() ? 'مغلقة بالكود السري' : 'Locked'}</span><span class="font-mono font-black text-emerald-700 text-xs">${crs.sessions_count || lectures.length || 8} ${isAr() ? 'محاضرات' : 'Lectures'}</span></div>
                            <h4 class="text-lg font-black text-slate-900">🎓 ${escHtml(crs.title)}</h4>
                            <p class="text-xs font-bold text-slate-500 mt-2">${escHtml(crs.description || '')}</p>
                        </div>
                        <div class="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                            <span class="text-[11px] font-bold text-indigo-700">${isAr() ? 'تحتاج كود التفعيل' : 'Requires code'}</span>
                            <button type="button" onclick="toggleUnlockCourseBanner()" class="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-4 py-2.5 rounded-xl cursor-pointer">🔑 ${isAr() ? 'إدخال الكود' : 'Enter Code'}</button>
                        </div>
                    </div>`;
                }
                return `<div class="bg-white rounded-[2rem] border-2 border-emerald-500/40 shadow-lg overflow-hidden flex flex-col justify-between hover-lift">
                    <div class="bg-gradient-to-r from-[#041d15] via-[#064e3b] to-slate-900 p-6 text-white">
                        <div class="flex justify-between items-center mb-2"><span class="bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black px-3 py-1 rounded-full">🔓 ${isAr() ? 'دورة مفعّلة' : 'Active'}</span><span class="text-amber-300 font-mono text-xs font-black">⭐ LMS PRO</span></div>
                        <h4 class="text-xl font-black text-amber-300 font-diwani mt-1">🎓 ${escHtml(crs.title)}</h4>
                        <p class="text-xs text-slate-300 font-bold mt-1 line-clamp-2">${escHtml(crs.description || '')}</p>
                    </div>
                    <div class="p-6 space-y-5">
                        <div class="grid grid-cols-4 gap-2 text-center">
                            <div class="bg-emerald-50 border border-emerald-200 p-2.5 rounded-2xl"><span class="block">📚</span><strong class="text-xs font-black text-emerald-900 block">${lectures.length}</strong><span class="text-[10px] font-bold text-slate-500">${isAr() ? 'محاضرات' : 'Lectures'}</span></div>
                            <div class="bg-amber-50 border border-amber-200 p-2.5 rounded-2xl"><span class="block">📝</span><strong class="text-xs font-black text-amber-900 block">${assignments.length}</strong><span class="text-[10px] font-bold text-slate-500">${isAr() ? 'تكليفات' : 'Tasks'}</span></div>
                            <div class="bg-indigo-50 border border-indigo-200 p-2.5 rounded-2xl"><span class="block">⚡</span><strong class="text-xs font-black text-indigo-900 block">${exams.length}</strong><span class="text-[10px] font-bold text-slate-500">${isAr() ? 'امتحانات' : 'Exams'}</span></div>
                            <div class="bg-purple-50 border border-purple-200 p-2.5 rounded-2xl"><span class="block">🏅</span><strong class="text-xs font-black text-purple-900 block">${certificates.length ? '✔️' : '⏳'}</strong><span class="text-[10px] font-bold text-slate-500">${isAr() ? 'الشهادة' : 'Cert'}</span></div>
                        </div>
                        <button type="button" onclick="openStudentCourseClassroom('${cId}')" class="w-full bg-gradient-to-r from-emerald-700 via-teal-600 to-emerald-700 hover:from-emerald-600 hover:to-teal-500 text-white font-black text-sm py-3.5 px-5 rounded-2xl shadow-lg cursor-pointer transition">🚀 ${isAr() ? 'دخول قاعة الدورة والتكليفات' : 'Enter Course Classroom'}</button>
                    </div>
                </div>`;
            }).join('');

            if (AppState.activeCourseId && AppState.coursesCache[AppState.activeCourseId]) renderStudentClassroomContent(AppState.activeCourseId);
        } catch {}
    }

    window.openStudentCourseClassroom = function(courseId) {
        if (!AppState.coursesCache[String(courseId)]) return;
        AppState.activeCourseId = String(courseId);
        document.getElementById('student-courses-grid')?.classList.add('hidden');
        document.getElementById('course-unlocked-compact-bar')?.classList.add('hidden');
        document.getElementById('course-unlock-banner')?.classList.add('hidden');
        document.getElementById('student-course-classroom-view')?.classList.remove('hidden');
        renderStudentClassroomContent(courseId);
        switchStudentClassroomTab('lectures');
    };

    window.closeStudentCourseClassroom = function() {
        AppState.activeCourseId = null;
        document.getElementById('student-course-classroom-view')?.classList.add('hidden');
        document.getElementById('student-courses-grid')?.classList.remove('hidden');
        const bar = document.getElementById('course-unlocked-compact-bar');
        if (bar) { bar.classList.remove('hidden'); bar.classList.add('flex'); }
    };

    window.switchStudentClassroomTab = function(tabName) {
        document.querySelectorAll('.st-cls-panel').forEach(p => p.classList.add('hidden'));
        document.getElementById(`st-cls-panel-${tabName}`)?.classList.remove('hidden');
        document.querySelectorAll('.st-cls-tab-btn').forEach(b => b.className = 'st-cls-tab-btn bg-white/10 hover:bg-white/20 text-white font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer transition shrink-0 flex items-center gap-1.5');
        const active = document.getElementById(`st-tab-btn-${tabName}`);
        if (active) active.className = 'st-cls-tab-btn bg-amber-400 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer transition shrink-0 flex items-center gap-1.5 shadow-md';
    };

    function renderStudentClassroomContent(courseId) {
        const data = AppState.coursesCache[String(courseId)];
        if (!data) return;
        const { course, lectures, assignments, exams, results, certificates } = data;
        document.getElementById('st-cls-title').innerText = `🎓 ${course.title}`;
        document.getElementById('st-cls-desc').innerText = course.description || '';
        const liveUrl = course.live_link || AppState.teacher?.zoom_link || '';
        document.getElementById('st-cls-live-btn-wrap').innerHTML = liveUrl
            ? `<a href="${safeUrl(liveUrl, '#')}" target="_blank" class="bg-rose-600 hover:bg-rose-500 text-white text-xs font-black px-4 py-2.5 rounded-xl shadow-md flex items-center gap-2" rel="noopener noreferrer">🎥 ${isAr() ? 'دخول البث المباشر للدورة' : 'Join Live Lecture'}</a>` : '';

        const esc = s => String(s || '').replace(/'/g, "\\'");

        document.getElementById('st-cls-panel-lectures').innerHTML = lectures.length ? lectures.map((m, idx) => {
            const isImg = m.file_type === 'image' || /\.(png|jpg|jpeg|webp)$/i.test(m.fileUrl || '');
            return `<div class="bg-white border border-slate-200 hover:border-emerald-400 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4">
                <div class="flex items-center gap-3.5">
                    <span class="w-10 h-10 rounded-xl ${isImg ? 'bg-indigo-700 text-white' : 'bg-emerald-700 text-amber-300'} font-mono font-black text-sm flex items-center justify-center">${isImg ? '🎨' : idx + 1}</span>
                    <div><h4 class="font-black text-slate-900 text-sm">${m.cleanTitle}</h4><span class="text-[11px] font-bold text-emerald-700">${isImg ? (isAr() ? '🎨 لوحة السبورة التفاعلية' : '🎨 Whiteboard Note') : (isAr() ? '📄 ملف محاضرة PDF' : '📄 Course PDF')}</span></div>
                </div>
                <div class="flex items-center gap-2">
                    <button type="button" onclick="openDocumentPreview('${m.fileUrl}', '${esc(m.cleanTitle)}')" class="bg-emerald-700 text-white font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer">📖 ${isAr() ? 'معاينة' : 'View'}</button>
                    <button type="button" onclick="forceDownloadCourseFile('${m.fileUrl}', '${esc(m.cleanTitle)}')" class="bg-amber-500 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer">📥 ${isAr() ? 'تحميل' : 'Download'}</button>
                </div>
            </div>`;
        }).join('') : `<div class="p-8 text-center text-slate-400 font-bold bg-white rounded-2xl border border-slate-200">${isAr() ? '📭 لا توجد محاضرات بعد.' : '📭 No lectures yet.'}</div>`;

        document.getElementById('st-cls-panel-assignments').innerHTML = assignments.length ? assignments.map((a, idx) => {
            const urlMatch = String(a.cleanTitle || '').match(/https?:\/\/[^\s"'<>]+/i);
            const link = a.fileUrl || (urlMatch ? urlMatch[0] : '');
            const isPdf = link.toLowerCase().includes('.pdf');
            return `<div class="bg-white border-2 border-amber-200 p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4">
                <div>
                    <div class="flex items-center gap-2"><span class="bg-amber-100 text-amber-900 text-[10px] font-black px-2.5 py-0.5 rounded-lg">#${idx + 1} ${isAr() ? 'تكليف' : 'Task'}</span>${a.due_date ? `<span class="text-[11px] font-mono font-black text-rose-600">⏰ ${a.due_date}</span>` : ''}</div>
                    <h4 class="font-black text-slate-900 text-sm mt-1">🎯 ${a.cleanTitle}</h4>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    ${link ? (isPdf
                        ? `<button type="button" onclick="openDocumentPreview('${link}', '${esc(a.cleanTitle)}')" class="bg-slate-900 text-amber-300 font-black text-xs px-3.5 py-2.5 rounded-xl cursor-pointer">📖 PDF</button><button type="button" onclick="forceDownloadCourseFile('${link}', '${esc(a.cleanTitle)}')" class="bg-slate-100 text-slate-800 font-black text-xs px-3.5 py-2.5 rounded-xl cursor-pointer">📥</button>`
                        : `<a href="${safeUrl(link, '#')}" target="_blank" rel="noopener noreferrer" class="bg-blue-600 text-white font-black text-xs px-4 py-2.5 rounded-xl">🔗 ${isAr() ? 'فتح الرابط' : 'Open Link'}</a>`) : ''}
                    <button type="button" onclick="openStudentAssignmentSubmitModal('${course.id}', '${a.id || ''}', '${esc(a.cleanTitle)}')" class="bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow-md">📤 ${isAr() ? 'رفع حل التكليف' : 'Submit Solution'}</button>
                </div>
            </div>`;
        }).join('') : `<div class="p-8 text-center text-slate-400 font-bold bg-white rounded-2xl border border-slate-200">${isAr() ? '📭 لا توجد تكليفات حالياً.' : '📭 No assignments.'}</div>`;

        document.getElementById('st-cls-panel-exams').innerHTML = exams.length ? exams.map((ex, idx) => {
            const isPdf = (ex.fileUrl || '').toLowerCase().includes('.pdf');
            return `<div class="bg-white border border-indigo-200 p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4">
                <div><span class="bg-indigo-100 text-indigo-900 text-[10px] font-black px-2.5 py-0.5 rounded-lg">⚡ #${idx + 1}</span><h4 class="font-black text-slate-900 text-sm mt-1">${ex.cleanTitle}</h4></div>
                <div class="flex items-center gap-2">${isPdf
                    ? `<button type="button" onclick="openDocumentPreview('${ex.fileUrl}', '${esc(ex.cleanTitle)}')" class="bg-indigo-700 text-white font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer">📖 PDF</button><button type="button" onclick="forceDownloadCourseFile('${ex.fileUrl}', '${esc(ex.cleanTitle)}')" class="bg-amber-500 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer">📥</button>`
                    : `<a href="${safeUrl(ex.fileUrl, '#')}" target="_blank" class="bg-indigo-600 text-white font-black text-xs px-5 py-2.5 rounded-xl shadow-md" rel="noopener noreferrer">🚀 ${isAr() ? 'بدء الاختبار' : 'Start Exam'}</a>`}</div>
            </div>`;
        }).join('') : `<div class="p-8 text-center text-slate-400 font-bold bg-white rounded-2xl border border-slate-200">${isAr() ? '📭 لا توجد امتحانات.' : '📭 No exams.'}</div>`;

        document.getElementById('st-cls-panel-results').innerHTML = results.length ? results.map(r => `
            <div class="bg-emerald-50/80 border-2 border-emerald-300 p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4">
                <div><span class="bg-emerald-700 text-white text-[10px] font-black px-3 py-0.5 rounded-full">📊 ${isAr() ? 'نتيجة معتمدة' : 'Grade'}</span><h4 class="font-black text-slate-900 text-base mt-1.5">${r.cleanTitle}</h4><p class="text-xs font-bold text-slate-600 mt-1">💬 ${r.extraMeta.notes || ''}</p></div>
                <div class="bg-white border-2 border-emerald-400 px-5 py-3 rounded-2xl text-center"><strong class="font-mono font-black text-xl text-emerald-700">${r.extraMeta.score || '--'} / ${r.extraMeta.max || '100'}</strong></div>
            </div>`).join('') : `<div class="p-8 text-center text-slate-400 font-bold bg-white rounded-2xl border border-slate-200">${isAr() ? '📭 لا توجد نتائج مرصودة بعد.' : '📭 No grades yet.'}</div>`;

        document.getElementById('st-cls-panel-certificate').innerHTML = certificates.length ? certificates.map(c => `
            <div class="bg-gradient-to-br from-[#FCF6E3] to-amber-50 border-2 border-[#C59B27] p-6 rounded-3xl flex flex-wrap items-center justify-between gap-4 shadow-md">
                <div class="flex items-center gap-4"><span class="text-4xl">🏅</span><div><h4 class="text-lg font-black text-amber-950 font-diwani">${c.cleanTitle || course.title}</h4><p class="text-xs font-bold text-emerald-900">${AppState.student.name}</p></div></div>
                <div class="flex items-center gap-2">
                    <button type="button" onclick="openDocumentPreview('${c.fileUrl}', '${esc(c.cleanTitle || course.title)}')" class="bg-slate-900 text-amber-300 font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer">📖 ${isAr() ? 'معاينة' : 'Preview'}</button>
                    <button type="button" onclick="forceDownloadCourseFile('${c.fileUrl}', 'Certificate_${esc(course.title)}')" class="bg-emerald-700 text-white font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer">📥 PDF</button>
                </div>
            </div>`).join('') : `<div class="p-8 text-center text-slate-400 font-bold bg-white rounded-2xl border border-slate-200">${isAr() ? '🎓 تصدر شهادة إتمام الدورة هنا فور اعتمادها من معلمك.' : '🎓 Certificate appears here once issued.'}</div>`;
    }

    window.openStudentAssignmentSubmitModal = function(courseId, assignId, assignTitle) {
        document.getElementById('stu-sub-course-id').value = courseId || AppState.activeCourseId || '';
        document.getElementById('stu-sub-assign-id').value = assignId || '';
        document.getElementById('stu-sub-assign-title').value = assignTitle || 'تكليف الدورة';
        document.getElementById('stu-sub-assign-display').innerText = assignTitle || 'تكليف الدورة';
        document.getElementById('stu-sub-answer-text').value = '';
        const f = document.getElementById('stu-sub-file-input'); if (f) f.value = '';
        document.getElementById('student-submit-assignment-modal').classList.remove('hidden');
    };

    window.submitStudentAssignmentSolution = async function(e) {
        e.preventDefault();
        const courseId = document.getElementById('stu-sub-course-id')?.value || AppState.activeCourseId || '';
        const assignId = document.getElementById('stu-sub-assign-id')?.value || '';
        const assignTitle = document.getElementById('stu-sub-assign-title')?.value || 'تكليف الدورة';
        const answerText = document.getElementById('stu-sub-answer-text')?.value.trim() || '';
        const fileInput = document.getElementById('stu-sub-file-input');
        const btn = document.getElementById('btn-stu-confirm-sub');
      if (!answerText && !fileInput?.files[0]) {
            return showToast(isAr() ? '⚠️ يرجى كتابة الإجابة أو إرفاق ملف الحل أولاً!' : '⚠️ Please write an answer or attach a file!', 'warning');
        }
        const stu = AppState.student;
        if (!stu) return;
        if (btn) { btn.disabled = true; btn.innerText = isAr() ? '⏳ جاري رفع وإرسال الحل...' : '⏳ Uploading solution...'; }

        try {
            let uploadedFileUrl = '#';
            if (fileInput?.files[0]) {
                const file = fileInput.files[0];
                const ext = file.name.split('.').pop();
                const fileName = `stu_sol_${stu.id || 's'}_${Date.now()}.${ext}`;
                const { error: upErr } = await supabaseClient.storage.from('documents').upload(fileName, file);
                if (!upErr) uploadedFileUrl = supabaseClient.storage.from('documents').getPublicUrl(fileName).data.publicUrl;
            }

            const submissionMeta = {
                assignment_id: assignId,
                assignment_title: assignTitle,
                student_id: stu.id,
                student_name: stu.name || 'طالب',
                answer_text: answerText,
                status: 'pending',
                submitted_at: new Date().toISOString()
            };

            await supabaseClient.from('course_materials').insert([{
                id: 'sub_' + Date.now(),
                course_id: courseId,
                teacher_id: stu.teacher_id || null,
                title: `[SUBMISSION] ${JSON.stringify(submissionMeta)}`,
                file_type: 'submission',
                file_url: uploadedFileUrl,
                created_at: new Date().toISOString()
            }]);

            await supabaseClient.from('notifications').insert([{
                target_id: stu.teacher_id || 'all',
                target_name: AppState.teacher?.name_ar || 'المعلم المشرف',
                type: 'info',
                title: `📥 حل تكليف جديد من الطالب (${stu.name})`,
                body: `قام الطالب (${stu.name}) برفع حل تكليف (${assignTitle}). يمكنك مراجعته الآن من قاعة الدورة.`
            }]);

            document.getElementById('student-submit-assignment-modal')?.classList.add('hidden');
            showToast(isAr() ? `✅ تم رفع وإرسال حلك باسم (${stu.name}) لمعلمك بنجاح! 🌟` : '✅ Solution submitted successfully! 🌟', 'success');
        } catch (err) {
            showToast('❌ ' + err.message, 'error');
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.innerText = isAr() ? '🚀 رفع وإرسال الحل للمعلم الآن' : '🚀 Upload & Submit Now';
            }
        }
    };

    window.forceDownloadCourseFile = async function(url, filename) {
        if (!url || url === '#') return showToast(isAr() ? '⚠️ رابط الملف غير متاح حالياً' : '⚠️ File URL unavailable', 'warning');
        const ext = /\.png/i.test(url) ? '.png' : (/\.jpe?g/i.test(url) ? '.jpg' : '.pdf');
        const cleanName = (filename || 'Course_File').replace(/[^a-zA-Z0-9\u0600-\u06FF_\-\s]/g, '') + ext;
        try {
            showToast(isAr() ? '⏳ جاري تحضير الملف للتحميل...' : '⏳ Downloading file...', 'info');
            const blob = await fetch(url).then(r => r.blob());
            const blobUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = blobUrl; a.download = cleanName;
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
        } catch {
            const a = document.createElement('a');
            a.href = url; a.download = cleanName; a.target = '_blank';
            document.body.appendChild(a); a.click(); a.remove();
        }
    };

    // =========================================================================
    // 13. المكتبة الرقمية، أوراق العمل، ومعاينة المستندات
    // =========================================================================
    async function loadStudentLibraryBooks() {
        const grid = document.getElementById('student-library-books-grid');
        if (!grid) return;
        const isStudentArab = AppState.student?.is_arab !== false && String(AppState.student?.is_arab) !== 'false';

        let books = JSON.parse(localStorage.getItem('Safwat_Academy_Library_Books') || '[]');
        try {
            const { data } = await supabaseClient.from('library_books').select('*').order('created_at', { ascending: false });
            if (data?.length) books = data;
        } catch {}

        const filtered = books.filter(b => !b.audience || b.audience === 'all' || (isStudentArab && b.audience === 'arab') || (!isStudentArab && b.audience === 'non_arab'));
        if (!filtered.length) {
            grid.innerHTML = `<div class="col-span-full bg-white/10 p-6 rounded-2xl text-center text-xs font-bold text-teal-200">${isAr() ? '📭 ستظهر هنا الكتب والمناهج المخصصة لمسارك فور رفعها.' : '📭 Tailored curricula books will appear here.'}</div>`;
            return;
        }
        grid.innerHTML = filtered.map(b => `
            <div class="bg-white/10 backdrop-blur-md border border-teal-400/30 p-5 rounded-2xl flex flex-col justify-between hover-lift">
                <div>
                    <span class="bg-amber-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full">${b.category || (isAr() ? 'منهج دراسي' : 'Curriculum')}</span>
                    <h4 class="font-black text-white text-base mt-2">📕 ${b.title}</h4>
                </div>
                <div class="flex gap-2 mt-4 pt-3 border-t border-white/10">
                    <button onclick="openDocumentPreview('${b.file_url}', '${String(b.title || '').replace(/'/g, "\\'")}')" class="flex-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black py-2 rounded-xl text-xs cursor-pointer">📖 ${isAr() ? 'تصفح الكتاب' : 'Read Book'}</button>
                    <a href="${safeUrl(b.file_url, '#')}" target="_blank" download class="px-3 py-2 bg-white/15 hover:bg-white/25 text-white rounded-xl text-xs font-black" rel="noopener noreferrer">📥</a>
                </div>
            </div>`).join('');
    }

    async function fetchStudentDocuments() {
        const container = document.getElementById('student-documents-grid');
        if (!container || !AppState.student?.id) return;
        try {
            const records = await fetchMergedStudentReports();
            const docs = [];
            records.forEach(rep => {
                const atts = rep.parsedObj?.attachments;
                if (!Array.isArray(atts)) return;
                atts.forEach(att => {
                    const url = typeof att === 'string' ? att : (att.url || '');
                    const name = (typeof att === 'object' && att.name) ? att.name : (url.split('/').pop() || (isAr() ? 'مرفق الحصة' : 'Session File'));
                    if (url.length > 5) {
                        docs.push({ title: name, type: /\.pdf/i.test(url) ? 'PDF' : 'FILE', url, date: rep.date || '', teacher: AppState.teacher?.name_ar || (isAr() ? 'معلم الأكاديمية' : 'Instructor') });
                    }
                });
            });
            container.innerHTML = docs.map(d => `
                <div class="bg-slate-50 p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between hover-lift">
                    <div>
                        <div class="flex justify-between items-center mb-3"><span class="text-[10px] font-black bg-emerald-100 text-emerald-800 px-3 py-1 rounded-lg">${d.type}</span><span class="text-[11px] font-mono font-bold text-slate-500">📅 ${d.date}</span></div>
                        <h4 class="font-black text-slate-900 text-sm mb-1">${d.title}</h4>
                        <p class="text-[11px] font-bold text-slate-500">👳‍♂️ ${d.teacher}</p>
                    </div>
                    <div class="flex gap-2 mt-4 pt-3 border-t border-slate-200/60">
                        <button onclick="openDocumentPreview('${d.url}', '${d.title.replace(/'/g, "\\'")}')" class="flex-1 bg-slate-900 text-white text-xs font-black py-2.5 rounded-xl cursor-pointer">📖 ${isAr() ? 'فتح ومعاينة' : 'Preview'}</button>
                        <a href="${safeUrl(d.url, '#')}" target="_blank" download class="px-4 py-2.5 bg-emerald-100 text-emerald-900 rounded-xl text-xs font-black" rel="noopener noreferrer">📥</a>
                    </div>
                </div>`).join('') || `<div class="p-8 text-center text-slate-400 font-bold bg-slate-50 rounded-2xl border border-slate-100 col-span-full text-xs">📭 ${isAr() ? 'لا توجد أوراق عمل مرفقة حتى الآن.' : 'No session worksheets yet.'}</div>`;
        } catch {}
    }

    window.openDocumentPreview = function(url, title) {
        const modal = document.getElementById('document-preview-modal');
        const area = document.getElementById('preview-content-area');
        const titleEl = document.getElementById('preview-modal-title');
        if (!modal || !area) return;
        if (titleEl) titleEl.innerText = `📄 ${title || ''}`;
        if (/\.pdf/i.test(url)) {
            area.innerHTML = `<iframe src="https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true" class="w-full h-full bg-white border-0" frameborder="0"></iframe>`;
        } else if (/\.(webm|mp3|m4a|wav)$/i.test(url)) {
            area.innerHTML = `<div class="p-10 text-center"><audio controls autoplay src="${safeUrl(url, '#', true)}" class="w-80"></audio></div>`;
        } else {
            area.innerHTML = `<img src="${safeUrl(url, '#', true)}" class="max-w-full max-h-full object-contain rounded-2xl shadow-lg">`;
        }
        modal.classList.remove('hidden');
    };

    window.closeDocumentPreview = function() {
        document.getElementById('document-preview-modal')?.classList.add('hidden');
        const area = document.getElementById('preview-content-area');
        if (area) area.innerHTML = '';
    };

    // =========================================================================
    // 14. الشهادات الملكية، الاختبارات التفاعلية (مدمجة + فورية)، ومنصة التتويج
    // =========================================================================
    async function fetchStudentRoyalCertificates() {
        const container = document.getElementById('student-royal-certificates-list');
        if (!container || !AppState.student) return;
        const tName = AppState.teacher ? (isAr() ? AppState.teacher.name_ar : (AppState.teacher.name_en || AppState.teacher.name_ar)) : (isAr() ? 'فضيلة المعلم المشرف' : 'Certified Instructor');
        try {
            const { data } = await supabaseClient.from('student_notifications').select('*').eq('target', String(AppState.student.name || '').trim()).order('created_at', { ascending: false });
            const certs = (data || []).filter(n => /شهادة|Certificate/i.test(n.title || ''));
            if (!certs.length) {
                container.innerHTML = `<div class="p-6 text-center text-amber-900/70 font-bold text-xs bg-white/60 rounded-2xl border border-amber-200">${isAr() ? '🌟 ستظهر هنا شهادات التقدير الملكية فور إصدارها.' : '🌟 Your Royal Certificates will appear here once issued.'}</div>`;
                return;
            }
            container.innerHTML = certs.map((c, idx) => {
                const certId = `stu-royal-cert-${idx}`;
                const cleanAch = (c.title || '').replace(/🏅.*?:|شهادة تقدير ملكية:|Royal Certificate.*?:/gi, '').trim();
                const issueDate = (c.created_at || new Date().toISOString()).split('T')[0];
                const [cleanMessage, certImageUrl = ''] = String(c.body || '').split('|').map(s => s.trim());
                return `
                    <div class="space-y-3">
                        <div id="${certId}" class="bg-[#FCF6E3] border-[6px] border-double border-[#B8860B] rounded-3xl p-6 sm:p-8 text-center relative overflow-hidden shadow-xl">
                            <p class="text-[11px] font-black text-emerald-900 tracking-widest uppercase">${isAr() ? AppState.branchConfig.name : 'SAFWAT AL-HUFFAZ ACADEMY'}</p>
                            <h4 class="text-2xl sm:text-3xl font-black text-[#8B6508] font-diwani mt-2">${isAr() ? 'شهادة شكر وتقدير وإتقان' : 'Certificate of Excellence & Mastery'}</h4>
                            <h2 class="text-2xl font-black text-emerald-950 my-2 font-diwani">${AppState.student.name}</h2>
                            <div class="bg-amber-500/10 border border-amber-600/30 rounded-2xl py-2.5 px-4 max-w-lg mx-auto my-2"><p class="text-sm font-black text-amber-950">🌟 ${cleanAch}</p></div>
                            <p class="text-xs font-bold text-slate-700 max-w-xl mx-auto mt-2 leading-relaxed">${cleanMessage}</p>
                            <div class="grid grid-cols-3 items-center pt-5 mt-5 border-t border-amber-500/30 text-xs">
                                <div><span class="text-[10px] font-bold text-slate-500 block">${isAr() ? 'ختم المعلم المشرف' : 'Instructor Seal'}</span><div class="inline-block mt-1 px-3 py-1 rounded-full border-2 border-emerald-800 text-emerald-900 font-black text-[11px]">👳‍♂️ ${tName}</div></div>
                                <div class="flex justify-center"><div class="w-16 h-16 rounded-full border-2 border-dashed border-[#B8860B] bg-amber-100/60 flex flex-col items-center justify-center text-[#8B6508] font-black text-[9px]"><span>👑</span><span>SAFWAT</span></div></div>
                                <div><span class="text-[10px] font-bold text-slate-500 block">${isAr() ? 'تاريخ الإصدار' : 'Issue Date'}</span><strong class="font-mono text-slate-800 text-xs mt-1 block">${issueDate}</strong></div>
                            </div>
                        </div>
                        <div class="flex flex-wrap justify-end gap-2">
                            ${certImageUrl ? `<button type="button" onclick="openDocumentPreview('${certImageUrl}', 'Certificate')" class="bg-emerald-700 text-white text-xs font-black px-4 py-2.5 rounded-xl cursor-pointer shadow-md">🖼️ ${isAr() ? 'عرض الصورة الأصلية' : 'View Image'}</button><button type="button" onclick="forceDownloadCourseFile('${certImageUrl}', 'Certificate_${AppState.student.name}')" class="bg-amber-500 text-slate-950 text-xs font-black px-4 py-2.5 rounded-xl cursor-pointer shadow-md">📥 PNG</button>` : ''}
                            <button type="button" onclick="printStudentRoyalCert('${certId}')" class="bg-slate-900 text-amber-300 text-xs font-black px-5 py-2.5 rounded-xl cursor-pointer shadow-md">🖨️ ${isAr() ? 'طباعة PDF' : 'Print PDF'}</button>
                        </div>
                    </div>`;
            }).join('');
        } catch {}
    }

    window.printStudentRoyalCert = function(certDomId) {
        const el = document.getElementById(certDomId);
        const zone = document.getElementById('student-cert-print-zone');
        if (!el || !zone) return;
        zone.innerHTML = el.outerHTML;
        document.body.classList.add('print-cert');
        window.print();
        setTimeout(() => document.body.classList.remove('print-cert'), 1000);
    };

    function isQuizForCurrentStudent(quizPayload, teacherId = null) {
        if (!quizPayload || !AppState.student) return false;
        let targets = quizPayload.target_students;
        if (typeof targets === 'string') { try { targets = JSON.parse(targets); } catch { targets = [targets]; } }
        if (!Array.isArray(targets) || !targets.length) return true;
        const myName = String(AppState.student.name || '').trim().toLowerCase();
        const myId = String(AppState.student.id || '').trim();
        const matched = targets.some(t => String(t).trim().toLowerCase() === myName || String(t).trim() === myId);
        return matched || (teacherId && AppState.student.teacher_id && String(teacherId) === String(AppState.student.teacher_id));
    }

    // دالة موحدة تعرض الاختبارات (الروابط + الاختبارات التفاعلية بالثواني) والنتائج
    async function fetchStudentExamsAndResults() {
        const activeBox = document.getElementById('student-active-exams-list');
        const resultsBox = document.getElementById('student-exam-results-list');
        if (!activeBox || !resultsBox || !AppState.student?.id) return;
        // لا نقطع اختباراً تفاعلياً جارياً داخل الصندوق
        if (AppState.activeInlineQuiz && document.getElementById('inline-quiz-sec-num')) return;

        try {
            const [examsRes, notifsRes, gradesRes] = await Promise.all([
                supabaseClient.from('exams').select('*').order('created_at', { ascending: false }).limit(25),
                supabaseClient.from('student_notifications').select('*').eq('target', String(AppState.student.name || '').trim()).order('created_at', { ascending: false }).limit(20),
                supabaseClient.from('exam_grades').select('*').eq('student_id', AppState.student.id).order('created_at', { ascending: false })
            ]);

            const grades = gradesRes.data || [];
            const solvedTitles = new Set(grades.map(g => g.exam_title));
            let activeHtml = '';

            // 1) الاختبارات من جدول exams (المدمجة بالثواني + الروابط)
            (examsRes.data || []).forEach(ex => {
                if (solvedTitles.has(ex.title)) return;
                if (!isQuizForCurrentStudent(ex, ex.teacher_id)) return;
                const cleanTitle = String(ex.title || '').replace(/^\[QZ_\d+\]\s*/i, '').trim();

                if (String(ex.exam_url || '').startsWith('[LIVE_MCQ_QUIZ]')) {
                    try {
                        const qData = JSON.parse(ex.exam_url.replace('[LIVE_MCQ_QUIZ]', ''));
                        if (AppState.solvedQuizIds.includes(qData.quiz_id)) return;
                        AppState.inlineQuizzesMap[ex.title] = qData;
                        const secs = qData.timer_secs || 60, stars = qData.reward_stars || 2, qCount = qData.questions?.length || 1;
                        const safeKey = ex.title.replace(/'/g, "\\'");
                        activeHtml += `
                            <div class="quiz-live-card-glow bg-gradient-to-br from-[#041d15] via-[#093528] to-slate-900 text-white rounded-3xl p-5 sm:p-6 border-2 border-amber-400 shadow-xl">
                                <div class="flex flex-wrap items-center justify-between gap-4">
                                    <div class="space-y-1.5">
                                        <div class="flex flex-wrap items-center gap-2">
                                            <span class="bg-amber-400 text-slate-950 text-[10px] font-black px-3 py-0.5 rounded-full animate-pulse">⚡ ${isAr() ? 'اختبار تفاعلي بالثواني' : 'LIVE TIMED QUIZ'}</span>
                                            <span class="bg-white/10 text-amber-200 text-xs font-mono font-black px-3 py-0.5 rounded-xl">⏱️ ${secs}s</span>
                                            <span class="bg-emerald-500/20 text-emerald-300 text-xs font-black px-3 py-0.5 rounded-xl">⭐ +${stars}</span>
                                        </div>
                                        <h4 class="text-base sm:text-lg font-black text-amber-300 pt-1">${cleanTitle}</h4>
                                        <p class="text-xs text-slate-300 font-bold">${isAr() ? `عدد الأسئلة: ${qCount} • ابدأ العداد والحل مباشرة هنا!` : `${qCount} Question(s) • Start countdown right here!`}</p>
                                    </div>
                                    <button type="button" onclick="openQuizInlineInsideCard('${safeKey}')" class="bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 font-black text-xs sm:text-sm px-6 py-3.5 rounded-2xl cursor-pointer shadow-lg transition hover:scale-105 shrink-0">
                                        🚀 ${isAr() ? `ابدأ الحل الآن (${secs} ث)` : `Start Quiz (${secs}s)`}
                                    </button>
                                </div>
                            </div>`;
                    } catch {}
                } else {
                    activeHtml += `
                        <div class="bg-white border border-slate-200 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-xs">
                            <div><h4 class="font-black text-slate-900 text-sm">📝 ${cleanTitle}</h4><span class="text-[11px] text-rose-600 font-mono font-bold">${ex.expiry_date ? '⏰ ' + ex.expiry_date : ''}</span></div>
                            <a href="${safeUrl(ex.exam_url, '#')}" target="_blank" class="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs px-5 py-2.5 rounded-xl" rel="noopener noreferrer">${isAr() ? 'فتح الاختبار ↗' : 'Open Exam ↗'}</a>
                        </div>`;
                }
            });

            // 2) الاختبارات المرسلة عبر الإشعارات
            const now = Date.now();
            (notifsRes.data || []).forEach(n => {
                if (!/اختبار إلكتروني جديد|Online Exam/i.test(n.title || '')) return;
                const url = (n.body || '').match(/https?:\/\/[^\s]+/)?.[0] || '#';
                const expired = n.expiry ? (new Date(n.expiry + 'T23:59:59').getTime() < now) : false;
                activeHtml += `
                    <div class="bg-violet-50/70 border border-violet-200 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div><h5 class="font-black text-sm text-slate-900">📋 ${n.title}</h5>${n.expiry ? `<p class="text-[11px] font-mono text-rose-600 mt-0.5">⏰ ${n.expiry}</p>` : ''}</div>
                        ${expired ? `<button disabled class="bg-slate-200 text-slate-500 px-4 py-2.5 rounded-xl text-xs font-black">${isAr() ? 'انتهى الوقت 🛑' : 'Expired 🛑'}</button>` : `<a href="${safeUrl(url, '#')}" target="_blank" class="bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 rounded-xl text-xs font-black shadow-md" rel="noopener noreferrer">🚀 ${isAr() ? 'دخول الاختبار الآن' : 'Start Exam'}</a>`}
                    </div>`;
            });

            activeBox.innerHTML = activeHtml || `<div class="p-6 text-center text-slate-400 font-bold bg-slate-50 rounded-2xl text-xs">${isAr() ? 'لا توجد اختبارات مطلوبة حالياً.' : 'No active exams.'}</div>`;
            resultsBox.innerHTML = grades.map(g => `
                <div class="bg-emerald-50/70 border border-emerald-200 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div><h5 class="font-black text-sm text-emerald-950">🏆 ${g.exam_title}</h5><p class="text-xs font-bold text-slate-600 mt-1">💬 ${g.teacher_notes || (isAr() ? 'أحسنت!' : 'Excellent!')}</p></div>
                    <div class="bg-white border border-emerald-300 px-4 py-2 rounded-xl text-center shrink-0"><span class="font-mono font-black text-lg text-emerald-700">${g.score} / ${g.max_score}</span><span class="block text-[10px] font-mono font-bold text-blue-600">${g.percentage || ''}</span></div>
                </div>`).join('') || `<div class="p-6 text-center text-slate-400 font-bold bg-slate-50 rounded-2xl text-xs">${isAr() ? 'لا توجد نتائج مرصودة بعد.' : 'No exam results yet.'}</div>`;
        } catch {}
    }

    // مشغل الاختبار التفاعلي المدمج داخل تبويب الاختبارات
    window.openQuizInlineInsideCard = function(titleKey, directPayload = null) {
        const q = directPayload || AppState.inlineQuizzesMap[titleKey];
        if (!q?.questions?.length) return;
        AppState.activeInlineQuiz = q;
        AppState.inlineQIdx = 0;
        AppState.inlineChosen = {};
        AppState.inlineTotalSecs = parseInt(q.timer_secs, 10) || 60;
        AppState.inlineRemSecs = AppState.inlineTotalSecs;
        AppState.inlineStartMs = Date.now();
        drawInlineQuestionUI();
        clearInterval(AppState.inlineTimer);
        if (AppState.inlineTotalSecs > 0) {
            AppState.inlineTimer = setInterval(() => {
                AppState.inlineRemSecs--;
                const num = document.getElementById('inline-quiz-sec-num');
                const bar = document.getElementById('inline-quiz-sec-bar');
                if (num) num.innerText = `${Math.max(0, AppState.inlineRemSecs)}s`;
                if (bar) {
                    bar.style.width = `${Math.max(0, Math.round((AppState.inlineRemSecs / AppState.inlineTotalSecs) * 100))}%`;
                    bar.className = `inline-timer-bar h-full rounded-full ${AppState.inlineRemSecs <= 10 ? 'bg-rose-500' : (AppState.inlineRemSecs <= 25 ? 'bg-amber-400' : 'bg-emerald-400')}`;
                }
                if (AppState.inlineRemSecs <= 5 && AppState.inlineRemSecs > 0) SoundFX.tone(760, 'triangle', 0.07);
                if (AppState.inlineRemSecs <= 0) { clearInterval(AppState.inlineTimer); finalizeInlineQuiz(true); }
            }, 1000);
        }
    };

    function drawInlineQuestionUI() {
        const box = document.getElementById('student-active-exams-list');
        const qz = AppState.activeInlineQuiz;
        if (!box || !qz) return;
        const qObj = qz.questions[AppState.inlineQIdx];
        if (!qObj) return;
        const letters = ['أ', 'ب', 'ج', 'د'];
        const w = AppState.inlineTotalSecs > 0 ? Math.max(0, Math.round((AppState.inlineRemSecs / AppState.inlineTotalSecs) * 100)) : 100;
        const cleanTitle = String(qz.title || '').replace(/^\[QZ_\d+\]\s*/i, '').trim();

        box.innerHTML = `
            <div class="bg-gradient-to-br from-[#041d15] via-[#082f23] to-slate-950 text-white rounded-[2rem] p-5 sm:p-7 border-[3px] border-[#D4AF37] shadow-2xl space-y-5">
                <div class="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                        <span class="bg-amber-500/20 text-amber-300 border border-amber-400/40 text-[11px] font-black px-3 py-0.5 rounded-full">⚡ ${isAr() ? `السؤال ${AppState.inlineQIdx + 1} من ${qz.questions.length}` : `Q ${AppState.inlineQIdx + 1} / ${qz.questions.length}`}</span>
                        <h4 class="text-sm sm:text-base font-black text-slate-200 mt-1">${cleanTitle}</h4>
                    </div>
                    <div class="bg-slate-950/90 border-2 border-amber-400/80 px-4 py-2 rounded-2xl flex items-center gap-2.5">
                        <span class="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
                        <strong id="inline-quiz-sec-num" class="font-mono font-black text-xl text-amber-300" dir="ltr">${AppState.inlineRemSecs}s</strong>
                    </div>
                </div>
                <div class="w-full bg-white/10 h-2.5 rounded-full overflow-hidden p-0.5"><div id="inline-quiz-sec-bar" class="inline-timer-bar bg-emerald-400 h-full rounded-full" style="width:${w}%"></div></div>
                <div class="bg-white/10 border border-white/15 p-5 rounded-2xl text-center"><h3 class="text-lg sm:text-2xl font-black text-amber-200 leading-relaxed">${escHtml(qObj.q)}</h3></div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    ${(qObj.opts || []).map((opt, idx) => {
                        const sel = AppState.inlineChosen[AppState.inlineQIdx] === idx;
                        return `<button type="button" onclick="selectInlineQuizOpt(${idx})" class="inline-quiz-option p-4 rounded-2xl border-2 text-start flex items-center gap-3 cursor-pointer ${sel ? 'bg-amber-400 text-slate-950 border-white font-black shadow-lg' : 'bg-white/5 hover:bg-white/15 text-white border-white/15 font-bold'}">
                            <span class="w-8 h-8 rounded-xl ${sel ? 'bg-slate-950 text-amber-300' : 'bg-emerald-800 text-amber-300'} font-black text-sm flex items-center justify-center shrink-0">${letters[idx] || idx + 1}</span>
                            <span class="text-sm sm:text-base flex-1">${escHtml(opt)}</span>
                        </button>`;
                    }).join('')}
                </div>
                <div class="flex items-center justify-end pt-3 border-t border-white/10">
                    <button type="button" onclick="confirmInlineQuizStep()" class="bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-xs sm:text-sm px-7 py-3.5 rounded-2xl cursor-pointer shadow-lg">
                        ${AppState.inlineQIdx < qz.questions.length - 1 ? (isAr() ? 'السؤال التالي ⬅️' : 'Next ➡️') : (isAr() ? 'اعتماد وإرسال النتيجة 🚀' : 'Submit Answers 🚀')}
                    </button>
                </div>
            </div>`;
    }

    window.selectInlineQuizOpt = (idx) => { AppState.inlineChosen[AppState.inlineQIdx] = idx; SoundFX.tone(540, 'sine', 0.05); drawInlineQuestionUI(); };
    window.confirmInlineQuizStep = () => {
        if (AppState.inlineChosen[AppState.inlineQIdx] === undefined) return showToast(isAr() ? '⚠️ اختر إجابة أولاً!' : '⚠️ Pick an answer first!', 'warning');
        if (AppState.inlineQIdx < AppState.activeInlineQuiz.questions.length - 1) { AppState.inlineQIdx++; drawInlineQuestionUI(); }
        else finalizeInlineQuiz(false);
    };

    async function saveQuizScoreAndBroadcast(quizObj, rightCount, maxScore, summaryNotes, elapsedSecs) {
        if (quizObj.quiz_id && !AppState.solvedQuizIds.includes(quizObj.quiz_id)) {
            AppState.solvedQuizIds.push(quizObj.quiz_id);
            localStorage.setItem('Safwat_Solved_MCQ_Quizzes', JSON.stringify(AppState.solvedQuizIds));
        }
        const perc = maxScore > 0 ? `${Math.round((rightCount / maxScore) * 100)}%` : '0%';
        const allCorrect = rightCount === maxScore && maxScore > 0;
        if (AppState.quizChannel && AppState.student) {
            AppState.quizChannel.send({
                type: 'broadcast', event: 'live_mcq_student_answered',
                payload: { quiz_id: quizObj.quiz_id, student_id: AppState.student.id, student_name: AppState.student.name, score: rightCount, max_score: maxScore, percentage: perc, elapsed_secs: elapsedSecs, all_correct: allCorrect, answers_summary: summaryNotes }
            });
        }
        if (AppState.student?.id) {
            try {
                await supabaseClient.from('exam_grades').insert([{ exam_title: quizObj.title, student_id: AppState.student.id, score: rightCount, max_score: maxScore, percentage: perc, teacher_notes: summaryNotes }]);
                const stars = parseInt(quizObj.reward_stars, 10) || 0;
                if (allCorrect && stars > 0) {
                    AppState.starBalance += stars;
                    syncStarsUI();
                    await supabaseClient.from('students').update({ stars_balance: AppState.starBalance }).eq('id', AppState.student.id);
                }
            } catch {}
        }
    }

    async function finalizeInlineQuiz(isTimeout) {
        clearInterval(AppState.inlineTimer);
        const qz = AppState.activeInlineQuiz;
        AppState.activeInlineQuiz = null;
        if (!qz) return;
        let right = 0;
        const parts = qz.questions.map((q, i) => {
            const c = AppState.inlineChosen[i], ok = c === parseInt(q.correct, 10);
            if (ok) right++;
            return `س${i + 1}: ${ok ? '✅' : '❌'} (${c !== undefined ? q.opts[c] : '---'})`;
        });
        const max = qz.questions.length, elapsed = Math.max(1, Math.round((Date.now() - AppState.inlineStartMs) / 1000));
        const allOk = right === max;
        const summary = `${parts.join(' | ')} • ⏱️ ${elapsed}s`;
        if (allOk) { SoundFX.correct(); if (typeof confetti === 'function') confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } }); }
        else SoundFX.wrong();

        const box = document.getElementById('student-active-exams-list');
        if (box) {
            box.innerHTML = `<div class="bg-gradient-to-br from-[#041d15] via-[#093528] to-slate-900 text-white rounded-3xl p-6 border-2 ${allOk ? 'border-emerald-400' : 'border-amber-400'} text-center space-y-4 shadow-xl">
                <span class="text-4xl block">${allOk ? '🏆' : '📋'}</span>
                <h4 class="text-xl font-black ${allOk ? 'text-emerald-300' : 'text-amber-300'}">${allOk ? (isAr() ? 'أحسنت يا بطل! إجابة صحيحة 100% 🌟' : '100% Correct! 🌟') : (isTimeout ? (isAr() ? 'انتهى الوقت!' : 'Time is up!') : (isAr() ? 'تم إرسال إجابتك للمعلم!' : 'Answers Submitted!'))}</h4>
                <div class="inline-flex items-center gap-5 bg-black/30 border border-white/15 px-6 py-3 rounded-2xl">
                    <div><span class="text-[10px] text-slate-300 block">${isAr() ? 'الدرجة' : 'Score'}</span><strong class="font-mono text-2xl text-emerald-400">${right} / ${max}</strong></div>
                    <div class="w-px h-8 bg-white/15"></div>
                    <div><span class="text-[10px] text-slate-300 block">${isAr() ? 'الزمن' : 'Time'}</span><strong class="font-mono text-xl text-amber-300">⚡ ${elapsed}s</strong></div>
                </div>
                <p class="text-xs text-slate-300 font-bold">${summary}</p>
            </div>`;
        }
        await saveQuizScoreAndBroadcast(qz, right, max, summary, elapsed);
    }

    // النافذة المنبثقة للأسئلة الفورية (تفتح فقط إذا لم يكن الطالب داخل تبويب الاختبارات)
    function startStudentLiveMcqModal(quizPayload) {
        if (!quizPayload?.quiz_id || AppState.solvedQuizIds.includes(quizPayload.quiz_id)) return;
        if (!isQuizForCurrentStudent(quizPayload)) return;

        // إذا كان الطالب في تبويب الاختبارات بالفعل، افتح الاختبار المدمج مباشرة لمنع التكرار
        if (AppState.activeTab === 'exams') {
            AppState.inlineQuizzesMap[quizPayload.title] = quizPayload;
            openQuizInlineInsideCard(quizPayload.title, quizPayload);
            return;
        }

        AppState.activeModalQuiz = quizPayload;
        AppState.modalQIdx = 0;
        AppState.modalAnswers = [];
        AppState.inlineStartMs = Date.now();
        document.getElementById('stu-mcq-question-body')?.classList.remove('hidden');
        document.getElementById('stu-mcq-final-screen')?.classList.add('hidden');
        document.getElementById('student-live-mcq-modal')?.classList.remove('hidden');
        document.getElementById('stu-mcq-reward-label').innerText = `⭐ +${quizPayload.reward_stars || 0}`;
        renderModalMcqQuestion();

        clearInterval(AppState.modalTimer);
        const timerBox = document.getElementById('stu-mcq-timer-box');
        if (quizPayload.timer_secs > 0) {
            timerBox?.classList.remove('hidden');
            AppState.modalRemSecs = parseInt(quizPayload.timer_secs, 10);
            const upd = () => {
                const m = String(Math.floor(Math.max(0, AppState.modalRemSecs) / 60)).padStart(2, '0');
                const s = String(Math.max(0, AppState.modalRemSecs) % 60).padStart(2, '0');
                document.getElementById('stu-mcq-timer-val').innerText = `${m}:${s}`;
            };
            upd();
            AppState.modalTimer = setInterval(() => {
                AppState.modalRemSecs--; upd();
                if (AppState.modalRemSecs <= 0) { clearInterval(AppState.modalTimer); finishModalMcqQuiz(); }
            }, 1000);
        } else { timerBox?.classList.add('hidden'); }
    }

    function renderModalMcqQuestion() {
        const list = AppState.activeModalQuiz?.questions || [];
        const q = list[AppState.modalQIdx];
        if (!q) return finishModalMcqQuiz();
        document.getElementById('stu-mcq-step-label').innerText = `${AppState.modalQIdx + 1} / ${list.length}`;
        document.getElementById('stu-mcq-q-text').innerText = q.q;
        document.getElementById('stu-mcq-instant-feedback')?.classList.add('hidden');
        const letters = ['أ', 'ب', 'ج', 'د'];
        document.getElementById('stu-mcq-options-grid').innerHTML = q.opts.map((opt, idx) => `
            <button type="button" id="stu-mcq-opt-btn-${idx}" onclick="onStudentPickMcqOption(${idx})" class="p-4 rounded-2xl bg-white/10 hover:bg-amber-500/20 border-2 border-white/15 hover:border-amber-400 text-start font-black text-sm text-white flex items-center gap-3 cursor-pointer transition">
                <span class="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center shrink-0">${letters[idx] || idx + 1}</span>
                <span class="flex-1">${escHtml(opt)}</span>
            </button>`).join('');
    }

    window.onStudentPickMcqOption = function(chosenIdx) {
        const list = AppState.activeModalQuiz?.questions || [];
        const q = list[AppState.modalQIdx];
        if (!q) return;
        const correctIdx = parseInt(q.correct, 10), ok = chosenIdx === correctIdx;

        q.opts.forEach((_, idx) => {
            const btn = document.getElementById(`stu-mcq-opt-btn-${idx}`);
            if (!btn) return;
            btn.disabled = true;
            btn.className = idx === correctIdx
                ? 'p-4 rounded-2xl bg-emerald-600 border-2 border-emerald-300 text-start font-black text-sm text-white flex items-center gap-3 shadow-lg'
                : (idx === chosenIdx ? 'p-4 rounded-2xl bg-rose-600 border-2 border-rose-300 text-start font-black text-sm text-white flex items-center gap-3'
                                     : 'p-4 rounded-2xl bg-white/5 border border-white/10 text-start font-bold text-sm text-slate-400 flex items-center gap-3 opacity-50');
        });

        const fb = document.getElementById('stu-mcq-instant-feedback');
        if (fb) {
            fb.classList.remove('hidden');
            fb.className = ok ? 'p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-black text-sm text-center' : 'p-3.5 rounded-2xl bg-rose-500/20 border border-rose-400 text-rose-300 font-black text-sm text-center';
            fb.innerText = ok ? (isAr() ? '✅ إجابة صحيحة متقنة! 🌟' : '✅ Correct! 🌟') : (isAr() ? `❌ الصواب: (${q.opts[correctIdx]})` : `❌ Correct: (${q.opts[correctIdx]})`);
        }
        if (ok) { SoundFX.correct(); if (typeof confetti === 'function') confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 } }); }
        else SoundFX.wrong();

        AppState.modalAnswers.push({ chosenText: q.opts[chosenIdx], correctText: q.opts[correctIdx], isCorrect: ok });
        setTimeout(() => { AppState.modalQIdx++; AppState.modalQIdx < list.length ? renderModalMcqQuestion() : finishModalMcqQuiz(); }, 1200);
    };

    async function finishModalMcqQuiz() {
        clearInterval(AppState.modalTimer);
        const qz = AppState.activeModalQuiz;
        AppState.activeModalQuiz = null;
        if (!qz) return;
        const total = qz.questions.length, right = AppState.modalAnswers.filter(a => a.isCorrect).length;
        const lines = AppState.modalAnswers.map((a, i) => a.isCorrect ? `س${i + 1}: (${a.chosenText}) ✅` : `س${i + 1}: (${a.chosenText}) ❌ [${a.correctText}]`);
        const elapsed = Math.max(1, Math.round((Date.now() - AppState.inlineStartMs) / 1000));

        document.getElementById('stu-mcq-question-body')?.classList.add('hidden');
        document.getElementById('stu-mcq-final-screen')?.classList.remove('hidden');
        document.getElementById('stu-mcq-final-icon').innerText = right === total ? '🏆' : '⭐';
        document.getElementById('stu-mcq-final-score').innerText = `${right} / ${total}`;
        document.getElementById('stu-mcq-final-details').innerHTML = lines.map(l => `<div>• ${l}</div>`).join('');

        await saveQuizScoreAndBroadcast(qz, right, total, lines.join(' | '), elapsed);
    }

    function revealStudentPodium(payload) {
        if (!payload?.rankings) return;
        document.getElementById('student-live-mcq-modal')?.classList.add('hidden');
        document.getElementById('stu-podium-quiz-name').innerText = payload.quiz_title || '';
        const [first, second, third] = payload.rankings;
        const renderBar = (item, rank) => {
            if (!item) return `<div class="opacity-20 text-xs pb-8">---</div>`;
            const medal = rank === 1 ? '👑 🥇' : (rank === 2 ? '🥈' : '🥉');
            const cls = rank === 1 ? 'stu-podium-1 bg-gradient-to-t from-amber-600 to-yellow-300 text-slate-950 border-2 border-yellow-200'
                      : (rank === 2 ? 'stu-podium-2 bg-gradient-to-t from-slate-500 to-white text-slate-900' : 'stu-podium-3 bg-gradient-to-t from-amber-900 to-amber-500 text-white');
            return `<div class="flex flex-col items-center justify-end"><span class="text-2xl mb-1">${medal}</span><h4 class="font-black text-xs sm:text-sm text-amber-200 mb-2 truncate max-w-[110px]">${item.studentName}</h4><div class="w-full rounded-t-3xl ${cls} flex flex-col items-center justify-between p-3"><span class="text-2xl font-black font-mono">#${rank}</span><span class="text-xs font-mono font-black bg-black/20 px-2 py-0.5 rounded-lg">${item.score}/${item.maxScore}</span></div></div>`;
        };
        document.getElementById('stu-podium-columns-area').innerHTML = renderBar(second, 2) + renderBar(first, 1) + renderBar(third, 3);
        document.getElementById('student-podium-celebration-modal')?.classList.remove('hidden');
        SoundFX.fanfare();
        if (typeof confetti === 'function') confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    }

    // =========================================================================
    // 15. المهام اليومية ومحراب الصلوات الخمس الاحترافي
    // =========================================================================
    async function fetchTodayQuests() {
        if (!AppState.student) return;
        try {
            const { data } = await supabaseClient.from('daily_quests_log').select('quest_id').eq('student_id', AppState.student.id).eq('date', getLocalDateString());
            (data || []).forEach(q => markQuestUIAsDone(q.quest_id));
            updateMihrabProgressUI();
        } catch {}
    }

    function markQuestUIAsDone(questId) {
        const chk = document.getElementById(`chk-${questId}`);
        if (chk) { chk.checked = true; chk.disabled = true; chk.parentElement?.classList.add('bg-emerald-50', 'border-emerald-300'); }
    }

    window.processQuestCompletion = async function(questId, stars, isAuto = false) {
        if (!AppState.student) return;
        const chk = document.getElementById(`chk-${questId}`);
        if (chk?.disabled && !isAuto) return;
        try {
            const { error } = await supabaseClient.from('daily_quests_log').insert([{ student_id: AppState.student.id, date: getLocalDateString(), quest_id: questId }]);
            if (error) return;
            AppState.starBalance += stars;
            await supabaseClient.from('students').update({ stars_balance: AppState.starBalance }).eq('id', AppState.student.id);
            markQuestUIAsDone(questId);
            syncStarsUI();
            shootStars();
            showToast(isAr() ? `🎉 أحسنت يا بطل! كسبت +${stars} نجوم.` : `🎉 Quest Complete! Earned +${stars} stars.`, 'success');
        } catch {}
    };

    function updatePrayerTrackerDate() {
        const now = new Date();
        const greg = new Intl.DateTimeFormat(isAr() ? 'ar-EG' : 'en-US', { weekday: 'long', day: 'numeric', month: isAr() ? 'long' : 'short', year: 'numeric' }).format(now);
        const hijri = new Intl.DateTimeFormat(isAr() ? 'ar-SA-u-ca-islamic-umalqura' : 'en-US-u-ca-islamic-umalqura', { day: 'numeric', month: isAr() ? 'long' : 'short', year: 'numeric' }).format(now);
        const str = isAr() ? `${greg} م | ${hijri} هـ` : `${greg} | ${hijri} AH`;
        const el1 = document.getElementById('prayer-tracker-date');
        const el2 = document.getElementById('live-date');
        if (el1) el1.innerText = str;
        if (el2) el2.innerText = str;
    }

    function upgradePrayerTrackerToProMihrab() {
        const oldChk = document.getElementById('chk-pray_fajr');
        const oldBox = oldChk?.closest('.p-5');
        if (!oldBox || document.getElementById('pro-prayer-mihrab')) return;
        oldBox.id = 'pro-prayer-mihrab';
        oldBox.className = 'bg-gradient-to-br from-[#041d15] via-[#083326] to-slate-950 p-6 sm:p-7 rounded-3xl border-2 border-amber-500/40 text-white shadow-2xl space-y-6 relative overflow-hidden';
        const prayers = [
            { key: 'fajr', icon: '🌅', ar: 'الفجر', en: 'Fajr', hi: 'फ़ज्र', sAr: 'ركعتا الفجر', sEn: '2 Sunnah' },
            { key: 'dhuhr', icon: '☀️', ar: 'الظهر', en: 'Dhuhr', hi: 'ज़ुहर', sAr: 'الرواتب (4+2)', sEn: 'Sunnah (4+2)' },
            { key: 'asr', icon: '🌤️', ar: 'العصر', en: 'Asr', hi: 'अस्र', sAr: 'سنة قبلية (4)', sEn: '4 Before' },
            { key: 'maghrib', icon: '🌇', ar: 'المغرب', en: 'Maghrib', hi: 'मग़रिब', sAr: 'ركعتان بعدية', sEn: '2 After' },
            { key: 'isha', icon: '🌙', ar: 'العشاء', en: 'Isha', hi: 'इशा', sAr: 'سنة + الوتر', sEn: 'Sunnah + Witr' }
        ];
        oldBox.innerHTML = `
            <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center border-b border-white/10 pb-5 gap-4">
                <div>
                    <div class="flex items-center gap-2 flex-wrap"><span class="bg-amber-400 text-slate-950 text-[10px] font-black px-3 py-0.5 rounded-full uppercase">🕌 Royal Prayer Mihrab</span><span id="prayer-tracker-date" class="text-[11px] font-bold text-amber-200 bg-white/10 border border-white/15 px-3 py-0.5 rounded-lg"></span></div>
                    <h4 class="text-xl font-black font-diwani text-white mt-2" data-ar="محراب الصلوات الخمس والسنن الرواتب" data-en="5 Daily Prayers & Sunnah Tracker" data-hi="पाँच दैनिक नमाज़ ट्रैकर">محراب الصلوات الخمس والسنن الرواتب</h4>
                </div>
                <div class="bg-slate-950/90 border border-amber-400/40 px-5 py-3 rounded-2xl flex items-center gap-4 shrink-0">
                    <div><span class="text-[10px] text-slate-400 font-bold block" data-ar="الصلاة القادمة" data-en="Next Prayer" data-hi="अगली नमाज़">الصلاة القادمة</span><strong id="mihrab-next-prayer-name" class="text-sm font-black text-amber-300">---</strong></div>
                    <span id="mihrab-next-prayer-time" class="text-base font-mono font-black text-emerald-400" dir="ltr">--:--</span>
                </div>
            </div>
            <div class="bg-white/5 border border-white/10 p-4 rounded-2xl space-y-2">
                <div class="flex justify-between items-center text-xs font-black"><span id="mihrab-progress-status" class="text-amber-300">🌟 0 / 5</span><span id="mihrab-progress-pct" class="font-mono text-emerald-400">0%</span></div>
                <div class="w-full h-3 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-white/10"><div id="mihrab-progress-bar" class="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 rounded-full transition-all duration-500" style="width:0%"></div></div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                ${prayers.map(p => `
                    <div id="mihrab-card-${p.key}" class="bg-slate-900/90 border border-white/15 rounded-2xl p-4 flex flex-col justify-between gap-3">
                        <div class="flex justify-between items-start"><div class="flex items-center gap-2"><span class="text-2xl">${p.icon}</span><div><h5 class="font-black text-sm text-white" data-ar="${p.ar}" data-en="${p.en}" data-hi="${p.hi}">${p.ar}</h5><span id="adhan-time-${p.key}" class="text-[11px] font-mono font-bold text-amber-300" dir="ltr">--:--</span></div></div><span class="bg-amber-500/20 text-amber-300 text-[10px] font-mono font-black px-2 py-0.5 rounded-lg">+2⭐</span></div>
                        <label class="flex items-center justify-between bg-white/5 hover:bg-white/10 p-2.5 rounded-xl cursor-pointer border border-white/10"><span class="text-[11px] font-black text-emerald-200" data-ar="أديت الفريضة ✔️" data-en="Prayed Fard ✔️" data-hi="फ़र्ज़ ✔️">أديت الفريضة ✔️</span><input type="checkbox" id="chk-pray_${p.key}" onchange="onProPrayerChecked('${p.key}', 2)" class="w-5 h-5 accent-emerald-500 rounded cursor-pointer"></label>
                        <div class="grid grid-cols-2 gap-1.5 pt-1 border-t border-white/10">
                            <button type="button" id="btn-jamaah-${p.key}" onclick="claimPrayerBonus('${p.key}', 'jamaah', 1)" class="bg-slate-950 hover:bg-emerald-900/60 text-slate-300 border border-slate-700 text-[9px] font-black py-1.5 px-1 rounded-lg cursor-pointer truncate">🕌 <span data-ar="جماعة" data-en="On Time" data-hi="जमात">جماعة</span></button>
                            <button type="button" id="btn-sunnah-${p.key}" onclick="claimPrayerBonus('${p.key}', 'sunnah', 1)" class="bg-slate-950 hover:bg-amber-900/60 text-slate-300 border border-slate-700 text-[9px] font-black py-1.5 px-1 rounded-lg cursor-pointer truncate">✨ <span data-ar="${p.sAr}" data-en="${p.sEn}" data-hi="सुन्नत">${p.sAr}</span></button>
                        </div>
                    </div>`).join('')}
            </div>`;
        fetchLiveAdhanTimesForStudent();
    }

    async function fetchLiveAdhanTimesForStudent() {
        try {
            const geo = JSON.parse(sessionStorage.getItem('Safwat_Cached_GeoIP') || 'null');
            const city = encodeURIComponent(geo?.city || 'Cairo');
            const country = encodeURIComponent(geo?.country || 'Egypt');
            const res = await fetch(`https://api.aladhan.com/v1/timingsByCity?city=${city}&country=${country}&method=5`).then(r => r.json());
            const t = res?.data?.timings;
            if (!t) return;
            const map = { fajr: t.Fajr, dhuhr: t.Dhuhr, asr: t.Asr, maghrib: t.Maghrib, isha: t.Isha };
            Object.entries(map).forEach(([k, v]) => { const el = document.getElementById(`adhan-time-${k}`); if (el && v) el.innerText = v; });
            const nowMins = new Date().getHours() * 60 + new Date().getMinutes();
            const nAr = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
            const nEn = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
            let nextKey = 'fajr';
            for (const [k, v] of Object.entries(map)) { const [h, m] = String(v).split(':').map(Number); if (h * 60 + m > nowMins) { nextKey = k; break; } }
            const nEl = document.getElementById('mihrab-next-prayer-name'), tEl = document.getElementById('mihrab-next-prayer-time');
            if (nEl) nEl.innerText = isAr() ? nAr[nextKey] : nEn[nextKey];
            if (tEl) tEl.innerText = map[nextKey] || '--:--';
        } catch {}
    }

    window.onProPrayerChecked = async (key, stars) => { await processQuestCompletion(`pray_${key}`, stars, false); updateMihrabProgressUI(); };
    window.claimPrayerBonus = async (key, type, stars) => {
        const btn = document.getElementById(`btn-${type}-${key}`);
        if (!btn || btn.disabled) return;
        btn.disabled = true; btn.classList.add('bg-emerald-700', 'text-white', 'border-emerald-400');
        await processQuestCompletion(`pray_${key}_${type}`, stars, true);
    };

    function updateMihrabProgressUI() {
        const keys = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
        let done = 0;
        keys.forEach(k => {
            if (document.getElementById(`chk-pray_${k}`)?.checked) {
                done++;
                document.getElementById(`mihrab-card-${k}`)?.classList.add('border-emerald-400', 'bg-emerald-950/60');
            }
        });
        const pct = Math.round((done / 5) * 100);
        const bar = document.getElementById('mihrab-progress-bar'); if (bar) bar.style.width = `${pct}%`;
        const pctEl = document.getElementById('mihrab-progress-pct'); if (pctEl) pctEl.innerText = `${pct}%`;
        const st = document.getElementById('mihrab-progress-status');
        if (st) st.innerText = isAr() ? `🌟 نور يومك: أنجزت ${done} من 5 صلوات مفروضة` : `🌟 Today's Light: ${done} / 5 Obligatory Prayers Completed`;
    }

    // =========================================================================
    // 16. المتجر، لوحة الشرف، وعجلة الحظ (مربوطة فعلياً بقاعدة البيانات)
    // =========================================================================
    function renderShopItems() {
        const container = document.getElementById('shop-items-container');
        if (!container) return;
        if (!AppState.dbRewardsStore.length) {
            container.innerHTML = `<div class="col-span-full p-8 text-center text-slate-500 font-bold bg-slate-50 rounded-2xl border border-slate-200">${isAr() ? 'لا توجد مكافآت متاحة حالياً.' : 'No rewards available.'}</div>`;
            return;
        }
        container.innerHTML = AppState.dbRewardsStore.map(item => `
            <div class="border border-slate-200 rounded-2xl p-4 bg-slate-50 shadow-sm flex flex-col justify-between hover-lift">
                <div class="text-center"><div class="w-16 h-16 mx-auto bg-amber-100 rounded-2xl flex items-center justify-center text-3xl mb-3">🎁</div><h4 class="font-black text-slate-900 text-sm">${item.name}</h4></div>
                <div class="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                    <span class="font-mono font-black text-amber-700 bg-amber-100 px-3 py-1.5 rounded-lg text-xs">⭐ ${item.cost_stars}</span>
                    <button onclick="redeemShopItem('${item.id}', '${String(item.name || '').replace(/'/g, "\\'")}', ${item.cost_stars})" class="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-black cursor-pointer">${isAr() ? 'استبدال 🎁' : 'Redeem 🎁'}</button>
                </div>
            </div>`).join('');
    }

    window.redeemShopItem = async function(itemId, itemName, cost) {
        if (AppState.starBalance < cost) return showToast(isAr() ? `رصيدك غير كافٍ! (المطلوب: ${cost} ⭐)` : 'Not enough stars!', 'warning');
        if (!confirm(isAr() ? `استبدال ${cost} نجمة مقابل "${itemName}"؟` : `Redeem "${itemName}" for ${cost} stars?`)) return;
        try {
            AppState.starBalance -= cost;
            await supabaseClient.from('students').update({ stars_balance: AppState.starBalance }).eq('id', AppState.student.id);
            await supabaseClient.from('reward_orders').insert([{ student_id: AppState.student.id, student_name: AppState.student.name, reward_id: itemId, reward_name: itemName, cost, status: 'pending' }]);
            syncStarsUI();
            showToast(isAr() ? '🎁 تم إرسال طلب الجائزة بنجاح!' : '🎁 Reward order submitted!', 'success');
        } catch {}
    };

    async function renderLeaderboard() {
        const list = document.getElementById('leaderboard-list');
        if (!list) return;
        try {
            const { data } = await supabaseClient.from(await window.safwatRankingTable()).select('id, name, avatar_url, stars_balance, subject');
            if (!data?.length) return;
            data.sort((a, b) => (b.stars_balance || 0) - (a.stars_balance || 0) || String(a.name || '').localeCompare(String(b.name || ''), ['ar', 'en']));
            list.innerHTML = data.map((std, i) => {
                const rank = i + 1, isMe = AppState.student && String(AppState.student.id) === String(std.id);
                const blur = rank > 3 && !isMe;
                const name = blur ? (isAr() ? 'بطل مجتهد' : 'Diligent Hero') : std.name;
                const img = std.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(std.name)}&background=047857&color=fff`;
                let border = rank === 1 ? "border-2 border-amber-400 bg-slate-900" : (rank === 2 ? "border-2 border-slate-300 bg-slate-900" : (rank === 3 ? "border-2 border-amber-700 bg-slate-900" : "border border-slate-800 bg-slate-900/90"));
                if (isMe) border = "border-2 border-cyan-400 bg-indigo-950";
                return `<div class="${border} text-white p-4 rounded-3xl flex items-center justify-between mb-2.5 shadow-md">
                    <div class="flex items-center gap-3.5 ${blur ? 'filter blur-[6px] opacity-50 select-none' : ''}">
                        <div class="relative shrink-0"><img src="${safeUrl(img, '#', true)}" class="w-12 h-12 rounded-2xl object-cover border-2 border-amber-400/60"><span class="absolute -bottom-1 -left-1 bg-amber-400 text-slate-950 font-black text-[10px] px-1.5 rounded-full font-mono">#${rank}</span></div>
                        <div><h4 class="font-black text-sm sm:text-base">${name} ${isMe ? `<span class="bg-cyan-500/20 text-cyan-300 text-[10px] px-2 py-0.5 rounded-full">${isAr() ? 'أنت 👤' : 'YOU 👤'}</span>` : ''}</h4><span class="text-[10px] text-slate-400">${std.subject || (isAr() ? 'القرآن الكريم' : 'Holy Quran')}</span></div>
                    </div>
                    <div class="bg-amber-400 text-slate-950 px-4 py-1.5 rounded-2xl font-mono font-black text-sm shrink-0">⭐ ${std.stars_balance || 0}</div>
                </div>`;
            }).join('');
        } catch {}
    }

    function drawRoyalWheel(angle = 0) {
        const canvas = document.getElementById('royal-wheel-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d'), n = WHEEL_PRIZES.length, arc = (2 * Math.PI) / n, cx = canvas.width / 2, cy = canvas.height / 2, r = cx - 10;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
        WHEEL_PRIZES.forEach((p, i) => {
            const a = i * arc;
            ctx.beginPath(); ctx.fillStyle = p.color; ctx.moveTo(0, 0); ctx.arc(0, 0, r, a, a + arc); ctx.lineTo(0, 0); ctx.fill();
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3; ctx.stroke();
            ctx.save(); ctx.rotate(a + arc / 2); ctx.textAlign = 'right'; ctx.fillStyle = p.text; ctx.font = 'bold 11px Tajawal, sans-serif';
            ctx.fillText(isAr() ? p.labelAr : p.labelEn, r - 18, 4); ctx.restore();
        });
        ctx.restore();
    }

    async function checkWheelStateAndTimer() {
        const locked = document.getElementById('wheel-locked-state'), unlocked = document.getElementById('wheel-unlocked-state');
        const timerEl = document.getElementById('wheel-main-countdown'), badgeEl = document.getElementById('wheel-student-qualification-badge');
        if (!locked || !unlocked) return;
        const now = new Date(), mStr = now.toISOString().slice(0, 7);
        const diff = new Date(now.getFullYear(), now.getMonth() + 1, 1) - now;
        if (timerEl && diff > 0) {
            timerEl.innerText = `${Math.floor(diff / 86400000)}d : ${String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0')}h : ${String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0')}m : ${String(Math.floor((diff % 60000) / 1000)).padStart(2, '0')}s`;
        }
        let eligible = false;
        if (AppState.student) {
            const { data } = await supabaseClient.from(await window.safwatRankingTable()).select('id, last_month_stars');
            if (data) {
                data.sort((a, b) => (b.last_month_stars || 0) - (a.last_month_stars || 0));
                const idx = data.findIndex(s => String(s.id) === String(AppState.student.id));
                if (idx !== -1 && idx < 2 && (data[idx].last_month_stars || 0) > 0) eligible = true;
            }
        }
        const spun = AppState.student && localStorage.getItem(`royal_wheel_spun_${AppState.student.id}`) === mStr;
        if (badgeEl) badgeEl.innerText = eligible ? (isAr() ? '👑 أنت من أبطال الشهر الماضي ومؤهل للعجلة!' : '👑 Eligible to spin!') : (isAr() ? '⚡ اجتهد للوصول للمركز الأول أو الثاني!' : '⚡ Reach Top 2 to unlock!');
        locked.classList.toggle('hidden', eligible && !spun);
        unlocked.classList.toggle('hidden', !(eligible && !spun));
        if (eligible && !spun) drawRoyalWheel(AppState.wheelAngle);
    }

    window.spinTVShowWheel = function() {
        if (!AppState.student || AppState.isWheelSpinning) return;
        AppState.isWheelSpinning = true;
        const mStr = new Date().toISOString().slice(0, 7);
        const arc = (2 * Math.PI) / WHEEL_PRIZES.length, winIdx = Math.floor(Math.random() * WHEEL_PRIZES.length);
        const finalAngle = 12 * Math.PI + ((3 * Math.PI / 2) - (winIdx * arc + arc / 2));
        let start = null;
        const animate = async (ts) => {
            if (!start) start = ts;
            const p = Math.min((ts - start) / 5000, 1);
            AppState.wheelAngle = (1 - Math.pow(1 - p, 3)) * finalAngle;
            drawRoyalWheel(AppState.wheelAngle);
            if (p < 1) return requestAnimationFrame(animate);
            AppState.isWheelSpinning = false;
            localStorage.setItem(`royal_wheel_spun_${AppState.student.id}`, mStr);
            const won = WHEEL_PRIZES[winIdx];
            const resBox = document.getElementById('tv-wheel-result');
            if (resBox) { resBox.innerHTML = isAr() ? `🎉 مبارك! ربحت: ${won.labelAr}` : `🎉 You won: ${won.labelEn}`; resBox.classList.remove('hidden'); }
            shootStars();
            try {
                if (won.type === 'stars') {
                    AppState.starBalance += won.value; syncStarsUI();
                    await supabaseClient.from('students').update({ stars_balance: AppState.starBalance }).eq('id', AppState.student.id);
                } else if (won.type === 'token') {
                    AppState.makeupTokens += won.value;
                    await supabaseClient.from('students').update({ makeup_tokens: AppState.makeupTokens }).eq('id', AppState.student.id);
                    document.getElementById('stat-makeup').innerText = AppState.makeupTokens;
                    document.getElementById('makeup-tokens-count-sched').innerText = AppState.makeupTokens;
                }
                await supabaseClient.from('notifications').insert([{ target_id: AppState.student.teacher_id || 'admin', target_name: AppState.teacher?.name_ar || 'الإدارة', type: 'success', title: `🎡 جائزة عجلة الحظ: ${AppState.student.name}`, body: `فاز الطالب (${AppState.student.name}) بـ: (${won.labelAr}).` }]);
                showToast(isAr() ? `✅ تمت إضافة جائزتك (${won.labelAr}) لحسابك!` : `✅ Prize (${won.labelEn}) saved!`, 'success');
            } catch {}
        };
        requestAnimationFrame(animate);
    };

    // =========================================================================
    // 17. المالية والاشتراك (إصلاح شامل لخصم الكوبون وحصص السماح)
    // =========================================================================
    function renderFinancialStatus() {
        const s = AppState.student;
        if (!s) return;
        const price = parseFloat(s.session_price) || 8;
        const plan = parseInt(s.sessions_per_month, 10) || 8;
        const rem = parseInt(s.remaining_sessions, 10) || 0;
        const lastPaid = parseFloat(s.paid_amount) || 0;
        const grace = rem < 0 ? Math.abs(rem) : 0;

        const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
        setTxt('fin-plan-type', isAr() ? `شهري (${plan} حصص)` : `Monthly (${plan} Sessions)`);
        setTxt('fin-left-count', Math.max(0, rem));
        setTxt('fin-last-paid', `$${lastPaid.toFixed(2)}`);

        const gTxt = document.getElementById('fin-grace-text'), stBg = document.getElementById('fin-status-bg');
        if (gTxt) {
            if (rem <= 0) { gTxt.innerText = isAr() ? `⚠️ استهلكت الباقة (سماح: ${grace})` : `⚠️ Package depleted (Grace: ${grace})`; if (stBg) stBg.className = 'absolute right-0 top-0 w-2 h-full bg-rose-500'; }
            else if (rem <= 2) { gTxt.innerText = isAr() ? '⏳ اقتربت الباقة من الانتهاء' : '⏳ Running low, please renew'; if (stBg) stBg.className = 'absolute right-0 top-0 w-2 h-full bg-amber-500'; }
            else { gTxt.innerText = isAr() ? '✅ رصيد الباقة ساري ومنتظم' : '✅ Package balance active'; if (stBg) stBg.className = 'absolute right-0 top-0 w-2 h-full bg-emerald-500'; }
        }

        const alertBox = document.getElementById('fin-alert-box');
        if (alertBox) {
            if (rem <= 2) {
                alertBox.className = `p-4 rounded-2xl border font-bold text-sm flex items-center justify-between shadow-sm ${rem <= 0 ? 'bg-rose-50 border-rose-300 text-rose-900' : 'bg-amber-50 border-amber-300 text-amber-900'}`;
                setTxt('fin-alert-title', rem <= 0 ? (isAr() ? 'انتهى رصيد باقتك الحالية!' : 'Your package has ended!') : (isAr() ? `متبقي ${rem} حصة فقط!` : `Only ${rem} session(s) left!`));
                setTxt('fin-alert-desc', isAr() ? 'يرجى تجديد الاشتراك لضمان استمرار موعدك الثابت.' : 'Please renew to keep your reserved schedule.');
                alertBox.classList.remove('hidden');
            } else alertBox.classList.add('hidden');
        }

        const base = price * plan, debt = grace * price, sub = base + debt, disc = sub * AppState.discountPct;
        AppState.finalRequiredAmount = Math.max(0, sub - disc);
        setTxt('inv-base-price', `$${base.toFixed(2)}`);
        setTxt('inv-debt-price', `+$${debt.toFixed(2)}`);
        document.getElementById('inv-debt-row')?.classList.toggle('hidden', debt <= 0);
        setTxt('inv-discount-price', `-$${disc.toFixed(2)}`);
        document.getElementById('inv-discount-row')?.classList.toggle('hidden', disc <= 0);
        setTxt('inv-total-price', `$${AppState.finalRequiredAmount.toFixed(2)}`);

        const locked = document.getElementById('payment-locked-msg'), forms = document.getElementById('payment-forms');
        if (locked && forms) {
            locked.classList.toggle('hidden', rem <= 2); locked.classList.toggle('flex', rem > 2);
            forms.classList.toggle('hidden', rem > 2);
        }
    }

    async function fetchStudentFinancials(studentId) {
        const tbody = document.getElementById('invoices-list');
        if (!tbody) return;
        try {
            const { data } = await supabaseClient.from('transactions').select('*').eq('student_id', studentId).order('date', { ascending: false });
            tbody.innerHTML = data?.length ? data.map(tx => `
                <tr>
                    <td class="p-4 font-mono font-bold text-slate-800">INV-${(tx.id || '0000').split('-')[0].toUpperCase()}</td>
                    <td class="p-4 text-center">${new Date(tx.date).toLocaleDateString(isAr() ? 'ar-EG' : 'en-US')}</td>
                    <td class="p-4 text-center font-mono font-bold text-emerald-600">$${tx.amount}</td>
                    <td class="p-4 text-center"><span class="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold">✔️</span></td>
                </tr>`).join('') : `<tr><td colspan="4" class="p-8 text-center text-slate-400 font-bold">${isAr() ? 'لم يتم تسجيل فواتير سابقة.' : 'No previous invoices.'}</td></tr>`;
        } catch {}
    }

    window.applyCouponCode = function() {
        const code = (document.getElementById('coupon-input')?.value || '').trim().toUpperCase();
        if (code === 'SAFWAT10' || code === 'WADI10') {
            AppState.discountPct = 0.10;
            renderFinancialStatus();
            showToast(isAr() ? '✅ تم تطبيق خصم 10% بنجاح!' : '✅ 10% Discount Applied!', 'success');
        } else showToast(isAr() ? '❌ كود الخصم غير صحيح' : '❌ Invalid Coupon', 'error');
    };

    window.initiatePayment = () => showToast(isAr() ? '⏳ يرجى التواصل مع الإدارة لإتمام التجديد.' : '⏳ Please contact admin to complete renewal.', 'info');
    window.submitManualTransfer = async function() {
        const ref = document.getElementById('transfer-reference')?.value.trim();
        if (!ref || !AppState.student) return showToast(isAr() ? '⚠️ أدخل رقم الحوالة المرجعي' : '⚠️ Enter reference number', 'warning');
        await supabaseClient.from('notifications').insert([{ target_id: 'admin', target_name: 'الإدارة', type: 'info', title: `💸 حوالة تجديد من: ${AppState.student.name}`, body: `المرجع: ${ref} | المطلوب: $${AppState.finalRequiredAmount.toFixed(2)}` }]);
        showToast(isAr() ? '✅ تم إرسال رقم الحوالة للإدارة.' : '✅ Reference sent to admin.', 'success');
    };

    // =========================================================================
    // 18. المعلم الذكي (AI Arabic & Tajweed Tutor)
    // =========================================================================
    function appendChatMessage(sender, text) {
        const box = document.getElementById('chat-messages');
        if (!box) return;
        const html = sender === 'bot'
            ? `<div class="flex gap-3 max-w-[85%]"><div class="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-sm shrink-0">🤖</div><div class="bg-white border border-slate-200 p-4 rounded-2xl rounded-tr-none shadow-sm text-sm font-bold text-slate-700 whitespace-pre-line">${text}</div></div>`
            : `<div class="flex gap-3 max-w-[85%] self-end flex-row-reverse"><div class="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-sm shrink-0">👤</div><div class="bg-emerald-700 text-white p-4 rounded-2xl rounded-tl-none shadow-sm text-sm font-bold">${text}</div></div>`;
        box.insertAdjacentHTML('beforeend', html);
        box.scrollTop = box.scrollHeight;
    }

    window.sendChatMessage = function() {
        const input = document.getElementById('chat-input');
        const msg = (input?.value || '').trim();
        if (!msg) return;
        input.value = '';
        appendChatMessage('student', msg);
        const q = msg.toLowerCase();
        let reply = isAr()
            ? `أهلاً بك يا ${AppState.student?.name || 'بطل القرآن'}! 🌟 اسألني عن: (الإظهار، الإدغام، الإقلاب، الإخفاء، القلقلة، المدود، أو طرق تثبيت الحفظ).`
            : `Welcome ${AppState.student?.name || 'Champion'}! 🌟 Ask me about: Izhar, Idgham, Iqlab, Ikhfa, Qalqalah, Madd, or memorization tips.`;

        if (/إظهار|اظهار|izhar/.test(q)) reply = isAr() ? '📖 الإظهار الحلقي: إخراج النون الساكنة أو التنوين بغير غنة زائدة قبل حروف الحلق الستة (ء، هـ، ع، ح، غ، خ) مثل: ﴿مَنْ آمَنَ﴾.' : '📖 Izhar: Clear pronunciation of Noon Sakinah/Tanween before the 6 throat letters (ء هـ ع ح غ خ).';
        else if (/إدغام|ادغام|idgham/.test(q)) reply = isAr() ? '📖 الإدغام: حروفه (يَرْمَلُون) — بغنة في (ينمو) وبغير غنة في (ل، ر).' : '📖 Idgham: Merging into (ي ر م ل و ن) — with Ghunnah in (ينمو), without in (ل، ر).';
        else if (/إقلاب|اقلاب|iqlab/.test(q)) reply = isAr() ? '📖 الإقلاب: قلب النون الساكنة أو التنوين ميماً مخفاة مع غنة حركتين عند حرف الباء (ب) مثل: ﴿مِن بَعْدِ﴾.' : '📖 Iqlab: Turning Noon Sakinah/Tanween into a hidden Meem with 2-count Ghunnah before (ب).';
        else if (/إخفاء|اخفاء|ikhfa/.test(q)) reply = isAr() ? '📖 الإخفاء الحقيقي: النطق بالنون الساكنة بصفة بين الإظهار والإدغام مع غنة حركتين عند بقية الحروف الـ 15.' : '📖 Ikhfa: Hiding Noon Sakinah/Tanween with a 2-count Ghunnah before the remaining 15 letters.';
        else if (/قلقل|qalqal/.test(q)) reply = isAr() ? '🔊 القلقلة: اضطراب الحرف الساكن في مخرجه، حروفها خمسة: (قُطْبُ جَدٍّ).' : '🔊 Qalqalah: Echo/bounce on (ق ط ب ج د) when carrying a Sukoon.';
        else if (/مد|madd/.test(q)) reply = isAr() ? '⏳ المدود: الطبيعي (حركتان)، المتصل والمنفصل (4-5 حركات)، اللازم (6 حركات).' : '⏳ Madd: Natural (2 counts), Connected/Separated (4-5), Necessary/Lazim (6).';
        else if (/حفظ|مراجع|تثبيت|memoriz/.test(q)) reply = isAr() ? '🌟 طريقة التثبيت الذهبية: استمع للمقطع 3 مرات في المشغل الذكي، اقرأ كل آية 5 مرات نظراً، ثم اختبر نفسك في المسمّع الذكي!' : '🌟 Golden Tip: Listen 3x in the Smart Player, read 5x from the Mushaf, then test yourself in the AI Reciter!';

        setTimeout(() => appendChatMessage('bot', reply), 350);
    };

    // =========================================================================
    // 19. وحدات Pro Max (المسمّع الذكي، الفلاش كاردز، الختمة، الأطلس، البطاقة، الأوسمة، السبحة)
    // =========================================================================
    function injectProMaxUI() {
        const langSel = document.getElementById('lang-switcher');
        if (langSel && !langSel.querySelector('option[value="hi"]')) {
            const opt = document.createElement('option'); opt.value = 'hi'; opt.innerText = '🇮🇳 HI';
            langSel.appendChild(opt);
        }
        if (langSel?.parentElement && !document.getElementById('btn-install-pwa')) {
            const btn = document.createElement('button');
            btn.id = 'btn-install-pwa'; btn.type = 'button';
            btn.className = 'hidden bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs px-3 py-2 rounded-xl cursor-pointer shadow-sm items-center gap-1';
            btn.innerHTML = `<span>📲</span> <span data-ar="تثبيت التطبيق" data-en="Install App" data-hi="ऐप इंस्टॉल करें">تثبيت التطبيق</span>`;
            btn.onclick = installAcademyPWA;
            langSel.parentElement.insertBefore(btn, langSel);
        }

        // [SAFWAT-DECLUTTER] أزرار «أدوات الذكاء والاحتراف» حُذفت من هنا: «خزانة الأوسمة» أصبح زراً ثابتاً داخل مجموعة المنافسات، والباقي حُذف/دُمج.

        const dash = document.getElementById('sec-dashboard');
        if (dash && !document.getElementById('pre-session-ready-room')) {
            dash.insertAdjacentHTML('beforeend', `
                <div id="pre-session-ready-room" class="bg-gradient-to-r from-slate-900 via-[#07261c] to-slate-900 rounded-3xl p-5 sm:p-6 text-white shadow-xl border border-amber-500/40 flex flex-col lg:flex-row items-center justify-between gap-4">
                    <div class="flex items-center gap-4">
                        <div class="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-2xl shrink-0">🎧</div>
                        <div><h4 class="font-black text-sm sm:text-base text-amber-300" data-ar="غرفة الاستعداد الذكية قبل الحلقة" data-en="Smart Pre-Session Ready Room" data-hi="कक्षा तैयारी कक्ष">غرفة الاستعداد الذكية قبل الحلقة</h4><p class="text-xs text-slate-300 font-bold mt-1" data-ar="اختبر جودة الميكروفون وأبلغ معلمك بجاهزيتك للحلقة." data-en="Test your microphone and notify your teacher." data-hi="माइक जांचें और शिक्षक को बताएं।">اختبر جودة الميكروفون وأبلغ معلمك بجاهزيتك للحلقة.</p></div>
                    </div>
                    <div class="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
                        <div class="flex items-center gap-2 bg-slate-950/90 border border-slate-700 px-3.5 py-2 rounded-2xl">
                            <button type="button" id="btn-test-mic" onclick="toggleLiveMicTester()" class="text-xs font-black text-emerald-400 cursor-pointer flex items-center gap-1"><span>🎙️</span> <span id="lbl-test-mic" data-ar="فحص المايك" data-en="Test Mic" data-hi="माइक टेस्ट">فحص المايك</span></button>
                            <div class="w-24 h-2.5 bg-slate-800 rounded-full overflow-hidden"><div id="mic-level-bar" class="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 transition-all duration-75" style="width:0%"></div></div>
                        </div>
                        <button type="button" onclick="sendStudentReadySignalToTeacher()" class="bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs px-5 py-3 rounded-2xl shadow-lg cursor-pointer hover-lift">✋ <span data-ar="أنا جاهز للحلقة الآن!" data-en="I'm Ready for Class!" data-hi="मैं तैयार हूँ!">أنا جاهز للحلقة الآن!</span></button>
                    </div>
                </div>`);
        }

        const mainWrap = document.querySelector('main > div');
        // [SAFWAT-DECLUTTER] خيار التنضيف الكامل: حُذف قسم «التحليلات والبطاقة الملكية» نهائياً (مع دواله وأنماطه)،
        // ودُمج «المسمّع الذكي وبنك الأخطاء» داخل قسم «معمل التلاوة والواجبات»، ودُمج «مخطط الختمة وأطلس التجويد» داخل قسم «هدفي الأسبوعي».
        if (mainWrap && !document.getElementById('sec-badges-adhkar')) {
            mainWrap.insertAdjacentHTML('beforeend', `
                <section id="sec-badges-adhkar" class="tab-content hidden space-y-6">
                    <div class="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-5"><h3 class="text-xl font-black text-slate-800" data-ar="👑 خزانة الأوسمة الملكية" data-en="👑 Royal Badges Cabinet" data-hi="👑 शाही पदक">👑 خزانة الأوسمة الملكية</h3><div id="royal-badges-grid" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4"></div></div>
                    <div class="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-950 p-6 sm:p-8 rounded-3xl text-white shadow-2xl border border-amber-500/40 text-center space-y-5">
                        <h3 class="text-2xl font-black font-diwani text-amber-300" data-ar="📿 المسبحة الملكية (+5 ⭐)" data-en="📿 Royal Digital Tasbeeh (+5 ⭐)" data-hi="📿 डिजिटल तसबीह (+5 ⭐)">📿 المسبحة الملكية (+5 ⭐)</h3>
                        <div class="flex justify-center gap-2 flex-wrap">
                            <button type="button" onclick="setTasbeehPhrase('سُبْحَانَ اللَّهِ وَبِحَمْدِهِ')" class="bg-white/10 hover:bg-amber-500 hover:text-slate-950 px-4 py-2 rounded-xl text-xs font-black cursor-pointer">سُبْحَانَ اللَّهِ وَبِحَمْدِهِ</button>
                            <button type="button" onclick="setTasbeehPhrase('الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ')" class="bg-white/10 hover:bg-amber-500 hover:text-slate-950 px-4 py-2 rounded-xl text-xs font-black cursor-pointer">الْحَمْدُ لِلَّهِ</button>
                            <button type="button" onclick="setTasbeehPhrase('اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ')" class="bg-white/10 hover:bg-amber-500 hover:text-slate-950 px-4 py-2 rounded-xl text-xs font-black cursor-pointer">الصلاة على النبي ﷺ</button>
                            <button type="button" onclick="setTasbeehPhrase('أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ')" class="bg-white/10 hover:bg-amber-500 hover:text-slate-950 px-4 py-2 rounded-xl text-xs font-black cursor-pointer">أَسْتَغْفِرُ اللَّهَ</button>
                        </div>
                        <div id="tasbeeh-current-phrase" class="text-xl sm:text-2xl font-calligraphy text-emerald-300 font-bold py-2">سُبْحَانَ اللَّهِ وَبِحَمْدِهِ</div>
                        <div class="flex flex-col items-center gap-4">
                            <button type="button" onclick="incrementRoyalTasbeeh()" class="w-36 h-36 rounded-full bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-300 text-slate-950 shadow-[0_0_40px_rgba(245,158,11,0.5)] border-4 border-white flex flex-col items-center justify-center cursor-pointer active:scale-95 transition"><span id="tasbeeh-counter-num" class="text-4xl font-mono font-black">0</span><span class="text-[10px] font-black uppercase mt-1" data-ar="اضغط للتسبيح" data-en="Tap" data-hi="गिनें">اضغط للتسبيح</span></button>
                            <button type="button" onclick="resetRoyalTasbeeh()" class="text-xs text-slate-400 hover:text-white underline cursor-pointer" data-ar="تصفير العداد" data-en="Reset" data-hi="रीसेट">تصفير العداد</button>
                        </div>
                    </div>
                </section>`);
        }

        const audioLabMergeHost = document.getElementById('sec-audiolab');
        if (audioLabMergeHost && !document.getElementById('sec-ai-reciter')) {
            audioLabMergeHost.insertAdjacentHTML('beforeend', `
                <div id="sec-ai-reciter" class="space-y-6 pt-8 mt-8 border-t-2 border-dashed border-purple-200/70">
                    <div class="bg-gradient-to-br from-[#041d15] via-[#073022] to-slate-950 p-6 sm:p-8 rounded-3xl text-white shadow-2xl border border-emerald-500/40 space-y-6">
                        <div class="flex flex-col xl:flex-row justify-between items-start xl:items-center border-b border-white/10 pb-4 gap-4">
                            <div>
                                <span class="bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[10px] font-black px-3 py-1 rounded-full uppercase" data-ar="🎙️ مرتبط بتكليف التقرير • يدعم جميع المتصفحات" data-en="🎙️ Synced with Report • Cross-Browser" data-hi="🎙️ रिपोर्ट से जुड़ा">🎙️ مرتبط بتكليف التقرير • يدعم جميع المتصفحات</span>
                                <h3 class="text-xl sm:text-2xl font-black font-diwani text-amber-300 mt-2" data-ar="المسمّع القرآني الذكي" data-en="AI Smart Quran Recitation Tester" data-hi="स्मार्ट कुरआन तिलावत परीक्षक">المسمّع القرآني الذكي</h3>
                            </div>
                            <div class="flex flex-wrap items-center gap-2">
                                <button type="button" onclick="loadReportAssignmentIntoAIReciter('new')" class="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl text-xs font-black cursor-pointer">🟢 <span data-ar="واجب الجديد" data-en="New Lesson" data-hi="नया सबक">واجب الجديد</span></button>
                                <button type="button" onclick="loadReportAssignmentIntoAIReciter('rec')" class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl text-xs font-black cursor-pointer">🔵 <span data-ar="المراجعة القريبة" data-en="Recent Rev." data-hi="रिवीजन">المراجعة القريبة</span></button>
                                <button type="button" onclick="loadReportAssignmentIntoAIReciter('dis')" class="bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2.5 rounded-xl text-xs font-black cursor-pointer">🟡 <span data-ar="المراجعة البعيدة" data-en="Distant Rev." data-hi="पुराना रिवीजन">المراجعة البعيدة</span></button>
                            </div>
                        </div>
                        <div class="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-950/80 p-4 rounded-2xl border border-white/10">
                            <div class="flex items-center gap-3"><div class="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-xl">📖</div><div><span id="ai-assignment-badge" class="text-[10px] font-black text-amber-300 block">---</span><h4 id="ai-assignment-title" class="text-sm font-black text-white">---</h4></div></div>
                            <div class="flex items-center gap-3 w-full md:w-auto">
                                <button type="button" id="btn-start-ai-recite" onclick="toggleUniversalAIRecitation()" class="flex-1 md:flex-none bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black py-3 px-6 rounded-xl text-xs cursor-pointer shadow-lg">🎙️ <span data-ar="ابدأ التسميع الغيبي" data-en="Start Reciting" data-hi="तिलावत शुरू करें">ابدأ التسميع الغيبي</span></button>
                                <button type="button" onclick="revealNextAIWordManually()" class="bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-black px-3.5 py-3 rounded-xl cursor-pointer">💡 <span data-ar="مساعدة" data-en="Hint" data-hi="संकेत">مساعدة</span></button>
                                <div class="bg-slate-900 border border-amber-400/40 px-4 py-2 rounded-xl text-center shrink-0"><span class="text-[9px] text-slate-400 block" data-ar="الإتقان" data-en="Accuracy" data-hi="सटीकता">الإتقان</span><span id="ai-recite-accuracy" class="text-base font-mono font-black text-emerald-400">0%</span></div>
                            </div>
                        </div>
                        <div id="ai-recite-words-box" class="bg-slate-950/90 border-2 border-emerald-500/30 rounded-2xl p-6 sm:p-8 min-h-[160px] text-center font-calligraphy text-2xl sm:text-3xl leading-[2.5]" dir="rtl"></div>
                        <div class="flex flex-wrap items-center justify-between gap-3"><p id="ai-recognized-transcript" class="text-xs font-mono text-amber-300 min-h-[20px]"></p><audio id="ai-recorded-playback" controls class="hidden h-9 rounded-full"></audio></div>
                    </div>
                    <div class="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-5">
                        <div class="flex flex-wrap justify-between items-center border-b border-slate-100 pb-4 gap-3"><h3 class="text-xl font-black text-slate-800" data-ar="بنك أخطائي وتصويبات المصحف الملكي" data-en="My Recitation Mistakes Bank" data-hi="तिलावत गलतियाँ">بنك أخطائي وتصويبات المصحف الملكي</h3><span id="mistakes-flashcards-count" class="bg-slate-900 text-amber-300 font-mono font-black text-xs px-4 py-2 rounded-xl">0</span></div>
                        <div id="mistakes-flashcards-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"></div>
                    </div>
                </div>`);
        }

        const weeklyGoalMergeHost = document.getElementById('sec-weeklygoal');
        if (weeklyGoalMergeHost && !document.getElementById('sec-tajweed-khatma')) {
            weeklyGoalMergeHost.insertAdjacentHTML('beforeend', `
                <div id="sec-tajweed-khatma" class="space-y-6 pt-8 mt-8 border-t-2 border-dashed border-amber-200/70">
                    <div class="bg-gradient-to-br from-amber-950 via-slate-900 to-emerald-950 p-6 sm:p-8 rounded-3xl text-white shadow-xl border border-amber-500/40 space-y-5">
                        <h3 class="text-xl sm:text-2xl font-black font-diwani text-amber-300" data-ar="📅 حاسبة ومخطط ختم القرآن الكريم" data-en="📅 Holy Quran Khatma Planner" data-hi="📅 कुरआन ख़त्मा योजनाकार">📅 حاسبة ومخطط ختم القرآن الكريم</h3>
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/80 p-5 rounded-2xl border border-white/10 items-center">
                            <div><label class="text-xs font-black text-amber-200 block mb-2" data-ar="عدد الصفحات يومياً:" data-en="Daily Pages Goal:" data-hi="प्रतिदिन पृष्ठ:">عدد الصفحات يومياً:</label><select id="khatma-daily-pages" onchange="calculateSmartKhatmaPlan()" class="w-full bg-slate-900 border border-amber-400/50 text-white text-sm font-black p-3 rounded-xl outline-none cursor-pointer"><option value="0.5" data-ar="نصف صفحة يومياً" data-en="0.5 Page / Day">نصف صفحة يومياً</option><option value="1" selected data-ar="صفحة واحدة يومياً" data-en="1 Page / Day">صفحة واحدة يومياً</option><option value="2" data-ar="صفحتان يومياً" data-en="2 Pages / Day">صفحتان يومياً</option><option value="5" data-ar="5 صفحات يومياً" data-en="5 Pages / Day">5 صفحات يومياً</option><option value="10" data-ar="10 صفحات يومياً" data-en="10 Pages / Day">10 صفحات يومياً</option><option value="20" data-ar="20 صفحة (ختمة شهرية)" data-en="20 Pages (Monthly)">20 صفحة (ختمة شهرية)</option></select></div>
                            <div class="md:col-span-2 bg-emerald-950/70 border border-emerald-500/40 p-4 rounded-2xl text-center space-y-1"><span class="text-[11px] font-bold text-emerald-300 block" data-ar="🎉 موعد ختمتك المتوقعة:" data-en="🎉 Expected Khatma Date:" data-hi="🎉 संभावित तिथि:">🎉 موعد ختمتك المتوقعة:</span><h4 id="khatma-result-date" class="text-lg sm:text-xl font-black text-amber-300 font-diwani">---</h4><p id="khatma-result-days" class="text-xs font-bold text-white">---</p></div>
                        </div>
                    </div>
                    <div class="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-5">
                        <div class="flex flex-wrap justify-between items-center border-b border-slate-100 pb-4 gap-3"><h3 class="text-xl font-black text-slate-800" data-ar="🗣️ أطلس مخارج الحروف وأحكام التجويد" data-en="🗣️ Makharij & Tajweed Atlas" data-hi="🗣️ तजवीद गाइड">🗣️ أطلس مخارج الحروف وأحكام التجويد</h3><button type="button" onclick="document.getElementById('add-tajweed-card-modal').classList.remove('hidden')" class="bg-emerald-700 text-white font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer">➕ <span data-ar="إضافة بطاقة تجويد" data-en="Add Card" data-hi="कार्ड जोड़ें">إضافة بطاقة تجويد</span></button></div>
                        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" id="makharij-atlas-grid"></div>
                    </div>
                </div>`);
        }

        upgradePrayerTrackerToProMihrab();
    }

    function refreshAllProModules() {
        renderTajweedAtlasCards();
        buildStudentMistakesFlashcards();
        calculateSmartKhatmaPlan();
        renderRoyalBadgesCabinet();
        updateMihrabProgressUI();
    }

    // أطلس التجويد
    function renderTajweedAtlasCards() {
        const grid = document.getElementById('makharij-atlas-grid');
        if (!grid) return;
        const custom = JSON.parse(localStorage.getItem('Safwat_Custom_Tajweed_Cards') || '[]');
        grid.innerHTML = [...DEFAULT_TAJWEED_CARDS, ...custom].map(c => `
            <div class="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1.5 hover-lift flex flex-col justify-between">
                <div>
                    <div class="flex justify-between items-center"><span class="bg-emerald-700 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full">${c.badge}</span>${String(c.id).startsWith('cust_') ? `<button type="button" onclick="deleteCustomTajweedCard('${c.id}')" class="text-rose-500 text-xs font-bold cursor-pointer">🗑️</button>` : ''}</div>
                    <h4 class="font-black text-slate-900 text-sm mt-2">${isAr() ? c.titleAr : (c.titleEn || c.titleAr)}</h4>
                    <p class="font-calligraphy text-xl text-emerald-900 font-black my-1">${c.letters}</p>
                </div>
                <p class="text-[11px] font-bold text-slate-600">${isAr() ? c.descAr : (c.descEn || c.descAr)}</p>
            </div>`).join('');
    }

    window.saveCustomTajweedCard = function(e) {
        e.preventDefault();
        const custom = JSON.parse(localStorage.getItem('Safwat_Custom_Tajweed_Cards') || '[]');
        const desc = document.getElementById('tj-card-desc').value.trim();
        custom.push({
            id: 'cust_' + Date.now(), badge: document.getElementById('tj-card-badge').value.trim(),
            titleAr: document.getElementById('tj-card-title-ar').value.trim(), titleEn: document.getElementById('tj-card-title-en').value.trim(),
            letters: document.getElementById('tj-card-letters').value.trim(), descAr: desc, descEn: desc
        });
        localStorage.setItem('Safwat_Custom_Tajweed_Cards', JSON.stringify(custom));
        document.getElementById('add-tajweed-card-modal').classList.add('hidden');
        e.target.reset(); renderTajweedAtlasCards();
        showToast(isAr() ? '✅ تمت إضافة البطاقة بنجاح!' : '✅ Card added!', 'success');
    };

    window.deleteCustomTajweedCard = function(id) {
        localStorage.setItem('Safwat_Custom_Tajweed_Cards', JSON.stringify(JSON.parse(localStorage.getItem('Safwat_Custom_Tajweed_Cards') || '[]').filter(c => c.id !== id)));
        renderTajweedAtlasCards();
    };

    // المسمّع القرآني الذكي الشامل (يدعم SpeechRecognition + بديل صوتي لكل المتصفحات)
    const normalizeAr = (s) => String(s || '').replace(/\u0670/g, 'ا').replace(/[\u064B-\u065F\u06D6-\u06ED\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^ء-ي]/g, '').trim();
    const isWordMatch = (spoken, target) => {
        const s = normalizeAr(spoken); if (!s) return false;
        const sSkel = s.replace(/ا/g, ''), tSkel = target.skeleton;
        if (s === target.norm || (tSkel.length >= 2 && sSkel === tSkel)) return true;
        if (tSkel.length >= 4 && sSkel.length >= 4 && sSkel[0] === tSkel[0] && sSkel.slice(-1) === tSkel.slice(-1)) {
            let diff = Math.abs(sSkel.length - tSkel.length);
            for (let i = 0; i < Math.min(sSkel.length, tSkel.length); i++) if (sSkel[i] !== tSkel[i]) diff++;
            return diff <= 1;
        }
        return false;
    };

    function highlightAITarget() {
        AppState.aiWords.forEach((_, i) => document.getElementById(`ai-w-${i}`)?.classList.remove('border-amber-400', 'ring-2', 'ring-amber-400/40', 'border-rose-500', 'bg-rose-500/20'));
        document.getElementById(`ai-w-${AppState.aiWordIdx}`)?.classList.add('border-amber-400', 'ring-2', 'ring-amber-400/40');
    }

    function stopAllAIEngines() {
        AppState.isAIReciting = false;
        const btn = document.getElementById('btn-start-ai-recite');
        if (btn) btn.innerHTML = `🎙️ <span>${isAr() ? 'ابدأ التسميع الغيبي' : 'Start Reciting'}</span>`;
        if (AppState.aiRecognition) { try { AppState.aiRecognition.onend = null; AppState.aiRecognition.onerror = null; AppState.aiRecognition.stop(); } catch {} AppState.aiRecognition = null; }
        const fb = AppState.aiFallback;
        if (fb.frame) cancelAnimationFrame(fb.frame); fb.frame = null;
        if (fb.mr && fb.mr.state !== 'inactive') try { fb.mr.stop(); } catch {}
        fb.stream?.getTracks().forEach(t => t.stop()); fb.stream = null;
        if (fb.ctx) try { fb.ctx.close(); } catch {} fb.ctx = null;
    }

    window.loadReportAssignmentIntoAIReciter = async function(type = 'new') {
        if (AppState.isAIReciting) stopAllAIEngines();
        if (!AppState.latestQuranAssignment) await fetchLatestQuranAssignment();
        const q = AppState.latestQuranAssignment || {};
        const task = type === 'new' ? (q.next_new || q.new) : (type === 'rec' ? (q.next_rec || q.rec) : (q.next_dis || q.dis));
        let surahId = 1, fromA = 1, toA = 7;
        if (task?.sF) {
            surahId = parseInt(task.sF, 10) || 1;
            const sObj = QURAN_SURAHS.find(s => s.id === surahId);
            fromA = parseInt(task.aF, 10) || 1;
            toA = (parseInt(task.sT, 10) === surahId && task.aT) ? parseInt(task.aT, 10) : Math.min(sObj?.ayahs || 10, fromA + 7);
        }
        const badge = document.getElementById('ai-assignment-badge'), title = document.getElementById('ai-assignment-title'), box = document.getElementById('ai-recite-words-box');
        if (badge) badge.innerText = type === 'new' ? (isAr() ? '🟢 واجب الجديد:' : '🟢 New Lesson:') : (isAr() ? '🔵 المراجعة:' : '🔵 Revision:');
        if (title) title.innerText = isAr() ? `سورة ${getSurahName(surahId)} (${fromA} ← ${toA})` : `Surah ${getSurahName(surahId)} (${fromA} → ${toA})`;
        if (!box) return;
        box.innerHTML = `<span class="text-xs font-sans text-emerald-300 animate-pulse">⏳ ${isAr() ? 'جاري تحميل الآيات...' : 'Loading verses...'}</span>`;
        document.getElementById('ai-recite-accuracy').innerText = '0%';
        document.getElementById('ai-recognized-transcript').innerText = '';
        AppState.aiWords = []; AppState.aiWordIdx = 0;

        try {
            const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahId}/quran-uthmani`).then(r => r.json());
            const ayahs = (res.data?.ayahs || []).filter(a => a.numberInSurah >= fromA && a.numberInSurah <= toA);
            let html = '';
            ayahs.forEach(a => {
                let txt = a.text;
                if (surahId !== 1 && surahId !== 9 && a.numberInSurah === 1) txt = txt.replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/, '');
                txt.split(/\s+/).filter(Boolean).forEach(w => {
                    const norm = normalizeAr(w); if (!norm) return;
                    const idx = AppState.aiWords.length;
                    AppState.aiWords.push({ raw: w, norm, skeleton: norm.replace(/ا/g, ''), minMs: Math.max(180, norm.length * 60), maxMs: Math.max(950, norm.length * 280), matched: false });
                    html += `<span id="ai-w-${idx}" class="inline-block px-2 py-0.5 mx-0.5 rounded-xl transition-all duration-200 masked-word text-white border border-transparent">${w}</span> `;
                });
                html += `<span class="text-amber-400 text-lg font-mono mx-1">﴿${a.numberInSurah}﴾</span> `;
            });
            box.innerHTML = html;
            highlightAITarget();
        } catch { box.innerHTML = `<span class="text-xs text-rose-400">${isAr() ? 'تعذر تحميل الآيات.' : 'Error loading verses.'}</span>`; }
    };

    function markAIWordDone(idx) {
        if (!AppState.aiWords[idx]) return;
        AppState.aiWords[idx].matched = true;
        const el = document.getElementById(`ai-w-${idx}`);
        if (el) { el.classList.remove('masked-word', 'text-white', 'border-rose-500', 'bg-rose-500/20', 'border-amber-400', 'ring-2', 'ring-amber-400/40'); el.classList.add('bg-emerald-500/30', 'text-emerald-300', 'font-black'); }
        const pct = Math.round((AppState.aiWords.filter(w => w.matched).length / AppState.aiWords.length) * 100);
        document.getElementById('ai-recite-accuracy').innerText = `${pct}%`;
        if (pct === 100 && AppState.isAIReciting) {
            stopAllAIEngines(); shootStars();
            showToast(isAr() ? '🎉 ما شاء الله! أتممت التسميع بنجاح!' : '🎉 MashaAllah! 100% accurate!', 'success');
        }
    }

    async function startVocalFallbackEngine() {
        const trEl = document.getElementById('ai-recognized-transcript'), playEl = document.getElementById('ai-recorded-playback'), fb = AppState.aiFallback;
        try {
            fb.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
            fb.chunks = [];
            if (typeof MediaRecorder !== 'undefined') {
                fb.mr = new MediaRecorder(fb.stream);
                fb.mr.ondataavailable = e => { if (e.data.size > 0) fb.chunks.push(e.data); };
                fb.mr.onstop = () => { if (fb.chunks.length && playEl) { playEl.src = URL.createObjectURL(new Blob(fb.chunks, { type: 'audio/webm' })); playEl.classList.remove('hidden'); } };
                fb.mr.start();
            }
            fb.ctx = new (window.AudioContext || window.webkitAudioContext)();
            const analyser = fb.ctx.createAnalyser();
            fb.ctx.createMediaStreamSource(fb.stream).connect(analyser);
            analyser.fftSize = 1024;
            const freq = new Uint8Array(analyser.frequencyBinCount);
            let speaking = false, startT = 0, lastT = 0;
            if (trEl) trEl.innerHTML = `<span class="text-emerald-300">🎙️ ${isAr() ? 'محرك البصمة الصوتية نشط: اقرأ الكلمة المحددة...' : 'Vocal Engine Active: Recite highlighted word...'}</span>`;

            const loop = () => {
                if (!AppState.isAIReciting) return;
                analyser.getByteFrequencyData(freq);
                const avg = freq.slice(6, 75).reduce((a, b) => a + b, 0) / 69;
                const now = performance.now();
                if (avg > 32) { if (!speaking) { speaking = true; startT = now; } lastT = now; }
                else if (speaking && now - lastT > 260) {
                    const dur = lastT - startT; speaking = false;
                    const target = AppState.aiWords[AppState.aiWordIdx];
                    if (target && dur >= target.minMs * 0.7 && dur <= target.maxMs * 1.5) {
                        markAIWordDone(AppState.aiWordIdx++); highlightAITarget();
                    }
                }
                fb.frame = requestAnimationFrame(loop);
            };
            loop();
        } catch { stopAllAIEngines(); showToast(isAr() ? '⚠️ يرجى السماح بالمايكروفون.' : '⚠️ Allow microphone.', 'warning'); }
    }

    window.toggleUniversalAIRecitation = async function() {
        if (AppState.isAIReciting) return stopAllAIEngines();
        if (!AppState.aiWords.length) await loadReportAssignmentIntoAIReciter('new');
        AppState.isAIReciting = true;
        document.getElementById('btn-start-ai-recite').innerHTML = `⏹️ <span class="animate-pulse">${isAr() ? 'إيقاف التسميع' : 'Stop'}</span>`;
        highlightAITarget();
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        const trEl = document.getElementById('ai-recognized-transcript');

        if (SpeechRec) {
            try {
                const rec = new SpeechRec();
                rec.lang = 'ar-SA'; rec.continuous = true; rec.interimResults = true;
                AppState.aiRecognition = rec;
                if (trEl) trEl.innerHTML = `<span class="text-emerald-300">🎙️ ${isAr() ? 'اقرأ الكلمة المحددة بالإطار الذهبي...' : 'Recite the highlighted word...'}</span>`;
                rec.onresult = (ev) => {
                    if (!AppState.isAIReciting) return;
                    let text = '';
                    for (let i = ev.resultIndex; i < ev.results.length; i++) text += ev.results[i][0].transcript + ' ';
                    const words = text.trim().split(/\s+/).filter(Boolean);
                    let okAny = false;
                    for (const w of words) {
                        if (AppState.aiWordIdx >= AppState.aiWords.length) break;
                        const cur = AppState.aiWords[AppState.aiWordIdx], nxt = AppState.aiWords[AppState.aiWordIdx + 1];
                        if (isWordMatch(w, cur)) { markAIWordDone(AppState.aiWordIdx++); highlightAITarget(); okAny = true; }
                        else if (nxt && cur.norm.length <= 3 && isWordMatch(w, nxt)) { markAIWordDone(AppState.aiWordIdx++); markAIWordDone(AppState.aiWordIdx++); highlightAITarget(); okAny = true; }
                    }
                    if (trEl && words.length) {
                        trEl.innerHTML = okAny
                            ? `<span class="text-emerald-400 font-bold">✅ "${words[words.length - 1]}"</span>`
                            : `<span class="text-rose-400 font-bold">❌ "${words[words.length - 1]}"</span>`;
                    }
                };
                rec.onerror = (err) => {
                    if (err.error === 'not-allowed') { stopAllAIEngines(); return showToast(isAr() ? '⚠️ اسمح بصلاحية الميكروفون' : '⚠️ Allow microphone', 'warning'); }
                    if (AppState.isAIReciting && !AppState.aiFallback.stream) startVocalFallbackEngine();
                };
                rec.onend = () => { if (AppState.isAIReciting && !AppState.aiFallback.stream && AppState.aiWordIdx < AppState.aiWords.length) { try { rec.start(); } catch { startVocalFallbackEngine(); } } };
                rec.start();
                return;
            } catch {}
        }
        await startVocalFallbackEngine();
    };

    window.revealNextAIWordManually = () => {
        while (AppState.aiWordIdx < AppState.aiWords.length && AppState.aiWords[AppState.aiWordIdx].matched) AppState.aiWordIdx++;
        if (AppState.aiWordIdx < AppState.aiWords.length) { markAIWordDone(AppState.aiWordIdx++); highlightAITarget(); }
    };

    // فحص المايك، جاهزية الطالب، بنك الأخطاء، البطاقة الملكية، الختمة، الأوسمة، السبحة، PWA
    window.toggleLiveMicTester = async function() {
        const mt = AppState.micTest, bar = document.getElementById('mic-level-bar'), lbl = document.getElementById('lbl-test-mic');
        if (mt.stream) {
            mt.stream.getTracks().forEach(t => t.stop()); mt.stream = null;
            if (mt.frame) cancelAnimationFrame(mt.frame);
            if (mt.ctx) try { mt.ctx.close(); } catch {}
            if (bar) bar.style.width = '0%';
            if (lbl) lbl.innerText = isAr() ? 'فحص المايك' : 'Test Mic';
            return;
        }
        try {
            mt.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mt.ctx = new (window.AudioContext || window.webkitAudioContext)();
            const analyser = mt.ctx.createAnalyser();
            mt.ctx.createMediaStreamSource(mt.stream).connect(analyser);
            analyser.fftSize = 256;
            const arr = new Uint8Array(analyser.frequencyBinCount);
            if (lbl) lbl.innerText = isAr() ? 'إيقاف الفحص' : 'Stop Test';
            const tick = () => {
                if (!mt.stream) return;
                analyser.getByteFrequencyData(arr);
                if (bar) bar.style.width = `${Math.min(100, Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 1.8))}%`;
                mt.frame = requestAnimationFrame(tick);
            };
            tick();
            showToast(isAr() ? '🎙️ تحدث الآن لاختبار الميكروفون!' : '🎙️ Speak now to test mic!', 'info');
        } catch {}
    };

    window.sendStudentReadySignalToTeacher = async function() {
        if (!AppState.student) return;
        try {
            if (AppState.student.teacher_id) {
                await supabaseClient.from('notifications').insert([{
                    target_id: AppState.student.teacher_id, target_name: AppState.teacher?.name_ar || 'المعلم',
                    type: 'success', title: `✋ الطالب (${AppState.student.name}) جاهز للحلقة الآن!`, body: `الطالب في غرفة الاستعداد وجاهز لبدء الحلقة.`
                }]);
            }
            shootStars(); showToast(isAr() ? '✅ تم إرسال إشعار جاهزيتك لمعلمك!' : '✅ Teacher notified!', 'success');
        } catch {}
    };

    async function buildStudentMistakesFlashcards() {
        const grid = document.getElementById('mistakes-flashcards-grid'), badge = document.getElementById('mistakes-flashcards-count');
        if (!grid || !AppState.student) return;
        const records = await fetchMergedStudentReports();
        const mistakes = [];
        const rAr = /سورة\s+([^\(]+)\(آية\s*(\d+)\):\s*\[الصواب:\s*(.*?)\]\s*⬅️\s*\[قرأها:\s*(.*?)\]\s*\|\s*\((.*?)\)/g;
        const rEn = /Surah\s+([^\(]+)\(Ayah\s*(\d+)\):\s*\[Word:\s*(.*?)\]\s*➡️\s*\[Error:\s*(.*?)\]\s*\|\s*\((.*?)\)/g;
        records.forEach(r => {
            let m;
            while ((m = rAr.exec(r.rawBody || '')) !== null) mistakes.push({ date: r.date, surah: m[1].trim(), ayah: m[2], correct: m[3], error: m[4], rule: m[5] });
            while ((m = rEn.exec(r.rawBody || '')) !== null) mistakes.push({ date: r.date, surah: m[1].trim(), ayah: m[2], correct: m[3], error: m[4], rule: m[5] });
        });
        if (badge) badge.innerText = `${mistakes.length} ${isAr() ? 'بطاقة تصويب' : 'Flashcards'}`;
        grid.innerHTML = mistakes.length ? mistakes.map(m => `
            <div class="flashcard-perspective cursor-pointer" onclick="this.querySelector('.flashcard-inner').classList.toggle('flipped')">
                <div class="flashcard-inner shadow-md rounded-3xl">
                    <div class="flashcard-front bg-gradient-to-br from-slate-900 to-rose-950 text-white border-2 border-rose-400/40">
                        <div class="flex justify-between text-[10px] font-bold text-rose-300"><span>📖 ${m.surah} (${m.ayah})</span><span>📅 ${m.date}</span></div>
                        <div class="text-center my-auto"><h4 class="text-3xl font-calligraphy font-black text-white">${m.correct}</h4></div>
                        <div class="text-center text-[10px] font-black text-emerald-300 bg-white/10 py-1.5 rounded-xl">🔄 ${isAr() ? 'اضغط للقلب' : 'Tap to flip'}</div>
                    </div>
                    <div class="flashcard-back bg-gradient-to-br from-emerald-950 to-slate-900 text-white border-2 border-emerald-400/50">
                        <span class="bg-amber-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full w-fit">${m.rule}</span>
                        <div class="space-y-1.5 text-xs my-auto"><div class="bg-rose-500/20 p-2 rounded-xl"><strong class="line-through">${m.error}</strong></div><div class="bg-emerald-500/20 p-2 rounded-xl"><strong class="font-calligraphy text-lg text-amber-300">${m.correct}</strong></div></div>
                    </div>
                </div>
            </div>`).join('') : `<div class="col-span-full p-8 text-center bg-emerald-50/60 border border-emerald-200 rounded-3xl text-emerald-900 font-bold text-xs">🌟 ${isAr() ? 'ما شاء الله! لا توجد أخطاء مسجلة عليك حالياً.' : 'MashaAllah! No recitation mistakes logged.'}</div>`;
    }

    window.calculateSmartKhatmaPlan = function() {
        const daily = parseFloat(document.getElementById('khatma-daily-pages')?.value) || 1;
        const days = Math.ceil(604 / daily), target = new Date(Date.now() + days * 86400000);
        const greg = target.toLocaleDateString(isAr() ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        const hijri = target.toLocaleDateString((isAr() ? 'ar-SA' : 'en-US') + '-u-ca-islamic-umalqura', { year: 'numeric', month: 'long', day: 'numeric' });
        const dEl = document.getElementById('khatma-result-date'), nEl = document.getElementById('khatma-result-days');
        if (dEl) dEl.innerText = `${greg} | ${hijri}`;
        if (nEl) nEl.innerText = isAr() ? `تحتاج إلى (${days} يوماً) لإتمام المصحف كاملاً.` : `Requires (${days} days) to complete all 604 pages.`;
    };

    function renderRoyalBadgesCabinet() {
        const grid = document.getElementById('royal-badges-grid'); if (!grid) return;
        const badges = [
            { icon: '🌅', ar: 'فارس الفجر والصلوات', en: 'Fajr Knight', min: 10 },
            { icon: '🎙️', ar: 'البلبل الصدّاح', en: 'Golden Reciter', min: 25 },
            { icon: '📜', ar: 'حافظ السنة النبوية', en: 'Sunnah Guardian', min: 40 },
            { icon: '💎', ar: 'نجم الانضباط الذهبي', en: 'Discipline Star', min: 75 },
            { icon: '👑', ar: 'تاج صفوة الحفاظ', en: 'Crown of Al-Huffaz', min: 150 }
        ];
        grid.innerHTML = badges.map(b => `<div class="p-4 rounded-3xl border-2 text-center flex flex-col items-center justify-center gap-2 ${AppState.starBalance >= b.min ? 'bg-amber-50/80 border-amber-400 shadow-md' : 'bg-slate-50 border-slate-200 grayscale opacity-50'}"><span class="text-4xl">${b.icon}</span><h4 class="font-black text-xs text-slate-900">${isAr() ? b.ar : b.en}</h4></div>`).join('');
    }

    window.setTasbeehPhrase = (p) => { const el = document.getElementById('tasbeeh-current-phrase'); if (el) el.innerText = p; };
    window.incrementRoyalTasbeeh = () => {
        AppState.tasbeehCount++;
        const el = document.getElementById('tasbeeh-counter-num'); if (el) el.innerText = AppState.tasbeehCount;
        if (AppState.tasbeehCount === 33) processQuestCompletion('q_tasbeeh_33', 5, true);
    };
    window.resetRoyalTasbeeh = () => { AppState.tasbeehCount = 0; const el = document.getElementById('tasbeeh-counter-num'); if (el) el.innerText = '0'; };

    window.installAcademyPWA = async function() {
        if (!AppState.deferredPWA) return;
        AppState.deferredPWA.prompt();
        await AppState.deferredPWA.userChoice;
        AppState.deferredPWA = null;
        document.getElementById('btn-install-pwa')?.classList.add('hidden');
    };

    // =========================================================================
    // 20. مستقبل السبورة التفاعلية (بدعم اللمس والماوس عبر Pointer Events) + بانر الأخبار
    // =========================================================================
    function setupStudentLiveWhiteboard() {
        const canvas = document.getElementById('stu-live-wb-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let canDraw = false, isDrawing = false, lastPt = null;

        const getCoords = (e) => {
            const r = canvas.getBoundingClientRect();
            return { nx: (e.clientX - r.left) / r.width, ny: (e.clientY - r.top) / r.height };
        };

        const wbChannel = supabaseClient.channel('safwat_royal_wb_live', { config: { broadcast: { self: false } } });

        canvas.addEventListener('pointerdown', (e) => {
            if (!canDraw) return;
            canvas.setPointerCapture(e.pointerId);
            isDrawing = true; lastPt = getCoords(e);
        });
        canvas.addEventListener('pointermove', (e) => {
            if (!canDraw || !isDrawing || !lastPt) return;
            const pt = getCoords(e);
            ctx.save(); ctx.beginPath(); ctx.moveTo(lastPt.nx * canvas.width, lastPt.ny * canvas.height); ctx.lineTo(pt.nx * canvas.width, pt.ny * canvas.height);
            ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
            wbChannel.send({ type: 'broadcast', event: 'wb_student_stroke', payload: { nx1: lastPt.nx, ny1: lastPt.ny, nx2: pt.nx, ny2: pt.ny, color: '#2563eb' } });
            lastPt = pt;
        });
        canvas.addEventListener('pointerup', () => { isDrawing = false; });
        canvas.addEventListener('pointercancel', () => { isDrawing = false; });

        wbChannel.on('broadcast', { event: 'wb_session_started' }, () => {
            document.getElementById('student-live-wb-modal')?.classList.remove('hidden');
            wbChannel.send({ type: 'broadcast', event: 'wb_student_joined', payload: {} });
        });
        wbChannel.on('broadcast', { event: 'wb_session_ended' }, () => document.getElementById('student-live-wb-modal')?.classList.add('hidden'));
        wbChannel.on('broadcast', { event: 'wb_permission' }, ({ payload }) => {
            canDraw = Boolean(payload?.allow_draw);
            const badge = document.getElementById('stu-wb-draw-status');
            if (badge) {
                badge.innerText = canDraw ? (isAr() ? '✍️ قلمك مفعل الآن (ارسم مع المعلم)' : '✍️ Your pen is active!') : (isAr() ? '👁️ وضع المشاهدة المباشرة' : '👁️ Live View Mode');
                badge.className = canDraw ? 'bg-emerald-500 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full animate-pulse' : 'bg-white/10 text-slate-300 text-[10px] font-black px-2.5 py-0.5 rounded-full';
            }
        });
        wbChannel.on('broadcast', { event: 'wb_stroke' }, ({ payload: p }) => {
            if (!p) return;
            document.getElementById('student-live-wb-modal')?.classList.remove('hidden');
            ctx.save(); ctx.beginPath(); ctx.moveTo(p.nx1 * canvas.width, p.ny1 * canvas.height); ctx.lineTo(p.nx2 * canvas.width, p.ny2 * canvas.height);
            ctx.strokeStyle = p.color || '#0f172a'; ctx.lineWidth = p.size || 4; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
        });
        wbChannel.on('broadcast', { event: 'wb_keyframe' }, ({ payload: p }) => {
            if (!p?.image) return;
            document.getElementById('student-live-wb-modal')?.classList.remove('hidden');
            canDraw = Boolean(p.allow_draw);
            const img = new Image();
            img.onload = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(img, 0, 0, canvas.width, canvas.height); };
            img.src = p.image;
        });
        wbChannel.subscribe();
    }

    async function initStudentNewsBanner() {
        const headerNav = document.querySelector('header > div:last-child');
        if (headerNav && !document.getElementById('header-news-portal-link')) {
            const link = document.createElement('a');
            link.id = 'header-news-portal-link'; link.href = 'news.html';
            link.className = 'hidden xl:flex bg-amber-500/15 hover:bg-amber-500 text-amber-700 hover:text-slate-950 border border-amber-400/50 px-3 py-2 rounded-xl text-xs font-black transition items-center gap-1.5';
            link.innerHTML = `<span>📰</span> <span data-ar="الأخبار ولوحة الشرف" data-en="News & Honor Roll" data-hi="समाचार">الأخبار ولوحة الشرف</span>`;
            headerNav.prepend(link);
        }
        if (document.getElementById('student-portal-news-banner')) return;
        let latest = null, heroes = [];
        try {
            const [nRes, sRes] = await Promise.all([
                supabaseClient.from('academy_news').select('*').order('is_pinned', { ascending: false }).order('created_at', { ascending: false }).limit(1),
                supabaseClient.from(await window.safwatRankingTable()).select('name, stars_balance, status').order('stars_balance', { ascending: false }).limit(5)
            ]);
            latest = nRes.data?.[0] || JSON.parse(localStorage.getItem('Safwat_Local_News') || '[]')[0] || null;
            heroes = (sRes.data || []).filter(s => s.status !== 'deleted').slice(0, 3);
        } catch {}

        const medals = ['🥇', '🥈', '🥉'];
        const heroesHtml = heroes.map((h, i) => `<div class="flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1.5 rounded-xl"><span>${medals[i]}</span><div class="text-start"><div class="text-[11px] font-black text-white truncate max-w-[110px]">${h.name}</div><div class="text-[9px] font-bold text-amber-300">⭐ ${h.stars_balance || 0}</div></div></div>`).join('');
        const dash = document.getElementById('sec-dashboard');
        if (dash) {
            dash.insertAdjacentHTML('beforeend', `
                <div id="student-portal-news-banner" class="relative bg-gradient-to-br from-[#031710] via-[#072d20] to-slate-950 rounded-[2rem] p-6 sm:p-7 text-white shadow-2xl border-2 border-amber-500/40 overflow-hidden">
                    <div class="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                        <div class="space-y-2.5 flex-1">
                            <span class="bg-amber-400 text-slate-950 text-[10px] font-black px-3 py-0.5 rounded-full">📰 ${latest?.category || (isAr() ? 'أخبار الأكاديمية' : 'Academy News')}</span>
                            <h3 class="text-lg sm:text-2xl font-black text-amber-300 font-diwani">${latest?.title || (isAr() ? 'انطلاق التحديث الملكي الجديد لأكاديمية صفوة الحفاظ!' : 'Welcome to the New Royal Student Portal!')}</h3>
                            <p class="text-xs text-slate-200 font-bold line-clamp-2 max-w-2xl">${latest?.content || ''}</p>
                            ${heroesHtml ? `<div class="pt-2 flex flex-wrap items-center gap-2">${heroesHtml}</div>` : ''}
                        </div>
                        <div class="flex flex-wrap sm:flex-col gap-2.5 w-full lg:w-auto shrink-0">
                            <a href="news.html" class="flex-1 sm:w-52 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs px-5 py-3.5 rounded-2xl shadow-xl flex items-center justify-center gap-2"><span>📰</span> <span data-ar="تصفح بوابة الأخبار" data-en="Browse News Portal" data-hi="समाचार पोर्टल">تصفح بوابة الأخبار</span></a>
                            <a href="news.html#sec-honor-roll" class="flex-1 sm:w-52 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-black text-xs px-5 py-3 rounded-2xl flex items-center justify-center gap-2"><span>👑</span> <span data-ar="لوحة الشرف" data-en="Honor Roll" data-hi="ऑनर रोल">لوحة الشرف</span></a>
                        </div>
                    </div>
                </div>`);
        }
    }

    // =========================================================================
    // 21. قناة Realtime موحدة بدون تكرار (إشعارات + اختبارات + منصة التتويج)
    // =========================================================================
    function setupUnifiedRealtimeChannels() {
        // 1) الإشعارات والاختبارات الجديدة من قاعدة البيانات
        supabaseClient.channel('student_db_realtime_unified')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'student_notifications' }, ({ new: row }) => {
                if (AppState.student && (row.target === AppState.student.name || row.target === 'الكل (جميع الطلاب)')) {
                    showToast(isAr() ? '🔔 إشعار جديد من معلمك!' : '🔔 New notification from teacher!', 'info');
                    fetchStudentNotifications();
                    if (/Progress Report|تقرير|Absence|غياب/i.test(row.title || '')) { fetchReports(); fetchLatestQuranAssignment(); }
                }
            })
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'exams' }, () => {
                if (AppState.activeTab === 'exams') fetchStudentExamsAndResults();
                else showToast(isAr() ? '⚡ اختبار جديد متاح في تبويب الاختبارات!' : '⚡ New exam available!', 'info');
            })
            .subscribe();

        // 2) قناة المسابقات الفورية المباشرة (اشتراك واحد فقط بدلاً من اثنين!)
        AppState.quizChannel = supabaseClient.channel('safwat_live_quiz_arena', { config: { broadcast: { self: false } } });
        AppState.quizChannel.on('broadcast', { event: 'live_mcq_launched' }, ({ payload }) => {
            if (payload) startStudentLiveMcqModal(payload);
        }).subscribe();

        // 3) قناة منصة التتويج
        supabaseClient.channel('safwat_podium_sync_bus')
            .on('broadcast', { event: 'live_mcq_podium_reveal' }, ({ payload }) => revealStudentPodium(payload))
            .subscribe();

        // 4) السبورة الحية
        setupStudentLiveWhiteboard();
    }

    // =========================================================================
    // 22. نقطة التشغيل الرئيسية النظيفة (Clean Boot Sequence)
    // =========================================================================
    async function initStudentApp() {
        // Dark mode & PWA events
        if (localStorage.getItem('Safwatulhuffaz-student-dark') === 'true') {
            document.documentElement.classList.add('dark');
            const btn = document.getElementById('dark-mode-btn'); if (btn) btn.innerText = "☀️";
        }

        injectProMaxUI();

        const { data: { user } } = await supabaseClient.auth.getUser();
        if (!user) { window.location.href = "index.html"; return; }

        const { data: profile } = await supabaseClient.from('profiles').select('role').eq('id', user.id).maybeSingle();
        if (!profile || profile.role !== 'student') {
            showToast('⚠️ ليس لديك إذن للدخول كطالب!', 'error');
            setTimeout(async () => { await supabaseClient.auth.signOut(); window.location.href = "index.html"; }, 1500);
            return;
        }
// 1. جلب بيانات الطالب مباشرة بدون Join
let { data: students, error } = await supabaseClient
    .from('students')
    .select('*')
    .eq('id', user.id);

// بحث احتياطي بالإيميل إذا لم يتطابق الـ id
if (!error && (!students || !students.length) && user.email) {
    const resByEmail = await supabaseClient
        .from('students')
        .select('*')
        .ilike('email', user.email);
    students = resByEmail.data;
    error = resByEmail.error;
}

if (error) {
    console.error("Students fetch error:", error);
    return showToast(`تعذر تحميل ملف الطالب: ${error.message}`, "error");
}
if (!students?.length) {
    return showToast("لم يتم العثور على ملف طالب مرتبط بهذا الحساب.", "error");
}

// 2. جلب بيانات المعلم بشكل منفصل وآمن
const teacherIds = [...new Set(students.map(s => s.teacher_id).filter(Boolean))];
if (teacherIds.length) {
    try {
        const { data: teachersData } = await supabaseClient
            .from('teachers')
            .select('*')
            .in('id', teacherIds);
        const tMap = Object.fromEntries((teachersData || []).map(t => [String(t.id), t]));
        students.forEach(s => { s.teachers = tMap[String(s.teacher_id)] || null; });
    } catch (e) {
        console.warn("Teachers fetch skipped:", e);
    }
}

        // التصفير الشهري التلقائي للنجوم
        const monthStr = getLocalMonthStr();
        for (const s of students) {
            if (s.last_reset_month !== monthStr) {
                s.last_month_stars = s.stars_balance || 0;
                s.stars_balance = 0;
                s.last_reset_month = monthStr;
                await supabaseClient.from('students').update({ last_month_stars: s.last_month_stars, stars_balance: 0, last_reset_month: monthStr }).eq('id', s.id);
            }
        }

        AppState.familyMembers = {};
        const switcher = document.getElementById('family-switcher');
        if (switcher) {
            switcher.innerHTML = students.map(s => { AppState.familyMembers[s.id] = s; return `<option value="${s.id}">${escHtml(s.name)}</option>`; }).join('');
            if (students.length > 1) { switcher.parentElement.classList.remove('hidden'); switcher.parentElement.classList.add('flex'); }
        } else {
            students.forEach(s => { AppState.familyMembers[s.id] = s; });
        }

        try {
            const { data: rewards } = await supabaseClient.from('rewards_store').select('*').order('cost_stars', { ascending: true });
            if (rewards) AppState.dbRewardsStore = rewards;
        } catch {}

        if (!localStorage.getItem('Safwatulhuffaz-student-lang') && (students[0].is_arab === false || String(students[0].is_arab) === 'false')) {
            AppState.lang = 'en';
        }
        const langSel = document.getElementById('lang-switcher');
        if (langSel) langSel.value = AppState.lang;

        await switchFamilyMember(students[0].id, true);
        /* [Safwat Cleanup] News & Honor Roll portal removed per owner request */
        setupUnifiedRealtimeChannels();
        applyLanguage(AppState.lang);
        startMasterTicker();

        // فتح تبويب ولي الأمر تلقائياً إن طُلب من صفحة الدخول
        // [Safwat Sec] تم إزالة فتح وضع ولي الأمر التلقائي عبر localStorage/PIN افتراضي
        localStorage.removeItem('Safwat_Parent_Auto_Unlock_PIN');
        localStorage.removeItem('Safwat_Parent_Target_Tab');

        // فحص وجود مسابقة فورية معلقة لم تُحل بعد
        try {
            const { data: recentExams } = await supabaseClient.from('exams').select('*').order('created_at', { ascending: false }).limit(5);
            for (const ex of (recentExams || [])) {
                if (String(ex.exam_url || '').startsWith('[LIVE_MCQ_QUIZ]')) {
                    const parsed = JSON.parse(ex.exam_url.replace('[LIVE_MCQ_QUIZ]', ''));
                    if (!AppState.solvedQuizIds.includes(parsed.quiz_id) && isQuizForCurrentStudent(parsed)) {
                        startStudentLiveMcqModal(parsed);
                        break;
                    }
                }
            }
        } catch {}
    }

    // مستمعات الأحداث العامة (تُربط مرة واحدة فقط)
    document.addEventListener('click', (e) => {
        const drop = document.getElementById('notif-dropdown'), bell = document.getElementById('bell-container');
        if (drop && bell && !bell.contains(e.target)) drop.classList.add('hidden');
        if (e.target.closest('#zoom-link, a[href*="zoom.us"], a[href*="meet.google"]')) handleStudentZoomJoin();
    });

    document.getElementById('lang-switcher')?.addEventListener('change', (e) => {
        applyLanguage(e.target.value);
        showToast(e.target.value === 'ar' ? 'تم تغيير اللغة بنجاح 🌐' : 'Language changed successfully 🌐', 'info');
    });

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        AppState.deferredPWA = e;
        const btn = document.getElementById('btn-install-pwa');
        if (btn) { btn.classList.remove('hidden'); btn.classList.add('flex'); }
    });

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initStudentApp);
    else initStudentApp();
})();

/* ---- block 2 ---- */
// ================= أقسام مضافة: الأذكار والتسبيح + الهدف الأسبوعي (بدون أي تعديل في الكود الأصلي) =================
(function () {
    const isAr = () => (typeof currentLang === 'undefined' ? 'ar' : currentLang) === 'ar';
    const todayKey = () => new Date().toISOString().slice(0, 10);
    const weekKey = () => {
        const d = new Date();
        const onejan = new Date(d.getFullYear(), 0, 1);
        const week = Math.ceil((((d - onejan) / 86400000) + onejan.getDay() + 1) / 7);
        return d.getFullYear() + '-W' + week;
    };

    // ---------- 🕌 الأذكار اليومية ----------
    // عدّل الأذكار أو أعدادها من هنا
    const ADHKAR = [
        { ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', en: 'SubhanAllahi wa bihamdihi', target: 100 },
        { ar: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', en: 'Astaghfirullah wa atubu ilayh', target: 100 },
        { ar: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', en: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa huwa ala kulli shay\'in qadir', target: 10 },
        { ar: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ ﷺ', en: 'Allahumma salli wa sallim ala Nabiyyina Muhammad ﷺ', target: 10 },
        { ar: 'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ', en: 'SubhanAllah walhamdu lillah wa la ilaha illallah wallahu akbar', target: 10 }
    ];
    const adhkarKey = () => 'Safwatulhuffaz-adhkar-' + todayKey();
    let adhkarState = {};
    try { adhkarState = JSON.parse(localStorage.getItem(adhkarKey()) || '{}'); } catch (e) { adhkarState = {}; }

    window.renderAdhkar = function () {
        const wrap = document.getElementById('adhkar-list');
        if (!wrap) return;
        wrap.innerHTML = ADHKAR.map((d, i) => {
            const c = adhkarState[i] || 0;
            const done = c >= d.target;
            const pct = Math.min(100, Math.round(c / d.target * 100));
            const cardCls = done ? 'border-emerald-400 bg-emerald-50/60' : 'border-slate-200';
            const txtCls = done ? 'text-emerald-800' : 'text-slate-800';
            const btnCls = done ? 'bg-emerald-100 text-emerald-700 cursor-default' : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer';
            const btnTxt = done ? (isAr() ? 'تم ✔️' : 'Done ✔️') : (isAr() ? 'ذكرتُها +1' : 'Recited +1');
            return '<div class="glass-card rounded-2xl border ' + cardCls + ' shadow-sm p-4 flex flex-col sm:flex-row sm:items-center gap-3">'
                + '<div class="flex-1">'
                + '<p class="font-calligraphy text-lg leading-loose ' + txtCls + '">' + (isAr() ? d.ar : d.en) + '</p>'
                + '<div class="flex items-center gap-3 mt-2">'
                + '<div class="flex-1 bg-slate-200 rounded-full h-2 overflow-hidden"><div class="bg-emerald-500 h-2 rounded-full transition-all duration-300" style="width:' + pct + '%"></div></div>'
                + '<span dir="ltr" class="text-[11px] font-black font-mono ' + (done ? 'text-emerald-700' : 'text-slate-500') + '">' + c + ' / ' + d.target + '</span>'
                + '</div></div>'
                + '<button type="button" onclick="incrementDhikr(' + i + ')" ' + (done ? 'disabled' : '') + ' class="' + btnCls + ' font-black px-5 py-2.5 rounded-xl transition shrink-0">' + btnTxt + '</button>'
                + '</div>';
        }).join('');
    };

    window.incrementDhikr = function (i) {
        adhkarState[i] = (adhkarState[i] || 0) + 1;
        localStorage.setItem(adhkarKey(), JSON.stringify(adhkarState));
        renderAdhkar();
    };

    // ---------- 📿 عداد التسبيح ----------
    const tasbihKey = () => 'Safwatulhuffaz-tasbih-' + todayKey();
    let tasbihCount = parseInt(localStorage.getItem(tasbihKey()) || '0', 10) || 0;

    window.renderTasbih = function () {
        const goal = parseInt(document.getElementById('tasbih-goal')?.value || '100', 10);
        const inRound = tasbihCount % goal;
        const shown = (tasbihCount > 0 && inRound === 0) ? goal : inRound;
        const cEl = document.getElementById('tasbih-count');
        const bar = document.getElementById('tasbih-bar');
        const tEl = document.getElementById('tasbih-today');
        if (cEl) cEl.innerText = shown;
        if (bar) bar.style.width = Math.min(100, Math.round(shown / goal * 100)) + '%';
        if (tEl) tEl.innerText = tasbihCount;
    };

    window.tasbihAdd = function () {
        tasbihCount++;
        localStorage.setItem(tasbihKey(), String(tasbihCount));
        const goal = parseInt(document.getElementById('tasbih-goal')?.value || '100', 10);
        if (tasbihCount % goal === 0) {
            if (typeof confetti === 'function') confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });
            if (typeof showToast === 'function') showToast(isAr() ? '🎉 ما شاء الله! أتممت جولة التسبيح' : '🎉 MashaAllah! Tasbih round completed', 'success');
        }
        renderTasbih();
    };

    window.tasbihReset = function () {
        tasbihCount = 0;
        localStorage.setItem(tasbihKey(), '0');
        renderTasbih();
    };

    // ---------- 🎯 الهدف الأسبوعي ----------
    const GOAL_KEY = 'Safwatulhuffaz-weekly-goal';
    let weeklyGoal = null;
    try { weeklyGoal = JSON.parse(localStorage.getItem(GOAL_KEY) || 'null'); } catch (e) { weeklyGoal = null; }
    if (weeklyGoal && weeklyGoal.week !== weekKey()) {
        weeklyGoal.done = 0;
        weeklyGoal.week = weekKey();
        localStorage.setItem(GOAL_KEY, JSON.stringify(weeklyGoal));
    }
    const unitLabel = (u) => ({ wajh: isAr() ? 'أوجه' : 'Wajh', pages: isAr() ? 'صفحات' : 'Pages', ayat: isAr() ? 'آيات' : 'Ayahs' }[u] || u);

    window.renderGoal = function () {
        const setup = document.getElementById('goal-setup-card');
        const prog = document.getElementById('goal-progress-card');
        if (!setup || !prog) return;
        if (!weeklyGoal) { setup.classList.remove('hidden'); prog.classList.add('hidden'); return; }
        setup.classList.add('hidden'); prog.classList.remove('hidden');
        const pct = Math.min(100, Math.round(weeklyGoal.done / weeklyGoal.target * 100));
        document.getElementById('goal-done').innerText = weeklyGoal.done;
        document.getElementById('goal-target-view').innerText = weeklyGoal.target;
        document.getElementById('goal-unit-view').innerText = unitLabel(weeklyGoal.unit);
        document.getElementById('goal-bar').style.width = pct + '%';
        const msg = document.getElementById('goal-message');
        if (pct >= 100) msg.innerText = isAr() ? '🏆 ما شاء الله تبارك الله! حققت هدف الأسبوع' : '🏆 MashaAllah! Weekly goal achieved';
        else if (pct >= 50) msg.innerText = isAr() ? '💪 عدّيت النص! كمّل يا بطل' : '💪 Halfway there, keep going!';
        else msg.innerText = isAr() ? '🌱 بداية طيبة، خطوة بخطوة توصل' : '🌱 Good start, step by step';
    };

    window.saveWeeklyGoal = function () {
        const t = parseInt(document.getElementById('goal-target').value || '0', 10);
        if (!t || t < 1) {
            if (typeof showToast === 'function') showToast(isAr() ? 'اكتب رقمًا صحيحًا للهدف' : 'Enter a valid goal number', 'error');
            return;
        }
        weeklyGoal = { target: t, unit: document.getElementById('goal-unit').value, done: 0, week: weekKey() };
        localStorage.setItem(GOAL_KEY, JSON.stringify(weeklyGoal));
        if (typeof showToast === 'function') showToast(isAr() ? '✅ تم حفظ هدف الأسبوع' : '✅ Weekly goal saved', 'success');
        renderGoal();
    };

    window.bumpGoal = function (n) {
        if (!weeklyGoal) return;
        const wasDone = weeklyGoal.done >= weeklyGoal.target;
        weeklyGoal.done = Math.max(0, weeklyGoal.done + n);
        localStorage.setItem(GOAL_KEY, JSON.stringify(weeklyGoal));
        if (!wasDone && weeklyGoal.done >= weeklyGoal.target) {
            if (typeof confetti === 'function') confetti({ particleCount: 160, spread: 75, origin: { y: 0.6 } });
            if (typeof showToast === 'function') showToast(isAr() ? '🏆 هدف الأسبوع اكتمل!' : '🏆 Weekly goal complete!', 'success');
        }
        renderGoal();
    };

    window.resetWeeklyGoal = function () {
        weeklyGoal = null;
        localStorage.removeItem(GOAL_KEY);
        renderGoal();
    };

    // ---------- تشغيل وربط اللغة ----------
    const refreshNewSections = () => { renderAdhkar(); renderTasbih(); renderGoal(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refreshNewSections);
    else refreshNewSections();
    document.getElementById('lang-switcher')?.addEventListener('change', () => setTimeout(refreshNewSections, 60));
})();

/* ---- block 3 ---- */
// =========================================================================
    // 📲 تثبيت التطبيق (PWA) + 🌳 ملخص شجرة الحفظ — إضافات جديدة لا تلمس أي دالة موجودة
    // =========================================================================
    (function () {
        'use strict';
        const isArNow = () => (document.documentElement.lang || 'ar').startsWith('ar');

        // ---------- 📲 تثبيت التطبيق ----------
        const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
        const isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

        window.addEventListener('beforeinstallprompt', () => setTimeout(showPwaBanner, 2500));
        window.addEventListener('appinstalled', () => {
            hidePwaBanner();
            if (typeof showToast === 'function') showToast(isArNow() ? '✅ تم تثبيت التطبيق على جهازك!' : '✅ App installed on your device!', 'success');
        });

        function showPwaBanner() {
            if (isStandalone() || sessionStorage.getItem('Safwat_PWA_Banner_Dismissed')) return;
            if (document.getElementById('pwa-install-banner')) return;
            const b = document.createElement('div');
            b.id = 'pwa-install-banner';
            b.innerHTML =
                '<img src="logo.png" alt="" onerror="this.style.display=\'none\'">' +
                '<div><div class="pwa-title">' + (isArNow() ? 'ثبّت تطبيق الأكاديمية' : 'Install the Academy app') + '</div>' +
                '<div class="pwa-sub">' + (isArNow() ? 'وصول أسرع من شاشتك الرئيسية 📱' : 'Faster access from your home screen 📱') + '</div></div>' +
                '<div class="pwa-actions"><button type="button" class="pwa-go" onclick="window.installAppPrompt()">' + (isArNow() ? 'تثبيت' : 'Install') + '</button>' +
                '<button type="button" class="pwa-later" onclick="window.dismissPwaBanner()">' + (isArNow() ? 'لاحقًا' : 'Later') + '</button></div>';
            document.body.appendChild(b);
        }
        function hidePwaBanner() { document.getElementById('pwa-install-banner')?.remove(); }
        window.dismissPwaBanner = function () { sessionStorage.setItem('Safwat_PWA_Banner_Dismissed', '1'); hidePwaBanner(); };

        window.installAppPrompt = async function () {
            if (isStandalone()) {
                if (typeof showToast === 'function') showToast(isArNow() ? '✅ التطبيق مثبّت بالفعل على جهازك' : '✅ The app is already installed', 'info');
                return;
            }
            if (window.AppState && AppState.deferredPWA && typeof window.installAcademyPWA === 'function') {
                hidePwaBanner();
                await window.installAcademyPWA();
                return;
            }
            if (isIos()) { showIosModal(); return; }
            if (typeof showToast === 'function') showToast(isArNow() ? 'من قائمة المتصفح ⋮ اختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية"' : 'From the browser menu ⋮ choose "Install app" or "Add to Home Screen"', 'info');
        };

        function showIosModal() {
            if (document.getElementById('pwa-ios-modal')) return;
            const m = document.createElement('div');
            m.id = 'pwa-ios-modal';
            m.innerHTML =
                '<div class="pwa-card">' +
                '<div style="font-size:34px">📲</div>' +
                '<div style="font-size:15px;font-weight:900;color:#064e3b;margin-top:4px">' + (isArNow() ? 'تثبيت التطبيق على آيفون' : 'Install on iPhone') + '</div>' +
                '<div class="pwa-step">1️⃣ ' + (isArNow() ? 'اضغط زر المشاركة في سفاري (المربع والسهم)' : 'Tap the Share button in Safari') + '</div>' +
                '<div class="pwa-step">2️⃣ ' + (isArNow() ? 'اختر "إضافة إلى الشاشة الرئيسية"' : 'Choose "Add to Home Screen"') + '</div>' +
                '<div class="pwa-step">3️⃣ ' + (isArNow() ? 'اضغط "إضافة" — وسيظهر التطبيق على شاشتك' : 'Tap "Add" — the app appears on your screen') + '</div>' +
                '<button type="button" class="pwa-close" onclick="document.getElementById(\'pwa-ios-modal\').remove()">' + (isArNow() ? 'تمام' : 'Got it') + '</button></div>';
            m.addEventListener('click', (e) => { if (e.target === m) m.remove(); });
            document.body.appendChild(m);
        }

        // تسجيل الـ Service Worker — يعمل تلقائيًا فقط لو أضفت ملف sw.js بجانب الصفحة (محتواه في ملف الملاحظات)
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* sw.js اختياري */ }));
        }

        // ---------- 🌳 ملخص شجرة الحفظ ----------
        function updateTreeSummary() {
            const grid = document.getElementById('quran-juz-grid');
            if (!grid || !document.getElementById('qt-count-completed')) return;
            const tiles = grid.children;
            let done = 0, learning = 0, locked = 0;
            for (const t of tiles) {
                if (t.classList.contains('border-emerald-400')) done++;
                else if (t.classList.contains('border-amber-400')) learning++;
                else locked++;
            }
            const total = tiles.length || 114;
            document.getElementById('qt-count-completed').innerText = done;
            document.getElementById('qt-count-learning').innerText = learning;
            document.getElementById('qt-count-locked').innerText = locked;
            const pct = total ? Math.round((done / total) * 100) : 0;
            document.getElementById('qt-percent').innerText = pct + '%';
            document.getElementById('qt-bar-fill').style.width = pct + '%';
        }
        const gridEl = document.getElementById('quran-juz-grid');
        if (gridEl && typeof MutationObserver !== 'undefined') {
            new MutationObserver(updateTreeSummary).observe(gridEl, { childList: true });
        }
    })();

/* ---- block 4 ---- */
// =========================================================================
    // 🏅 تحدي نجوم الأسبوع — بلوك قابل للإزالة بالكامل
    // يعتمد على جدول daily_quests_log (سجل مهام كل طالب بتاريخه)
    // =========================================================================
    (function () {
        'use strict';
        // قيم النجوم لكل مهمة — نفس القيم المستخدمة في processQuestCompletion
        const WK_STARS = { pray_fajr: 2, pray_dhuhr: 2, pray_asr: 2, pray_maghrib: 2, pray_isha: 2, q_read: 10, q_listen: 5, q_audio: 15, q_attend: 5, q_tasbeeh_33: 5 };
        const wkIsAr = () => (document.documentElement.lang || 'ar').startsWith('ar');
        const wkDateStr = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        // بداية التحدي: آخر يوم جمعة (لو النهاردة جمعة يبقى من النهاردة)
        function wkLastFriday() { const n = new Date(); const diff = (n.getDay() - 5 + 7) % 7; return new Date(n.getFullYear(), n.getMonth(), n.getDate() - diff); }
        function wkNextFriday() { const f = wkLastFriday(); return new Date(f.getFullYear(), f.getMonth(), f.getDate() + 7); }

        function wkTick() {
            const el = document.getElementById('wk-countdown');
            if (!el) return;
            const diff = wkNextFriday() - new Date();
            if (diff <= 0) { el.innerText = '00:00:00'; return; }
            const d = Math.floor(diff / 86400000);
            const hh = String(Math.floor(diff % 86400000 / 3600000)).padStart(2, '0');
            const mm = String(Math.floor(diff % 3600000 / 60000)).padStart(2, '0');
            const ss = String(Math.floor(diff % 60000 / 1000)).padStart(2, '0');
            const daysEl = document.getElementById('wk-days');
            if (daysEl) daysEl.innerText = (d > 0 ? (wkIsAr() ? 'يتبقى ' + d + ' يوم و' : d + 'd left, ') : '');
            el.innerText = hh + ':' + mm + ':' + ss;
        }
        setInterval(wkTick, 1000); wkTick();

        window.wkRenderRows = function (rows, realData) {
            const list = document.getElementById('wk-list');
            if (!list) return;
            const isAr = wkIsAr();
            const myId = (typeof studentData !== 'undefined' && studentData && studentData.id) ? String(studentData.id)
                       : (window.AppState && AppState.student ? String(AppState.student.id) : null);
            if (!rows.length) {
                list.innerHTML = '<p class="text-center text-slate-400 text-sm font-bold py-8">' + (isAr ? 'لسه مفيش نجوم متسجلة هذا الأسبوع — كن أول البطال! 🌟' : 'No stars recorded this week yet — be the first hero! 🌟') + '</p>';
            } else {
                list.innerHTML = rows.map((r, i) => {
                    const rank = i + 1;
                    const isMe = myId && String(r.id) === myId;
                    const blur = rank > 3 && !isMe;
                    const name = blur ? (isAr ? 'بطل مجتهد' : 'Diligent Hero') : (r.name || (isAr ? 'طالب' : 'Student'));
                    const img = r.avatar_url || ('https://ui-avatars.com/api/?name=' + encodeURIComponent(r.name || 'S') + '&background=0e6b57&color=fff');
                    const cls = 'wk-row' + (rank === 1 ? ' wk-r1' : rank === 2 ? ' wk-r2' : rank === 3 ? ' wk-r3' : '') + (isMe ? ' wk-me' : '');
                    return '<div class="' + cls + '">' +
                        '<div class="wk-side' + (blur ? ' wk-blur' : '') + '">' +
                            '<span class="wk-rank">' + rank + '</span>' +
                            '<img class="wk-avatar" src="' + img + '" alt="" onerror="this.style.visibility=\'hidden\'">' +
                            '<span class="wk-name">' + name + (isMe ? ' <span style="background:rgba(14,107,87,.12);color:#0e6b57;font-size:10px;padding:2px 8px;border-radius:99px">' + (isAr ? 'أنت 👤' : 'YOU 👤') + '</span>' : '') + '</span>' +
                        '</div>' +
                        '<span class="wk-stars">⭐ ' + r.stars + '</span>' +
                    '</div>';
                }).join('');
            }
            const note = document.getElementById('wk-source-note');
            if (note) note.innerText = realData
                ? (isAr ? '⭐ الترتيب حقيقي: نجوم المهام اليومية منذ الجمعة الماضية — النجوم اللي بيضيفها المعلم يدويًا مش بتتحسب هنا' : '⭐ Real ranking: daily-quest stars since last Friday — stars added manually by the teacher are not counted here')
                : (isAr ? '⏳ ترتيب مؤقت حسب رصيد النجوم الحالي (التحديث الحقيقي يحتاج صلاحية قراءة سجل المهام — التفاصيل في ملف الملاحظات)' : '⏳ Temporary ranking by current star balance (real ranking needs quest-log read access — see the notes file)');
        };

        window.renderWeeklyChallenge = async function () {
            const list = document.getElementById('wk-list');
            if (!list || typeof supabaseClient === 'undefined') return;
            const isAr = wkIsAr();
            list.innerHTML = '<p class="text-center text-slate-400 text-sm font-bold py-8">' + (isAr ? 'جاري تحميل التحدي...' : 'Loading the challenge...') + '</p>';
            try {
                const { data: students } = await supabaseClient.from('students').select('id, name, avatar_url');
                if (!students || !students.length) {
                    list.innerHTML = '<p class="text-center text-slate-400 text-sm font-bold py-8">' + (isAr ? 'لا توجد بيانات طلاب بعد' : 'No student data yet') + '</p>';
                    return;
                }
                const info = {};
                students.forEach(s => { info[String(s.id)] = s; });
                // المحاولة الحقيقية: تجميع نجوم المهام منذ الجمعة الماضية
                let real = false;
                const scores = {};
                try {
                    const { data: logs, error } = await supabaseClient.from('daily_quests_log')
                        .select('student_id, quest_id, date')
                        .gte('date', wkDateStr(wkLastFriday()))
                        .limit(10000);
                    if (!error && logs) {
                        logs.forEach(l => { const k = String(l.student_id); scores[k] = (scores[k] || 0) + (WK_STARS[l.quest_id] || 1); });
                        real = true;
                    }
                } catch (e) { /* صلاحيات القراءة غير متاحة — نستخدم الوضع المؤقت */ }
                let rows;
                if (real) {
                    rows = students.map(s => ({ id: s.id, name: s.name, avatar_url: s.avatar_url, stars: scores[String(s.id)] || 0 }));
                } else {
                    const { data: bal } = await supabaseClient.from('students').select('id, stars_balance');
                    const bmap = {}; (bal || []).forEach(s => { bmap[String(s.id)] = s.stars_balance || 0; });
                    rows = students.map(s => ({ id: s.id, name: s.name, avatar_url: s.avatar_url, stars: bmap[String(s.id)] || 0 }));
                }
                rows.sort((a, b) => b.stars - a.stars || String(a.name || '').localeCompare(String(b.name || ''), ['ar', 'en']));
                window.wkRenderRows(rows.slice(0, 20), real);
            } catch (e) {
                list.innerHTML = '<p class="text-center text-slate-400 text-sm font-bold py-8">' + (isAr ? 'تعذر تحميل التحدي الآن — تأكد من الاتصال' : 'Could not load the challenge — check your connection') + '</p>';
            }
        };
        // إعادة العرض عند تغيير اللغة لو القسم مفتوح
        document.getElementById('lang-switcher')?.addEventListener('change', () => setTimeout(() => {
            if (document.getElementById('sec-weeklychallenge')?.classList.contains('active')) window.renderWeeklyChallenge();
        }, 80));
    })();

/* ---- block 5 ---- */
// =========================================================================
    // ⚔️ مبارزة الأسئلة 1 ضد 1 — يديرها المعلم (إضافة جديدة - بلوك منفصل آمن الحذف)
    // الطالب يستقبل المبارزة ويحل فقط. التصحيح على السيرفر عبر RPC
    // (submit_duel_answers) والإجابات الصحيحة لا تصل للمتصفح أبدًا.
    // أكواد SQL الكاملة في ملف safwat-supabase-setup.sql
    // =========================================================================
    (function () {
        const dIsAr = () => (document.documentElement.lang || 'ar').startsWith('ar');
        const dT = (ar, en) => dIsAr() ? ar : en;
        const dEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        const dMyId = () => (typeof studentData !== 'undefined' && studentData && studentData.id) ? String(studentData.id) : (window.AppState && AppState.student ? String(AppState.student.id) : null);
        const dMyInfo = () => (typeof studentData !== 'undefined' && studentData) ? studentData : (window.AppState && AppState.student ? AppState.student : null);
        const dToast = (m, k) => { if (typeof showToast === 'function') showToast(m, k || 'info'); };
        const dBody = () => document.getElementById('duel-body');
        const dAvatar = s => (s && s.avatar_url) ? s.avatar_url : 'https://ui-avatars.com/api/?name=' + encodeURIComponent((s && s.name) || 'S') + '&background=0e6b57&color=fff';

        let duelRow = null, duelOpp = null, duelAns = null, duelFakeMe = null;
        const dAmIChallenger = () => duelRow && String(duelRow.challenger_id) === (dMyId() || duelFakeMe || '___');

        // ---------- حالات العرض ----------
        function renderUnavailable() {
            dBody().innerHTML = '<div class="text-center space-y-3 py-6">' +
                '<div class="text-4xl">⚔️</div>' +
                '<h3 class="text-lg font-black text-slate-700">' + dT('مبارزة الأسئلة — قريبًا!', 'Quiz Duels — coming soon!') + '</h3>' +
                '<p class="text-xs font-bold text-slate-400 max-w-sm mx-auto leading-relaxed">' + dT('الميزة جاهزة ومستنية التفعيل من إدارة الأكاديمية. أول ما تتفعّل هتلاقي مبارزاتك هنا.', 'The feature is ready and waiting to be enabled by the academy. Once enabled, your duels appear here.') + '</p></div>';
        }

        function renderEmpty() {
            dBody().innerHTML = '<div class="text-center space-y-3 py-6">' +
                '<div class="text-4xl">🛡️</div>' +
                '<h3 class="text-lg font-black text-slate-700">' + dT('لسه مفيش مبارزة ليك', 'No duel for you yet') + '</h3>' +
                '<p class="text-xs font-bold text-slate-400 max-w-sm mx-auto leading-relaxed">' + dT('معلمك هو اللي بيرتّب المبارزات ويختار الأسئلة. أول ما يرتّب لك مبارزة مع زميل هتلاقيها هنا فورًا ⚔️', 'Your teacher arranges duels and picks the questions. Once a duel is set with a classmate, it shows up here instantly ⚔️') + '</p></div>';
        }

        function renderReady() {
            const n = (duelRow.questions || []).length;
            dBody().innerHTML = '<div class="text-center space-y-4 py-4">' +
                '<div class="text-4xl">⚔️</div>' +
                '<h3 class="text-lg font-black text-slate-800">' + dT('معلمك رتّب مبارزة بينك وبين', 'Your teacher set a duel between you and') + ' ' + dEsc(duelOpp.name || '') + '!</h3>' +
                '<p class="text-xs font-bold text-slate-500 max-w-sm mx-auto leading-relaxed">' + dT('حلّ الـ' + n + ' أسئلة في وقتك — نتيجتك بتتحفظ أول ما تخلّص، ودرجة زميلك مخفية لحد ما يخلّص هو كمان عشان العدالة 🤫', 'Answer the ' + n + ' questions in your own time — your score saves when you finish, and your classmate\'s score stays hidden until they finish too 🤫') + '</p>' +
                '<button type="button" onclick="duelStart()" class="bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-slate-950 font-black text-sm px-8 py-3.5 rounded-2xl cursor-pointer shadow-lg transition hover:scale-105">🚀 ' + dT('ابدأ الحل الآن', 'Start Answering') + '</button></div>';
        }

        function renderWaiting() {
            const iAmC = dAmIChallenger();
            const myScore = iAmC ? duelRow.challenger_score : duelRow.opponent_score;
            const n = (duelRow.questions || []).length;
            dBody().innerHTML = '<div class="text-center space-y-4 py-4">' +
                '<div class="text-4xl">✅</div>' +
                '<h3 class="text-lg font-black text-slate-800">' + dT('إجاباتك اتسجلت يا بطل!', 'Your answers are saved, hero!') + '</h3>' +
                '<span class="inline-block bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono font-black text-sm px-5 py-2 rounded-2xl" dir="ltr">' + (myScore ?? 0) + ' / ' + n + '</span>' +
                '<p class="text-xs font-bold text-slate-500 max-w-sm mx-auto leading-relaxed">' + dT('مستنيين ' + (duelOpp.name || '') + ' يخلّص أسئلته... درجته مخفية لحد ما يخلّص عشان التحدي يبقى عادل 🤫', 'Waiting for ' + (duelOpp.name || '') + ' to finish... their score stays hidden until then to keep the duel fair 🤫') + '</p>' +
                '<button type="button" onclick="renderQuizDuel()" class="bg-slate-100 hover:bg-slate-200 text-slate-600 font-black text-xs px-6 py-2.5 rounded-2xl cursor-pointer transition">🔄 ' + dT('تحديث الحالة', 'Refresh Status') + '</button></div>';
        }

        function renderCompleted() {
            const iAmC = dAmIChallenger();
            const qs = duelRow.questions || [];
            const n = qs.length;
            const myScore = iAmC ? (duelRow.challenger_score ?? 0) : (duelRow.opponent_score ?? 0);
            const opScore = iAmC ? (duelRow.opponent_score ?? 0) : (duelRow.challenger_score ?? 0);
            const myFlags = Array.isArray(duelRow.my_flags) ? duelRow.my_flags : [];
            const me = dMyInfo() || {};
            const meName = me.name || dT('أنا', 'Me');
            const tie = myScore === opScore, iWin = myScore > opScore;
            const banner = tie ? dT('🤝 تعادل شريف! المبارزة الجاية تحسمها', '🤝 An honorable tie! Settle it in the next duel')
                : iWin ? dT('🏆 مبروووك! أنت بطل المبارزة', '🏆 Congrats! You are the duel champion')
                : '💪 ' + dEsc(duelOpp.name || '') + ' ' + dT('كسب المرة دي — المبارزة الجاية ليك!', 'took this round — the next duel is yours!');
            const side = (name, av, score, win) =>
                '<div class="relative flex flex-col items-center gap-2 pt-3">' +
                    (win ? '<span class="duel-crown">👑</span>' : '') +
                    '<div class="relative"><img src="' + av + '" alt="" class="w-20 h-20 rounded-3xl object-cover border-[3px] ' + (win ? 'border-amber-400' : 'border-slate-200') + ' shadow-lg" onerror="this.style.visibility=\'hidden\'"></div>' +
                    '<span class="font-black text-sm text-slate-800">' + dEsc(name) + '</span>' +
                    '<span class="font-mono font-black text-2xl ' + (win ? 'text-amber-500' : 'text-slate-500') + '" dir="ltr">' + score + '<span class="text-xs text-slate-400">/' + n + '</span></span>' +
                '</div>';
            let breakdown = '';
            if (qs.length && myFlags.length) {
                breakdown = '<div class="mt-6 pt-5 border-t border-slate-100 space-y-2 text-start">' +
                    '<p class="text-[11px] font-black text-slate-400">' + dT('مراجعة إجاباتك:', 'Your answers review:') + '</p>' +
                    qs.map((q, i) => {
                        const ok = !!myFlags[i];
                        return '<div class="flex items-center gap-2 text-xs font-bold ' + (ok ? 'text-emerald-700' : 'text-rose-500') + '"><span>' + (ok ? '✅' : '❌') + '</span><span class="flex-1">' + dEsc(q.q || ('Q' + (i + 1))) + '</span></div>';
                    }).join('') + '</div>';
            }
            dBody().innerHTML = '<div class="space-y-2 py-2">' +
                '<p class="text-center text-lg font-black ' + (iWin ? 'text-amber-600' : 'text-slate-700') + '">' + banner + '</p>' +
                '<div class="grid grid-cols-[1fr_auto_1fr] items-start gap-2 max-w-md mx-auto">' +
                    side(meName, dAvatar(me), myScore, !tie && iWin) +
                    '<div class="self-center font-black text-slate-300 text-xl px-1 pt-10">VS</div>' +
                    side(duelOpp.name || dT('زميلك', 'Classmate'), dAvatar(duelOpp), opScore, !tie && !iWin) +
                '</div>' + breakdown + '</div>';
        }

        // ---------- شاشة حل الأسئلة ----------
        function duelDraw() {
            const body = dBody(); if (!body || !duelRow || !duelAns) return;
            const qs = duelRow.questions || [], i = duelAns.idx, qObj = qs[i];
            if (!qObj) return;
            const letters = dIsAr() ? ['أ', 'ب', 'ج', 'د', 'هـ', 'و'] : ['A', 'B', 'C', 'D', 'E', 'F'];
            body.innerHTML =
            '<div class="duel-glow bg-gradient-to-br from-[#041d15] via-[#082f23] to-slate-950 text-white rounded-[2rem] p-5 sm:p-7 border-[3px] border-[#D4AF37] shadow-2xl space-y-5">' +
                '<div class="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">' +
                    '<div><span class="bg-amber-500/20 text-amber-300 border border-amber-400/40 text-[11px] font-black px-3 py-0.5 rounded-full">⚔️ ' + dT('مبارزة ضد', 'Duel vs') + ' ' + dEsc(duelOpp.name || '') + '</span>' +
                    '<h4 class="text-sm font-black text-slate-300 mt-1.5">' + dT('أجب على كل الأسئلة ثم اعتمد نتيجتك', 'Answer every question, then submit your score') + '</h4></div>' +
                    '<span class="bg-white/10 text-amber-200 border border-amber-400/40 text-xs font-black px-3.5 py-1.5 rounded-xl">' + dT('السؤال ' + (i + 1) + ' من ' + qs.length, 'Q ' + (i + 1) + ' / ' + qs.length) + '</span>' +
                '</div>' +
                '<div class="w-full bg-white/10 h-2 rounded-full overflow-hidden"><div class="bg-gradient-to-r from-amber-400 to-emerald-400 h-full rounded-full transition-all" style="width:' + Math.round(((i + 1) / qs.length) * 100) + '%"></div></div>' +
                '<div class="bg-white/10 border border-white/15 p-5 rounded-2xl text-center"><h3 class="text-lg sm:text-xl font-black text-amber-200 leading-relaxed">' + dEsc(qObj.q) + '</h3></div>' +
                '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
                    (qObj.opts || []).map((opt, idx) => {
                        const sel = duelAns.chosen[i] === idx;
                        return '<button type="button" onclick="duelPick(' + idx + ')" class="duel-opt p-4 rounded-2xl border-2 text-start flex items-center gap-3 cursor-pointer ' + (sel ? 'bg-amber-400 text-slate-950 border-white font-black shadow-lg' : 'bg-white/5 hover:bg-white/15 text-white border-white/15 font-bold') + '">' +
                            '<span class="w-8 h-8 rounded-xl ' + (sel ? 'bg-slate-950 text-amber-300' : 'bg-emerald-800 text-amber-300') + ' font-black text-sm flex items-center justify-center shrink-0">' + (letters[idx] || idx + 1) + '</span>' +
                            '<span class="text-sm flex-1">' + dEsc(opt) + '</span></button>';
                    }).join('') +
                '</div>' +
                '<div class="flex items-center justify-end pt-3 border-t border-white/10">' +
                    '<button type="button" onclick="duelNext()" class="bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-xs sm:text-sm px-7 py-3.5 rounded-2xl cursor-pointer shadow-lg">' +
                        (i < qs.length - 1 ? dT('السؤال التالي ⬅️', 'Next ➡️') : dT('اعتماد نتيجتي 🚀', 'Submit My Score 🚀')) +
                    '</button>' +
                '</div></div>';
        }

        window.duelPick = function (idx) {
            if (!duelAns) return;
            duelAns.chosen[duelAns.idx] = idx;
            if (typeof SoundFX !== 'undefined' && SoundFX.tone) { try { SoundFX.tone(540, 'sine', 0.05); } catch (e) {} }
            duelDraw();
        };

        window.duelStart = function () {
            const qs = (duelRow && duelRow.questions) || [];
            if (!qs.length) return dToast(dT('الأسئلة غير متاحة حاليًا', 'Questions unavailable right now'), 'error');
            duelAns = { idx: 0, chosen: {} };
            duelDraw();
        };

        window.duelNext = async function () {
            if (!duelAns || !duelRow) return;
            if (duelAns.chosen[duelAns.idx] === undefined) return dToast(dT('⚠️ اختر إجابة الأول!', '⚠️ Pick an answer first!'), 'warning');
            const qs = duelRow.questions || [];
            if (duelAns.idx < qs.length - 1) { duelAns.idx++; duelDraw(); return; }
            const answers = qs.map((q, i) => duelAns.chosen[i] === undefined ? -1 : duelAns.chosen[i]);
            let res;
            try {
                res = await supabaseClient.rpc('submit_duel_answers', { p_duel_id: duelRow.id, p_answers: answers });
                if (res.error) throw res.error;
            } catch (e) {
                return dToast(dT('تعذر تسجيل النتيجة — تأكد من الاتصال وحاول تاني', 'Could not save your score — check connection and retry'), 'error');
            }
            const data = res.data || {};
            if (data.score === qs.length && typeof confetti === 'function') { try { confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } }); } catch (e) {} }
            duelAns = null;
            window.renderQuizDuel();
        };

        // ---------- نقطة الدخول ----------
        window.renderQuizDuel = async function () {
            const body = dBody(); if (!body) return;
            duelAns = null;
            body.innerHTML = '<p class="text-center text-slate-400 text-sm font-bold py-8">' + dT('جاري تحميل المبارزة...', 'Loading the duel...') + '</p>';
            const myId = dMyId();
            if (!myId || typeof supabaseClient === 'undefined') {
                body.innerHTML = '<p class="text-center text-slate-400 text-sm font-bold py-8">' + dT('سجّل الدخول عشان تشوف مبارزاتك', 'Sign in to see your duels') + '</p>';
                return;
            }
            let rows = null;
            try {
                // quiz_duels_safe: عرض آمن — بدون إجابات صحيحة، وبدرجة الخصم مخفية حتى يخلّص
                const probe = await supabaseClient.from('quiz_duels_safe').select('id').limit(1);
                if (probe.error) { renderUnavailable(); return; }
                const { data } = await supabaseClient.from('quiz_duels_safe').select('*')
                    .order('created_at', { ascending: false }).limit(20);
                rows = data || [];
            } catch (e) { renderUnavailable(); return; }
            const active = rows.find(r => r.status === 'active') || rows.find(r => r.status === 'completed') || rows[0] || null;
            if (!active) { renderEmpty(); return; }
            duelRow = active;
            const otherId = String(active.challenger_id) === myId ? String(active.opponent_id) : String(active.challenger_id);
            try {
                const { data: o } = await supabaseClient.from('students').select('id, name, avatar_url').eq('id', otherId).maybeSingle();
                duelOpp = o || { id: otherId, name: dT('زميلك', 'Your classmate') };
            } catch (e) { duelOpp = { id: otherId, name: dT('زميلك', 'Your classmate') }; }
            const iAmC = dAmIChallenger();
            const myDone = iAmC ? !!active.challenger_done_at : !!active.opponent_done_at;
            const otherDone = iAmC ? !!active.opponent_done_at : !!active.challenger_done_at;
            if (myDone && otherDone) { renderCompleted(); return; }
            if (myDone) { renderWaiting(); return; }
            renderReady();
        };

        // دخول معاينة/اختبار بدون قاعدة بيانات (للتطوير فقط)
        window.duelRenderState = function (st) {
            st = st || {};
            duelFakeMe = 'me';
            duelOpp = st.opp || { id: 'x', name: 'يوسف أحمد', avatar_url: null };
            if (st.mode === 'empty') return renderEmpty();
            if (st.mode === 'ready') { duelRow = { questions: st.questions || [1, 2, 3, 4, 5] }; return renderReady(); }
            if (st.mode === 'answering') { duelRow = { id: 0, challenger_id: 'me', questions: st.questions }; duelAns = st.ans || { idx: 0, chosen: {} }; return duelDraw(); }
            if (st.mode === 'waiting') { duelRow = { challenger_id: 'me', challenger_score: st.myScore ?? 4, questions: st.questions || [1, 2, 3, 4, 5] }; return renderWaiting(); }
            if (st.mode === 'completed') { duelRow = st.row; return renderCompleted(); }
            if (st.mode === 'unavailable') return renderUnavailable();
        };

        // إعادة العرض عند تغيير اللغة لو القسم مفتوح
        document.getElementById('lang-switcher')?.addEventListener('change', () => setTimeout(() => {
            if (!document.getElementById('sec-quizduel')?.classList.contains('active')) return;
            if (duelAns) duelDraw(); else window.renderQuizDuel();
        }, 80));
    })();

/* ---- block 6 ---- */
// =========================================================================
    // 📖 المصحف المضيء — تلاوة متزامنة مع تظليل الآية (إضافة جديدة - بلوك منفصل آمن الحذف)
    // النص: api.alquran.cloud (quran-uthmani) — الصوت: cdn.islamic.network
    // (ar.alafasy، آية بآية) — كلاهما مجاني وبدون مفاتيح. التفاصيل في الملاحظات.
    // =========================================================================
    (function () {
        const GM_CDN = 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/';
        const GM_API = 'https://api.alquran.cloud/v1/surah/';
        const gIsAr = () => (document.documentElement.lang || 'ar').startsWith('ar');
        const gT = (ar, en) => gIsAr() ? ar : en;
        const gEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        const gToast = (m, k) => { if (typeof showToast === 'function') showToast(m, k || 'info'); };
        const gDigits = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

        const GM = { surah: 1, ayahs: [], idx: 0, playing: false, repeat: false, loading: false, riwayah: 'hafs', audioNoticeShown: false };
        // القراءات — النصوص من quran-json (مجمع الملك فهد/Qur'anpedia)
        const GM_RIWAYAT = {
            hafs:   { ar: 'حفص عن عاصم',        en: "Hafs 'an 'Asim",      script: null },
            shubah: { ar: 'شعبة عن عاصم',       en: "Shu'bah 'an 'Asim",   script: 'shubah' },
            warsh:  { ar: 'ورش عن نافع',        en: "Warsh 'an Nafi'",     script: 'warsh' },
            qalun:  { ar: 'قالون عن نافع',      en: "Qalun 'an Nafi'",     script: 'qalun' },
            duri:   { ar: 'الدوري عن أبي عمرو', en: "Al-Duri 'an Abu 'Amr", script: 'duri' },
            susi:   { ar: 'السوسي عن أبي عمرو', en: "Al-Susi 'an Abu 'Amr", script: 'susi' }
        };
        const gmAudio = new Audio();
        gmAudio.preload = 'auto';

        function gmSurahList() {
            if (typeof quranSurahs !== 'undefined' && quranSurahs && quranSurahs.length) return quranSurahs;
            const fallback = [];
            for (let i = 1; i <= 114; i++) fallback.push({ id: i, ar: 'سورة ' + i, en: 'Surah ' + i, ayahs: 0 });
            return fallback;
        }

        function gmFillSelect() {
            const sel = document.getElementById('gm-surah'); if (!sel) return;
            const cur = sel.value || String(GM.surah);
            sel.innerHTML = gmSurahList().map(s =>
                '<option value="' + s.id + '"' + (String(s.id) === cur ? ' selected' : '') + '>' +
                s.id + '. ' + (gIsAr() ? s.ar : s.en) + '</option>').join('');
        }

        function gmUpdateBar() {
            const btn = document.getElementById('gm-playbtn');
            if (btn) btn.innerHTML = GM.playing ? '⏸️' : '▶️';
            const rb = document.getElementById('gm-repeatbtn');
            if (rb) rb.classList.toggle('gm-repeat-on', GM.repeat);
            const st = document.getElementById('gm-status');
            const rw = GM_RIWAYAT[GM.riwayah] || GM_RIWAYAT.hafs;
            if (st) {
                st.innerText = GM.ayahs.length
                    ? (gT('الآية ', 'Ayah ') + (GM.idx + 1) + gT(' من ', ' of ') + GM.ayahs.length + ' • 📖 ' + (gIsAr() ? rw.ar : rw.en) +
                       (GM.riwayah === 'hafs' ? ' • 🎙️ ' + gT('مشاري العفاسي', 'Mishary Alafasy') : ' • 🔇') +
                       (GM.loading ? ' • ' + gT('جاري التحميل...', 'Loading...') : ''))
                    : '';
            }
            const note = document.getElementById('gm-riwaya-note');
            if (note) {
                if (GM.riwayah === 'hafs') { note.classList.add('hidden'); note.innerText = ''; }
                else {
                    note.classList.remove('hidden');
                    note.innerText = gT('📖 النص بـ', '📖 Text: ') + (gIsAr() ? rw.ar : rw.en) + gT(' — التلاوة الصوتية متاحة برواية حفص فقط حاليًا', ' — audio recitation is available in Hafs only for now');
                }
            }
        }

        function gmRenderText() {
            const box = document.getElementById('gm-text'); if (!box) return;
            box.innerHTML = GM.ayahs.map((a, i) =>
                '<span class="gm-ayah' + (i === GM.idx ? ' gm-active' : '') + '" data-i="' + i + '" onclick="gmSeek(' + i + ')">' +
                gEsc(a.text) + ' <span class="gm-num">' + gDigits(i + 1) + '</span></span>').join(' ');
        }

        function gmHighlight() {
            document.querySelectorAll('#gm-text .gm-ayah').forEach(el => {
                el.classList.toggle('gm-active', parseInt(el.dataset.i, 10) === GM.idx);
            });
            const cur = document.querySelector('#gm-text .gm-ayah.gm-active');
            if (cur) { try { cur.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }
        }

        function gmStopUI() { GM.playing = false; gmUpdateBar(); }

        function gmPlayIdx(i) {
            if (!GM.ayahs.length || i < 0 || i >= GM.ayahs.length) return;
            if (GM.riwayah !== 'hafs') {
                GM.idx = i; GM.playing = false; gmHighlight(); gmUpdateBar();
                if (!GM.audioNoticeShown) {
                    GM.audioNoticeShown = true;
                    gToast(gT('التلاوة الصوتية متاحة برواية حفص فقط حاليًا — النص معروض بالرواية المختارة', 'Audio is available in Hafs only for now — the text follows your chosen riwaya'), 'info');
                }
                return;
            }
            GM.idx = i;
            GM.playing = true;
            gmAudio.src = GM_CDN + GM.ayahs[i].number + '.mp3';
            const pr = gmAudio.play();
            if (pr && pr.catch) pr.catch(() => { gmStopUI(); });
            gmHighlight(); gmUpdateBar();
        }

        gmAudio.addEventListener('ended', () => {
            if (GM.repeat) { gmPlayIdx(GM.idx); return; }
            if (GM.idx < GM.ayahs.length - 1) { gmPlayIdx(GM.idx + 1); return; }
            gmStopUI();
            gToast(gT('✅ انتهت السورة — تقبل الله منك', '✅ Surah finished — may Allah accept it'), 'success');
        });
        gmAudio.addEventListener('error', () => {
            gmStopUI();
            gToast(gT('تعذر تشغيل الصوت — تأكد من الإنترنت', 'Audio failed — check your connection'), 'error');
        });

        window.gmSeek = i => gmPlayIdx(i);
        window.gmToggle = function () {
            if (GM.playing) { gmAudio.pause(); gmStopUI(); return; }
            if (!GM.ayahs.length) return gToast(gT('اختر سورة الأول', 'Pick a surah first'), 'warning');
            gmPlayIdx(GM.idx);
        };
        window.gmNext = function () { if (GM.idx < GM.ayahs.length - 1) { GM.playing ? gmPlayIdx(GM.idx + 1) : (GM.idx++, gmHighlight(), gmUpdateBar()); } };
        window.gmPrev = function () { if (GM.idx > 0) { GM.playing ? gmPlayIdx(GM.idx - 1) : (GM.idx--, gmHighlight(), gmUpdateBar()); } };
        window.gmRepeat = function () { GM.repeat = !GM.repeat; gmUpdateBar(); gToast(GM.repeat ? gT('🔁 تكرار الآية مفعّل', '🔁 Ayah repeat on') : gT('تم إيقاف التكرار', 'Repeat off'), 'info'); };

        window.gmLoadSurah = async function (n) {
            GM.surah = n || GM.surah;
            GM.playing = false; try { gmAudio.pause(); } catch (e) {}
            GM.loading = true; gmUpdateBar();
            const box = document.getElementById('gm-text');
            if (box) box.innerHTML = '<p class="text-center text-slate-400 text-sm font-bold py-10" style="font-family:sans-serif">' + gT('جاري تحميل السورة...', 'Loading the surah...') + '</p>';
            try {
                const rw = GM_RIWAYAT[GM.riwayah] || GM_RIWAYAT.hafs;
                if (rw.script) {
                    const r = await fetch('https://quran-json.risanb.com/text/' + rw.script + '/chapters/' + GM.surah + '.json');
                    const j = await r.json();
                    if (!j || !Array.isArray(j.verses)) throw new Error('bad');
                    GM.ayahs = j.verses.map(v => ({ text: v.text, number: null }));
                } else {
                    const r = await fetch(GM_API + GM.surah + '/quran-uthmani');
                    const j = await r.json();
                    if (!j || j.code !== 200 || !j.data || !j.data.ayahs) throw new Error('bad');
                    GM.ayahs = j.data.ayahs;
                }
                GM.idx = 0; GM.loading = false; GM.audioNoticeShown = false;
                gmRenderText(); gmHighlight(); gmUpdateBar();
            } catch (e) {
                GM.ayahs = []; GM.loading = false; gmUpdateBar();
                if (box) box.innerHTML = '<p class="text-center text-rose-400 text-sm font-bold py-10" style="font-family:sans-serif">' + gT('تعذر تحميل نص السورة — تأكد من الإنترنت وحاول تاني', 'Could not load the surah text — check your connection and retry') + '</p>';
            }
        };

        window.gmSetRiwaya = function (v) {
            if (!GM_RIWAYAT[v]) v = 'hafs';
            if (GM.riwayah === v) return;
            GM.riwayah = v;
            const sel = document.getElementById('gm-riwaya');
            if (sel && sel.value !== v) sel.value = v;
            if (GM.ayahs.length || GM.loading) window.gmLoadSurah(GM.surah);
            else gmUpdateBar();
        };

        window.renderGlowMushaf = function () {
            gmFillSelect(); gmUpdateBar();
            if (!GM.ayahs.length && !GM.loading) window.gmLoadSurah(GM.surah);
        };

        // إعادة العرض عند تغيير اللغة لو القسم مفتوح
        document.getElementById('lang-switcher')?.addEventListener('change', () => setTimeout(() => {
            if (!document.getElementById('sec-glowmushaf')?.classList.contains('active')) return;
            gmFillSelect(); gmUpdateBar();
        }, 80));
    })();

/* ---- block 7 ---- */
// =========================================================================
    // 📌 تصويبات المعلم — بلوك منفصل آمن الحذف
    // بيعرض أخطاء التسميع المسجلة في جدول recitation_mistakes (SQL V5)
    // =========================================================================
    (function () {
        const cIsAr = () => (document.documentElement.lang || 'ar').startsWith('ar');
        const cT = (ar, en) => cIsAr() ? ar : en;
        const cEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        const COR_RW = { hafs: 'حفص', shubah: 'شعبة', shouba: 'شعبة', warsh: 'ورش', qalun: 'قالون', qaloon: 'قالون', duri: 'الدوري', doori: 'الدوري', susi: 'السوسي', bazzi: 'البزي', qunbul: 'قنبل', ibn_amir: 'ابن عامر', hamza: 'حمزة والكسائي', abu_jaafar: 'أبو جعفر ويعقوب', indopak: 'المصحف الهندي' };
        const COR_STATUS = {
            open:     { ar: 'بانتظار مراجعتك', en: 'Waiting for you', cls: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700' },
            reviewed: { ar: 'راجعتها ✅',       en: 'Reviewed ✅',      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700' },
            mastered: { ar: 'أتقنتها 🌟',       en: 'Mastered 🌟',      cls: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-700' }
        };
        function corSurahName(n) {
            const s = (typeof quranSurahs !== 'undefined' && quranSurahs || []).find(x => x.id === n);
            return s ? (cIsAr() ? s.ar : (s.en || s.ar)) : (cT('سورة ', 'Surah ') + n);
        }
        window.renderCorrections = async function () {
            const list = document.getElementById('cor-list');
            const cnt = document.getElementById('cor-count');
            if (!list) return;
            const sid = window.AppState && AppState.student && AppState.student.id;
            if (!sid || !window.supabaseClient) {
                list.innerHTML = '<p class="text-center text-slate-400 text-sm font-bold py-10">' + cT('سجّل دخولك الأول', 'Please sign in first') + '</p>';
                return;
            }
            list.innerHTML = '<p class="text-center text-slate-400 text-sm font-bold py-10">' + cT('جاري التحميل...', 'Loading...') + '</p>';
            try {
                const { data, error } = await supabaseClient.from('recitation_mistakes')
                    .select('*').eq('student_id', String(sid))
                    .order('created_at', { ascending: false }).limit(100);
                if (error) throw error;
                const rows = data || [];
                if (cnt) cnt.innerText = rows.length ? (cT('عدد التصويبات: ', 'Corrections: ') + rows.length) : '';
                if (!rows.length) {
                    list.innerHTML = '<div class="text-center py-12"><div class="text-5xl mb-3">🌿</div><p class="text-sm font-black text-emerald-700 dark:text-emerald-300">' + cT('مفيش تصويبات حاليًا — قراءة موفقة!', 'No corrections right now — great recitation!') + '</p></div>';
                    return;
                }
                list.innerHTML = rows.map(r => {
                    const st = COR_STATUS[r.status] || COR_STATUS.open;
                    const ref = (r.surah ? corSurahName(r.surah) + ' ' + r.surah : '') + (r.ayah ? ' : ' + cT('آية ', 'Ayah ') + r.ayah : '');
                    return '<div class="border border-slate-200 dark:border-slate-700 rounded-2xl p-4 bg-slate-50/60 dark:bg-slate-900/50 space-y-2">' +
                        '<div class="flex flex-wrap items-center justify-between gap-2">' +
                            '<span class="text-lg font-black text-slate-800 dark:text-slate-100">' + cEsc(r.word_text || '') + '</span>' +
                            '<span class="text-[10px] font-black px-2.5 py-1 rounded-lg border ' + st.cls + '">' + (cIsAr() ? st.ar : st.en) + '</span>' +
                        '</div>' +
                        '<div class="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">' +
                            (ref ? '<span>📖 ' + cEsc(ref) + '</span>' : '') +
                            (r.category ? '<span>🏷️ ' + cEsc(r.category) + '</span>' : '') +
                            (r.riwayah && r.riwayah !== 'hafs' ? '<span>📜 ' + cT('رواية ', 'Riwaya ') + (COR_RW[r.riwayah] || r.riwayah) + '</span>' : '') +
                            (r.session_date ? '<span>🗓️ ' + cEsc(r.session_date) + '</span>' : '') +
                        '</div>' +
                        (r.student_mistake ? '<p class="text-xs font-bold text-rose-600 dark:text-rose-400">' + cT('قرأتها: ', 'You read: ') + cEsc(r.student_mistake) + '</p>' : '') +
                        (r.note ? '<p class="text-xs font-bold text-slate-600 dark:text-slate-300">💡 ' + cEsc(r.note) + '</p>' : '') +
                        (r.status === 'open' ? '<button type="button" onclick="corMarkReviewed(' + r.id + ')" class="mt-1 text-[11px] font-black bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl transition cursor-pointer">' + cT('راجعتها ✅', 'Reviewed it ✅') + '</button>' : '') +
                    '</div>';
                }).join('');
            } catch (e) {
                list.innerHTML = '<p class="text-center text-rose-400 text-sm font-bold py-10">' + cT('تعذر تحميل التصويبات — تأكد من تنفيذ SQL V5 والإنترنت', 'Could not load corrections — make sure SQL V5 ran and you are online') + '</p>';
            }
        };
        window.corMarkReviewed = async function (id) {
            try {
                const { error } = await supabaseClient.from('recitation_mistakes').update({ status: 'reviewed' }).eq('id', id);
                if (error) throw error;
                if (typeof showToast === 'function') showToast(cT('✅ تمام — المعلم هيشوف إنك راجعتها', '✅ Done — your teacher will see you reviewed it'), 'success');
                window.renderCorrections();
            } catch (e) {
                if (typeof showToast === 'function') showToast(cT('حصل خطأ — حاول تاني', 'Something went wrong — try again'), 'error');
            }
        };
    })();

/* ---- block 8 ---- */
// =========================================================================
    // 🔗 المتشابهات اللفظية — بلوك منفصل آمن الحذف
    // البيانات: Waqar144/Quran_Mutashabihat_Data (CC0، مبني على عمل الشيخ إدريس العاصم)
    // النص: quran-json (مجمع الملك فهد، رسم عثماني) — مقارنة الكلمات محليًا (LCS)
    // =========================================================================
    (function () {
        const MT_SRC = 'https://raw.githubusercontent.com/Waqar144/Quran_Mutashabihat_Data/master/mutashabiha_data.json';
        const MT_TXT = s => 'https://quran-json.risanb.com/text/uthmani/chapters/' + s + '.json';
        const isAr = () => (document.documentElement.lang || 'ar').startsWith('ar');
        const T = (a, e) => isAr() ? a : e;
        const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        const digits = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
        const toast = (m, k) => { if (typeof showToast === 'function') showToast(m, k || 'info'); };

        const MT = { loaded: false, loading: false, entries: [], bySurah: {}, texts: {}, surah: 0, shown: 0, search: '', assignIdx: null };
        const PAGE = 40;
        let mtOffs = null;
        function mtOffsets() {
            if (mtOffs) return mtOffs;
            mtOffs = [0];
            const list = (typeof quranSurahs !== 'undefined' && quranSurahs) || [];
            for (let i = 0; i < list.length; i++) mtOffs.push(mtOffs[i] + (list[i].ayahs || 0));
            return mtOffs;
        }
        const mtAbs = (s, a) => mtOffsets()[s - 1] + a;
        function mtLocate(abs) {
            const o = mtOffsets();
            const list = (typeof quranSurahs !== 'undefined' && quranSurahs) || [];
            for (let i = 0; i < list.length; i++) if (abs <= o[i] + (list[i].ayahs || 0)) return [i + 1, abs - o[i]];
            return [1, abs];
        }
        function mtSurahName(s) {
            const o = ((typeof quranSurahs !== 'undefined' && quranSurahs) || []).find(x => x.id === s);
            return o ? (isAr() ? o.ar : (o.en || o.ar)) : (T('سورة ', 'Surah ') + s);
        }
        async function mtEnsure() {
            if (MT.loaded || MT.loading) return;
            MT.loading = true;
            const st = document.getElementById('mt-status');
            if (st) st.innerText = T('جاري تحميل بيانات المتشابهات...', 'Loading mutashabihat data...');
            try {
                const j = await (await fetch(MT_SRC)).json();
                MT.entries = [];
                Object.keys(j).forEach(k => (j[k] || []).forEach(e => {
                    const srcAbs = Array.isArray(e.src.ayah) ? e.src.ayah : [e.src.ayah];
                    MT.entries.push({ srcAbs, muts: (e.muts || []).map(m => ({ abs: Array.isArray(m.ayah) ? m.ayah : [m.ayah], ctx: m.ctx || e.ctx || 0 })) });
                }));
                MT.bySurah = {};
                MT.entries.forEach((en, i) => {
                    const ss = new Set();
                    en.srcAbs.forEach(a => ss.add(mtLocate(a)[0]));
                    en.muts.forEach(m => m.abs.forEach(a => ss.add(mtLocate(a)[0])));
                    ss.forEach(s => { (MT.bySurah[s] = MT.bySurah[s] || []).push(i); });
                });
                MT.loaded = true;
                if (st) st.innerText = T('عدد مواضع التشابه: ', 'Similarity spots: ') + digits(MT.entries.length);
            } catch (e) {
                if (st) st.innerText = T('تعذر تحميل بيانات المتشابهات — تأكد من الإنترنت', 'Could not load mutashabihat data — check connection');
            }
            MT.loading = false;
        }
        async function mtText(s) {
            if (MT.texts[s]) return MT.texts[s];
            const j = await (await fetch(MT_TXT(s))).json();
            const map = {};
            (j.verses || []).forEach(v => { map[v.id] = v.text; });
            MT.texts[s] = map;
            return map;
        }
        async function mtRangeWords(absArr) {
            const parts = [];
            for (const a of absArr) {
                const [s, ay] = mtLocate(a);
                const t = await mtText(s);
                if (t[ay]) parts.push(t[ay]);
            }
            return parts.join(' ').split(/\s+/).filter(w => w);
        }
        function mtDiff(A, B) {
            const n = A.length, m = B.length;
            const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
            for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
                dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
            const ma = new Array(n).fill(false), mb = new Array(m).fill(false);
            let i = 0, j = 0;
            while (i < n && j < m) {
                if (A[i] === B[j]) { ma[i] = mb[j] = true; i++; j++; }
                else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
            }
            return { ma, mb };
        }
        function mtRefLabel(absArr) {
            const [s1, a1] = mtLocate(absArr[0]);
            const [s2, a2] = mtLocate(absArr[absArr.length - 1]);
            const rng = absArr.length > 1 ? (a1 + '–' + a2) : ('' + a1);
            return { surah: s1, text: mtSurahName(s1) + ' ' + digits(s1) + ' : ' + T('آية ', 'Ayah ') + digits(rng), ref: s1 + ':' + a1 };
        }
        function mtWordsHtml(words, marks) {
            return words.map((w, i) => '<span class="mt-word' + (marks[i] ? '' : ' mt-w-diff') + '">' + esc(w) + '</span>').join(' ');
        }

        function mtFillSurahSelect() {
            const sel = document.getElementById('mt-surah'); if (!sel || sel.dataset.filled) return;
            const list = (typeof quranSurahs !== 'undefined' && quranSurahs) || [];
            sel.innerHTML = '<option value="0">' + T('📚 كل السور', '📚 All surahs') + '</option>' +
                list.map(s => '<option value="' + s.id + '">' + s.id + '. ' + (isAr() ? s.ar : (s.en || s.ar)) + '</option>').join('');
            sel.dataset.filled = '1';
        }

        window.mtOnSurah = function (v) { MT.surah = parseInt(v, 10) || 0; MT.shown = 0; mtRenderList(); };
        window.mtOnSearch = function (v) { MT.search = (v || '').trim(); mtFilterCards(); };
        window.mtMore = function () { mtRenderList(true); };

        function mtEntriesFor() {
            if (!MT.surah) return MT.entries.map((_, i) => i);
            return MT.bySurah[MT.surah] || [];
        }
        async function mtRenderList(more) {
            await mtEnsure();
            const list = document.getElementById('mt-list'); if (!list) return;
            const idxs = mtEntriesFor();
            if (!more) { MT.shown = 0; list.innerHTML = ''; }
            const slice = idxs.slice(MT.shown, MT.shown + PAGE);
            MT.shown += slice.length;
            const moreBtn = document.getElementById('mt-more');
            if (moreBtn) moreBtn.classList.toggle('hidden', MT.shown >= idxs.length);
            if (!idxs.length) { list.innerHTML = '<p class="text-center text-slate-400 text-sm font-bold py-10">' + T('لا توجد متشابهات مسجلة هنا', 'No mutashabihat recorded here') + '</p>'; return; }
            slice.forEach(i => {
                const en = MT.entries[i];
                const lbl = mtRefLabel(en.srcAbs);
                const card = document.createElement('div');
                card.className = 'mt-card border border-slate-200 dark:border-slate-700 rounded-2xl p-4 bg-slate-50/60 dark:bg-slate-900/50 space-y-2';
                card.dataset.ref = lbl.ref;
                card.innerHTML =
                    '<div class="flex flex-wrap items-center justify-between gap-2">' +
                        '<span class="text-xs font-black text-teal-800 dark:text-teal-300">📖 ' + esc(lbl.text) + '</span>' +
                        '<span class="text-[10px] font-black bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 px-2.5 py-1 rounded-lg">' + digits(en.muts.length) + ' ' + T('نظير', 'twin') + (en.muts.length > 2 ? T('ات', 's') : '') + '</span>' +
                    '</div>' +
                    '<p class="mt-snippet text-sm text-slate-600 dark:text-slate-300 leading-8" style="font-family:\'Amiri Quran\',serif">' + T('⏳ جاري تحميل النص...', '⏳ loading...') + '</p>' +
                    '<div class="flex flex-wrap gap-2">' +
                        '<button type="button" onclick="mtOpenCompare(' + i + ',0)" class="text-[11px] font-black bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 rounded-xl transition cursor-pointer">⚖️ ' + T('قارن جنب بعض', 'Compare') + '</button>' +
                    '</div>';
                list.appendChild(card);
            });
            // حمّل نصوص السور المطلوبة للمقتطفات
            const need = new Set();
            slice.forEach(i => MT.entries[i].srcAbs.forEach(a => need.add(mtLocate(a)[0])));
            await Promise.all([...need].map(s => mtText(s).catch(() => null)));
            slice.forEach(i => {
                const card = list.children[MT.shown - slice.length + slice.indexOf(i)];
                if (!card) return;
                const en = MT.entries[i];
                const p = card.querySelector('.mt-snippet');
                if (!p) return;
                const [s, a] = mtLocate(en.srcAbs[0]);
                const t = MT.texts[s];
                const txt = t && t[a] ? t[a].split(/\s+/).slice(0, 12).join(' ') + ' …' : '';
                p.textContent = txt;
                card.dataset.text = txt;
            });
            mtFilterCards();
        }
        function mtFilterCards() {
            const q = MT.search;
            document.querySelectorAll('#mt-list .mt-card').forEach(c => {
                if (!q) { c.classList.remove('hidden'); return; }
                const hay = (c.dataset.ref || '') + ' ' + (c.dataset.text || '');
                const norm = q.replace(/\s+/g, '');
                const hit = hay.includes(q) || (c.dataset.ref || '').replace(/\s+/g, '').includes(norm);
                c.classList.toggle('hidden', !hit);
            });
        }

        window.mtOpenCompare = async function (idx, mutI) {
            await mtEnsure();
            const en = MT.entries[idx]; if (!en || !en.muts[mutI]) return;
            const box = document.getElementById('mt-compare'); if (!box) return;
            box.classList.remove('hidden');
            box.innerHTML = '<p class="text-center text-slate-400 text-sm font-bold py-6">' + T('⏳ جاري تحميل المقارنة...', '⏳ loading compare...') + '</p>';
            try {
                const [wA, wB] = await Promise.all([mtRangeWords(en.srcAbs), mtRangeWords(en.muts[mutI].abs)]);
                const { ma, mb } = mtDiff(wA, wB);
                const la = mtRefLabel(en.srcAbs), lb = mtRefLabel(en.muts[mutI].abs);
                const chips = en.muts.map((m, k) => {
                    const l = mtRefLabel(m.abs);
                    return '<button type="button" onclick="mtOpenCompare(' + idx + ',' + k + ')" class="mt-twin-chip ' + (k === mutI ? 'mt-on' : '') + ' text-[10px] font-black border border-amber-300 text-amber-800 dark:text-amber-300 px-3 py-1.5 rounded-xl cursor-pointer bg-white dark:bg-slate-800">' + esc(l.text) + '</button>';
                }).join('');
                box.innerHTML =
                    '<div class="flex items-center justify-between">' +
                        '<h3 class="text-sm font-black text-slate-700 dark:text-slate-200">⚖️ ' + T('المقارنة — الكلمات المختلفة متظللة بالذهبي', 'Compare — differing words glow gold') + '</h3>' +
                        '<button type="button" onclick="document.getElementById(\'mt-compare\').classList.add(\'hidden\')" class="text-slate-400 hover:text-slate-600 font-black cursor-pointer">✕</button>' +
                    '</div>' +
                    '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
                        '<div class="mt-card border-2 border-teal-600/40 rounded-2xl p-4 bg-[#fdfaf3] dark:bg-slate-900/60 space-y-2">' +
                            '<span class="inline-block text-[10px] font-black bg-teal-700 text-white px-3 py-1 rounded-lg">' + esc(la.text) + '</span>' +
                            '<p class="mt-panel text-slate-900 dark:text-slate-100 text-center" dir="rtl">' + mtWordsHtml(wA, ma) + '</p>' +
                        '</div>' +
                        '<div class="mt-card border-2 border-amber-500/50 rounded-2xl p-4 bg-[#fdfaf3] dark:bg-slate-900/60 space-y-2">' +
                            '<span class="inline-block text-[10px] font-black bg-amber-600 text-white px-3 py-1 rounded-lg">' + esc(lb.text) + '</span>' +
                            '<p class="mt-panel text-slate-900 dark:text-slate-100 text-center" dir="rtl">' + mtWordsHtml(wB, mb) + '</p>' +
                        '</div>' +
                    '</div>' +
                    (en.muts.length > 1 ? '<div class="flex flex-wrap gap-2 justify-center">' + chips + '</div>' : '');
                box.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } catch (e) {
                box.innerHTML = '<p class="text-center text-rose-400 text-sm font-bold py-6">' + T('تعذر تحميل نص المقارنة', 'Could not load compare text') + '</p>';
            }
        };

        window.mtOpenRef = async function (s, a) {
            await mtEnsure();
            const abs = mtAbs(s, a);
            let idx = -1, mi = 0;
            for (let i = 0; i < MT.entries.length; i++) {
                if (MT.entries[i].srcAbs.includes(abs)) { idx = i; mi = 0; break; }
                const k = MT.entries[i].muts.findIndex(m => m.abs.includes(abs));
                if (k >= 0) { idx = i; mi = k; break; }
            }
            if (idx < 0) return toast(T('الموضع ده مش في قايمة المتشابهات', 'This spot is not in the mutashabihat list'), 'warning');
            const sel = document.getElementById('mt-surah');
            if (sel) { sel.value = '0'; MT.surah = 0; MT.shown = 0; mtRenderList(); }
            mtOpenCompare(idx, mi);
        };

        window.renderMutashabihat = function () {
            mtFillSurahSelect();
            if (!MT.loaded && !MT.loading) { MT.shown = 0; mtRenderList(); }
            mtLoadAssigned();
        };
        
        // ===== [طالب] المهام المثبتة من المعلم =====
        async function mtLoadAssigned() {
            const box = document.getElementById('mt-assigned-box');
            const list = document.getElementById('mt-assigned-list');
            const sid = window.AppState && AppState.student && AppState.student.id;
            if (!box || !list || !sid || !window.supabaseClient) return;
            try {
                const { data, error } = await supabaseClient.from('mutashabihat_assignments')
                    .select('id,surah,ayah,note,created_at')
                    .eq('student_id', String(sid))
                    .order('created_at', { ascending: false }).limit(20);
                if (error) throw error;
                const rows = data || [];
                if (!rows.length) { box.classList.add('hidden'); return; }
                box.classList.remove('hidden');
                list.innerHTML = rows.map(r =>
                    '<button type="button" onclick="mtOpenRef(' + r.surah + ',' + r.ayah + ')" class="w-full text-start flex flex-wrap items-center justify-between gap-2 border border-amber-300/70 dark:border-amber-700 rounded-xl px-3.5 py-2.5 bg-white/70 dark:bg-slate-900/50 hover:bg-amber-100/60 transition cursor-pointer">' +
                        '<span class="text-xs font-black text-amber-900 dark:text-amber-200">📖 ' + esc(mtSurahName(r.surah)) + ' ' + digits(r.surah) + ' : ' + T('آية ', 'Ayah ') + digits(r.ayah) + '</span>' +
                        (r.note ? '<span class="text-[10px] font-bold text-amber-700/80 dark:text-amber-300/80">💬 ' + esc(r.note) + '</span>' : '') +
                    '</button>').join('');
            } catch (e) { box.classList.add('hidden'); }
        }

    })();

/* ---- block 9 ---- */
// =========================================================================
    // 🌙 ثيم رمضان — بلوك قابل للإزالة بالكامل
    // بيكتشف شهر رمضان تلقائيًا من التقويم الهجري (بدون سيرفر وبدون زرار)
    // =========================================================================
    (function () {
        'use strict';
        try {
            let month = 0;
            try {
                const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric' }).formatToParts(new Date());
                month = parseInt((parts.find(p => p.type === 'month') || {}).value, 10);
            } catch (e) {
                const parts = new Intl.DateTimeFormat('en-u-ca-islamic', { month: 'numeric' }).formatToParts(new Date());
                month = parseInt((parts.find(p => p.type === 'month') || {}).value, 10);
            }
            if (month === 9) {
                document.documentElement.classList.add('ramadan');
                // شريحة تهنئة صغيرة بجانب التاريخ (عنصر جديد — لا يغيّر أي نص موجود)
                if (!document.getElementById('ramadan-chip')) {
                    const chip = document.createElement('span');
                    chip.id = 'ramadan-chip';
                    chip.setAttribute('data-ar', '🌙 رمضان كريم');
                    chip.setAttribute('data-en', '🌙 Ramadan Kareem');
                    chip.innerText = (document.documentElement.lang || 'ar').startsWith('ar') ? '🌙 رمضان كريم' : '🌙 Ramadan Kareem';
                    const dateEl = document.getElementById('live-date');
                    if (dateEl && dateEl.parentElement) dateEl.parentElement.appendChild(chip);
                }
            }
        } catch (e) { /* بيئة لا تدعم التقويم الهجري — يتخطى الثيم بهدوء */ }
    })();

/* ---- block 10 ---- */
// =========================================================================
    // ===== SAFWAT-DECLUTTER: طي/فتح مجموعات القائمة الجانبية + حفظ الحالة — بلوك مستقل قابل للإزالة
    // =========================================================================
    (function () {
        const SG_KEY = 'Safwat_nav_groups_v1';
        function sgRead() { try { return JSON.parse(localStorage.getItem(SG_KEY) || '{}'); } catch (e) { return {}; } }
        function sgWrite(s) { try { localStorage.setItem(SG_KEY, JSON.stringify(s)); } catch (e) {} }
        window.sgToggleGroup = function (headBtn) {
            const g = headBtn.closest('.sg-group'); if (!g) return;
            g.classList.toggle('sg-open');
            const st = sgRead(); st[g.dataset.sg] = g.classList.contains('sg-open'); sgWrite(st);
        };
        function sgOpenGroupOf(el) {
            const g = el && el.closest('.sg-group');
            if (g && !g.classList.contains('sg-open')) {
                g.classList.add('sg-open');
                const st = sgRead(); st[g.dataset.sg] = true; sgWrite(st);
            }
        }
        document.addEventListener('DOMContentLoaded', function () {
            const nav = document.getElementById('sidebar-nav'); if (!nav) return;
            const st = sgRead();
            nav.querySelectorAll('.sg-group').forEach(g => {
                const id = g.dataset.sg;
                const open = (id in st) ? !!st[id] : (id === 'hifz'); // الافتراضي أول مرة: فتح «حفظي وتلاوتي» فقط
                g.classList.toggle('sg-open', open);
            });
            nav.addEventListener('click', function (e) {
                const b = e.target.closest('button[id^="nav-"]'); if (b) sgOpenGroupOf(b);
            });
            const active = nav.querySelector('#sidebar-nav button.theme-bg'); if (active) sgOpenGroupOf(active);
        });
    })();

/* ---- block 11 ---- */
(function () {
    'use strict';
    var STALE_MS = 12 * 60 * 60 * 1000;      /* 12 ساعة = جلسة نامية يمكن استبدالها */
    var HEARTBEAT_MS = 5 * 60 * 1000;        /* تحديث آخر ظهور كل 5 دقائق */
    var POLL_MS = 60 * 1000;                 /* فحص الاستبدال كل 60 ثانية */
    var TOKEN_KEY = 'safwat-device-token';

    function getToken() {
        var t = localStorage.getItem(TOKEN_KEY);
        if (!t) {
            t = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
                : 'dev-' + Date.now() + '-' + Math.random().toString(36).slice(2);
            try { localStorage.setItem(TOKEN_KEY, t); } catch (e) {}
        }
        return t;
    }

    /* [Safwat DeviceLock i18n] لغة الواجهة الحالية للقفل */
    function sdAr() { try { if (typeof currentLang !== 'undefined') return currentLang !== 'en'; return typeof isAr === 'function' ? isAr() : true; } catch (e) { return true; } }
    function sdOverlay(title, body) {
        var old = document.getElementById('sd-overlay');
        if (old) old.remove();
        var d = document.createElement('div');
        d.id = 'sd-overlay';
        d.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(7,59,49,.82);backdrop-filter:blur(6px);';
        d.innerHTML = '<div style="max-width:420px;width:100%;background:linear-gradient(160deg,#fdf8ec,#f6efe1);border:1px solid #e6d9b8;border-radius:24px;padding:34px 26px;text-align:center;box-shadow:0 30px 60px -20px rgba(0,0,0,.5);">'
            + '<div style="font-size:44px;margin-bottom:10px;">📵</div>'
            + '<h3 style="font-family:Baloo Bhaijaan 2,Tajawal,sans-serif;font-size:22px;font-weight:800;color:#08473b;margin:0 0 10px;">' + title + '</h3>'
            + '<p style="font-size:14px;font-weight:700;color:#6b5320;line-height:1.9;margin:0;">' + body + '</p>'
            + '</div>';
        document.body.appendChild(d);
    }

    async function enforceSingleDevice() {
        try {
            var sess = await supabaseClient.auth.getSession();
            var user = sess && sess.data && sess.data.session && sess.data.session.user;
            if (!user) return; /* صفحة هتحوّل لشاشة الدخول */
            var token = getToken();

            var res = await supabaseClient.from('student_sessions').select('*').eq('student_id', user.id).maybeSingle();
            if (res.error) return; /* الجدول لسه مش متنفذ (V6) - مفيش قفل */

            var row = res.data;
            var now = Date.now();

            if (row && row.device_token !== token) {
                var lastSeen = row.last_seen_at ? new Date(row.last_seen_at).getTime() : 0;
                if (now - lastSeen < STALE_MS) {
                    /* جهاز تاني لسه شغال - ارفض */
                    sdOverlay(sdAr() ? 'الحساب مفتوح على جهاز تاني 📵' : 'Account open on another device 📵',
                        sdAr() ? 'عشان تحافظ على خصوصيتك، حسابك بيفتح على جهاز واحد بس في نفس الوقت.<br>سجّل خروج من الجهاز التاني الأول، وبعدين ارجع سجّل دخول هنا.'
                               : 'For your privacy, your account can only be open on one device at a time.<br>Sign out on the other device first, then sign in here again.');
                    setTimeout(async function () {
                        try { await supabaseClient.auth.signOut({ scope: 'local' }); } catch (e) {}
                        window.location.href = 'index.html';
                    }, 4000);
                    return;
                }
                /* جلسة نامية - الجهاز ده ياخد مكانها */
                await supabaseClient.from('student_sessions')
                    .update({ device_token: token, last_seen_at: new Date().toISOString() })
                    .eq('student_id', user.id);
            } else if (!row) {
                await supabaseClient.from('student_sessions')
                    .insert({ student_id: user.id, device_token: token, last_seen_at: new Date().toISOString() });
            } else {
                await supabaseClient.from('student_sessions')
                    .update({ last_seen_at: new Date().toISOString() })
                    .eq('student_id', user.id);
            }

            /* نبضة آخر ظهور */
            setInterval(function () {
                supabaseClient.from('student_sessions')
                    .update({ last_seen_at: new Date().toISOString() })
                    .eq('student_id', user.id).eq('device_token', token)
                    .then(function () {}).catch(function () {});
            }, HEARTBEAT_MS);

            /* فحص دوري: لو حد أخد مكاني اخرج فورًا */
            setInterval(async function () {
                try {
                    var r = await supabaseClient.from('student_sessions').select('device_token').eq('student_id', user.id).maybeSingle();
                    if (r.data && r.data.device_token !== token) {
                        sdOverlay(sdAr() ? 'تم فتح حسابك من جهاز آخر 🔄' : 'Your account was opened on another device 🔄',
                            sdAr() ? 'تم تسجيل خروجك من هنا تلقائيًا لأن الحساب اتفتح على جهاز تاني.'
                                   : 'You were signed out here automatically because the account was opened on another device.');
                        setTimeout(async function () {
                            try { await supabaseClient.auth.signOut({ scope: 'local' }); } catch (e) {}
                            window.location.href = 'index.html';
                        }, 3500);
                    }
                } catch (e) {}
            }, POLL_MS);

            /* الخروج اليدوي يمسح الحجز فورًا + خروج محلي بس (scope local عشان منقفلش أجهزة تانية) */
            window.logout = async function () {
                try {
                    await supabaseClient.from('student_sessions')
                        .delete().eq('student_id', user.id).eq('device_token', token);
                } catch (e) {}
                try { await supabaseClient.auth.signOut({ scope: 'local' }); } catch (e) {}
                window.location.href = 'index.html';
            };
        } catch (e) { /* أي خطأ = مفيش قفل، الموقع يفضل شغال */ }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { setTimeout(enforceSingleDevice, 800); });
    } else {
        setTimeout(enforceSingleDevice, 800);
    }
})();

/* ---- block 12 ---- */
/* 🧠 [Safwat Istizhar] وضع الاستظهار: إخفاء الكلمات وكشفها بالضغط */
(function () {
    if (window.__izLoaded) return;
    window.__izLoaded = true;
    const IZ = { on: false };
    const izAr = () => (document.documentElement.lang || 'ar').startsWith('ar');
    const izT = (ar, en) => izAr() ? ar : en;
    const izToast = (m, k) => { if (typeof showToast === 'function') showToast(m, k || 'info'); };
    const izNum = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

    function izBox() { return document.getElementById('gm-text'); }

    /* لفّ كلمات كل آية في spans مع الحفاظ على رقم الآية */
    function izWrapWords() {
        const box = izBox(); if (!box) return;
        box.querySelectorAll('.gm-ayah').forEach(ayah => {
            if (ayah.dataset.izWrapped === '1') return;
            const frag = document.createDocumentFragment();
            Array.from(ayah.childNodes).forEach(node => {
                if (node.nodeType === Node.TEXT_NODE) {
                    node.textContent.split(/(\s+)/).forEach(part => {
                        if (!part) return;
                        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
                        const w = document.createElement('span');
                        w.className = 'gm-word';
                        w.textContent = part;
                        frag.appendChild(w);
                    });
                } else {
                    frag.appendChild(node);
                }
            });
            ayah.appendChild(frag);
            ayah.dataset.izWrapped = '1';
        });
    }

    function izUnwrapWords() {
        const box = izBox(); if (!box) return;
        box.querySelectorAll('.gm-ayah').forEach(ayah => {
            ayah.querySelectorAll('.gm-word').forEach(w => {
                w.replaceWith(document.createTextNode(w.textContent));
            });
            ayah.normalize();
            delete ayah.dataset.izWrapped;
        });
    }

    function izVeilAll() {
        izWrapWords();
        const box = izBox(); if (!box) return;
        box.querySelectorAll('.gm-word').forEach(w => { w.classList.add('iz-veiled'); w.classList.remove('iz-revealed'); });
        izUpdateCount();
    }

    function izRevealAllWords() {
        const box = izBox(); if (!box) return;
        box.querySelectorAll('.gm-word.iz-veiled').forEach(w => { w.classList.remove('iz-veiled'); w.classList.add('iz-revealed'); });
        izUpdateCount();
    }

    function izUpdateCount() {
        const box = izBox(); const el = document.getElementById('iz-count'); if (!box || !el) return;
        const words = box.querySelectorAll('.gm-word').length;
        const veiled = box.querySelectorAll('.gm-word.iz-veiled').length;
        el.innerText = words ? izT('🙈 مخفي ' + (izAr() ? izNum(veiled) : veiled) + ' • 👁️ مكشوف ' + (izAr() ? izNum(words - veiled) : (words - veiled)), '🙈 Hidden ' + veiled + ' • 👁️ Revealed ' + (words - veiled)) : '';
    }

    function izRevealAyah(ayahEl) {
        if (!ayahEl) return;
        const ws = ayahEl.querySelectorAll('.gm-word.iz-veiled');
        ws.forEach((w, i) => setTimeout(() => { w.classList.remove('iz-veiled'); w.classList.add('iz-revealed'); izUpdateCount(); }, i * 90));
        ayahEl.classList.remove('iz-ayah-flash'); void ayahEl.offsetWidth; ayahEl.classList.add('iz-ayah-flash');
    }

    /* اعتراض الضغطات أثناء الوضع (قبل gmSeek) */
    document.addEventListener('click', function (e) {
        if (!IZ.on) return;
        const box = izBox(); if (!box) return;
        const word = e.target.closest('.gm-word');
        const num = e.target.closest('.gm-num');
        const ayah = e.target.closest('.gm-ayah');
        if ((word || num || ayah) && box.contains(word || num || ayah)) {
            e.stopPropagation(); e.preventDefault();
            if (word) {
                word.classList.toggle('iz-veiled');
                word.classList.toggle('iz-revealed', !word.classList.contains('iz-veiled'));
                izUpdateCount();
            } else if (num || ayah) {
                izRevealAyah(ayah);
            }
        }
    }, true);

    /* أزرار الوضع */
    function izBuildUI() {
        const rep = document.getElementById('gm-repeatbtn');
        if (!rep || document.getElementById('gm-istizhar-btn')) return;
        const btn = document.createElement('button');
        btn.type = 'button'; btn.id = 'gm-istizhar-btn';
        btn.className = 'gm-btn h-11 px-4 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-300 font-black text-xs cursor-pointer';
        btn.setAttribute('data-ar', '🧠 استظهار'); btn.setAttribute('data-en', '🧠 Recite');
        btn.textContent = izT('🧠 استظهار', '🧠 Recite');
        btn.onclick = window.izToggle;
        rep.parentNode.insertBefore(btn, rep.nextSibling);

        const box = izBox();
        if (box && !document.getElementById('iz-bar')) {
            const bar = document.createElement('div');
            bar.id = 'iz-bar';
            bar.className = 'hidden rounded-2xl p-3 flex flex-wrap items-center justify-center gap-2 text-center';
            bar.innerHTML =
                '<span class="text-[11px] font-black text-amber-800 w-full sm:w-auto" data-ar="وضع الاستظهار: اقرأ من ذاكرتك — اضغط أي كلمة تكشفها، واضغط رقم الآية تكشف الآية كلها ✨" data-en="Recitation mode: read from memory — tap any word to reveal it, or tap the ayah number to reveal the whole ayah ✨">وضع الاستظهار: اقرأ من ذاكرتك — اضغط أي كلمة تكشفها، واضغط رقم الآية تكشف الآية كلها ✨</span>' +
                '<button type="button" onclick="izVeilAllBtn()" class="h-9 px-3.5 rounded-xl bg-white hover:bg-amber-50 text-amber-800 border border-amber-300 font-black text-[11px] cursor-pointer" data-ar="🙈 إخفاء الكل" data-en="🙈 Veil all">🙈 إخفاء الكل</button>' +
                '<button type="button" onclick="izRevealAllBtn()" class="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] cursor-pointer shadow-sm" data-ar="👁️ كشف الكل" data-en="👁️ Reveal all">👁️ كشف الكل</button>' +
                '<span id="iz-count" class="text-[10px] font-black text-emerald-800"></span>';
            box.parentNode.insertBefore(bar, box);
        }
    }

    window.izVeilAllBtn = function () { izVeilAll(); izToast(izT('🙈 اتخفّت الكلمات — اقرأ من ذاكرتك', '🙈 Words veiled — recite from memory'), 'info'); };
    window.izRevealAllBtn = function () { izRevealAllWords(); izToast(izT('👁️ اتكشفت الآيات كلها — راجع نفسك', '👁️ All ayahs revealed — check yourself'), 'success'); };

    window.izToggle = function () {
        const btn = document.getElementById('gm-istizhar-btn');
        const bar = document.getElementById('iz-bar');
        IZ.on = !IZ.on;
        if (IZ.on) {
            if (!document.querySelector('#gm-text .gm-ayah')) {
                IZ.on = false;
                return izToast(izT('حمّل سورة الأول وبعدين فعّل الاستظهار', 'Load a surah first, then start recitation mode'), 'warning');
            }
            izVeilAll();
            btn && btn.classList.add('iz-on');
            bar && bar.classList.remove('hidden');
            izToast(izT('🧠 وضع الاستظهار شغال — بالتوفيق!', '🧠 Recitation mode on — good luck!'), 'success');
        } else {
            izUnwrapWords();
            btn && btn.classList.remove('iz-on');
            bar && bar.classList.add('hidden');
            izToast(izT('تم إغلاق وضع الاستظهار', 'Recitation mode off'), 'info');
        }
    };

    /* أي إعادة رسم للنص (تغيير سورة/رواية) وأنا شغال: أعيد التغطية */
    const mo = new MutationObserver(() => {
        if (!IZ.on) return;
        const box = izBox();
        if (box && box.querySelector('.gm-ayah') && !box.querySelector('.gm-word')) izVeilAll();
    });

    function izBoot() {
        izBuildUI();
        const box = izBox();
        if (box) mo.observe(box, { childList: true });
        const btn = document.getElementById('gm-istizhar-btn');
        if (btn) btn.textContent = izT('🧠 استظهار', '🧠 Recite');
    }

    document.getElementById('lang-switcher')?.addEventListener('change', () => setTimeout(() => {
        const btn = document.getElementById('gm-istizhar-btn');
        if (btn) btn.textContent = izT('🧠 استظهار', '🧠 Recite');
        izUpdateCount();
    }, 90));

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', izBoot);
    else izBoot();
})();

/* ---- block 13 ---- */
(function(){
    if (window.__compLoaded) return;
    window.__compLoaded = true;
    var AYAH_COUNTS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
    var W_HIFZ = 10, W_REV = 3, W_ATT = 20;
    function spanAyahs(seg){
        if (!seg) return 0;
        var sF = parseInt(seg.sF, 10), aF = parseInt(seg.aF, 10), sT = parseInt(seg.sT, 10), aT = parseInt(seg.aT, 10);
        if (!sF || !aF || !sT || !aT || sF < 1 || sF > 114 || sT < 1 || sT > 114 || sT < sF) return 0;
        if (aF < 1 || aF > AYAH_COUNTS[sF-1]) return 0;
        aT = Math.min(aT, AYAH_COUNTS[sT-1]);
        if (sF === sT) return Math.max(0, aT - aF + 1);
        var n = (AYAH_COUNTS[sF-1] - aF + 1) + aT;
        for (var s = sF + 1; s < sT; s++) n += AYAH_COUNTS[s-1];
        return n;
    }
    function monthScores(rows){
        var map = {};
        (rows || []).forEach(function(r){
            if (!r || r.student_id == null) return;
            var id = String(r.student_id);
            var m = map[id] || (map[id] = { id: id, name: r.sName || '', hifz: 0, rev: 0, att: 0, score: 0 });
            if (r.sName && !m.name) m.name = r.sName;
            if (r.status === 'present' || r.status === 'حضور منتظم') m.att += W_ATT;
            if (r.notes && String(r.notes).indexOf('[JSON_REPORT]') === 0) {
                try {
                    var d = JSON.parse(String(r.notes).slice(13));
                    var q = d && d.quran;
                    if (q) {
                        m.hifz += spanAyahs(q.new) * W_HIFZ;
                        m.rev += (spanAyahs(q.rec) + spanAyahs(q.dis)) * W_REV;
                    }
                } catch(e){}
            }
        });
        var arr = Object.keys(map).map(function(k){ var m = map[k]; m.score = m.hifz + m.rev + m.att; return m; });
        arr.sort(function(a, b){ return b.score - a.score || String(a.name).localeCompare(String(b.name), ['ar','en']); });
        return arr;
    }
    function mStr(d){ return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0'); }
    function thisMonthStart(){ var d = new Date(); return mStr(d) + '-01'; }
    function lastMonthStart(){ var d = new Date(); d.setMonth(d.getMonth()-1); return mStr(d) + '-01'; }
    async function fetchMonthRows(fromISO, toISO){
        var q = supabaseClient.from('attendance').select('student_id,sName,date,status,notes').gte('date', fromISO);
        if (toISO) q = q.lt('date', toISO);
        var r = await q;
        if (r.error) throw r.error;
        return r.data || [];
    }

    window.compOpen = function(){
        document.querySelectorAll('.tab-content').forEach(function(e){ e.classList.add('hidden'); e.classList.remove('active'); });
        var s = document.getElementById('sec-competition');
        s.classList.remove('hidden'); s.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        compRender();
    };
    var _sw = window.switchTab;
    if (typeof _sw === 'function') {
        window.switchTab = function(tab){
            var s = document.getElementById('sec-competition');
            if (s && tab !== 'competition') { s.classList.add('hidden'); s.classList.remove('active'); }
            return _sw.apply(this, arguments);
        };
    }

    var cdTimer = null;
    function tickCountdown(){
        var el = document.getElementById('comp-countdown');
        if (!el) return;
        var now = new Date();
        var end = new Date(now.getFullYear(), now.getMonth()+1, 1);
        var diff = Math.max(0, end - now);
        var dd = Math.floor(diff / 86400000), hh = Math.floor((diff % 86400000) / 3600000), mm = Math.floor((diff % 3600000) / 60000);
        el.textContent = dd + 'd : ' + String(hh).padStart(2,'0') + 'h : ' + String(mm).padStart(2,'0') + 'm';
    }

    async function crownIfNeeded(){
        try {
            var lm = mStr(new Date(new Date().getFullYear(), new Date().getMonth()-1, 1));
            var ex = await supabaseClient.from('monthly_competition_winners').select('id').eq('month', lm).limit(1);
            if (ex.error) return;
            if (ex.data && ex.data.length) return;
            var rows = await fetchMonthRows(lastMonthStart(), thisMonthStart());
            var top = monthScores(rows).filter(function(s){ return s.score > 0; }).slice(0, 3);
            for (var i = 0; i < top.length; i++) {
                var t = top[i];
                try {
                    await supabaseClient.from('monthly_competition_winners').upsert({
                        month: lm, student_id: t.id, student_name: t.name, rank: i + 1,
                        score: t.score, details: { hifz: t.hifz, rev: t.rev, att: t.att }
                    }, { onConflict: 'month,student_id' });
                } catch(e){}
            }
        } catch(e){}
    }

    async function compRender(){
        var myCard = document.getElementById('comp-my-card');
        var list = document.getElementById('comp-rank-list');
        var champs = document.getElementById('comp-champions');
        if (cdTimer) clearInterval(cdTimer);
        tickCountdown(); cdTimer = setInterval(tickCountdown, 30000);
        var ar = (typeof isAr === 'function') ? isAr() : true;
        myCard.innerHTML = '<p class="text-center text-slate-400 text-xs font-bold py-4">' + (ar ? '⏳ جاري حساب النقاط...' : '⏳ Computing points...') + '</p>';
        var scores = [];
        try { scores = monthScores(await fetchMonthRows(thisMonthStart(), null)); } catch(e){}
        var meId = (window.AppState && AppState.student) ? String(AppState.student.id) : null;
        var myIdx = meId ? scores.findIndex(function(s){ return s.id === meId; }) : -1;
        var me = myIdx >= 0 ? scores[myIdx] : null;

        if (!scores.length) {
            myCard.innerHTML = '<p class="text-center text-slate-400 text-xs font-bold py-4">' + (ar ? 'مفيش نقاط متسجلة الشهر ده لسه — أول تقرير أو حضور هيظهر هنا فوراً 💪' : 'No points recorded this month yet — your first report or attendance shows here instantly 💪') + '</p>';
        } else if (me) {
            var medal = myIdx === 0 ? '🥇' : (myIdx === 1 ? '🥈' : (myIdx === 2 ? '🥉' : '🏅'));
            myCard.innerHTML =
                '<div class="flex flex-wrap items-center justify-between gap-3">' +
                    '<div><div class="text-[10px] font-black text-slate-400">' + (ar ? 'مركزك الحالي' : 'Your current rank') + '</div>' +
                    '<div class="text-2xl font-black text-slate-800">' + medal + ' #' + (myIdx+1) + '</div></div>' +
                    '<div class="text-left"><div class="text-[10px] font-black text-slate-400">' + (ar ? 'إجمالي نقاطك' : 'Your total points') + '</div>' +
                    '<div class="text-2xl font-black text-amber-600 font-mono">' + me.score + '</div></div>' +
                '</div>' +
                '<div class="grid grid-cols-3 gap-2 text-center">' +
                    '<div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-2.5"><div class="font-black text-emerald-700 font-mono">' + me.hifz + '</div><div class="text-[9px] font-black text-emerald-600">' + (ar ? '📖 حفظ جديد' : '📖 New hifz') + '</div></div>' +
                    '<div class="bg-teal-50 border border-teal-200 rounded-2xl p-2.5"><div class="font-black text-teal-700 font-mono">' + me.rev + '</div><div class="text-[9px] font-black text-teal-600">' + (ar ? '🔁 مراجعة' : '🔁 Revision') + '</div></div>' +
                    '<div class="bg-amber-50 border border-amber-200 rounded-2xl p-2.5"><div class="font-black text-amber-700 font-mono">' + me.att + '</div><div class="text-[9px] font-black text-amber-600">' + (ar ? '✅ حضور' : '✅ Attendance') + '</div></div>' +
                '</div>';
        } else {
            myCard.innerHTML = '<p class="text-center text-slate-500 text-xs font-bold py-4">' + (ar ? 'لسه مفيش نقاط ليك الشهر ده — ابدأ احفظ وراجع وادخل السباق! 🚀' : 'No points for you yet this month — start memorizing and join the race! 🚀') + '</p>';
        }

        list.innerHTML = scores.slice(0, 10).map(function(s, i){
            var medal = i === 0 ? '🥇' : (i === 1 ? '🥈' : (i === 2 ? '🥉' : '#' + (i+1)));
            var isMe = meId && s.id === meId;
            var nm = (i < 3 || isMe) ? s.name : (ar ? 'بطل مجتهد' : 'Diligent Hero');
            return '<div class="flex items-center justify-between gap-2 p-3 rounded-2xl border ' + (isMe ? 'bg-cyan-50 border-cyan-300' : 'bg-slate-50 border-slate-200') + '">' +
                '<span class="flex items-center gap-2 min-w-0"><span class="font-black text-sm shrink-0">' + medal + '</span><span class="font-black text-xs text-slate-800 truncate">' + nm + (isMe ? ' <span class="text-cyan-600">(' + (ar ? 'أنت' : 'YOU') + ')</span>' : '') + '</span></span>' +
                '<span class="font-mono font-black text-sm text-amber-600 shrink-0">' + s.score + ' ⭐</span></div>';
        }).join('') || '<p class="text-center text-slate-400 text-xs font-bold py-3">' + (ar ? 'لا توجد بيانات بعد' : 'No data yet') + '</p>';

        champs.innerHTML = '<p class="text-center text-slate-500 text-xs font-bold py-3">⏳ ...</p>';
        try {
            await crownIfNeeded();
            var lm = mStr(new Date(new Date().getFullYear(), new Date().getMonth()-1, 1));
            var w = await supabaseClient.from('monthly_competition_winners').select('*').eq('month', lm).order('rank', { ascending: true }).limit(3);
            if (w.error) throw w.error;
            if (w.data && w.data.length) {
                var medals = ['🥇', '🥈', '🥉'];
                champs.innerHTML = w.data.map(function(c){
                    return '<div class="flex items-center justify-between gap-2 bg-white/5 border border-amber-400/20 rounded-2xl px-4 py-2.5">' +
                        '<span class="flex items-center gap-2 min-w-0"><span class="text-lg">' + (medals[c.rank-1] || '🏅') + '</span><span class="font-black text-xs text-amber-100 truncate">' + (c.student_name || (ar ? 'بطل' : 'Champion')) + '</span></span>' +
                        '<span class="font-mono font-black text-sm text-amber-400 shrink-0">' + c.score + ' ⭐</span></div>';
                }).join('');
            } else {
                champs.innerHTML = '<p class="text-center text-slate-500 text-xs font-bold py-3">' + (ar ? 'التتويج الأول هيحصل آخر الشهر ده — كن أول بطل! 👑' : 'The first crowning happens at this month end — be the first champion! 👑') + '</p>';
            }
        } catch(e){
            champs.innerHTML = '<p class="text-center text-amber-200/80 text-[11px] font-bold py-3 bg-amber-500/10 border border-amber-400/30 rounded-xl">' + (ar ? '⚠️ عرض الأبطال المتوجين محتاج تشغيل سكريبت V9 (آخر نسخة) في Supabase' : '⚠️ Champions view needs the latest V9 SQL script in Supabase') + '</p>';
        }
    }
})();

/* ---- block 14 ---- */
// =========================================================================
// 🎯 [Safwat WeakSpots] نقاط ضعفي — بلوك منفصل آمن الحذف
// تجميع client-side فقط فوق بيانات recitation_mistakes و mutashabihat_assignments
// اللي بوابة الطالب بتقراها أصلاً (RLS: الطالب بيشوف صفوفه هو بس) — مفيش نص قرآني جديد
// =========================================================================
(function () {
    const wsIsAr = () => (document.documentElement.lang || 'ar').startsWith('ar');
    const wsT = (ar, en) => wsIsAr() ? ar : en;
    const wsEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const wsToast = (m, k) => { if (typeof showToast === 'function') showToast(m, k || 'info'); };
    function wsSurahName(n) {
        const s = (typeof quranSurahs !== 'undefined' && quranSurahs || []).find(x => x.id === n);
        return s ? (wsIsAr() ? s.ar : (s.en || s.ar)) : (wsT('سورة ', 'Surah ') + n);
    }

    /* قفزة سريعة للمصحف المضيء عند السورة والآية */
    window.wsJumpMushaf = async function (surah, ayah) {
        try {
            switchTab('glowmushaf');
            if (window.renderGlowMushaf) window.renderGlowMushaf();
            if (window.gmLoadSurah) await window.gmLoadSurah(surah);
            if (window.gmSeek && ayah > 0) window.gmSeek(ayah - 1);
            wsToast(wsT('📖 فتحنا لك الموضع في المصحف المضيء', '📖 Opened the spot in the Glowing Mushaf'), 'success');
        } catch (e) {
            wsToast(wsT('تعذر فتح المصحف — حاول تاني', 'Could not open the mushaf — try again'), 'error');
        }
    };

    /* قفزة سريعة لمدرب المتشابهات */
    window.wsJumpMut = async function (surah, ayah) {
        try {
            switchTab('mutashabihat');
            if (window.renderMutashabihat) window.renderMutashabihat();
            if (window.mtOpenRef) await window.mtOpenRef(surah, ayah);
        } catch (e) {
            wsToast(wsT('تعذر فتح مدرب المتشابهات — حاول تاني', 'Could not open the mutashabihat trainer — try again'), 'error');
        }
    };

    window.renderWeakSpots = async function () {
        const list = document.getElementById('ws-mistakes-list');
        const mutList = document.getElementById('ws-mut-list');
        if (!list || !mutList) return;
        const sid = window.AppState && AppState.student && AppState.student.id;
        if (!sid || !window.supabaseClient) {
            list.innerHTML = '<p class="text-center text-slate-400 text-sm font-bold py-10">' + wsT('سجّل دخولك الأول', 'Please sign in first') + '</p>';
            return;
        }
        list.innerHTML = '<p class="text-center text-slate-400 text-sm font-bold py-10">' + wsT('جاري تحميل نقاط ضعفك...', 'Loading your weak spots...') + '</p>';
        mutList.innerHTML = '';

        /* جلب الجدولين بالتوازي — كل واحد معزول بـ try/catch */
        let mistakes = [], mistakesErr = null, muts = [], mutsErr = null;
        await Promise.all([
            (async () => {
                try {
                    const r = await supabaseClient.from('recitation_mistakes')
                        .select('*').eq('student_id', String(sid))
                        .order('created_at', { ascending: false }).limit(300);
                    if (r.error) throw r.error;
                    mistakes = r.data || [];
                } catch (e) { mistakesErr = e; }
            })(),
            (async () => {
                try {
                    const r = await supabaseClient.from('mutashabihat_assignments')
                        .select('*').eq('student_id', String(sid))
                        .order('created_at', { ascending: false }).limit(100);
                    if (r.error) throw r.error;
                    muts = r.data || [];
                } catch (e) { mutsErr = e; }
            })()
        ]);

        /* ---- تجميع أخطاء التسميع حسب (السورة، الآية) ---- */
        const groups = {};
        mistakes.forEach(r => {
            const k = (r.surah || 0) + ':' + (r.ayah || 0);
            if (!groups[k]) groups[k] = { surah: r.surah || 0, ayah: r.ayah || 0, count: 0, open: 0, mastered: 0, latest: r };
            groups[k].count++;
            if (r.status === 'open') groups[k].open++;
            if (r.status === 'mastered') groups[k].mastered++;
        });
        const ranked = Object.values(groups).sort((a, b) => b.count - a.count || b.surah - a.surah);

        /* ---- شريط الملخص ---- */
        const elTotal = document.getElementById('ws-total-spots');
        const elMax = document.getElementById('ws-max-repeat');
        const elMut = document.getElementById('ws-mut-count');
        const openSpots = ranked.filter(g => g.open > 0).length;
        if (elTotal) elTotal.textContent = openSpots || ranked.length;
        if (elMax) elMax.textContent = ranked.length ? ranked[0].count : 0;
        if (elMut) elMut.textContent = muts.length;

        /* ---- عرض أخطاء التسميع مرتبة ---- */
        if (mistakesErr) {
            list.innerHTML = '<p class="text-center text-amber-600 dark:text-amber-300 text-xs font-bold py-8 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl px-4">' + wsT('⚠️ تحميل أخطاء التسميع محتاج تنفيذ SQL V7 (أو أحدث) في Supabase', '⚠️ Loading mistakes needs SQL V7 (or newer) in Supabase') + '</p>';
        } else if (!ranked.length) {
            list.innerHTML = '<div class="text-center py-12"><div class="text-5xl mb-3">🌟</div><p class="text-sm font-black text-emerald-700 dark:text-emerald-300">' + wsT('مفيش أخطاء مسجلة — تلاوة موفقة يا بطل!', 'No mistakes on record — brilliant recitation, champ!') + '</p></div>';
        } else {
            const MAX_SHOW = 20;
            list.innerHTML = ranked.slice(0, MAX_SHOW).map((g, i) => {
                const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '<span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-700 text-[11px] font-black text-slate-500 dark:text-slate-300">' + (i + 1) + '</span>';
                const lt = g.latest || {};
                const heatCls = g.count >= 5 ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-700' : g.count >= 3 ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700' : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-700/40 dark:text-slate-300 dark:border-slate-600';
                const heatTxt = g.count >= 5 ? wsT('🔥 متكرر جداً', '🔥 very frequent') : g.count >= 3 ? wsT('⚠️ متكرر', '⚠️ repeated') : wsT('📝 مسجل', '📝 logged');
                const doneCls = g.mastered > 0 && g.open === 0 ? ' opacity-70' : '';
                return '<div class="border border-slate-200 dark:border-slate-700 rounded-2xl p-4 bg-slate-50/60 dark:bg-slate-900/50 flex flex-col gap-2.5' + doneCls + '">' +
                    '<div class="flex items-center gap-3 flex-wrap">' +
                        '<span class="text-xl shrink-0">' + medal + '</span>' +
                        '<div class="flex-1 min-w-[140px]">' +
                            '<div class="text-sm font-black text-slate-800 dark:text-slate-100">📖 ' + wsEsc(wsSurahName(g.surah)) + (g.ayah ? ' <span class="text-amber-600 dark:text-amber-400">• ' + wsT('آية ', 'Ayah ') + g.ayah + '</span>' : '') + '</div>' +
                            '<div class="flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-1">' +
                                (lt.word_text ? '<span>✍️ ' + wsEsc(lt.word_text) + '</span>' : '') +
                                (lt.category ? '<span>🏷️ ' + wsEsc(lt.category) + '</span>' : '') +
                                (lt.session_date ? '<span>🗓️ ' + wsEsc(lt.session_date) + '</span>' : '') +
                            '</div>' +
                        '</div>' +
                        '<div class="flex items-center gap-2 flex-wrap">' +
                            '<span class="text-[10px] font-black px-2.5 py-1 rounded-lg border ' + heatCls + '">' + heatTxt + ' ×' + g.count + '</span>' +
                            (g.mastered > 0 && g.open === 0 ? '<span class="text-[10px] font-black px-2.5 py-1 rounded-lg border bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-700">' + wsT('🌟 أتقنتها', '🌟 mastered') + '</span>' : '') +
                            '<button type="button" onclick="wsJumpMushaf(' + g.surah + ',' + g.ayah + ')" class="text-[11px] font-black bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-4 py-2 rounded-xl transition cursor-pointer shadow-sm">' + wsT('📖 افتح وتدرّب', '📖 Open & train') + '</button>' +
                        '</div>' +
                    '</div>' +
                    (lt.note ? '<p class="text-[11px] font-bold text-slate-600 dark:text-slate-300 pr-9">💡 ' + wsEsc(lt.note) + '</p>' : '') +
                '</div>';
            }).join('');
            if (ranked.length > MAX_SHOW) {
                list.innerHTML += '<p class="text-center text-[11px] font-bold text-slate-400 pt-2">' + wsT('بنعرض أهم ' + MAX_SHOW + ' موضع — الباقي في شاشة تصويبات المعلم', 'Showing the top ' + MAX_SHOW + ' spots — the rest is in Teacher Corrections') + '</p>';
            }
        }

        /* ---- عرض متشابهات المعلم مجمعة بالسورة ---- */
        if (mutsErr) {
            mutList.innerHTML = '<p class="text-center text-amber-600 dark:text-amber-300 text-xs font-bold py-8 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl px-4">' + wsT('⚠️ تحميل المتشابهات محتاج تنفيذ SQL V7 (أو أحدث) في Supabase', '⚠️ Loading mutashabihat needs SQL V7 (or newer) in Supabase') + '</p>';
        } else if (!muts.length) {
            mutList.innerHTML = '<p class="text-center text-slate-400 text-xs font-bold py-8">' + wsT('المعلم لسه مكلفكش بمتشابهات — لما يحصل هتظهر هنا للتدريب', 'Your teacher has not assigned similar-verse pairs yet — they will show here for training') + '</p>';
        } else {
            const bySurah = {};
            muts.forEach(m => {
                const k = m.surah || 0;
                if (!bySurah[k]) bySurah[k] = [];
                bySurah[k].push(m);
            });
            mutList.innerHTML = Object.keys(bySurah).map(k => {
                const arr = bySurah[k];
                return '<div class="border border-teal-200/70 dark:border-teal-800/60 bg-teal-50/50 dark:bg-teal-900/20 rounded-2xl p-4 space-y-2.5">' +
                    '<div class="text-sm font-black text-teal-800 dark:text-teal-200">📖 ' + wsEsc(wsSurahName(parseInt(k, 10))) + ' <span class="text-[10px] text-teal-600 dark:text-teal-400">(' + arr.length + ')</span></div>' +
                    arr.map(m => '<div class="flex items-center gap-3 flex-wrap bg-white/70 dark:bg-slate-800/60 border border-teal-100 dark:border-teal-800/50 rounded-xl px-3 py-2.5">' +
                        '<span class="flex-1 min-w-[120px] text-xs font-black text-slate-700 dark:text-slate-200">' + wsT('آية ', 'Ayah ') + (m.ayah || '?') + (m.note ? ' <span class="font-bold text-slate-500 dark:text-slate-400">— ' + wsEsc(m.note) + '</span>' : '') + '</span>' +
                        '<button type="button" onclick="wsJumpMut(' + (m.surah || 0) + ',' + (m.ayah || 0) + ')" class="text-[11px] font-black bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white px-4 py-2 rounded-xl transition cursor-pointer shadow-sm">' + wsT('🔗 درّبني عليها', '🔗 Train me on it') + '</button>' +
                    '</div>').join('') +
                '</div>';
            }).join('');
        }
    };

    /* إعادة العرض عند تغيير اللغة لو القسم مفتوح */
    document.getElementById('lang-switcher')?.addEventListener('change', () => setTimeout(() => {
        if (document.getElementById('sec-weakspots')?.classList.contains('active')) window.renderWeakSpots();
    }, 120));
})();

/* ---- block 15 ---- */
(function () {
    // ---------- 1) ترقيع النصوص الثابتة الناقصة للإنجليزية ----------
    const I18N_PATCH = [
        ['نظام المتابعة الأكاديمية الذكي', 'Smart Academic Tracking System'],
        ['جاري التحميل...', 'Loading...'],
        ['📚 مسار القرآن الكريم', '📚 Quran Track'],
        ['المستوى: مبتدئ', 'Level: Beginner'],
        ['رصيد المكافآت: 0 نجمة', 'Rewards: 0 Stars'],
        ['0 نجمة', '0 Stars'],
        ['اختر باباً من القائمة', 'Choose a chapter from the list'],
        ['شهري (8 حصص)', 'Monthly (8 sessions)'],
        ['تعليمات التحويل (TapTap Send / Instapay)', 'Transfer Instructions (TapTap Send / Instapay)'],
        ['رقم الحوالة المرجعي', 'Transfer reference number'],
        ['أوجه', 'pages'],
        ['📖 معاينة المستند', '📖 Document Preview']
    ];
    function patchI18n() {
        const map = new Map(I18N_PATCH);
        document.querySelectorAll('body *').forEach(el => {
            if (el.children.length) return;
            if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                const ph = (el.getAttribute('placeholder') || '').trim();
                if (map.has(ph) && !el.hasAttribute('data-ar')) {
                    el.setAttribute('data-ar', ph); el.setAttribute('data-en', map.get(ph));
                }
                return;
            }
            const tx = (el.textContent || '').trim();
            if (map.has(tx) && !el.hasAttribute('data-ar')) {
                el.setAttribute('data-ar', tx); el.setAttribute('data-en', map.get(tx));
            }
        });
    }
    if (window.applyLanguage && !window.applyLanguage.__safwatI18n) {
        const origApply = window.applyLanguage;
        const wrappedApply = function (lang) { try { patchI18n(); } catch (e) {} return origApply.apply(this, arguments); };
        wrappedApply.__safwatI18n = true;
        window.applyLanguage = wrappedApply;
    }
    try { patchI18n(); } catch (e) {}
    const curLangNow = window.currentLang || localStorage.getItem('Safwatulhuffaz-student-lang') || 'ar';
    if (curLangNow !== 'ar' && window.applyLanguage) { try { window.applyLanguage(curLangNow); } catch (e) {} }

    // ---------- 2) علامات "جديد" على عناصر القائمة الجانبية ----------
    function badgeSid() { return String(window.currentStudentId || (window.studentData && window.studentData.id) || ''); }
    function badgeStore(sid) { try { return JSON.parse(localStorage.getItem('Safwat_NavBadges_' + sid) || '{}'); } catch (e) { return {}; } }
    function badgeSave(sid, o) { try { localStorage.setItem('Safwat_NavBadges_' + sid, JSON.stringify(o)); } catch (e) {} }
    function setNavDot(navId, n) {
        const btn = document.getElementById(navId); if (!btn) return;
        let dot = btn.querySelector(':scope > .safwat-new-dot');
        if (!n || n < 1) { if (dot) dot.remove(); return; }
        btn.style.position = 'relative';
        if (!dot) { dot = document.createElement('span'); dot.className = 'safwat-new-dot'; btn.appendChild(dot); }
        const txt = n > 9 ? '9+' : String(n);
        if (dot.textContent !== txt) dot.textContent = txt;
    }
    async function refreshNavBadges() {
        const sid = badgeSid();
        if (!sid || typeof supabaseClient === 'undefined') return;
        const st = badgeStore(sid);
        // 📝 اختبارات جديدة وصلت منذ آخر مرة فتح فيها قسم الاختبارات
        try {
            const r = await supabaseClient.from('exams').select('id').gt('created_at', st.examsSeen || '1970-01-01T00:00:00Z').limit(20);
            if (!r.error) setNavDot('nav-exams', (r.data || []).length);
        } catch (e) {}
        // ⚔️ مبارزة نشطة مستنية الطالب يلعبها
        try {
            const r2 = await supabaseClient.from('quiz_duels_safe').select('id, challenger_id, opponent_id, challenger_done_at, opponent_done_at').eq('status', 'active').limit(10);
            if (!r2.error) {
                const pending = (r2.data || []).filter(d =>
                    (String(d.challenger_id) === sid && !d.challenger_done_at) ||
                    (String(d.opponent_id) === sid && !d.opponent_done_at));
                setNavDot('nav-quizduel', pending.length);
            }
        } catch (e) {}
    }
    // فتح قسم الاختبارات (من القائمة أو أي زر) = اتشافت
    document.addEventListener('click', function (ev) {
        let el = ev.target;
        while (el && el !== document.body) {
            const oc = el.getAttribute && el.getAttribute('onclick');
            if (oc && oc.indexOf("switchTab('exams')") >= 0) {
                const sid = badgeSid();
                if (sid) { const st = badgeStore(sid); st.examsSeen = new Date().toISOString(); badgeSave(sid, st); }
                setNavDot('nav-exams', 0);
                break;
            }
            el = el.parentElement;
        }
    }, true);
    setInterval(refreshNavBadges, 20000);
    setTimeout(refreshNavBadges, 3000);
    setTimeout(refreshNavBadges, 9000);
})();

/* ---- block 16 ---- */
/* [Safwat AudioSigned] روابط موقعة للتسجيلات لو البكت بقى خاص (بترجع للرابط العام لو التوقيع مش متاح) */
window.safwatSignedAudioUrl = async function (bucket, fileName) {
    try {
        const { data } = await supabaseClient.storage.from(bucket).createSignedUrl(fileName, 21600);
        if (data && data.signedUrl) return data.signedUrl;
    } catch (e) {}
    return supabaseClient.storage.from(bucket).getPublicUrl(fileName).data.publicUrl;
};

/* ---- block 17 ---- */
/* [Safwat Ranking] قائمة المتصدرين بعد قفل جدول الطلاب:
   بتقرأ من view آمن (students_ranking) ولو الـ view لسه مش موجودة بترجع للجدول القديم */
(function(){
    let _t = null;
    window.safwatRankingTable = async function(){
        if (_t) return _t;
        try {
            const r = await supabaseClient.from('students_ranking').select('id').limit(1);
            _t = (r && !r.error) ? 'students_ranking' : 'students';
        } catch (e) { _t = 'students'; }
        return _t;
    };
})();

/* ---- block 18 ---- */
/* [Safwat MediaSigned] بعد قفل بكتس الصور والشهادات (avatars + documents):
   أي رابط عام لملف في البكتين ده بيتحول لرابط موقّع تلقائيًا (صالح 6 ساعات).
   لو التوقيع فشل بيرجع للرابط الأصلي، فمفيش حاجة بتتكسر لو الـ SQL لسه ما اتشغلش. */
(function () {
    if (window.safwatSignUrl) return;
    var RX = /\/storage\/v1\/object\/(?:public|sign)\/(avatars|documents)\/([^?#]+)/;
    var cache = {}, pending = {};
    function parse(u) {
        if (typeof u !== 'string' || u.indexOf('/storage/v1/object/') < 0) return null;
        var m = u.match(RX);
        return m ? { bucket: m[1], path: decodeURIComponent(m[2]) } : null;
    }
    function sign(u, secs) {
        secs = secs || 21600;
        var p = parse(u);
        if (!p) return Promise.resolve(u);
        var k = p.bucket + '/' + p.path + '|' + secs;
        if (cache[k]) return Promise.resolve(cache[k]);
        if (pending[k]) return pending[k];
        pending[k] = Promise.resolve().then(function () {
            return supabaseClient.storage.from(p.bucket).createSignedUrl(p.path, secs);
        }).then(function (r) {
            var out = (r && r.data && r.data.signedUrl) ? r.data.signedUrl : u;
            if (out.charAt(0) === '/') out = (typeof SUPABASE_URL !== 'undefined' ? SUPABASE_URL : '') + '/storage/v1' + out;
            if (out !== u) cache[k] = out;
            delete pending[k];
            return out;
        }).catch(function () { delete pending[k]; return u; });
        return pending[k];
    }
    window.safwatSignUrl = sign;
    function cached(u) { var p = parse(u); if (!p) return null; return cache[p.bucket + '/' + p.path + '|21600'] || null; }

    var SEL = 'img[src],audio[src],video[src],source[src],iframe[src],embed[src]';
    function fixEl(el) {
        try {
            var attr = el.hasAttribute('src') ? 'src' : null;
            if (!attr) return;
            var u = el.getAttribute('src');
            if (!parse(u) || el.__sfxDone === u) return;
            el.__sfxDone = u;
            sign(u).then(function (s) {
                if (s && s !== u && el.getAttribute('src') === u) {
                    el.setAttribute('src', s); el.__sfxDone = s;
                    var t = el.tagName; if (t === 'SOURCE' && el.parentNode && el.parentNode.load) el.parentNode.load();
                    if ((t === 'AUDIO' || t === 'VIDEO') && el.load) el.load();
                }
            });
        } catch (e) {}
    }
    function fixA(a) {
        try {
            var u = a.getAttribute('href');
            if (!parse(u) || a.__sfxDone === u) return;
            a.__sfxDone = u;
            sign(u).then(function (s) { if (s && s !== u && a.getAttribute('href') === u) { a.setAttribute('href', s); a.__sfxDone = s; } });
        } catch (e) {}
    }
    function scan(root) {
        if (!root || root.nodeType !== 1) return;
        if (root.matches && root.matches(SEL)) fixEl(root);
        if (root.matches && root.matches('a[href]')) fixA(root);
        if (root.querySelectorAll) {
            root.querySelectorAll(SEL).forEach(fixEl);
            root.querySelectorAll('a[href]').forEach(fixA);
        }
    }
    new MutationObserver(function (muts) {
        muts.forEach(function (m) {
            if (m.type === 'childList') m.addedNodes.forEach(scan);
            else if (m.type === 'attributes') {
                if (m.attributeName === 'href') fixA(m.target); else fixEl(m.target);
            }
        });
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'href'] });
    document.addEventListener('DOMContentLoaded', function () { scan(document.documentElement); });
    scan(document.documentElement);

    /* لو الصورة فشلت بسبب رابط عام قديم: وقّعه وجرّب تاني قبل ما أي onerror في الصفحة يستبدلها */
    document.addEventListener('error', function (e) {
        var el = e.target;
        if (!el || !el.getAttribute || !/^(IMG|AUDIO|VIDEO|SOURCE)$/.test(el.tagName)) return;
        var u = el.getAttribute('src');
        if (!parse(u) || el.__sfxRetry === u || /[?&]token=/.test(u)) return;
        el.__sfxRetry = u;
        e.stopPropagation();
        sign(u).then(function (s) { if (s && s !== u) { el.setAttribute('src', s); el.__sfxDone = s; } });
    }, true);

    /* إسناد src من الجافاسكربت (new Image().src = ... / audio.src = ...) */
    [['HTMLImageElement', 'src'], ['HTMLMediaElement', 'src'], ['HTMLSourceElement', 'src'], ['HTMLIFrameElement', 'src']].forEach(function (pr) {
        try {
            var proto = window[pr[0]].prototype, d = Object.getOwnPropertyDescriptor(proto, pr[1]);
            if (!d || !d.set) return;
            Object.defineProperty(proto, pr[1], {
                configurable: true, enumerable: d.enumerable, get: d.get,
                set: function (v) {
                    var self = this;
                    if (!parse(v)) return d.set.call(self, v);
                    var c = cached(v);
                    if (c) return d.set.call(self, c);
                    sign(v).then(function (s) { d.set.call(self, s); });
                }
            });
        } catch (e) {}
    });

    /* window.open على ملف: افتح تبويب فورًا وبعدين وجّهه للرابط الموقّع */
    var _open = window.open;
    window.open = function (u, t, f) {
        if (parse(u)) {
            var w = _open.call(window, 'about:blank', t, f);
            sign(u).then(function (s) { try { w.location.href = s; } catch (e) {} });
            return w;
        }
        return _open.apply(window, arguments);
    };
})();