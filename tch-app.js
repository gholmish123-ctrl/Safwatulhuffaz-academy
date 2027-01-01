/* ---- block 0 ---- */
const SUPABASE_URL = "https://cnfykoxjwxujrsxvjdud.supabase.co"; 
        const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNuZnlrb3hqd3h1anJzeHZqZHVkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ0NTIzOTcsImV4cCI6MjEwMDAyODM5N30.kLEmrA3XPIhgtwMw5bMkJhCH-Q8LP4ygyNKcnr265i4";
        const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);


        // =========================================================================
        // 🛡️ أدوات الحماية والثبات المضافة في المراجعة الأمنية (لا تغيّر أي سلوك قائم)
        // =========================================================================
        // تعقيم أي نص قادم من قاعدة البيانات قبل حقنه في HTML — حماية من Stored XSS
        function escHtml(s) {
            return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        }
        // تعقيم نص يُحقن كوسيطة نصية داخل onclick="fn('...')" (HTML attribute + JS string معاً)
        function escJsAttr(s) {
            return String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\r/g, '\\r').replace(/\n/g, '\\n');
        }
        // [Safwat Sec] تنظيف أي توكن Green-API قديم مخزّن في المتصفح
        try { localStorage.removeItem('Safwat_GreenAPI_Token'); } catch(e) {}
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
        // JSON.parse آمن لا يُسقط التطبيق كله لو تلفت بيانات التخزين المحلي
        function safeJsonParse(raw, fallback) {
            try { const v = JSON.parse(raw); return (v === null || v === undefined) ? fallback : v; } catch (e) { return fallback; }
        }
        // حفظ سجل حضور بشكل ذرّي: Upsert على (student_id, date)، مع تراجع آمن لأسلوب حذف+إدخال
        // لو لم يُضف قيد UNIQUE في قاعدة البيانات بعد (انظر تقرير المراجعة — خطوة Backend مطلوبة)
        window.saveAttendanceRowSafely = async function(row) {
            try {
                const { error } = await supabaseClient.from('attendance').upsert([row], { onConflict: 'student_id,date' });
                if (error) throw error;
                return true;
            } catch (e) {
                await supabaseClient.from('attendance').delete().eq('student_id', row.student_id).eq('date', row.date);
                const { error: insErr } = await supabaseClient.from('attendance').insert([row]);
                if (insErr) throw insErr;
                return false;
            }
        };

        // المتغيرات العامة الموحدة
        let currentTeacherId = null;
        let currentTeacherObj = null;
        let dbStudents = [];
        let dbAvailability = {};
        let currentBookingFilter = 'all';
        let readNotifs = safeJsonParse(localStorage.getItem('Safwatulhuffaz_read_notifs'), []);
        let currentLang = localStorage.getItem('Safwatulhuffaz_lang') || 'ar';

        let activeTodayScheduleSlots = [];
        let activeTodayPrivateSlots = []; /* [Safwat TimelinePrivate] */
        let countdownTimerInterval = null;
        let examCountdownInterval = null;
        let currentActiveReportTrack = 'quran';
        let currentActivityFilter = 'all';
        let onlinePresenceStudentIds = new Set();
        let cachedAudioSubmissions = [];
        let selectedAudioStudentId = null;
        let currentStudentWeeklyMeritUsed = 0;
        let currentStudentIsEligibleForMerit = true;
        window.currentEditingAttendanceId = null;
        window.currentTargetSessionStuId = null;

        // متغيرات المكتبة والدورات والمالية والمصحف والأحاديث
        let cachedMonthlyAttendanceByStudent = {};
        let currentLibraryFilter = 'all';
        let cachedLibraryBooks = [];
        let cachedAcademyCourses = [];
        let cachedCourseMaterials = [];
        let cachedCourseAssignments = [];
        let cachedCourseEnrollments = [];
        let currentHadithFilter = 'all';
        let cachedHadithBank = [];

        // متغيرات عداد الحلقة الفعلية ومسجل صوت المعلم
        let activeSessionStartTime = null;
        let activeSessionStudentId = null;
        let actualSessionInterval = null;
        let teacherVoiceRecorder = null;
        let teacherVoiceChunks = [];
        let recordedTeacherVoiceBlob = null;

        const daysAr = ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
        const daysEn = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
        const daysIcsMap = ["SA", "SU", "MO", "TU", "WE", "TH", "FR"];

        // 📜 قاعدة البيانات الافتراضية للأحاديث النبوية المرقمة (أطفال + كبار | عربي + إنجليزي)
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

        const arabicLessons = {
            "1": [
                {id: 1, ar: "الوحدة 1: التحية والتعارف", en: "Unit 1: Greetings & Introductions"},
                {id: 2, ar: "الوحدة 2: الأسرة", en: "Unit 2: Family"},
                {id: 3, ar: "الوحدة 3: السكن", en: "Unit 3: Housing"},
                {id: 4, ar: "الوحدة 4: الحياة اليومية", en: "Unit 4: Daily Life"},
                {id: 5, ar: "الوحدة 5: الطعام والشراب", en: "Unit 5: Food & Drink"},
                {id: 6, ar: "الوحدة 6: الصلاة", en: "Unit 6: Prayer"},
                {id: 7, ar: "الوحدة 7: الدراسة", en: "Unit 7: Studies"},
                {id: 8, ar: "الوحدة 8: العمل", en: "Unit 8: Work"},
                {id: 9, ar: "الوحدة 9: التسوق", en: "Unit 9: Shopping"},
                {id: 10, ar: "الوحدة 10: الجو والطقس", en: "Unit 10: Weather"},
                {id: 11, ar: "الوحدة 11: الناس والأماكن", en: "Unit 11: People & Places"},
                {id: 12, ar: "الوحدة 12: الهوايات", en: "Unit 12: Hobbies"},
                {id: 13, ar: "الوحدة 13: السفر", en: "Unit 13: Travel"},
                {id: 14, ar: "الوحدة 14: الحج والعمرة", en: "Unit 14: Hajj & Umrah"},
                {id: 15, ar: "الوحدة 15: الصحة", en: "Unit 15: Health"},
                {id: 16, ar: "الوحدة 16: العطلة", en: "Unit 16: Holidays"}
            ],
            "2": [
                {id: 1, ar: "الوحدة 1: العناية بالصحة", en: "Unit 1: Health Care"},
                {id: 2, ar: "الوحدة 2: الترويح عن النفس", en: "Unit 2: Recreation"},
                {id: 3, ar: "الوحدة 3: الحياة الزوجية", en: "Unit 3: Married Life"},
                {id: 4, ar: "الوحدة 4: الحياة في المدينة", en: "Unit 4: City Life"},
                {id: 5, ar: "الوحدة 5: العلم والتعلم", en: "Unit 5: Knowledge & Learning"},
                {id: 6, ar: "الوحدة 6: المهن والعمل", en: "Unit 6: Careers & Occupations"},
                {id: 7, ar: "الوحدة 7: اللغة العربية", en: "Unit 7: Arabic Language"},
                {id: 8, ar: "الوحدة 8: الجوائز والتكريم", en: "Unit 8: Awards & Honors"},
                {id: 9, ar: "الوحدة 9: العالم قرية صغيرة", en: "Unit 9: Global Village"},
                {id: 10, ar: "الوحدة 10: النظافة", en: "Unit 10: Cleanliness & Hygiene"},
                {id: 11, ar: "الوحدة 11: الإسلام والحياة", en: "Unit 11: Islam in Life"},
                {id: 12, ar: "الوحدة 12: الشباب والمستقبل", en: "Unit 12: Youth & Future"},
                {id: 13, ar: "الوحدة 13: العالم الإسلامي", en: "Unit 13: Muslim World"},
                {id: 14, ar: "الوحدة 14: الأمن والأمان", en: "Unit 14: Peace & Security"},
                {id: 15, ar: "الوحدة 15: التلوث وحماية البيئة", en: "Unit 15: Environment"},
                {id: 16, ar: "الوحدة 16: الطاقة ومصادرها", en: "Unit 16: Energy Resources"}
            ],
            "3": [
                {id: 1, ar: "الوحدة 1: العمل والتجارة في الإسلام", en: "Unit 1: Business & Commerce"},
                {id: 2, ar: "الوحدة 2: حقوق الوالدين وصلة الرحم", en: "Unit 2: Family Ties"},
                {id: 3, ar: "الوحدة 3: التربية والتعليم المعاصر", en: "Unit 3: Modern Education"},
                {id: 4, ar: "الوحدة 4: الصحافة والإعلام", en: "Unit 4: Press & Media"},
                {id: 5, ar: "الوحدة 5: الآداب والأخلاق الإسلامية", en: "Unit 5: Islamic Morals"},
                {id: 6, ar: "الوحدة 6: الصحة النفسية والبدنية", en: "Unit 6: Mental Health"},
                {id: 7, ar: "الوحدة 7: المعاملات المالية الحديثة", en: "Unit 7: Islamic Finance"},
                {id: 8, ar: "الوحدة 8: الحضارة الإسلامية وأثرها", en: "Unit 8: Islamic Civilization"}
            ],
            "4": [
                {id: 1, ar: "الوحدة 1: اللغة والأدب العربي القديم", en: "Unit 1: Classical Arabic Literature"},
                {id: 2, ar: "الوحدة 2: مقاصد الشريعة الإسلامية", en: "Unit 2: Objectives of Shariah"},
                {id: 3, ar: "الوحدة 3: الفكر الإسلامي وقضايا العصر", en: "Unit 3: Modern Islamic Thought"},
                {id: 4, ar: "الوحدة 4: الإعجاز العلمي في القرآن والسنة", en: "Unit 4: Scientific Miracles in Quran"}
            ]
        };

        const qiraatMap = { 
            "نافع المدني": ["قالون", "ورش"], 
            "ابن كثير المكي": ["البزي", "قنبل"], 
            "أبو عمرو البصري": ["الدوري", "السوسي"], 
            "ابن عامر الشامي": ["هشام", "ابن ذكوان"], 
            "عاصم الكوفي": ["شعبة", "حفص"], 
            "حمزة الكوفي": ["خلف", "خلاد"], 
            "الكسائي الكوفي": ["أبو الحارث", "الدوري"], 
            "أبو جعفر المدني": ["ابن وردان", "ابن جماز"], 
            "يعقوب الحضرمي": ["رويس", "روح"], 
            "خلف العاشر": ["إسحاق", "إدريس"] 
        };
        const mutoonList = ["تحفة الأطفال", "المقدمة الجزرية", "الشاطبية (حرز الأماني)", "الدرة المضية", "طيبة النشر", "السلسبيل الشافي", "بدون متن (تلاوة فقط)"];

        const tajweedMutoonDB = [
            { id: "tuhfa", name: "تحفة الأطفال (الجمزوري)", nameEn: "Tuhfat Al-Atfal", lines: 61 },
            { id: "jazariyyah", name: "المقدمة الجزرية (ابن الجزري)", nameEn: "Al-Muqaddimah Al-Jazariyyah", lines: 107 },
            { id: "salsabil", name: "السلسبيل الشافي (عثمان مراد)", nameEn: "Al-Salsabil Al-Shafi", lines: 243 },
            { id: "shatibiyyah", name: "الشاطبية - حرز الأماني (الشاطبي)", nameEn: "Al-Shatibiyyah", lines: 1173 },
            { id: "durrah", name: "الدرة المضية (ابن الجزري)", nameEn: "Al-Durrah Al-Mudiyyah", lines: 241 }
        ];

        let selectedQiraat = new Set(); 
        let selectedRuwat = new Set(); 
        let selectedMutoon = new Set();

        let hoursGrid = []; 
        for (let i = 0; i < 48; i++) { 
            let totalMins = i * 30;
            let h24 = Math.floor(totalMins / 60);
            let m = totalMins % 60;
            let h = h24 % 12 || 12; 
            let ampm = h24 < 12 ? 'AM' : 'PM'; 
            hoursGrid.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${ampm}`); 
        }

        // دالة ترتيب أي مصفوفة طلاب أبجدياً (أ - ي / A - Z)
        function sortStudentsAlphabetically(list) {
            if (!Array.isArray(list)) return [];
            return list.sort((a, b) => String(a.name || '').trim().localeCompare(String(b.name || '').trim(), ['ar', 'en'], { sensitivity: 'base' }));
        }

        function getSlotKeyForOffset(baseDayIdx, baseHourIdx, offset) {
            let totalHalfHours = baseHourIdx + offset;
            let dayOffset = Math.floor(totalHalfHours / 48);
            let finalDayIdx = (baseDayIdx + dayOffset) % 7;
            let finalHourIdx = totalHalfHours % 48;
            return { 
                dayIdx: finalDayIdx, 
                hourIdx: finalHourIdx, 
                key: `${finalDayIdx}_${finalHourIdx}`,
                dayName: currentLang === 'ar' ? daysAr[finalDayIdx] : daysEn[finalDayIdx],
                timeName: hoursGrid[finalHourIdx]
            };
        }

        function convertCairoToStudentTime(dIdx, hIdx, studentTz) {
            if (!studentTz) return null;
            try {
                const now = new Date();
                const diffDays = (dIdx - (now.getDay() + 1) % 7 + 7) % 7; 
                const targetDate = new Date(now);
                targetDate.setDate(now.getDate() + diffDays);
                const dateStr = targetDate.toISOString().split('T')[0];
                
                const cairoDate = new Date(`${dateStr}T${String(Math.floor(hIdx / 2)).padStart(2, '0')}:${(hIdx % 2 === 0 ? '00' : '30')}:00+03:00`);
                const locale = currentLang === 'ar' ? 'ar-EG' : 'en-US';
                const timeFormatter = new Intl.DateTimeFormat(locale, { timeZone: studentTz, hour: '2-digit', minute: '2-digit', hour12: true });
                const dayFormatter = new Intl.DateTimeFormat(locale, { timeZone: studentTz, weekday: 'long' });
                return { day: dayFormatter.format(cairoDate), time: timeFormatter.format(cairoDate), tz: studentTz };
            } catch(e) { return null; }
        }

        function getCairoOffset(studentTz) {
            try {
                const now = new Date();
                const formatterCairo = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: 'numeric', hour12: false });
                const formatterStudent = new Intl.DateTimeFormat('en-US', { timeZone: studentTz || 'Africa/Cairo', hour: 'numeric', minute: 'numeric', hour12: false });
                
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
                
                let cairoMins = getMins(formatterCairo);
                let studentMins = getMins(formatterStudent);
                let diffMins = studentMins - cairoMins;
                if (diffMins > 720) diffMins -= 1440;
                if (diffMins < -720) diffMins += 1440;
                return diffMins / 60;
            } catch (e) { return 0; }
        }

        window.convertStudentTimeToCairo = function(studentDayIdx, studentHourIdx, studentTz) {
            let offsetHours = getCairoOffset(studentTz); 
            let studentTotalMins = studentHourIdx * 30;
            let cairoTotalMins = studentTotalMins - (offsetHours * 60);
            let cairoDayIdx = studentDayIdx;
            
            if (cairoTotalMins < 0) {
                cairoTotalMins += 1440;
                cairoDayIdx = (cairoDayIdx - 1 + 7) % 7;
            } else if (cairoTotalMins >= 1440) {
                cairoTotalMins -= 1440;
                cairoDayIdx = (cairoDayIdx + 1) % 7;
            }

            let cairoHourIdx = Math.floor(cairoTotalMins / 30);
            return { dayIdx: cairoDayIdx, hourIdx: cairoHourIdx };
        };

        window.toggleSidebar = function() {
            const sidebar = document.getElementById('main-sidebar');
            const overlay = document.getElementById('sidebar-overlay');
            sidebar.classList.toggle('translate-x-full');
            overlay.classList.toggle('hidden');
        };

        function showToast(msg, type='info') {
            const container = document.getElementById('toast-container');
            if (!container) return;
            const t = document.createElement('div');
            const color = type === 'info' ? 'bg-blue-600' : (type === 'warning' ? 'bg-amber-600' : (type === 'error' ? 'bg-red-600' : 'bg-emerald-600'));
            t.className = `p-4 rounded-2xl text-white text-sm font-bold shadow-2xl flex items-center gap-2 ${color} transition-all duration-500 transform translate-y-10 opacity-0 z-[250]`;
            t.innerHTML = `<span>${type==='info'?'🔔':(type==='warning'?'⚠️':(type==='error'?'❌':'✅'))}</span> <span>${msg}</span>`;
            container.appendChild(t);
            setTimeout(() => t.classList.remove('translate-y-10', 'opacity-0'), 50);
            setTimeout(() => { t.classList.add('opacity-0', 'translate-y-10'); setTimeout(()=>t.remove(), 500); }, 4000);
        }

        // 🌐 محرك الترجمة الشامل لكل كبيرة وصغيرة في المنصة
        window.changeLanguage = function(lang) {
            currentLang = lang;
            localStorage.setItem('Safwatulhuffaz_lang', lang);
            document.getElementById('html-tag').setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
            document.getElementById('html-tag').setAttribute('lang', lang);
            
            document.querySelectorAll('[data-ar]').forEach(el => {
                el.innerText = lang === 'ar' ? el.getAttribute('data-ar') : el.getAttribute('data-en');
            });

            document.querySelectorAll('[data-ph-ar]').forEach(el => {
                el.setAttribute('placeholder', lang === 'ar' ? el.getAttribute('data-ph-ar') : el.getAttribute('data-ph-en'));
            });
            
            setAutoDateAndDay();
            initQuranDropdowns(); 
            initMatnDropdown();
            if (typeof populateHadithReportDropdowns === 'function') populateHadithReportDropdowns();
            
            if (currentTeacherObj) {
                const name = lang === 'ar' ? (currentTeacherObj.name_ar || '') : (currentTeacherObj.name_en || currentTeacherObj.name_ar || '');
                document.getElementById('txt-centered-teacher-name').innerText = lang === 'ar' ? `فضيلة الشيخ / ${name}` : `Teacher / ${name}`;
                document.getElementById('header-teacher-name').innerText = lang === 'ar' ? `مرحباً بك، ${name}` : `Welcome, ${name}`;
            }

            renderAllDataDynamic();
            fetchMySchedule();
            updateAttendanceDayAndList();
            if (!document.getElementById('sec-activity')?.classList.contains('hidden')) renderStudentActivityMonitor();
            if (!document.getElementById('sec-payments')?.classList.contains('hidden')) renderFinancials();
            if (!document.getElementById('sec-exams')?.classList.contains('hidden') && typeof renderSentExamsArchive === 'function') renderSentExamsArchive();
            if (!document.getElementById('sec-hadith')?.classList.contains('hidden') && typeof renderHadithBankGrid === 'function') renderHadithBankGrid();
            if (!document.getElementById('sec-bookings')?.classList.contains('hidden')) renderBookingGrid();
        };

        window.switchTab = function(tabId) {
            document.querySelectorAll('.tab-content').forEach(section => section.classList.add('hidden'));
            document.querySelectorAll('#sidebar-nav button').forEach(btn => {
                btn.classList.remove('theme-bg', 'text-white', 'shadow-xs'); 
                if (!['nav-activity', 'nav-audiolab', 'nav-sanad', 'nav-hadith', 'nav-library', 'nav-courses', 'nav-certificates', 'nav-notifications'].includes(btn.id)) {
                    btn.classList.add('text-slate-600');
                }
            });
            const sec = document.getElementById(`sec-${tabId}`);
            if(sec) sec.classList.remove('hidden');
            const activeBtn = document.getElementById(`nav-${tabId}`); 
            if(activeBtn) {
                activeBtn.classList.add('theme-bg', 'text-white', 'shadow-xs');
                activeBtn.classList.remove('text-slate-600');
            }
            
            if(window.innerWidth < 768) {
                const sidebar = document.getElementById('main-sidebar');
                if(!sidebar.classList.contains('translate-x-full')) toggleSidebar();
            }
            
            if(tabId === 'schedule' && dbStudents.length > 0) loadStudentScheduleInfo();
            if(tabId === 'sanad') renderSanadSection();
            if(tabId === 'bookings') renderBookingGrid();
            if(tabId === 'hadith' && typeof loadHadithBankData === 'function') loadHadithBankData();
            if(tabId === 'exams') {
                renderExamStudentsMultiList();
                loadTeacherExamsDropdown();
                if (typeof renderSentExamsArchive === 'function') renderSentExamsArchive();
            }
            if(tabId === 'audiolab') fetchPendingAudioAssignments();
            if(tabId === 'leaderboard') {
                renderLeaderboard();
                if (typeof updateMonthlyResetTimer === 'function') updateMonthlyResetTimer();
            }
            if(tabId === 'attendance') updateAttendanceDayAndList();
            if(tabId === 'payments') renderFinancials();
            if(tabId === 'shop' && typeof fetchTeacherStudentsRewardsLog === 'function') fetchTeacherStudentsRewardsLog();
            if(tabId === 'activity' && typeof renderStudentActivityMonitor === 'function') renderStudentActivityMonitor();
            if(tabId === 'library' && typeof loadAcademyLibraryBooks === 'function') loadAcademyLibraryBooks();
            if(tabId === 'courses' && typeof renderAcademyCoursesSection === 'function') renderAcademyCoursesSection();
            if(tabId === 'certificates' && typeof initCertificateStudio === 'function') initCertificateStudio();
            if(tabId === 'mutashabihat' && typeof renderMutashabihat === 'function') renderMutashabihat();
            if(tabId === 'notifications' && typeof initNotificationsCenter === 'function') initNotificationsCenter();
        };

        window.toggleDarkMode = function() {
            document.documentElement.classList.toggle('dark');
            const isDark = document.documentElement.classList.contains('dark');
            localStorage.setItem('Safwatulhuffaz-dark-mode', isDark);
            document.getElementById('dark-mode-btn').innerText = isDark ? "☀️" : "🌙";
        };

        window.toggleReportMode = function(mode) {
            const dailyBtn = document.getElementById('btn-mode-daily');
            const placeBtn = document.getElementById('btn-mode-placement');
            const sanadBtn = document.getElementById('btn-mode-sanad');
            
            const dailyBox = document.getElementById('box-report-daily');
            const placeBox = document.getElementById('box-report-placement');
            const sanadBox = document.getElementById('box-report-sanad');

            const activeClass = "flex-1 py-3 px-3 text-xs font-black rounded-xl transition bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm cursor-pointer flex items-center justify-center gap-1.5";
            const inactiveClass = "flex-1 py-3 px-3 text-xs font-bold rounded-xl transition text-slate-500 dark:text-slate-400 cursor-pointer hover:bg-white/50 flex items-center justify-center gap-1.5";

            if (dailyBtn) dailyBtn.className = inactiveClass; 
            if (placeBtn) placeBtn.className = inactiveClass; 
            if (sanadBtn) sanadBtn.className = inactiveClass;
            if (dailyBox) dailyBox.classList.add('hidden'); 
            if (placeBox) placeBox.classList.add('hidden'); 
            if (sanadBox) sanadBox.classList.add('hidden');

            if(mode === 'daily') {
                if (dailyBtn) dailyBtn.className = activeClass; 
                if (dailyBox) dailyBox.classList.remove('hidden');
            } else if(mode === 'placement') {
                if (placeBtn) placeBtn.className = activeClass; 
                if (placeBox) placeBox.classList.remove('hidden');
            } else {
                if (sanadBtn) sanadBtn.className = activeClass; 
                if (sanadBox) sanadBox.classList.remove('hidden');
                const sanadSelector = document.getElementById('sanad-form-student');
                if(sanadSelector && sanadSelector.options.length > 0) populateSanadKhatmasForReport(sanadSelector.value);
            }
        };

        window.sendSupportMessage = function() {
            const msg = document.getElementById('support-msg').value;
            if(!msg) return showToast(currentLang === 'ar' ? 'الرجاء كتابة المشكلة!' : 'Please write your message!', 'warning');
            showToast(currentLang === 'ar' ? 'تم إرسال بلاغك للإدارة بنجاح.' : 'Support ticket sent successfully.', 'success');
            document.getElementById('support-modal').classList.add('hidden');
            document.getElementById('support-msg').value = '';
        };

        async function logout() { 
            await supabaseClient.auth.signOut(); 
            window.location.href = "index.html"; 
        }

        window.onload = async () => {
            initDashboard();
            if (typeof loadHadithBankData === 'function') await loadHadithBankData();
            await initTeacherApp();
            updateClocks(); 
            setInterval(updateClocks, 1000);
            setAutoDateAndDay();
            initMatnDropdown();
            
            const langSelect = document.getElementById('lang-switcher');
            if (langSelect) langSelect.value = currentLang;
            window.changeLanguage(currentLang);

            const attDateEl = document.getElementById('attendance-date');
            if(attDateEl) attDateEl.addEventListener('change', updateAttendanceDayAndList);

            setTimeout(() => {
                renderStudentActivityMonitor();
                setupLiveStudentPresenceChannel();
                setupTeacherRealtimeAlerts();
                if (typeof refreshAudioBadgeSilently === 'function') refreshAudioBadgeSilently();
                if (typeof startAutoPilotSessionDaemon === 'function') startAutoPilotSessionDaemon();
            }, 1500);
        };

        function initDashboard() {
            const isDark = localStorage.getItem('Safwatulhuffaz-dark-mode') === 'true';
            if(isDark) { 
                document.documentElement.classList.add('dark'); 
                document.getElementById('dark-mode-btn').innerText = "☀️"; 
            }
            const savedTheme = localStorage.getItem('Safwatulhuffaz-theme');
            if(savedTheme) { 
                const t = JSON.parse(savedTheme); 
                changeTheme(t.primary, t.hover, t.light); 
            }
            const monthPicker = document.getElementById('financial-month-picker');
            if (monthPicker && !monthPicker.value) {
                monthPicker.value = new Date().toISOString().slice(0, 7);
            }
            switchTab('dashboard');
        }

        window.changeTheme = function(primary, hover, light) {
            document.documentElement.style.setProperty('--primary', primary);
            document.documentElement.style.setProperty('--primary-hover', hover);
            document.documentElement.style.setProperty('--primary-light', light);
            localStorage.setItem('Safwatulhuffaz-theme', JSON.stringify({primary, hover, light}));
        };

        function setAutoDateAndDay() {
            const now = new Date();
            const locale = currentLang === 'ar' ? 'ar-EG' : 'en-US';
            const gDate = now.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
            const hDate = now.toLocaleDateString('ar-EG-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' });
            const liveDateEl = document.getElementById('live-date');
            if(liveDateEl) liveDateEl.innerText = `${gDate} م | ${hDate} هـ`;
            
            const offset = now.getTimezoneOffset() * 60000;
            const localISOTime = (new Date(now - offset)).toISOString().slice(0, 10);
            const formDateEl = document.getElementById('form-date-input');
            if (formDateEl && !window.currentEditingAttendanceId) formDateEl.value = localISOTime;
            const attDateEl = document.getElementById('attendance-date');
            if(attDateEl && !attDateEl.value) attDateEl.value = localISOTime;
            
            const todayBadge = document.getElementById('today-date-badge');
            if (todayBadge) todayBadge.innerText = localISOTime;

            const daysArr = currentLang === 'ar' ? ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"] : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
            const formDayEl = document.getElementById('form-day-input');
            if (formDayEl) formDayEl.value = daysArr[now.getDay()];
        }

        async function initTeacherApp() {
            const { data: { user } } = await supabaseClient.auth.getUser();
            if (!user) { window.location.href = "index.html"; return; }
            currentTeacherId = user.id;

            let { data: profile } = await supabaseClient.from('profiles').select('role').eq('id', user.id).maybeSingle();
            if(!profile || profile.role !== 'teacher') { 
                alert(currentLang === 'ar' ? '⚠️ ليس لديك إذن للدخول كمعلم!' : '⚠️ Unauthorized access!'); 
                window.location.href = "index.html"; 
                return; 
            }

            let { data: teacher } = await supabaseClient.from('teachers').select('*').eq('id', user.id).maybeSingle();
            if (!teacher || teacher.status === 'deleted' || (teacher.status && teacher.status.startsWith('suspended'))) {
                alert(currentLang === 'ar' ? '⚠️ حسابك غير نشط!' : '⚠️ Account inactive!'); 
                await supabaseClient.auth.signOut(); 
                window.location.href = "index.html"; 
                return;
            }

            currentTeacherObj = teacher;
            currentTeacherId = teacher.id; 
            
            const name = currentLang === 'ar' ? (teacher.name_ar || '') : (teacher.name_en || teacher.name_ar || '');
            document.getElementById('txt-centered-teacher-name').innerText = currentLang === 'ar' ? `فضيلة الشيخ / ${name}` : `Teacher / ${name}`;
            document.getElementById('header-teacher-name').innerText = currentLang === 'ar' ? `مرحباً بك، ${name}` : `Welcome, ${name}`;
            if(teacher.avatar_url) document.getElementById('teacher-avatar').src = teacher.avatar_url;

            const zInput = document.getElementById('quick-zoom-link-input');
            if(zInput && teacher.zoom_link) zInput.value = teacher.zoom_link;

            await fetchMyStudents();
            if (typeof window.renderMonthlyHoursStat === 'function') { try { window.renderMonthlyHoursStat(); } catch (e) {} }
            await fetchMySchedule();
            fetchTeacherNotifications();
            setInterval(fetchTeacherNotifications, 15000); 
let scheduleRefreshDebounce = null;
supabaseClient.channel('teacher_slots_realtime')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'teacher_slots', filter: `teacher_id=eq.${currentTeacherId}` }, () => {
        clearTimeout(scheduleRefreshDebounce);
        scheduleRefreshDebounce = setTimeout(() => {
            fetchMySchedule();
            if (!document.getElementById('sec-attendance')?.classList.contains('hidden')) {
                updateAttendanceDayAndList();
            }
        }, 450); // انتظار 450ms لدمج أي تعديلات جماعية في استعلام واحد فقط
    }).subscribe();

    
        }

        // جلب الطلاب وترتيبهم أبجدياً تلقائياً
        async function fetchMyStudents() {
            if (!currentTeacherObj) return;
            try {
                const { data } = await supabaseClient.from('students').select('*').eq('teacher_id', currentTeacherObj.id);
                dbStudents = sortStudentsAlphabetically(data || []);
                
                const now = new Date();
                // الشهر المحلي للمعلم وليس UTC — ليتطابق التصفير مع مؤقّت بداية الشهر المعروض في الصفحة
                const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
                let needsRefresh = false;
                const resetPromises = [];

                for (let s of dbStudents) {
                    if (s.last_reset_month !== currentMonthStr) {
                        const prevStars = s.stars_balance || 0;
                        resetPromises.push(
                            supabaseClient.from('students').update({
                                last_month_stars: prevStars,
                                stars_balance: 0,
                                last_reset_month: currentMonthStr
                            }).eq('id', s.id)
                        );
                        s.last_month_stars = prevStars;
                        s.stars_balance = 0;
                        s.last_reset_month = currentMonthStr;
                        needsRefresh = true;
                    }
                }
                // انتظار اكتمال كل تحديثات التصفير بدل إرسالها في الخلفية بلا متابعة
                if (resetPromises.length) await Promise.all(resetPromises);

                renderAllDataDynamic();
                renderFinancials();
                if(needsRefresh && !document.getElementById('sec-leaderboard').classList.contains('hidden')){
                    renderLeaderboard();
                }
            } catch (e) { console.warn(e); }
        }

        async function fetchTeacherNotifications() {
            if(!currentTeacherObj) return;
            const today = new Date().toISOString().split('T')[0];
            try {
                const { data } = await supabaseClient.from('notifications').select('*').order('created_at', { ascending: false }).limit(50);
                const listEl = document.getElementById('notifs-list');
                if(!listEl) return;

                if(data && data.length > 0) {
                    const myNotifs = data.filter(n => {
                        let t = String(n.target || n.target_name || n.target_id || "").toLowerCase().trim();
                        let myNameAr = String(currentTeacherObj.name_ar || "").toLowerCase().trim();
                        let myId = String(currentTeacherObj.id || "").toLowerCase().trim();
                        return (t === 'all' || t.includes('الكل') || (myNameAr && t.includes(myNameAr)) || t === myId) && (!n.expiry || n.expiry >= today);
                    });
                    
                    const unreadNotifs = myNotifs.filter(n => !readNotifs.includes(n.id));
                    const badge = document.getElementById('bell-badge');
                    if(badge) {
                        if(unreadNotifs.length > 0) { 
                            badge.innerText = unreadNotifs.length; 
                            badge.classList.remove('hidden'); 
                        } else { 
                            badge.classList.add('hidden'); 
                        }
                    }

                    if(unreadNotifs.length > 0) {
                        listEl.innerHTML = unreadNotifs.map(n => {
                            let color = n.type === 'info' ? 'blue' : (n.type === 'warning' ? 'amber' : 'emerald'); 
                            let dateStr = n.created_at ? new Date(n.created_at).toLocaleDateString(currentLang === 'ar' ? 'ar-EG' : 'en-US') : '';
                            return `<div onclick="markNotifRead('${n.id}', this)" class="cursor-pointer bg-white p-3 rounded-xl border border-${color}-200 shadow-sm border-r-4 border-r-${color}-500 transition hover:bg-slate-50 group relative">
                                        <span class="absolute top-2 left-2 text-[10px] text-slate-600 opacity-0 group-hover:opacity-100 transition">✖</span>
                                        <div class="flex justify-between items-center mb-1">
                                            <h4 class="font-bold text-${color}-800 text-sm w-5/6">${escHtml(n.title)}</h4>
                                            <span class="text-[9px] text-slate-600 font-bold">${dateStr}</span>
                                        </div>
                                        <p class="text-xs text-slate-600 leading-relaxed">${escHtml(n.body)}</p>
                                    </div>`;
                        }).join('');
                    } else { 
                        listEl.innerHTML = `<p class="text-xs text-slate-600 font-bold bg-white p-3 rounded-lg border border-slate-200">${currentLang === 'ar' ? 'لا توجد إشعارات جديدة مخصصة لك.' : 'No new announcements.'}</p>`; 
                    }
                }
            } catch (e) {}
        }

        window.markNotifRead = function(id, el) {
            if(!readNotifs.includes(id)) {
                readNotifs.push(id);
                localStorage.setItem('Safwatulhuffaz_read_notifs', JSON.stringify(readNotifs));
            }
            if(el) {
                el.style.transition = 'all 0.3s ease';
                el.style.opacity = '0';
                setTimeout(() => el.remove(), 300);
            }
            fetchTeacherNotifications(); 
        };

        // ================= الجدول وتصدير التقويم لـ Google Calendar =================
        window.exportTeacherScheduleToICS = function() {
            if (!currentTeacherObj) return;
            const bookedSlots = [];
            
            for (let key in (dbAvailability[currentTeacherId] || {})) {
                if (dbAvailability[currentTeacherId][key].status === 'booked') {
                    bookedSlots.push(key);
                }
            }

            if (bookedSlots.length === 0) {
                return showToast(currentLang === 'ar' ? '⚠️ لا توجد مواعيد محجوزة مسكنة في جدولك لتصديرها.' : '⚠️ No booked sessions to export.', 'warning');
            }

            showToast(currentLang === 'ar' ? '⏳ جاري تصدير ملف التقويم...' : '⏳ Exporting calendar...', 'info');

            let icsEvents = [];
            const nowIso = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
            const processedSlots = new Set();

            bookedSlots.sort((a, b) => {
                const [d1, h1] = a.split('_').map(Number);
                const [d2, h2] = b.split('_').map(Number);
                return d1 === d2 ? h1 - h2 : d1 - d2;
            });

            bookedSlots.forEach(cellKey => {
                if (processedSlots.has(cellKey)) return;

                const [dIdx, hIdx] = cellKey.split('_').map(Number);
                const slot = dbAvailability[currentTeacherId][cellKey];
                const student = dbStudents.find(s => String(s.id) === String(slot.studentId));
                const studentName = student ? student.name : 'Student';
                const duration = student ? (student.session_duration || 60) : 60;
                const slotsCount = Math.ceil(duration / 30);

                for (let i = 0; i < slotsCount; i++) {
                    const slotInfo = getSlotKeyForOffset(dIdx, hIdx, i);
                    processedSlots.add(slotInfo.key);
                }

                const totalMins = hIdx * 30;
                const startHours = Math.floor(totalMins / 60);
                const startMins = totalMins % 60;
                
                const now = new Date();
                const currentDay = (now.getDay() + 1) % 7;
                let diffDays = dIdx - currentDay;
                if (diffDays < 0) diffDays += 7;

                const eventStartDate = new Date(now);
                eventStartDate.setDate(now.getDate() + diffDays);
                eventStartDate.setHours(startHours, startMins, 0, 0);

                const eventEndDate = new Date(eventStartDate);
                eventEndDate.setMinutes(eventEndDate.getMinutes() + duration);

                const formatIcsDate = (d) => {
                    const pad = (n) => String(n).padStart(2, '0');
                    return `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
                };

                const byDayStr = daysIcsMap[dIdx];

                icsEvents.push(`BEGIN:VEVENT
UID:${Math.random().toString(36).substring(2)}@safwatulhuffaz.edu
DTSTAMP:${nowIso}
DTSTART:${formatIcsDate(eventStartDate)}
DTEND:${formatIcsDate(eventEndDate)}
RRULE:FREQ=WEEKLY;BYDAY=${byDayStr}
SUMMARY:حصة قرآن مع الطالب (${studentName}) - ${duration} دقيقة
DESCRIPTION:حصة تعليمية مجدولة للمعلم ${currentTeacherObj.name_ar} مع الطالب ${studentName} عبر أكاديمية صفوة الحفاظ.
LOCATION:Zoom Online
STATUS:CONFIRMED
END:VEVENT`);
            });

            const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Safwat Al-Huffaz//Teacher Portal//AR
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:جدول المعلم ${currentTeacherObj.name_ar}
X-WR-TIMEZONE:Africa/Cairo
${icsEvents.join('\n')}
END:VCALENDAR`;

            const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `Schedule_${(currentTeacherObj.name_en || 'Teacher').replace(/\s+/g, '_')}.ics`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            showToast(currentLang === 'ar' ? '✅ تم تنزيل ملف التقويم (.ics) بنجاح!' : '✅ Calendar (.ics) downloaded successfully!');
        };

        // ================= سجل الحضور الذكي =================
        async function updateAttendanceDayAndList() {
            const attDateEl = document.getElementById('attendance-date');
            const dayNameEl = document.getElementById('attendance-day-name');
            const attContainer = document.getElementById('live-attendance-list');
            
            if(!attDateEl || !attDateEl.value || !currentTeacherId) return;
            
            const dateObj = new Date(attDateEl.value);
            const dayIndex = (dateObj.getDay() + 1) % 7; 
            dayNameEl.value = currentLang === 'ar' ? daysAr[dayIndex] : daysEn[dayIndex];
            
            attContainer.innerHTML = `<tr><td colspan="3" class="p-4 text-center text-slate-600 font-bold animate-pulse">${currentLang === 'ar' ? 'جاري جلب طلاب اليوم وترتيبهم زمنياً...' : 'Loading & sorting scheduled students...'}</td></tr>`;

            try {
                const { data: slots, error } = await supabaseClient
                    .from('teacher_slots')
                    .select('student_id, hour_index')
                    .eq('teacher_id', currentTeacherId)
                    .eq('day_index', dayIndex)
                    .eq('status', 'booked')
                    .order('hour_index', { ascending: true });

                if (error) throw error;

                if (!slots || slots.length === 0) {
                    attContainer.innerHTML = `<tr><td colspan="3" class="p-6 text-center text-emerald-700 font-black bg-emerald-50 rounded-2xl">${currentLang === 'ar' ? 'لا توجد حصص مجدولة لديك في هذا اليوم ☕' : 'No scheduled sessions for this day ☕'}</td></tr>`;
                    return;
                }

                const sortedScheduled = [];
                const addedStudents = new Set();

                slots.forEach(s => {
                    if (!addedStudents.has(String(s.student_id))) {
                        const stdObj = dbStudents.find(std => String(std.id) === String(s.student_id));
                        if (stdObj) {
                            sortedScheduled.push({
                                student: stdObj,
                                hourIdx: s.hour_index,
                                timeLabel: hoursGrid[s.hour_index]
                            });
                            addedStudents.add(String(s.student_id));
                        }
                    }
                });

                if (sortedScheduled.length === 0) {
                    attContainer.innerHTML = `<tr><td colspan="3" class="p-4 text-center text-slate-600 font-bold">${currentLang === 'ar' ? 'لا يوجد طلاب مطابقين.' : 'No students found.'}</td></tr>`;
                    return;
                }

                let html = '';
                sortedScheduled.forEach(item => {
                    const std = item.student;
                    html += `
                        <tr class="hover-lift transition-all border-b border-slate-200">
                            <td class="p-4 font-bold text-slate-900 flex items-center gap-3">
                                <img src="${safeUrl(std.avatar_url || 'https://ui-avatars.com/api/?name='+encodeURIComponent(std.name), '#', true)}" class="w-9 h-9 rounded-full border border-slate-200 shadow-sm">
                                <div>
                                    <div class="flex items-center gap-2">
                                        <span class="text-sm font-black">${escHtml(std.name)}</span>
                                        <span class="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200" dir="ltr">🕒 ${item.timeLabel}</span>
                                    </div>
                                    <span class="block text-[10px] text-slate-600 font-bold">${escHtml(std.subject || '')}</span>
                                </div>
                            </td>
                            <td class="p-4 text-center">
                                <div class="flex flex-wrap gap-1.5 justify-center">
                                    <button type="button" onclick="quickMarkPresentAndOpenReport('${std.id}')" class="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl text-xs font-black shadow-sm transition hover-lift cursor-pointer flex items-center gap-1">
                                        ${currentLang === 'ar' ? '🟢 حاضر (وافتح التقرير 📝)' : '🟢 Present (Open Report 📝)'}
                                    </button>
                                    <button type="button" onclick="quickMarkAbsentExcused('${std.id}', '${escJsAttr(std.name)}')"" class="bg-amber-100 hover:bg-amber-200 text-amber-900 px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer">
                                        ${currentLang === 'ar' ? '🟡 بعذر (+تعويض)' : '🟡 Excused (+Makeup)'}
                                    </button>
                                    <button type="button" onclick="quickMarkAbsentUnexcused('${std.id}', '${escJsAttr(std.name)}')"" class="bg-rose-100 hover:bg-rose-200 text-rose-900 px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer">
                                        ${currentLang === 'ar' ? '🔴 بدون عذر (خصم)' : '🔴 Unexcused (-Deduction)'}
                                    </button>
                                </div>
                            </td>
                            <td class="p-4"><input type="text" id="note-${std.id}" placeholder="${currentLang === 'ar' ? 'ملاحظات الحضور...' : 'Attendance Notes...'}" class="w-full p-2 border border-slate-300 rounded-lg text-xs font-bold bg-white outline-none focus:border-blue-500 shadow-sm"></td>
                        </tr>`;
                });
                attContainer.innerHTML = html;

            } catch (err) {
                attContainer.innerHTML = `<tr><td colspan="3" class="p-4 text-center text-red-500 font-bold">${currentLang === 'ar' ? 'حدث خطأ في تحميل طلاب اليوم.' : 'Error loading today\'s students.'}</td></tr>`;
            }
        }

        window.quickMarkPresentAndOpenReport = async function(studentId) {
            const attDate = document.getElementById('attendance-date')?.value || new Date().toISOString().split('T')[0];
            const std = dbStudents.find(s => String(s.id) === String(studentId));
            if (!std) return;

            showToast(currentLang === 'ar' ? '⏳ جاري تسجيل الحضور وفتح التقرير...' : '⏳ Logging attendance & opening report...', 'info');

            try {
                await window.saveAttendanceRowSafely({
                    teacher_id: currentTeacherId,
                    tName: currentTeacherObj?.name_ar || 'المعلم',
                    student_id: studentId,
                    sName: std.name,
                    date: attDate,
                    status: 'present',
                    notes: 'حضور الحصة المباشرة'
                });

                const dateObj = new Date(attDate);
                const dayIndex = (dateObj.getDay() + 1) % 7;

                await supabaseClient
                    .from('teacher_slots')
                    .update({ status: 'available', student_id: null, notes: null })
                    .match({ teacher_id: currentTeacherId, student_id: studentId, day_index: dayIndex, notes: 'makeup_temp' });

                showToast(currentLang === 'ar' ? `✅ تم توثيق الحضور بنجاح!` : `✅ Attendance logged!`, 'success');

                if (typeof fetchMySchedule === 'function') fetchMySchedule();
                if (typeof renderBookingGrid === 'function') renderBookingGrid();

                switchTab('reports');
                const formSelect = document.getElementById('form-student-select');
                if (formSelect) {
                    formSelect.value = studentId;
                    await onStudentChange(studentId);
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });

            } catch (e) {
                showToast('❌ ' + e.message, 'error');
            }
        };

        window.quickMarkAbsentExcused = async function(studentId, studentName) {
            const attDate = document.getElementById('attendance-date').value || new Date().toISOString().split('T')[0];
            const std = dbStudents.find(s => String(s.id) === String(studentId));
            if (!std) return;

            if(!confirm(currentLang === 'ar' ? `تأكيد تسجيل غياب بعذر للطالب (${studentName}) وإضافة حصة تعويض لحسابه؟` : `Confirm excused absence for (${studentName}) and add a makeup session?`)) return;

            try {
                let currentTokens = parseInt(std.makeup_tokens) || 0;
                let newTokens = currentTokens + 1;
                const isStuEn = (getStudentPreferredLang(std) === 'en');

                await window.saveAttendanceRowSafely({
                    teacher_id: currentTeacherId,
                    tName: currentTeacherObj?.name_ar || 'المعلم',
                    student_id: studentId,
                    sName: studentName,
                    date: attDate,
                    status: 'absent_excused',
                    notes: 'غياب بعذر - تمت إضافة حصة تعويض'
                });

                await supabaseClient.from('students').update({ makeup_tokens: newTokens }).eq('id', studentId);
                std.makeup_tokens = newTokens;

                const notifTitle = isStuEn ? `📌 Excused Absence Logged (${attDate})` : `📌 تسجيل غياب بعذر (${attDate})`;
                const notifMsg = isStuEn
                    ? `Dear (${studentName}), your excused absence for today (${attDate}) has been logged, and +1 makeup session credit was added to your account (Total: ${newTokens}).`
                    : `عزيزي الطالب (${studentName})، تم تسجيل غيابك بعذر لحصة اليوم (${attDate})، وتمت إضافة حصة تعويضية لرصيدك ليصبح لديك (${newTokens}) حصص تعويض.`;

                await supabaseClient.from('student_notifications').insert([{
                    target: studentName, type: 'warning', title: notifTitle, body: notifMsg,
                    expiry: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
                }]);

                if (typeof sendSilentCloudWhatsApp === 'function') {
                    sendSilentCloudWhatsApp(std, `🕌 *${isStuEn ? 'Safwat Al-Huffaz Academy' : 'أكاديمية صفوة الحفاظ'}*\n${notifTitle}\n${notifMsg}`);
                }

                showToast(currentLang === 'ar' ? `✅ تم توثيق الغياب بعذر وإضافة رصيد تعويض للطالب!` : `✅ Excused absence logged!`, 'success');
                updateAttendanceDayAndList();
            } catch (e) { showToast('❌ ' + e.message, 'error'); }
        };

        window.quickMarkAbsentUnexcused = async function(studentId, studentName) {
            const attDate = document.getElementById('attendance-date').value || new Date().toISOString().split('T')[0];
            const std = dbStudents.find(s => String(s.id) === String(studentId));
            if (!std) return;

            if(!confirm(currentLang === 'ar' ? `تأكيد تسجيل غياب بدون عذر للطالب (${studentName}) وخصم الحصة من رصيده؟` : `Confirm unexcused absence for (${studentName}) and deduct session?`)) return;

            try {
                let currentSessions = parseInt(std.remaining_sessions) || 0;
                let newSessions = Math.max(0, currentSessions - 1);
                const isStuEn = (getStudentPreferredLang(std) === 'en');

                await window.saveAttendanceRowSafely({
                    teacher_id: currentTeacherId,
                    tName: currentTeacherObj?.name_ar || 'المعلم',
                    student_id: studentId,
                    sName: studentName,
                    date: attDate,
                    status: 'absent_unexcused',
                    notes: 'غياب بدون عذر - تم خصم الحصة من الرصيد'
                });

                await supabaseClient.from('students').update({ remaining_sessions: newSessions }).eq('id', studentId);
                std.remaining_sessions = newSessions;

                const notifTitle = isStuEn ? `⚠️ Unexcused Absence Alert (${attDate})` : `⚠️ تنبيه غياب بدون عذر (${attDate})`;
                const notifMsg = isStuEn
                    ? `Student (${studentName}) was marked absent without prior notice on (${attDate}). Remaining sessions: ${newSessions}.`
                    : `تم تسجيل غياب الطالب (${studentName}) بدون عذر لحصة اليوم (${attDate}) وتم احتساب الحصة من الرصيد. الرصيد المتبقي: ${newSessions} حصص.`;

                await supabaseClient.from('student_notifications').insert([{
                    target: studentName, type: 'error', title: notifTitle, body: notifMsg,
                    expiry: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
                }]);

                if (typeof sendSilentCloudWhatsApp === 'function') {
                    sendSilentCloudWhatsApp(std, `🕌 *${isStuEn ? 'Safwat Al-Huffaz Academy' : 'أكاديمية صفوة الحفاظ'}*\n${notifTitle}\n${notifMsg}`);
                }

                showToast(currentLang === 'ar' ? `✅ تم توثيق الغياب وخصم الحصة من رصيد الطالب!` : `✅ Absence logged and session deducted!`, 'success');
                updateAttendanceDayAndList();
                renderFinancials();
            } catch (e) { showToast('❌ ' + e.message, 'error'); }
        };

        window.markAllPresent = function() {
            const rows = document.querySelectorAll('#live-attendance-list tr');
            rows.forEach(r => {
                const btn = r.querySelector('button');
                if(btn) btn.classList.add('ring-2', 'ring-emerald-400');
            });
            showToast(currentLang === 'ar' ? 'تم تحديد الكل لحفظ الحضور!' : 'All marked present!', 'info');
        };

        window.saveAttendanceLog = async function() {
            showToast(currentLang === 'ar' ? '✅ تم حفظ وتحديث سجل الحضور بالكامل بنجاح!' : '✅ Full attendance log saved!', 'success');
            renderFinancials();
        };

        // ================= المساعد الذكي لاقتراح المواعيد =================
        window.openSmartSuggestModal = function() {
            const stuSelect = document.getElementById('sugg-student');
            const sorted = sortStudentsAlphabetically([...dbStudents]);
            stuSelect.innerHTML = `<option value="">${currentLang === 'ar' ? '-- اختر الطالب (أبجدياً) --' : '-- Select Student (A-Z) --'}</option>` + sorted.map(s => `<option value="${s.id}">${escHtml(s.name)} (${(s.country_code || s.local_tz || 'America/New_York').split('/')[1] || s.country_code}) [${s.session_duration || 60}m]</option>`).join('');
            document.getElementById('suggest-results-container').innerHTML = `<p class="text-xs font-bold text-slate-600 text-center py-6">${currentLang === 'ar' ? 'اختر الطالب لعرض المقترحات...' : 'Select a student to view recommendations...'}</p>`;
            document.getElementById('suggest-modal').classList.remove('hidden');
        };

        window.runTeacherSmartSuggestions = function() {
            const sId = document.getElementById('sugg-student').value;
            const container = document.getElementById('suggest-results-container');
            if (!sId) return;

            const student = dbStudents.find(s => String(s.id) === String(sId));
            const duration = student ? (student.session_duration || 60) : 60;
            const slotsCount = Math.ceil(duration / 30);
            const studentTz = student.country_code || student.local_tz || 'Africa/Cairo';

            const suggestions = [];
            for (let d = 0; d < 7; d++) {
                for (let h = 0; h < 48; h++) {
                    let isAvailable = true;
                    for (let i = 0; i < slotsCount; i++) {
                        const slotInfo = getSlotKeyForOffset(d, h, i);
                        const cell = dbAvailability[currentTeacherId]?.[slotInfo.key];
                        if (cell && (cell.status === 'booked' || cell.status === 'closed')) {
                            isAvailable = false;
                            break;
                        }
                    }

                    if (isAvailable) {
                        const studentTime = convertCairoToStudentTime(d, h, studentTz);
                        if (studentTime) {
                            const cairoDate = new Date(`2026-08-${15 + d}T${String(Math.floor(h / 2)).padStart(2, '0')}:${(h % 2 === 0 ? '00' : '30')}:00+03:00`);
                            const studentHourNum = parseInt(new Intl.DateTimeFormat('en-US', { timeZone: studentTz, hour: 'numeric', hour12: false }).format(cairoDate));
                            const isPrime = (studentHourNum >= 14 && studentHourNum <= 22);

                            suggestions.push({
                                dIdx: d, hIdx: h,
                                cairoDay: currentLang === 'ar' ? daysAr[d] : daysEn[d], 
                                cairoTime: hoursGrid[h],
                                studentDay: studentTime.day, studentTime: studentTime.time,
                                isPrime: isPrime
                            });
                        }
                    }
                }
            }

            suggestions.sort((a,b) => (b.isPrime ? 1 : 0) - (a.isPrime ? 1 : 0));

            container.innerHTML = suggestions.slice(0, 8).map(sugg => `
                <div class="p-3 bg-slate-50 border ${sugg.isPrime ? 'border-amber-400 bg-amber-50/40' : 'border-slate-200'} rounded-xl flex items-center justify-between text-xs">
                    <div>
                        ${sugg.isPrime ? `<span class="text-[9px] bg-amber-500 text-white font-black px-2 py-0.5 rounded-full mb-1 inline-block">${currentLang === 'ar' ? '✨ وقت مثالي للطالب' : '✨ Prime Student Time'}</span>` : ''}
                        <p class="font-bold">${currentLang === 'ar' ? 'القاهرة:' : 'Cairo:'} <b class="text-slate-800">${sugg.cairoDay} ${sugg.cairoTime}</b></p>
                        <p class="text-blue-700 font-bold">${currentLang === 'ar' ? 'توقيت الطالب:' : 'Student Local:'} <b>${sugg.studentDay} ${sugg.studentTime}</b></p>
                    </div>
                    <button onclick="applySuggestedSlotToStudent('${sId}', ${sugg.dIdx}, ${sugg.hIdx})" class="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-3 py-1.5 rounded-lg cursor-pointer">${currentLang === 'ar' ? 'تسكين ✔️' : 'Book ✔️'}</button>
                </div>
            `).join('');
        };

       window.applySuggestedSlotToStudent = async function(studentId, dayIdx, hourIdx) {
    const student = dbStudents.find(s => String(s.id) === String(studentId));
    const duration = student ? (student.session_duration || 60) : 60;
    const slotsCount = Math.ceil(duration / 30);
    const stuTz = student?.country_code || student?.local_tz || 'Africa/Cairo';

    try {
        const upsertPromises = [];
        for (let i = 0; i < slotsCount; i++) {
            const slotInfo = getSlotKeyForOffset(dayIdx, hourIdx, i);
            const subStuTime = convertCairoToStudentTime(slotInfo.dayIdx, slotInfo.hourIdx, stuTz);
            const anchorNote = subStuTime ? `STU_ANCHOR:${subStuTime.dayIdx}_${subStuTime.hourIdx}` : null;

            upsertPromises.push(
                supabaseClient.from('teacher_slots').upsert({
                    teacher_id: currentTeacherId,
                    day_index: slotInfo.dayIdx,
                    hour_index: slotInfo.hourIdx,
                    status: 'booked',
                    student_id: studentId,
                    notes: anchorNote
                }, { onConflict: 'teacher_id, day_index, hour_index' })
            );
        }

        await Promise.all(upsertPromises);
        showToast(currentLang === 'ar' ? '✅ تم تسكين الموعد وتظليله بنجاح!' : '✅ Slot booked successfully!', 'success');
        document.getElementById('suggest-modal').classList.add('hidden');
        fetchMySchedule();
        renderBookingGrid();
    } catch (e) { showToast('❌ ' + e.message, 'error'); }
};
        // ================= قوائم المتون والقرآن والعربية والأحاديث المرقمة =================
        window.initMatnDropdown = function() {
            const sel = document.getElementById('matn-name-select');
            const selNext = document.getElementById('matn-next-name-select');
            if (!sel && !selNext) return;
            
            const isEn = (currentLang === 'en');
            let opts = `<option value="">${isEn ? '-- Select Matn --' : '-- اختر المتن --'}</option>`;
            opts += tajweedMutoonDB.map(m => `<option value="${m.name}" data-lines="${m.lines}">${isEn ? m.nameEn : m.name} (${m.lines} ${isEn ? 'lines' : 'بيت'})</option>`).join('');
            
            if (sel) sel.innerHTML = opts;
            if (selNext) selNext.innerHTML = opts;
            
            if (tajweedMutoonDB.length > 0) {
                updateMatnLinesInfo(tajweedMutoonDB[0].name);
                updateNextMatnLinesInfo(tajweedMutoonDB[0].name);
            }
        };

        window.updateMatnLinesInfo = function(matnName) {
            if (!matnName) return;
            const found = tajweedMutoonDB.find(m => m.name === matnName || m.nameEn === matnName);
            const badge = document.getElementById('matn-lines-count-badge');
            if(found && badge) {
                badge.innerText = currentLang === 'ar' ? `إجمالي أبيات المتن: ${found.lines} بيت` : `Total Matn Lines: ${found.lines}`;
                const toInput = document.getElementById('matn-line-to');
                if (toInput) toInput.max = found.lines;
            }
        };

        window.updateNextMatnLinesInfo = function(matnName) {
            if (!matnName) return;
            const found = tajweedMutoonDB.find(m => m.name === matnName || m.nameEn === matnName);
            const badge = document.getElementById('matn-next-lines-count-badge');
            if(found && badge) {
                badge.innerText = currentLang === 'ar' ? `إجمالي أبيات المتن: ${found.lines} بيت` : `Total Matn Lines: ${found.lines}`;
                const toInput = document.getElementById('matn-next-line-to');
                if (toInput) toInput.max = found.lines;
            }
        };

        // ربط أرقام موسوعة الأحاديث بالتقرير اليومي
        window.populateHadithReportDropdowns = function() {
            const curCat = document.getElementById('hadith-category-select')?.value || 'kids';
            const nextCat = document.getElementById('hadith-next-category-select')?.value || 'kids';
            const curSel = document.getElementById('hadith-number-input');
            const nextSel = document.getElementById('hadith-next-number-input');

            const listCur = cachedHadithBank.filter(h => h.category === curCat).sort((a,b) => a.number - b.number);
            const listNext = cachedHadithBank.filter(h => h.category === nextCat).sort((a,b) => a.number - b.number);

            if (curSel) {
                const prevVal = curSel.value;
                curSel.innerHTML = listCur.map(h => `<option value="${h.number}">#${h.number} — ${h.title}</option>`).join('') || `<option value="1">#1</option>`;
                if (prevVal && listCur.some(x => String(x.number) === String(prevVal))) curSel.value = prevVal;
            }
            if (nextSel) {
                const prevNextVal = nextSel.value;
                nextSel.innerHTML = listNext.map(h => `<option value="${h.number}">#${h.number} — ${h.title}</option>`).join('') || `<option value="1">#1</option>`;
                if (prevNextVal && listNext.some(x => String(x.number) === String(prevNextVal))) nextSel.value = prevNextVal;
            }
            previewSelectedHadithInReport('current');
            previewSelectedHadithInReport('next');
        };

        window.previewSelectedHadithInReport = function(which = 'current') {
            const cat = document.getElementById(which === 'current' ? 'hadith-category-select' : 'hadith-next-category-select')?.value || 'kids';
            const num = parseInt(document.getElementById(which === 'current' ? 'hadith-number-input' : 'hadith-next-number-input')?.value) || 1;
            const box = document.getElementById(which === 'current' ? 'hadith-current-preview-box' : 'hadith-next-preview-box');
            if (!box) return;

            const found = cachedHadithBank.find(h => h.category === cat && parseInt(h.number) === num);
            if (!found) {
                box.innerText = currentLang === 'ar' ? `حديث رقم (${num})` : `Hadith #${num}`;
                return;
            }
            box.innerHTML = `<div class="text-emerald-950 font-black">📜 (#${found.number}) ${found.title}</div><div class="mt-1 text-slate-700">${found.text_ar}</div><div class="mt-1 text-blue-800 font-mono text-[10px]" dir="ltr">${found.text_en}</div>`;
        };

        window.getHadithObjectByCatAndNum = function(cat, num) {
            return cachedHadithBank.find(h => h.category === cat && parseInt(h.number) === parseInt(num)) || null;
        };

        const setMatnRecitation = (prefix, matnData) => {
            initMatnDropdown();
            const checkbox = document.getElementById(prefix === 'matn-track' ? 'enable-matn-track' : 'enable-matn-next');
            const bodyEl = document.getElementById(prefix === 'matn-track' ? 'matn-track-body' : 'matn-next-body');
            
            if (!matnData || !matnData.name) {
                if (checkbox) checkbox.checked = false;
                if (bodyEl) bodyEl.classList.add('hidden');
                return;
            }

            if (checkbox) checkbox.checked = true;
            if (bodyEl) bodyEl.classList.remove('hidden');

            const nameSel = document.getElementById(prefix === 'matn-track' ? 'matn-name-select' : 'matn-next-name-select');
            const fromIn = document.getElementById(prefix === 'matn-track' ? 'matn-line-from' : 'matn-next-line-from');
            const toIn = document.getElementById(prefix === 'matn-track' ? 'matn-line-to' : 'matn-next-line-to');
            const ratingSel = document.getElementById(prefix === 'matn-track' ? 'matn-rating-select' : null);

            if (nameSel) {
                nameSel.value = matnData.name;
                if (!nameSel.value && nameSel.options.length > 1) nameSel.selectedIndex = 1;
                if(prefix === 'matn-track') updateMatnLinesInfo(nameSel.value);
                if(prefix === 'matn-next') updateNextMatnLinesInfo(nameSel.value);
            }
            if (fromIn) fromIn.value = matnData.from || 1;
            if (toIn) toIn.value = matnData.to || 10;
            if (ratingSel && matnData.rating) ratingSel.value = matnData.rating;
        };

        window.setMultiTrackMode = function(track) {
            currentActiveReportTrack = track;
            const btnQ = document.getElementById('btn-track-quran');
            const btnA = document.getElementById('btn-track-arabic');
            const quranBox = document.getElementById('dynamic-fields-quran');
            const arabicBox = document.getElementById('dynamic-fields-arabic');

            if (track === 'quran') {
                if (btnQ) btnQ.className = "px-3 py-1 text-xs font-black rounded-lg bg-emerald-600 text-white shadow-xs cursor-pointer";
                if (btnA) btnA.className = "px-3 py-1 text-xs font-bold rounded-lg text-slate-600 hover:bg-white cursor-pointer";
                if (quranBox) quranBox.classList.remove('hidden');
                if (arabicBox) arabicBox.classList.add('hidden');
            } else {
                if (btnA) btnA.className = "px-3 py-1 text-xs font-black rounded-lg bg-blue-600 text-white shadow-xs cursor-pointer";
                if (btnQ) btnQ.className = "px-3 py-1 text-xs font-bold rounded-lg text-slate-600 hover:bg-white cursor-pointer";
                if (arabicBox) {
                    arabicBox.classList.remove('hidden');
                    const currentLevel = document.getElementById('arabic-level-select')?.value || "1";
                    onArabicLevelChange(currentLevel);
                }
                if (quranBox) quranBox.classList.add('hidden');
            }

            const studentId = document.getElementById('form-student-select')?.value;
            if (studentId) loadLastReportForActiveTrack(studentId);
        };

        async function loadLastReportForActiveTrack(studentId) {
            if (window.__safwatLoadingReport) return; /* [Safwat ReportAccuracy] */
            try {
                const { data: reports } = await supabaseClient
                    .from('attendance')
                    .select('*')
                    .eq('student_id', studentId)
                    .order('date', { ascending: false });

                let lastRelevantReport = null;
                if (reports) {
                    lastRelevantReport = reports.find(rep => {
                        if (rep.notes && rep.notes.includes('[JSON_REPORT]')) {
                            try {
                                const report = JSON.parse(rep.notes.replace('[JSON_REPORT]', '').trim());
                                return report.track === currentActiveReportTrack;
                            } catch (err) { return false; }
                        }
                        return false;
                    });
                }

                const setSectionFields = (prefix, secData) => { window.safwatApplyRange(prefix, secData); };

                if (lastRelevantReport) {
                    const jsonStr = lastRelevantReport.notes.replace('[JSON_REPORT]', '').trim();
                    const report = JSON.parse(jsonStr);

                    if (currentActiveReportTrack === 'quran' && report.quran) {
                        const q = report.quran;
                        setSectionFields('quran-new', q.next_new);
                        setSectionFields('quran-rec', q.next_rec);
                        setSectionFields('quran-dis', q.next_dis);
                        setMatnRecitation('matn-track', q.next_matn || q.matn);
                        setMatnRecitation('matn-next', null);

                        // تحميل تكليف الحديث السابق إن وجد
                        if (q.next_hadith && q.next_hadith.num) {
                            document.getElementById('enable-hadith-track').checked = true;
                            document.getElementById('hadith-track-body').classList.remove('hidden');
                            document.getElementById('hadith-category-select').value = q.next_hadith.cat || 'kids';
                            populateHadithReportDropdowns();
                            document.getElementById('hadith-number-input').value = q.next_hadith.num;
                            previewSelectedHadithInReport('current');
                        }

                        const notesEl = document.getElementById('quran-final-notes');
                        if (notesEl) notesEl.value = '';

                        if (typeof autoFillNextHomework === 'function') autoFillNextHomework(false);
                    } else if (currentActiveReportTrack === 'arabic' && report.arabic) {
                        const a = report.arabic;
                        const levelSel = document.getElementById('arabic-level-select');
                        if (levelSel) {
                            levelSel.value = a.level || "1";
                            onArabicLevelChange(a.level || "1");
                            setTimeout(() => {
                                const unitSel = document.getElementById('arabic-lesson-select');
                                if (unitSel) unitSel.value = a.unitId || 1;
                            }, 80);
                            const ratingSel = document.getElementById('arabic-rating');
                            if (ratingSel) ratingSel.value = a.rt || 'ممتاز بطلاقة / Excellent';
                            const nextIn = document.getElementById('arabic-next-assignment');
                            if (nextIn) nextIn.value = a.next || '';
                            const notesIn = document.getElementById('arabic-notes');
                            if (notesIn) notesIn.value = '';
                        }
                    }
                } else {
                    if (currentActiveReportTrack === 'quran') {
                        /* [Safwat ReportAccuracy] مفيش تكليف محفوظ: نسيب الخانات فاضية ومقفولة بدل الفاتحة 1 -> 1 */
                        setSectionFields('quran-new', null);
                        setSectionFields('quran-rec', null);
                        setSectionFields('quran-dis', null);
                        setMatnRecitation('matn-track', null);
                        setMatnRecitation('matn-next', null);
                        if (typeof autoFillNextHomework === 'function') autoFillNextHomework(false);
                    }
                }
            } catch (e) {}
        }

        window.onStudentChange = async function(studentId, isInitialLoad = false) {
            currentAssessedMistakes = [];
            const studentObj = dbStudents.find(s => String(s.id).trim() === String(studentId).trim());
            if (!studentObj) return;

            const pickerBox = document.getElementById('report-subject-picker-container');
            const systemBadge = document.getElementById('form-student-system-badge');
            const durationInput = document.getElementById('form-duration');
            const lessonNumInput = document.getElementById('form-lesson-num');
            const langIndicator = document.getElementById('student-report-lang-indicator');

            const isStuEn = (getStudentPreferredLang(studentObj) === 'en');
            if (langIndicator) {
                langIndicator.innerHTML = isStuEn
                    ? `🇬🇧 <b>English Report Mode:</b> Student (${studentObj.name}) is Non-Arab — Report & WhatsApp will be generated in <b>English</b>.`
                    : `🇸🇦 <b>وضع التقرير العربي:</b> الطالب (${studentObj.name}) عربي — سيصدر التقرير والواتساب <b>باللغة العربية</b>.`;
            }

            if (durationInput && !durationInput.value.includes('فعلي') && !durationInput.value.includes('Actual')) {
                durationInput.value = `${studentObj.session_duration || 60} ${isStuEn ? 'mins' : 'دقيقة'}`;
            }

            const sub = String(studentObj.subject || "").toLowerCase();
            const isQuran = sub.includes('قرآن') || sub.includes('تجويد') || sub.includes('نور البيان') || sub.includes('quran');
            const isArabic = sub.includes('عرب') || sub.includes('arabic');
            const isSanad = sub.includes('سند') || sub.includes('sanad');

            if (isSanad) {
                toggleReportMode('sanad');
                const sanadFormStudent = document.getElementById('sanad-form-student');
                if (sanadFormStudent) {
                    sanadFormStudent.value = studentId;
                    if (typeof populateSanadKhatmasForReport === 'function') populateSanadKhatmasForReport(studentId, isInitialLoad);
                }
                return; 
            }

            const langTag = isStuEn ? ' [🇬🇧 EN Report]' : ' [🇸🇦 تقرير عربي]';
            if (isQuran && isArabic) {
                if (pickerBox) pickerBox.classList.remove('hidden');
                if (systemBadge) systemBadge.innerText = (currentLang === 'ar' ? "القرآن + اللغة العربية" : "Quran + Arabic") + langTag;
                currentActiveReportTrack = 'quran';
                setMultiTrackMode('quran');
            } else if (isArabic) {
                if (pickerBox) pickerBox.classList.add('hidden');
                if (systemBadge) systemBadge.innerText = (currentLang === 'ar' ? "مسار العربية بين يديك" : "Arabic Track") + langTag;
                currentActiveReportTrack = 'arabic';
                setMultiTrackMode('arabic');
            } else {
                if (pickerBox) pickerBox.classList.add('hidden');
                if (systemBadge) systemBadge.innerText = (currentLang === 'ar' ? "مسار القرآن الكريم والتجويد" : "Holy Quran & Tajweed") + langTag;
                currentActiveReportTrack = 'quran';
                setMultiTrackMode('quran');
            }
if (lessonNumInput) {
    const todayStr = document.getElementById('form-date-input')?.value || new Date().toISOString().split('T')[0];
    const { data: attRows } = await supabaseClient.from('attendance')
        .select('date, status')
        .eq('student_id', studentId)
        .in('status', ['present', 'absent_unexcused', 'حضور منتظم']);

    const pastSessionsCount = (attRows || []).filter(r => r.date !== todayStr).length;
    const packageLimit = parseInt(studentObj.sessions_per_month) || 8;
    const currentCycleSession = (pastSessionsCount % packageLimit) + 1;
    lessonNumInput.value = currentCycleSession;
}

            initQuranDropdowns();
            initMatnDropdown();
            populateHadithReportDropdowns();
            onArabicLevelChange("1");
            await loadLastReportForActiveTrack(studentId);
        };

        window.onArabicLevelChange = function(level) {
            const lessonSelect = document.getElementById('arabic-lesson-select');
            if (!lessonSelect) return;
            const lessons = arabicLessons[level] || [];
            const isEn = (currentLang === 'en');
            lessonSelect.innerHTML = lessons.length > 0
                ? lessons.map(l => `<option value="${l.id}">${isEn ? l.en : l.ar}</option>`).join('')
                : `<option value="">${isEn ? 'No lessons' : 'لا توجد دروس'}</option>`;
        };

        function initQuranDropdowns() {
            const selectors = [
                'quran-new-s-from', 'quran-new-s-to',
                'quran-rec-s-from', 'quran-rec-s-to',
                'quran-dis-s-from', 'quran-dis-s-to',
                'quran-next-s-from', 'quran-next-s-to',
                'quran-next-rec-s-from', 'quran-next-rec-s-to',
                'quran-next-dis-s-from', 'quran-next-dis-s-to',
                'sanad-rep-s-from', 'sanad-rep-s-to'
            ];
            selectors.forEach(id => {
                const el = document.getElementById(id);
                if(el) {
                    const savedVal = el.value || 1;
                    el.innerHTML = quranSurahs.map(s => `<option value="${s.id}">${s.id}. ${currentLang === 'en' ? s.en : s.ar}</option>`).join('');
                    el.value = savedVal;
                    loadAyahs(el, id.replace('-s-', '-a-'));
                }
            });
        }

        window.updateSurahToOptions = function(fromSelectEl, toSurahId, toAyahId) {
            const fromId = parseInt(fromSelectEl.value) || 1;
            const toSelect = document.getElementById(toSurahId);
            if(!toSelect) return;
            const currentToVal = parseInt(toSelect.value) || fromId;
            toSelect.innerHTML = quranSurahs.filter(s => s.id >= fromId).map(s => `<option value="${s.id}">${s.id}. ${currentLang === 'en' ? s.en : s.ar}</option>`).join('');
            if (currentToVal >= fromId) toSelect.value = currentToVal;
            loadAyahs(toSelect, toAyahId);
        };

        window.loadAyahs = function(surahSelectEl, targetAyahSelectId) {
            if(typeof surahSelectEl === 'string') surahSelectEl = document.getElementById(surahSelectEl);
            if(!surahSelectEl) return;
            const surahId = parseInt(surahSelectEl.value);
            const surahObj = quranSurahs.find(s => s.id === surahId);
            const ayahSelect = document.getElementById(targetAyahSelectId);
            if(ayahSelect && surahObj) {
                ayahSelect.innerHTML = '';
                for(let i = 1; i <= surahObj.ayahs; i++) { 
                    ayahSelect.innerHTML += `<option value="${i}">${i}</option>`; 
                }
            }
        };

        window.autoFillNextHomework = function(isManual = false) {
            const sT = parseInt(document.getElementById('quran-new-s-to')?.value || 1);
            const aT = parseInt(document.getElementById('quran-new-a-to')?.value || 1);
            const surahObj = quranSurahs.find(s => s.id === sT);

            let nextSF = sT;
            let nextAF = aT + 1;
            let nextST = sT;
            let nextAT = aT + 5;

            if (surahObj && nextAF > surahObj.ayahs) {
                nextSF = sT < 114 ? sT + 1 : 1;
                nextAF = 1;
                nextST = nextSF;
                nextAT = 5;
            }

            const nextFrom = document.getElementById('quran-next-s-from');
            if (nextFrom) {
                nextFrom.value = nextSF;
                loadAyahs(nextFrom, 'quran-next-a-from');
                updateSurahToOptions(nextFrom, 'quran-next-s-to', 'quran-next-a-to');
                
                setTimeout(() => {
                    const nextAFromEl = document.getElementById('quran-next-a-from');
                    const nextSToEl = document.getElementById('quran-next-s-to');
                    const nextAToEl = document.getElementById('quran-next-a-to');

                    if (nextAFromEl) nextAFromEl.value = nextAF;
                    if (nextSToEl) {
                        nextSToEl.value = nextST;
                        loadAyahs(nextSToEl, 'quran-next-a-to');
                    }
                    if (nextAToEl) nextAToEl.value = Math.min(nextAT, quranSurahs.find(s => s.id === nextST)?.ayahs || 5);
                }, 100);
            }

            if (isManual) showToast(currentLang === 'ar' ? '⚡ تم حساب وتعبئة تكليف الحصة القادمة تلقائياً!' : '⚡ Next homework calculated automatically!', 'success');
        };

        // ================= تسكين المواعيد والشبكة المركزية =================
        window.loadStudentScheduleInfo = function() {
            const studentId = document.getElementById('schedule-student-select').value;
            const studentObj = dbStudents.find(s => String(s.id) === String(studentId));
            if(!studentObj) return;

            const infoDiv = document.getElementById('schedule-student-info');
            const weeklyQuota = Math.round((studentObj.sessions_per_month || 8) / 4);
            const dur = studentObj.session_duration || 60;

            infoDiv.innerHTML = `<p>👤 ${studentObj.name} | ${studentObj.subject || 'Quran'} (${weeklyQuota} ${currentLang === 'ar' ? 'حصص/أسبوع' : 'sessions/week'} • ${dur}m)</p>`;
            const planner = document.getElementById('schedule-planner-container');
            if(planner) planner.classList.remove('hidden');
            generateScheduleRows(studentObj, weeklyQuota);
        };

        function generateScheduleRows(studentObj, weeklyQuota) {
            const container = document.getElementById('schedule-rows-container');
            if(!container) return;
            container.innerHTML = '';

            const isAr = (currentLang === 'ar');
            let hoursOpts = '<option value="">--</option>'; 
            for(let i=1; i<=12; i++) hoursOpts += `<option value="${i}">${i.toString().padStart(2, '0')}</option>`;
            let minsOpts = '<option value="00">00</option><option value="30">30</option>';
            let ampmOpts = '<option value="AM">AM</option><option value="PM">PM</option>';

            for(let i=0; i<weeklyQuota; i++) {
                container.innerHTML += `
                    <div class="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col lg:flex-row gap-4 items-center schedule-row-item" data-index="${i}">
                        <div class="w-full lg:w-1/4">
                            <label class="block text-[10px] font-bold text-slate-700 mb-1">${isAr ? 'اختر اليوم' : 'Select Day'}</label>
                            <select id="day-select-${i}" onchange="resetScheduleConflictCheck()" class="w-full p-2 border border-slate-300 rounded-lg text-xs font-bold bg-white cursor-pointer">
                                <option value="0">${isAr ? 'السبت' : 'Saturday'}</option><option value="1">${isAr ? 'الأحد' : 'Sunday'}</option><option value="2">${isAr ? 'الإثنين' : 'Monday'}</option><option value="3">${isAr ? 'الثلاثاء' : 'Tuesday'}</option><option value="4">${isAr ? 'الأربعاء' : 'Wednesday'}</option><option value="5">${isAr ? 'الخميس' : 'Thursday'}</option><option value="6">${isAr ? 'الجمعة' : 'Friday'}</option>
                            </select>
                        </div>
                        <div class="w-full lg:w-2/5">
                            <label class="block text-[10px] font-bold text-slate-700 mb-1">${isAr ? 'موعد الطالب (بتوقيته المحلي)' : 'Student Local Time'}</label>
                            <div class="flex gap-1 justify-center w-full" dir="ltr">
                                <select id="stu-h-${i}" class="flex-1 p-2 border border-blue-300 bg-blue-50 text-blue-900 rounded-lg text-xs font-black text-center" onchange="calcTeacherTime('${studentObj.country_code || studentObj.local_tz || 'America/New_York'}', ${i}); resetScheduleConflictCheck();">${hoursOpts}</select>
                                <select id="stu-m-${i}" class="flex-1 p-2 border border-blue-300 bg-blue-50 text-blue-900 rounded-lg text-xs font-black text-center" onchange="calcTeacherTime('${studentObj.country_code || studentObj.local_tz || 'America/New_York'}', ${i}); resetScheduleConflictCheck();">${minsOpts}</select>
                                <select id="stu-ampm-${i}" class="flex-1 p-2 border border-blue-300 bg-blue-50 text-blue-900 rounded-lg text-xs font-black text-center" onchange="calcTeacherTime('${studentObj.country_code || studentObj.local_tz || 'America/New_York'}', ${i}); resetScheduleConflictCheck();">${ampmOpts}</select>
                            </div>
                        </div>
                        <div class="w-full lg:w-2/5">
                            <label class="block text-[10px] font-bold text-slate-700 mb-1">${isAr ? 'توقيتك (القاهرة)' : 'Your Time (Cairo)'}</label>
                            <div class="flex gap-1 justify-center w-full" dir="ltr">
                                <select id="cairo-h-${i}" disabled class="flex-1 p-2 border border-emerald-300 bg-emerald-50 text-emerald-900 rounded-lg text-xs font-black text-center opacity-75">${hoursOpts}</select>
                                <select id="cairo-m-${i}" disabled class="flex-1 p-2 border border-emerald-300 bg-emerald-50 text-emerald-900 rounded-lg text-xs font-black text-center opacity-75">${minsOpts}</select>
                                <select id="cairo-ampm-${i}" disabled class="flex-1 p-2 border border-emerald-300 bg-emerald-50 text-emerald-900 rounded-lg text-xs font-black text-center opacity-75">${ampmOpts}</select>
                            </div>
                        </div>
                    </div>`;
            }
            
            const oldConflict = document.getElementById('schedule-conflict-wrapper');
            if(oldConflict) oldConflict.remove();
            
            container.parentElement.insertAdjacentHTML('beforeend', `
                <div id="schedule-conflict-wrapper" class="mt-6 pt-5 border-t border-slate-200">
                    <button type="button" onclick="runScheduleConflictVerification()" class="w-full bg-slate-800 hover:bg-slate-900 text-amber-300 font-black py-4 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer mb-3">
                        <span>🔍</span> <span>${isAr ? 'فحص وتأكيد عدم التعارض لكامل مدة الحصص' : 'Verify Conflict-Free Slots for Full Duration'}</span>
                    </button>
                    <div id="schedule-conflict-result" class="hidden mb-4 text-start"></div>
                    <button id="btn-save-schedule-action" disabled type="button" onclick="saveStudentSchedule()" class="bg-slate-300 text-slate-700 cursor-not-allowed px-6 py-4 rounded-xl text-sm font-bold w-full">
                        ${isAr ? '💾 حفظ واعتماد المواعيد وتظليلها' : '💾 Save & Confirm Schedule Slots'}
                    </button>
                </div>
            `);
        }

        window.calcTeacherTime = function(studentTz, rowIndex) {
            const stuHStr = document.getElementById(`stu-h-${rowIndex}`).value;
            const stuMStr = document.getElementById(`stu-m-${rowIndex}`).value;
            const stuAmpm = document.getElementById(`stu-ampm-${rowIndex}`).value;
            if(!stuHStr || !stuMStr || !stuAmpm) return;
            
            let h = parseInt(stuHStr);
            let m = parseInt(stuMStr) || 0;
            if(stuAmpm === 'PM' && h !== 12) h += 12;
            if(stuAmpm === 'AM' && h === 12) h = 0;
            
            let studentTotalMins = h * 60 + m;
            let offsetHours = getCairoOffset(studentTz);
            let cairoTotalMins = studentTotalMins - (offsetHours * 60);
            let dayShift = 0;
            if(cairoTotalMins >= 1440) { dayShift = Math.floor(cairoTotalMins / 1440); cairoTotalMins %= 1440; }
            else if(cairoTotalMins < 0) { dayShift = -Math.ceil(Math.abs(cairoTotalMins) / 1440); cairoTotalMins = (cairoTotalMins % 1440 + 1440) % 1440; }

            let cairoH24 = Math.floor(cairoTotalMins / 60);
            let cairoM = cairoTotalMins % 60;
            let slotIndex = Math.floor(cairoTotalMins / 30);

            const hElem = document.getElementById(`cairo-h-${rowIndex}`);
            hElem.value = (cairoH24 % 12 || 12).toString();
            hElem.setAttribute('data-real-slot', slotIndex); 
            hElem.setAttribute('data-day-shift', dayShift);
            document.getElementById(`cairo-m-${rowIndex}`).value = cairoM === 0 ? "00" : "30";
            document.getElementById(`cairo-ampm-${rowIndex}`).value = cairoH24 < 12 ? "AM" : "PM";
        };

        window.resetScheduleConflictCheck = function() {
            document.getElementById('schedule-conflict-result')?.classList.add('hidden');
            const saveBtn = document.getElementById('btn-save-schedule-action');
            if (saveBtn) {
                saveBtn.className = "bg-slate-300 text-slate-500 cursor-not-allowed px-6 py-4 rounded-xl text-sm font-bold w-full";
                saveBtn.disabled = true;
            }
        };

        window.runScheduleConflictVerification = function() {
            const studentId = document.getElementById('schedule-student-select').value;
            if(!studentId) return showToast(currentLang === 'ar' ? 'يرجى اختيار طالب' : 'Please select a student', 'error');

            const studentObj = dbStudents.find(s => String(s.id) === String(studentId));
            const duration = studentObj ? (studentObj.session_duration || 60) : 60;
            const slotsCount = Math.ceil(duration / 30);

            const rows = document.querySelectorAll('.schedule-row-item');
            let selectedSlots = [];
            let hasError = false;

            rows.forEach(row => {
                const idx = row.getAttribute('data-index');
                const dayIndex = parseInt(document.getElementById(`day-select-${idx}`).value);
                const slotIndex = document.getElementById(`cairo-h-${idx}`).getAttribute('data-real-slot');
                if(slotIndex === null || slotIndex === "") hasError = true;
                else selectedSlots.push({ dayIdx: dayIndex, hourIdx: parseInt(slotIndex), rowIndex: idx });
            });

            if(hasError || selectedSlots.length === 0) return showToast(currentLang === 'ar' ? '⚠️ يرجى تحديد وقت الحصة لجميع الأيام المطلوبة أولاً.' : '⚠️ Please select times for all required days first.', 'error');
            evaluateTeacherScheduleConflict(selectedSlots, slotsCount, studentId);
        };

        function evaluateTeacherScheduleConflict(selectedSlots, slotsCount, sId) {
            const resultMsg = document.getElementById('schedule-conflict-result');
            resultMsg.classList.remove('hidden');
            let clashFound = false;
            let clashDetails = '';

            const intendedKeys = new Set();
            for (let slot of selectedSlots) {
                const dayShift = parseInt(document.getElementById(`cairo-h-${slot.rowIndex}`).getAttribute('data-day-shift') || '0');
                const actualCairoDay = (slot.dayIdx + dayShift + 7) % 7;

                for (let i = 0; i < slotsCount; i++) {
                    const checkSlot = getSlotKeyForOffset(actualCairoDay, slot.hourIdx, i);
                    if (intendedKeys.has(checkSlot.key)) {
                        clashFound = true;
                        clashDetails = currentLang === 'ar' ? `المواعيد المختارة تتداخل في يوم <b>${checkSlot.dayName}</b> الساعة <b>${checkSlot.timeName}</b>.` : `Selected slots overlap on <b>${checkSlot.dayName}</b> at <b>${checkSlot.timeName}</b>.`;
                        break;
                    }
                    intendedKeys.add(checkSlot.key);
                    const existingSlot = dbAvailability[currentTeacherId]?.[checkSlot.key];
                    if (existingSlot && (existingSlot.status === 'booked' || existingSlot.status === 'closed' || existingSlot.status === 'private') && String(existingSlot.studentId) !== String(sId)) {
                        clashFound = true;
                        clashDetails = currentLang === 'ar' ? `يوجد تعارض في يوم <b>${checkSlot.dayName}</b> الساعة <b>${checkSlot.timeName}</b>.` : `Conflict detected on <b>${checkSlot.dayName}</b> at <b>${checkSlot.timeName}</b>.`;
                        break;
                    }
                }
                if(clashFound) break;
            }

            const saveBtn = document.getElementById('btn-save-schedule-action');
            if (clashFound) {
                resultMsg.innerHTML = `<div class="p-4 bg-amber-50 border-2 border-amber-300 text-amber-900 text-xs font-bold rounded-xl">⚠️ ${clashDetails}</div>`;
                if(saveBtn) { saveBtn.disabled = true; saveBtn.className = "bg-slate-300 text-slate-500 cursor-not-allowed px-6 py-4 rounded-xl text-sm font-bold w-full"; }
            } else {
                resultMsg.innerHTML = `<div class="p-4 bg-emerald-50 border-2 border-emerald-300 text-emerald-900 text-xs font-bold rounded-xl">${currentLang === 'ar' ? '✅ المواعيد متاحة ومؤكدة 100% وجاهزة للاعتماد.' : '✅ Slots are 100% available and conflict-free.'}</div>`;
                if(saveBtn) { saveBtn.disabled = false; saveBtn.className = "bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-4 rounded-xl text-sm font-bold w-full cursor-pointer shadow-lg"; }
            }
        }

        window.saveStudentSchedule = async function() {
            if(!currentTeacherId) return;
            const studentId = document.getElementById('schedule-student-select').value;
            if(!studentId) return;

            const studentObj = dbStudents.find(s => String(s.id) === String(studentId));
            const duration = studentObj ? (studentObj.session_duration || 60) : 60;
            const slotsCount = Math.ceil(duration / 30);

            const rows = document.querySelectorAll('.schedule-row-item');
            const slotsToUpload = [];

            rows.forEach(row => {
                const idx = row.getAttribute('data-index');
                const dayIndex = parseInt(document.getElementById(`day-select-${idx}`).value);
                const slotIndex = document.getElementById(`cairo-h-${idx}`).getAttribute('data-real-slot');
                const dayShift = parseInt(document.getElementById(`cairo-h-${idx}`).getAttribute('data-day-shift') || '0');
                const actualCairoDay = (dayIndex + dayShift + 7) % 7;

                for(let i=0; i<slotsCount; i++) {
                    const slotInfo = getSlotKeyForOffset(actualCairoDay, parseInt(slotIndex), i);
                    slotsToUpload.push({
                        teacher_id: currentTeacherId,
                        student_id: studentId,
                        day_index: slotInfo.dayIdx,
                        hour_index: slotInfo.hourIdx,
                        status: 'booked'
                    });
                }
            });

            try {
                await supabaseClient.from('teacher_slots').delete().match({ teacher_id: currentTeacherId, student_id: studentId });
                const { error } = await supabaseClient.from('teacher_slots').upsert(slotsToUpload, { onConflict: 'teacher_id, day_index, hour_index' });
                if(error) throw error;

                showToast(currentLang === 'ar' ? '✅ تم التسكين وتظليل الخانات بنجاح!' : '✅ Schedule saved & booked!', 'success');
                fetchMySchedule();
                renderUnscheduledStudentsDropdown();
                renderBookingGrid();
                switchTab('bookings');
            } catch(e) { showToast('❌ ' + e.message, 'error'); }
        };

        const studentColorPalettes = [
            { bg: 'bg-gradient-to-br from-[#78350f] to-[#451a03]', border: 'border-[#f59e0b]', text: 'text-[#fef3c7]', dot: 'bg-[#fbbf24]' },
            { bg: 'bg-gradient-to-br from-[#312e81] to-[#1e1b4b]', border: 'border-[#6366f1]', text: 'text-[#e0e7ff]', dot: 'bg-[#818cf8]' },
            { bg: 'bg-gradient-to-br from-[#4c1d95] to-[#2e1065]', border: 'border-[#8b5cf6]', text: 'text-[#ede9fe]', dot: 'bg-[#a78bfa]' },
            { bg: 'bg-gradient-to-br from-[#881337] to-[#4c0519]', border: 'border-[#f43f5e]', text: 'text-[#ffe4e6]', dot: 'bg-[#fb7185]' },
            { bg: 'bg-gradient-to-br from-[#0c4a6e] to-[#082f49]', border: 'border-[#0ea5e9]', text: 'text-[#e0f2fe]', dot: 'bg-[#38bdf8]' }
        ];

        function getStudentColorClass(studentId) {
            let hash = 0;
            const str = String(studentId || 'default');
            for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
            return studentColorPalettes[Math.abs(hash) % studentColorPalettes.length];
        }

        // ================= [Safwat PrivateSlots] مواعيد خاصة خارج الأكاديمية =================
        // صف status='private' في teacher_slots: بيقفل الوقت في الشبكة وبيمنع التعارض،
        // وطبيعي إنه مستبعد من الحضور والتقارير والفلوس لأن student_id فيه null والأنظمة دي بتفلتر status='booked' بس.
        // [Safwat PrivateSlots Multi] نفس الطالب ممكن ياخد كذا موعد في نفس الإرسال
        window.psRowHtml = function() {
            return `<div class="ps-row flex flex-wrap gap-1 items-center bg-slate-900/60 border border-slate-700 rounded-lg px-2 py-1">
                <select class="ps-day bg-slate-900 border border-slate-600 rounded-lg px-2 py-2 text-xs font-bold text-white cursor-pointer">
                    <option value="0">السبت</option><option value="1">الأحد</option><option value="2">الإثنين</option><option value="3">الثلاثاء</option><option value="4">الأربعاء</option><option value="5">الخميس</option><option value="6">الجمعة</option>
                </select>
                <div class="flex gap-1" dir="ltr">
                    <select class="ps-h bg-slate-900 border border-slate-600 rounded-lg px-2 py-2 text-xs font-black text-white text-center cursor-pointer">
                        <option value="">--</option><option value="1">01</option><option value="2">02</option><option value="3">03</option><option value="4">04</option><option value="5">05</option><option value="6">06</option><option value="7">07</option><option value="8">08</option><option value="9">09</option><option value="10">10</option><option value="11">11</option><option value="12">12</option>
                    </select>
                    <select class="ps-m bg-slate-900 border border-slate-600 rounded-lg px-2 py-2 text-xs font-black text-white text-center cursor-pointer"><option value="0">00</option><option value="30">30</option></select>
                    <select class="ps-ampm bg-slate-900 border border-slate-600 rounded-lg px-2 py-2 text-xs font-black text-white text-center cursor-pointer"><option value="AM">AM</option><option value="PM">PM</option></select>
                </div>
                <select class="ps-dur bg-slate-900 border border-slate-600 rounded-lg px-2 py-2 text-xs font-bold text-white cursor-pointer">
                    <option value="30">30 دقيقة</option><option value="45">45 دقيقة</option><option value="60" selected>60 دقيقة</option><option value="90">90 دقيقة</option><option value="120">120 دقيقة</option>
                </select>
                <button type="button" onclick="psRemoveRow(this)" class="text-rose-400 hover:text-rose-300 px-1 text-sm font-black cursor-pointer" title="حذف السطر">✕</button>
            </div>`;
        };
        window.psAddRow = function() {
            const box = document.getElementById('ps-rows');
            if(!box) return;
            if(box.querySelectorAll('.ps-row').length >= 7) return showToast('⚠️ الحد الأقصى 7 مواعيد في المرة الواحدة', 'error');
            box.insertAdjacentHTML('beforeend', psRowHtml());
        };
        window.psRemoveRow = function(btn) {
            if(document.querySelectorAll('#ps-rows .ps-row').length <= 1) return;
            btn.closest('.ps-row').remove();
        };
        psAddRow();

        window.addPrivateSlot = async function() {
            if(!currentTeacherId) return;
            const isAr = (currentLang === 'ar');
            const label = document.getElementById('ps-label').value.trim();
            const rows = Array.from(document.querySelectorAll('#ps-rows .ps-row'));
            if(!rows.length) return showToast(isAr ? '⚠️ ضيف موعد واحد على الأقل' : '⚠️ Add at least one slot', 'error');
            const mySlots = dbAvailability[currentTeacherId] || {};
            const rowsToUpload = [];
            const taken = new Set();
            for (const row of rows) {
                const dayIdx = parseInt(row.querySelector('.ps-day').value);
                const hRaw = row.querySelector('.ps-h').value;
                if(!hRaw) return showToast(isAr ? '⚠️ اختر الساعة في كل الأسطر' : '⚠️ Pick an hour in every row', 'error');
                let h = parseInt(hRaw);
                const m = parseInt(row.querySelector('.ps-m').value) || 0;
                const ampm = row.querySelector('.ps-ampm').value;
                const durMins = parseInt(row.querySelector('.ps-dur').value) || 60;
                if (ampm === 'PM' && h !== 12) h += 12;
                if (ampm === 'AM' && h === 12) h = 0;
                const startIdx = Math.floor((h * 60 + m) / 30);
                const count = Math.max(1, Math.ceil(durMins / 30));
                for (let i = 0; i < count; i++) {
                    const total = startIdx + i;
                    const fDay = (dayIdx + Math.floor(total / 48)) % 7;
                    const fHour = total % 48;
                    const cellKey = `${fDay}_${fHour}`;
                    const existing = mySlots[cellKey];
                    if ((existing && (existing.status === 'booked' || existing.status === 'private')) || taken.has(cellKey)) {
                        return showToast(isAr ? `⚠️ فيه تعارض يوم ${daysAr[fDay]} الساعة ${hoursGrid[fHour]} — الموعد مش فاضي` : `⚠️ Conflict on ${daysEn[fDay]} at ${hoursGrid[fHour]} - slot is taken`, 'error');
                    }
                    taken.add(cellKey);
                    rowsToUpload.push({ teacher_id: currentTeacherId, day_index: fDay, hour_index: fHour, status: 'private', student_id: null, notes: label || null });
                }
            }
            try {
                const { error } = await supabaseClient.from('teacher_slots').upsert(rowsToUpload, { onConflict: 'teacher_id, day_index, hour_index' });
                if (error) throw error;
                showToast(isAr ? '✅ اتقفلت المواعيد الخاصة في الشبكة' : '✅ Private slots blocked in the grid', 'success');
                /* [Safwat TimelinePrivate] حدّث تايم لاين النهاردة فوراً بعد إضافة الموعد */
                if (window.fetchMySchedule) window.fetchMySchedule();
                document.getElementById('ps-label').value = '';
                document.getElementById('ps-rows').innerHTML = '';
                psAddRow();
                renderBookingGrid();
            } catch(e) { showToast('❌ ' + e.message, 'error'); }
        };


        // [Safwat PrivateSlots waReminder] تذكير واتساب مجاني بموعد الحصة الخاصة (wa.me من غير API)
        window.remindPrivateSlot = function(d, h, label) {
            const isAr = (currentLang === 'ar');
            const day = isAr ? daysAr[d] : daysEn[d];
            const time = hoursGrid[h];
            const msg = isAr
                ? `السلام عليكم ${label} 🌙
تذكير بموعد حصتك الخاصة: يوم ${day} الساعة ${time} بتوقيت القاهرة.
ربنا يبارك في وقتك 🤍`
                : `Salam ${label} 🌙
Reminder for your private session: ${day} at ${time} Cairo time.
BarakAllahu feek 🤍`;
            /* [Safwat WaFix] الرسالة لازم توصل صندوق الكتابة: على الموبايل نفتح تطبيق واتساب مباشرة، ولو ماتفتحش نرجع للرابط العادي */
            const enc = encodeURIComponent(msg);
            const web = 'https://api.whatsapp.com/send?text=' + enc;
            const openWeb = () => { const w = window.open(web, '_blank', 'noopener,noreferrer'); if (!w) window.location.href = web; };
            if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
                window.location.href = 'whatsapp://send?text=' + enc;
                setTimeout(() => { if (!document.hidden) openWeb(); }, 1500);
            } else { openWeb(); }
        };

        // [Safwat PrivateSlots Fix] الحذف بيمسح كل خلايا الموعد (المدة بتتخزن خلايا 30 دقيقة متتالية بنفس الاسم)
        window.deletePrivateSlot = async function(d, h, label) {
            const isAr = (currentLang === 'ar');
            if(!confirm(isAr ? `حذف الموعد الخاص "${label}" من الشبكة؟` : `Delete private slot "${label}" from the grid?`)) return;
            try {
                const { data: privRows, error: loadErr } = await supabaseClient.from('teacher_slots')
                    .select('day_index, hour_index, notes')
                    .eq('teacher_id', currentTeacherId).eq('status', 'private');
                if (loadErr) throw loadErr;
                const norm = v => (v === null || v === undefined) ? '' : String(v);
                const target = norm(label);
                const cells = new Set();
                (privRows || []).forEach(r => { if (norm(r.notes) === target) cells.add(r.day_index + '_' + r.hour_index); });
                const nextCell = (dd, hh) => hh < 47 ? [dd, hh + 1] : [(dd + 1) % 7, 0];
                const prevCell = (dd, hh) => hh > 0 ? [dd, hh - 1] : [(dd + 6) % 7, 47];
                const run = [];
                if (cells.has(d + '_' + h)) {
                    let cd = d, ch = h;
                    while (cells.has(cd + '_' + ch) && run.length < 336) { run.push([cd, ch]); [cd, ch] = nextCell(cd, ch); }
                    [cd, ch] = prevCell(d, h);
                    while (cells.has(cd + '_' + ch) && run.length < 336) { run.push([cd, ch]); [cd, ch] = prevCell(cd, ch); }
                } else {
                    run.push([d, h]);
                }
                const results = await Promise.all(run.map(([dd, hh]) =>
                    supabaseClient.from('teacher_slots').delete()
                        .match({ teacher_id: currentTeacherId, day_index: dd, hour_index: hh, status: 'private' }).select('day_index')
                ));
                const delErr = results.find(r => r.error);
                if (delErr) throw delErr.error;
                /* [Safwat DeleteFix] لو الداتابيز رفضت الحذف بصمت (RLS) منعرضش نجاح كدّاب */
                const deletedCount = results.reduce((n, r) => n + ((r.data || []).length), 0);
                if (deletedCount === 0) {
                    showToast(isAr ? '❌ الحذف ماتمش — صلاحية الحذف ناقصة في الداتابيز (باعت التفاصيل للمطوّر)' : '❌ Delete did not go through - database delete permission is missing', 'error');
                    renderBookingGrid();
                    return;
                }
                showToast(isAr ? '🗑️ اتحذف الموعد الخاص بالكامل' : '🗑️ Private slot fully deleted', 'success');
                /* [Safwat TimelinePrivate] حدّث تايم لاين النهاردة فوراً بعد الحذف */
                if (window.fetchMySchedule) window.fetchMySchedule();
                renderBookingGrid();
            } catch(e) { showToast('❌ ' + e.message, 'error'); }
        };

        window.renderBookingGrid = async function() {
            const container = document.getElementById('booking-grid-container');
            if(!container || !currentTeacherId) return;
            const isAr = (currentLang === 'ar');

            try {
                const { data: slotsData, error } = await supabaseClient.from('teacher_slots').select('*').eq('teacher_id', currentTeacherId);
                if (error) throw error;
                
                dbAvailability[currentTeacherId] = {};
                if (slotsData) {
                    slotsData.forEach(slot => {
                        dbAvailability[currentTeacherId][`${slot.day_index}_${slot.hour_index}`] = { status: slot.status, studentId: slot.student_id, notes: slot.notes };
                    });
                }

                const studentsMap = {};
                dbStudents.forEach(s => { studentsMap[String(s.id)] = s; });
                const mySlots = dbAvailability[currentTeacherId] || {};

                let html = `
                    <div class="flex flex-wrap justify-between items-center bg-[#0f172a] px-5 py-3 border-b border-slate-700 gap-3">
                        <span class="font-black text-slate-100 text-xs uppercase">${isAr ? 'شبكة المواعيد المركزية (30 دقيقة)' : '30-min Master Schedule Grid'}</span>
                        <div class="flex items-center gap-2">
                            <button onclick="setBookingFilter('all')" class="px-3 py-1 rounded-lg font-black text-[10px] cursor-pointer ${currentBookingFilter === 'all' ? 'bg-slate-700 text-white' : 'text-slate-400'}">${isAr ? 'الكل' : 'All'}</button>
                            <button onclick="setBookingFilter('booked')" class="px-3 py-1 rounded-lg font-black text-[10px] cursor-pointer ${currentBookingFilter === 'booked' ? 'bg-amber-700 text-white' : 'text-slate-400'}">${isAr ? 'المحجوزة' : 'Booked'}</button>
                            <button onclick="setBookingFilter('available')" class="px-3 py-1 rounded-lg font-black text-[10px] cursor-pointer ${currentBookingFilter === 'available' ? 'bg-emerald-700 text-white' : 'text-slate-400'}">${isAr ? 'المتاحة' : 'Open'}</button>
                        </div>
                    </div>
                    <div class="overflow-y-auto overflow-x-auto custom-scrollbar max-h-[70vh] relative bg-[#0f172a] pb-4">
                        <table class="w-full min-w-[950px] border-collapse text-center" style="border-spacing: 5px; border-collapse: separate;">
                            <thead class="sticky top-0 z-30 bg-[#0f172a]">
                                <tr><th class="p-3 sticky right-0 bg-[#0f172a] z-40 w-24 text-slate-300 font-black text-[11px]">${isAr ? 'التوقيت' : 'TIME'}</th>`;
                
                for(let d = 0; d < 7; d++) html += `<th class="p-3 w-32 font-black text-sm text-amber-700">${isAr ? daysAr[d] : daysEn[d]}</th>`;
                html += `</tr></thead><tbody>`;

                for(let hIdx = 0; hIdx < 48; hIdx++) {
                    html += `<tr><td class="p-2 font-mono sticky right-0 bg-[#0f172a] z-20 text-xs text-sky-400 font-black" dir="ltr">${hoursGrid[hIdx]}</td>`;
                    for(let d = 0; d < 7; d++) {
                        let cellKey = `${d}_${hIdx}`;
                        let slotInfo = mySlots[cellKey];
                        let statusType = slotInfo ? slotInfo.status : 'closed';

                        let showCell = true;
                        if (currentBookingFilter === 'booked' && statusType !== 'booked') showCell = false;
                        if (currentBookingFilter === 'available' && statusType !== 'available') showCell = false;

                        html += `<td class="p-1">`;
                        if (!showCell) {
                            html += `<div class="w-full h-[38px] rounded-lg bg-[#1e293b]/20"></div>`;
                        } else if (statusType === 'booked') {
                            let studentObj = studentsMap[String(slotInfo.studentId)];
                            let sName = studentObj?.name ? studentObj.name.split(' ').slice(0, 2).join(' ') : 'Student';
                            let sNameSafe = escJsAttr(sName);
                            let pal = getStudentColorClass(slotInfo.studentId);
                            html += `
                                <div class="group relative w-full h-[38px] rounded-lg ${pal.bg} border border-l-4 ${pal.border} flex items-center justify-between px-2 cursor-pointer">
                                    <span class="truncate text-[11px] font-black ${pal.text}">${escHtml(sName)}</span>
                                    <div class="hidden group-hover:flex items-center gap-1 bg-slate-900/90 px-1 rounded">
                                        <button type="button" onclick="openEditSlotModal(${d}, ${hIdx}, '${slotInfo.studentId}')" class="text-xs">✏️</button>
                                        <button type="button" onclick="deleteBookedSlot(${d}, ${hIdx}, '${slotInfo.studentId}', '${sNameSafe}')" class="text-xs">🗑️</button>
                                    </div>
                                </div>`;
                        } else if (statusType === 'private') {
                            let pLabel = (slotInfo.notes && String(slotInfo.notes).trim() !== '') ? String(slotInfo.notes) : (isAr ? 'خاص' : 'Private');
                            let pLabelSafe = escJsAttr(pLabel); /* [Safwat ApostropheFix] */
                            html += `
                                <div class="group relative w-full h-[38px] rounded-lg bg-gradient-to-br from-[#4c0519] to-[#1f2937] border border-l-4 border-rose-500 flex items-center justify-between px-2" title="${isAr ? 'موعد خاص خارج الأكاديمية' : 'Private outside slot'}">
                                    <span class="truncate text-[11px] font-black text-rose-200">🔒 ${escHtml(pLabel)}</span>
                                    <div class="hidden group-hover:flex items-center gap-1 bg-slate-900/90 px-1 rounded">
                                        <button type="button" onclick="remindPrivateSlot(${d}, ${hIdx}, '${pLabelSafe}')" class="text-xs cursor-pointer" title="تذكير واتساب">📲</button>
                                        <button type="button" onclick="deletePrivateSlot(${d}, ${hIdx}, '${pLabelSafe}')" class="text-xs cursor-pointer">🗑️</button>
                                    </div>
                                </div>`;
                        } else if (statusType === 'available') {
                            html += `<button type="button" onclick="makeSlotUnavailable('${cellKey}')" class="w-full h-[38px] bg-emerald-950 text-emerald-300 rounded-lg font-black text-[11px] border border-emerald-500/50 cursor-pointer">${isAr ? 'متاح' : 'Open'}</button>`;
                        } else {
                            html += `<button type="button" onclick="makeSlotAvailable('${cellKey}')" class="w-full h-[38px] bg-[#1e293b]/60 text-slate-500 hover:text-slate-300 rounded-lg font-bold text-[11px] cursor-pointer">${isAr ? 'مغلق' : 'Closed'}</button>`;
                        }
                        html += `</td>`;
                    }
                    html += `</tr>`;
                }
                html += `</tbody></table></div>`;
                container.innerHTML = html;
            } catch (error) {}
        };

        window.setBookingFilter = function(f) { currentBookingFilter = f; renderBookingGrid(); };

        window.makeSlotAvailable = async function(cellKey) {
            const [dIdx, hIdx] = cellKey.split('_');
            await supabaseClient.from('teacher_slots').upsert({ teacher_id: currentTeacherId, day_index: parseInt(dIdx), hour_index: parseInt(hIdx), status: 'available', student_id: null }, { onConflict: 'teacher_id, day_index, hour_index' });
            renderBookingGrid();
        };

        window.makeSlotUnavailable = async function(cellKey) {
            const [dIdx, hIdx] = cellKey.split('_');
            await supabaseClient.from('teacher_slots').delete().match({ teacher_id: currentTeacherId, day_index: parseInt(dIdx), hour_index: parseInt(hIdx), status: 'available' });
            renderBookingGrid();
        };

        window.openEditSlotModal = function(oldDay, oldHourIdx, studentId = null) {
            const modal = document.getElementById('edit-slot-modal');
            const hiddenKeyEl = document.getElementById('edit-slot-key-hidden');
            hiddenKeyEl.value = `${oldDay}_${oldHourIdx}`;
            document.getElementById('edit-slot-student-hidden').value = studentId;
            
            let hOpts = '';
            for(let i=1; i<=12; i++) hOpts += `<option value="${i}">${i.toString().padStart(2, '0')}</option>`;
            document.getElementById('edit-slot-h').innerHTML = hOpts;
            document.getElementById('edit-slot-day').value = oldDay;
            resetEditConflictCheck();
            modal.classList.remove('hidden');
        };

        window.resetEditConflictCheck = function() {
            document.getElementById('edit-conflict-result-msg')?.classList.add('hidden');
            const saveBtn = document.getElementById('btn-confirm-reschedule');
            if (saveBtn) { saveBtn.disabled = true; saveBtn.className = "flex-1 bg-slate-300 text-slate-500 cursor-not-allowed font-black py-3 rounded-xl"; }
        };

        window.runEditSlotConflictVerification = async function() {
            const hiddenKeyEl = document.getElementById('edit-slot-key-hidden');
            const resultMsg = document.getElementById('edit-conflict-result-msg');
            const localDay = parseInt(document.getElementById('edit-slot-day').value);
            let h = parseInt(document.getElementById('edit-slot-h').value);
            const mStr = document.getElementById('edit-slot-m').value;
            const ampm = document.getElementById('edit-slot-ampm').value;
            const studentId = document.getElementById('edit-slot-student-hidden')?.value;

            if (ampm === 'PM' && h !== 12) h += 12;
            if (ampm === 'AM' && h === 12) h = 0;
            let localHourIdx = Math.floor((h * 60 + parseInt(mStr)) / 30);

            const studentObj = (studentId && studentId !== 'null') ? dbStudents.find(s => String(s.id) === String(studentId)) : null;
            const studentTz = studentObj?.country_code || studentObj?.local_tz || 'Africa/Cairo';
            const convertedCairoSlot = studentObj ? convertStudentTimeToCairo(localDay, localHourIdx, studentTz) : { dayIdx: localDay, hourIdx: localHourIdx };

            hiddenKeyEl.setAttribute('data-new-cairo-day', convertedCairoSlot.dayIdx);
            hiddenKeyEl.setAttribute('data-new-cairo-hour', convertedCairoSlot.hourIdx);

            resultMsg.innerHTML = `<div class="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold rounded-xl">${currentLang === 'ar' ? '✅ الموعد متاح وجاهز للنقل.' : '✅ Slot is available and ready.'}</div>`;
            resultMsg.classList.remove('hidden');
            const saveBtn = document.getElementById('btn-confirm-reschedule');
            if(saveBtn) { saveBtn.disabled = false; saveBtn.className = "flex-1 bg-emerald-600 text-white font-black py-3 rounded-xl cursor-pointer"; }
        };

        window.saveEditedAvailableSlot = async function() {
            const hiddenKeyEl = document.getElementById('edit-slot-key-hidden');
            const originalKey = hiddenKeyEl.value;
            const studentId = document.getElementById('edit-slot-student-hidden').value;
            const newCairoDay = parseInt(hiddenKeyEl.getAttribute('data-new-cairo-day') || document.getElementById('edit-slot-day').value);
            const newCairoHourIdx = parseInt(hiddenKeyEl.getAttribute('data-new-cairo-hour') || 0);

            let sId = (studentId === 'null' || !studentId) ? null : studentId;
            try {
                const [oldDay, oldHour] = originalKey.split('_').map(Number);
                const studentObj = sId ? dbStudents.find(s => String(s.id) === String(sId)) : null;
                const slotsCount = Math.ceil((studentObj?.session_duration || 60) / 30);

                for (let i = 0; i < slotsCount; i++) {
                    const oldSlot = getSlotKeyForOffset(oldDay, oldHour, i);
                    await supabaseClient.from('teacher_slots').delete().match({ teacher_id: currentTeacherId, day_index: oldSlot.dayIdx, hour_index: oldSlot.hourIdx });
                }
                for (let i = 0; i < slotsCount; i++) {
                    const newSlot = getSlotKeyForOffset(newCairoDay, newCairoHourIdx, i);
                    await supabaseClient.from('teacher_slots').upsert({ teacher_id: currentTeacherId, day_index: newSlot.dayIdx, hour_index: newSlot.hourIdx, status: sId ? 'booked' : 'available', student_id: sId }, { onConflict: 'teacher_id, day_index, hour_index' });
                }
                showToast(currentLang === 'ar' ? '✅ تم نقل وتسكين الموعد بنجاح!' : '✅ Slot moved successfully!', 'success');
                document.getElementById('edit-slot-modal').classList.add('hidden');
                fetchMySchedule();
                renderBookingGrid();
            } catch (e) { showToast('❌ ' + e.message, 'error'); }
        };

        window.deleteBookedSlot = async function(dayIdx, hourIdx, studentId, studentName) {
            if(!confirm(currentLang === 'ar' ? `حذف موعد الطالب (${studentName})؟` : `Delete slot for (${studentName})?`)) return;
            await supabaseClient.from('teacher_slots').delete().match({ teacher_id: currentTeacherId, day_index: dayIdx, hour_index: hourIdx, status: 'booked', student_id: studentId });
            fetchMySchedule();
            renderBookingGrid();
        };

        // ================= بث ورصد الاختبارات + الأرشيف (مرتب أبجدياً وبلغة كل طالب) =================
        function renderExamStudentsMultiList() {
            const container = document.getElementById('exam-target-students-list');
            if(!container) return;
            const sorted = sortStudentsAlphabetically([...dbStudents]);
            container.innerHTML = sorted.map(s => `
                <label class="flex items-center gap-3 bg-slate-900/80 border border-white/10 px-3.5 py-3 rounded-xl text-xs font-bold cursor-pointer">
                    <input type="checkbox" value="${s.name}" onchange="updateSelectedCount()" class="exam-target-cb w-4 h-4 accent-emerald-500 rounded">
                    <span class="truncate text-slate-700">${s.name}</span>
                </label>
            `).join('');
            updateSelectedCount();
        }

        window.selectAllExamStudents = function(select) {
            document.querySelectorAll('.exam-target-cb').forEach(cb => cb.checked = select);
            updateSelectedCount();
        };

        window.updateSelectedCount = function() {
            const checkedCount = document.querySelectorAll('.exam-target-cb:checked').length;
            const badge = document.getElementById('selected-count-badge');
            if (badge) badge.innerText = currentLang === 'ar' ? `${checkedCount} محدد` : `${checkedCount} selected`;
        };

        window.broadcastExamLink = async function(e) {
            e.preventDefault();
            const title = document.getElementById('exam-broadcast-title').value.trim();
            let url = document.getElementById('exam-broadcast-url').value.trim();
            const expiry = document.getElementById('exam-broadcast-expiry').value;
            const checkedBoxes = document.querySelectorAll('.exam-target-cb:checked');

            // [Safwat Exam PDF] لو المعلم رفع ملف بدل الرابط: نرفعه على نفس بكيت documents وناخد اللينك العام
            const pdfInput = document.getElementById('exam-broadcast-file');
            if (pdfInput && pdfInput.files && pdfInput.files[0]) {
                const pdfFile = pdfInput.files[0];
                showToast(currentLang === 'ar' ? '⏳ جاري رفع ملف الاختبار PDF...' : '⏳ Uploading exam PDF...', 'info');
                const pdfName = `exam_${Date.now()}.${(pdfFile.name.split('.').pop() || 'pdf')}`;
                const { error: pdfErr } = await supabaseClient.storage.from('documents').upload(pdfName, pdfFile, { contentType: pdfFile.type || 'application/pdf' });
                if (pdfErr) return showToast('❌ ' + pdfErr.message, 'error');
                url = supabaseClient.storage.from('documents').getPublicUrl(pdfName).data.publicUrl;
            }
            if (!url) return showToast(currentLang === 'ar' ? '⚠️ ضع رابط الاختبار أو ارفع ملف PDF!' : '⚠️ Add an exam link or upload a PDF file!', 'warning');

            if (checkedBoxes.length === 0) return showToast(currentLang === 'ar' ? '⚠️ يرجى تحديد طالب واحد على الأقل!' : '⚠️ Select at least one student!', 'warning');

            try {
                const validStudents = Array.from(checkedBoxes).map(cb => cb.value);
                await supabaseClient.from('exams').insert([{ teacher_id: currentTeacherId, title, exam_url: url, expiry_date: expiry, target_students: validStudents }]);

                const notifs = validStudents.map(name => {
                    const stObj = dbStudents.find(s => s.name === name);
                    const isStuEn = (getStudentPreferredLang(stObj) === 'en');
                    return {
                        target: name,
                        type: 'warning',
                        title: isStuEn ? `📝 New Online Exam: ${title}` : `📝 اختبار إلكتروني جديد: ${title}`,
                        body: isStuEn ? `Your teacher sent an exam link. Please complete before [${expiry}]. Link: ${url}` : `أرسل لك معلمك رابط اختبار. يرجى الحل قبل تاريخ [${expiry}]. الرابط: ${url}`,
                        expiry: expiry
                    };
                });
                await supabaseClient.from('student_notifications').insert(notifs);

                validStudents.forEach(stuName => {
                    const stObj = dbStudents.find(s => s.name === stuName);
                    if (stObj && typeof sendSilentCloudWhatsApp === 'function') {
                        const isStuEn = (getStudentPreferredLang(stObj) === 'en');
                        const waMsg = isStuEn
                            ? `🕌 *Safwat Al-Huffaz Academy*\n📝 *New Online Exam: ${title}*\n👤 *Student:* ${stObj.name}\n⏰ *Deadline:* ${expiry}\n🔗 *Exam Link:* ${url}`
                            : `🕌 *أكاديمية صفوة الحفاظ*\n📝 *اختبار إلكتروني جديد: ${title}*\n👤 *الطالب:* ${stObj.name}\n⏰ *آخر موعد:* ${expiry}\n🔗 *رابط الاختبار:* ${url}`;
                        sendSilentCloudWhatsApp(stObj, waMsg);
                    }
                });

                showToast(currentLang === 'ar' ? `✅ تم بث الاختبار بنجاح لـ (${validStudents.length}) طلاب!` : `✅ Exam broadcasted to (${validStudents.length}) students!`, 'success');
                e.target.reset();
                loadTeacherExamsDropdown();
                renderSentExamsArchive();
            } catch (err) { showToast('❌ ' + err.message, 'error'); }
        };

        window.loadTeacherExamsDropdown = async function() {
            const dropdown = document.getElementById('teacher-exams-dropdown');
            if (!dropdown || !currentTeacherId) return;
            try {
                const { data: exams } = await supabaseClient.from('exams').select('*').eq('teacher_id', currentTeacherId).order('created_at', { ascending: false });
                dropdown.innerHTML = `<option value="">${currentLang === 'ar' ? '-- اختر من اختباراتك المرسلة --' : '-- Select Sent Exam --'}</option>` + (exams || []).map(ex => `<option value="${ex.title}" data-expiry="${ex.expiry_date}">${ex.title}</option>`).join('');
            } catch (e) {}
        };

        window.onTeacherExamSelected = function(selectEl) {
            const selectedOption = selectEl.options[selectEl.selectedIndex];
            const titleInput = document.getElementById('exam-title-input');
            if (titleInput) titleInput.value = selectEl.value;
            checkExamDeadlineLock(selectedOption?.getAttribute('data-expiry') || '2000-01-01', true);
        };

        window.checkExamDeadlineLock = function(examExpiryDate, bypassLock = false) {
            const scoreBoxContainer = document.getElementById('exam-grading-action-area');
            if (!scoreBoxContainer) return;
            const isAr = (currentLang === 'ar');
            scoreBoxContainer.innerHTML = `
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <div class="bg-slate-50 p-4 rounded-2xl border text-center"><label class="block text-xs font-bold mb-1">${isAr ? 'الدرجة العظمى' : 'Max Score'}</label><input type="number" id="exam-max-score-input" value="100" oninput="calcExamSimpleTotal()" class="w-full p-2 border rounded-xl text-center font-mono font-black text-xl bg-white"></div>
                    <div class="bg-emerald-50 p-4 rounded-2xl border text-center"><label class="block text-xs font-bold mb-1">${isAr ? 'درجة الطالب' : 'Student Score'}</label><input type="number" id="exam-student-score-input" value="95" oninput="calcExamSimpleTotal()" class="w-full p-2 border-2 border-emerald-400 bg-white rounded-xl text-center font-mono font-black text-xl"></div>
                    <div class="bg-blue-50 p-4 rounded-2xl border text-center flex flex-col justify-center"><span class="text-xs font-bold mb-1">${isAr ? 'النسبة المئوية' : 'Percentage'}</span><span id="exam-perc-badge" class="text-2xl font-black text-blue-700 font-mono">95.0%</span></div>
                </div>
                <textarea id="exam-final-notes" class="w-full p-3 border rounded-xl text-xs h-20 mb-4 bg-slate-50" placeholder="${isAr ? 'ملاحظات المعلم وتوصياته...' : 'Teacher notes & feedback...'}"></textarea>
                <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <button type="button" onclick="submitExamGradeToStudent()" class="bg-blue-600 text-white font-black py-3.5 rounded-xl text-xs cursor-pointer">${isAr ? '📩 حفظ وإرسال (بلغة الطالب)' : '📩 Save & Send (Student Lang)'}</button>
                    <button type="button" onclick="sendExamResultToParent(false)" class="bg-emerald-600 text-white font-black py-3.5 rounded-xl text-xs cursor-pointer">${isAr ? '📲 واتساب خاص (بلغة الطالب)' : '📲 Private WhatsApp'}</button>
                    <button type="button" onclick="sendExamResultToParent(true)" class="bg-teal-700 text-white font-black py-3.5 rounded-xl text-xs cursor-pointer">${isAr ? '👥 جروب واتساب' : '👥 WhatsApp Group'}</button>
                    <button type="button" onclick="printExamReport(event)" class="bg-slate-800 text-white font-black py-3.5 rounded-xl text-xs cursor-pointer">${isAr ? '🖨️ طباعة الشهادة (بلغة الطالب)' : '🖨️ Print Certificate'}</button>
                </div>`;
            calcExamSimpleTotal();
        };

        window.onExamStudentChange = function(studentId) { calcExamSimpleTotal(); loadTeacherExamsDropdown(); };

        window.calcExamSimpleTotal = function() {
            const max = parseFloat(document.getElementById('exam-max-score-input')?.value || 100);
            const score = parseFloat(document.getElementById('exam-student-score-input')?.value || 0);
            const perc = max > 0 ? ((score / max) * 100).toFixed(1) : 0;
            const badge = document.getElementById('exam-perc-badge');
            if (badge) badge.innerText = `${perc}%`;
        };

        window.submitExamGradeToStudent = async function() {
            const stdId = document.getElementById('exam-student-select').value;
            const std = dbStudents.find(s => String(s.id) === String(stdId));
            const title = document.getElementById('exam-title-input').value.trim();
            const maxScore = document.getElementById('exam-max-score-input').value;
            const studentScore = document.getElementById('exam-student-score-input').value;
            const perc = document.getElementById('exam-perc-badge').innerText;
            const notes = document.getElementById('exam-final-notes').value.trim();

            if (!std || !title) return showToast(currentLang === 'ar' ? 'يرجى تحديد الطالب والاختبار أولاً!' : 'Please select student and exam title!', 'warning');

            const isStuEn = (getStudentPreferredLang(std) === 'en');

            try {
                await supabaseClient.from('exam_grades').insert([{ exam_title: title, student_id: stdId, score: parseFloat(studentScore), max_score: parseFloat(maxScore), percentage: perc, teacher_notes: notes }]);
                await supabaseClient.from('student_notifications').insert([{
                    student_id: stdId, target: std.name, type: 'success',
                    title: isStuEn ? `🏆 Exam Result: ${title}` : `🏆 نتيجة اختبار: ${title}`,
                    body: isStuEn
                        ? `Congratulations! You scored (${studentScore} / ${maxScore}) [${perc}]. ${notes}`
                        : `مبارك! حصلت على درجة (${studentScore} من ${maxScore}) بنسبة [${perc}]. ${notes}`
                }]);

                if (document.getElementById('autopilot-on-report-cb')?.checked !== false && typeof sendSilentCloudWhatsApp === 'function') {
                    const waText = isStuEn
                        ? `🕌 *Safwat Al-Huffaz Academy*\n🏆 *Official Exam Result: ${title}*\n👤 *Student:* ${std.name}\n🎯 *Score:* ${studentScore} / ${maxScore} (${perc})\n💬 *Teacher Notes:* ${notes || 'Excellent performance, keep it up!'}`
                        : `🕌 *أكاديمية صفوة الحفاظ*\n🏆 *نتيجة اختبار: ${title}*\n👤 *الطالب:* ${std.name}\n🎯 *الدرجة:* ${studentScore} / ${maxScore} (${perc})\n💬 *ملاحظات المعلم:* ${notes || 'ممتاز وبارك الله فيك!'}`;
                    sendSilentCloudWhatsApp(std, waText);
                }

                showToast(currentLang === 'ar' ? `✅ تم رصد الدرجة وإرسالها للطالب (${std.name}) بلغته!` : `✅ Exam score saved & sent to (${std.name})!`, 'success');
                renderSentExamsArchive();
            } catch(e) { showToast('❌ ' + e.message, 'error'); }
        };

        window.renderSentExamsArchive = async function() {
            const container = document.getElementById('sent-exams-archive-container');
            if (!container || !currentTeacherId) return;
            try {
                const [examsRes, gradesRes] = await Promise.all([
                    supabaseClient.from('exams').select('*').eq('teacher_id', currentTeacherId).order('created_at', { ascending: false }),
                    supabaseClient.from('exam_grades').select('*')
                ]);
                const exams = examsRes.data || [];
                const allGrades = gradesRes.data || [];

                container.innerHTML = exams.map(ex => {
                    const targets = (ex.target_students && ex.target_students.length > 0) ? ex.target_students : dbStudents.map(s => s.name);
                    const badges = targets.map(stuName => {
                        const stdObj = dbStudents.find(s => s.name === stuName);
                        const foundRow = stdObj ? allGrades.find(g => String(g.student_id) === String(stdObj.id) && g.exam_title === ex.title) : null;
                        return foundRow
                            ? `<div class="flex justify-between bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl text-xs"><b>✅ ${stuName}</b><span class="font-mono font-black text-emerald-800">${foundRow.score}/${foundRow.max_score}</span></div>`
                            : `<div class="flex justify-between bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl text-xs"><span>⏳ ${stuName}</span><button onclick="quickSelectExamForGrading('${stdObj?.id || ''}', '${ex.title.replace(/'/g, "\\'")}', '${ex.expiry_date}')" class="bg-slate-800 text-white text-[10px] px-2 py-0.5 rounded cursor-pointer">${currentLang === 'ar' ? 'رصد' : 'Grade'}</button></div>`;
                    }).join('');
                    return `<div class="p-4 rounded-2xl border bg-slate-50/50 space-y-3"><div class="flex justify-between border-b pb-2"><h4 class="font-black text-sm">📝 ${ex.title}</h4><span class="text-xs text-rose-600 font-mono">⏰ ${ex.expiry_date || ''}</span></div><div class="grid grid-cols-1 sm:grid-cols-3 gap-2">${badges}</div></div>`;
                }).join('') || `<p class="text-center text-xs text-slate-400 py-6">${currentLang === 'ar' ? 'لا توجد اختبارات مرسلة بعد.' : 'No sent exams yet.'}</p>`;
            } catch (e) {}
        };

        window.quickSelectExamForGrading = function(studentId, examTitle, expiryDate) {
            if (studentId) document.getElementById('exam-student-select').value = studentId;
            document.getElementById('exam-title-input').value = examTitle;
            checkExamDeadlineLock(expiryDate || '2000-01-01', true);
            document.getElementById('exam-grading-card-section')?.scrollIntoView({ behavior: 'smooth' });
        };

        // ================= 🎙️ معمل الصوتيات المطور (مرتب أبجدياً + ينقص الإشعار ويمسح التسجيل عند التشغيل) =================
        window.refreshAudioBadgeSilently = async function() {
            if (!currentTeacherId) return;
            try {
                const { data } = await supabaseClient.from('audio_assignments').select('id, status').eq('teacher_id', currentTeacherId).eq('status', 'pending');
                let count = data ? data.length : 0;
                /* [Safwat AudioFix] نعد كمان التسجيلات اللي teacher_id فيها فاضي */
                try {
                    const sids = (window.dbStudents || dbStudents || []).map(x => x.id).filter(Boolean);
                    if (sids.length) {
                        const r2 = await supabaseClient.from('audio_assignments').select('id').in('student_id', sids.slice(0, 200)).eq('status', 'pending');
                        if (!r2.error && r2.data) count = Math.max(count, r2.data.length);
                    }
                } catch (e2) {}
                const navBadge = document.getElementById('audio-nav-badge');
                if (navBadge) {
                    navBadge.innerText = count;
                    navBadge.classList.toggle('hidden', count === 0);
                }
            } catch (e) {}
        };

        window.fetchPendingAudioAssignments = async function() {
            const foldersGrid = document.getElementById('audio-students-folders-grid');
            if (!foldersGrid || !currentTeacherId) return;
            const isAr = (currentLang === 'ar');

            try {
                /* [Safwat AudioFix] بنجيب التسجيلات بكل الطرق: teacher_id + student_id + التخزين نفسه */
                cachedAudioSubmissions = await window.safwatLoadAudioRows();
                const pendingList = cachedAudioSubmissions.filter(a => a.status === 'pending');

                const navBadge = document.getElementById('audio-nav-badge');
                const totalPill = document.getElementById('audio-total-pending-pill');
                if (navBadge) { navBadge.innerText = pendingList.length; navBadge.classList.toggle('hidden', pendingList.length === 0); }
                if (totalPill) totalPill.innerText = isAr ? `🔔 ${pendingList.length} تسجيل جديد بانتظار التقييم` : `🔔 ${pendingList.length} New Pending Audio`;

                const sortedStudents = sortStudentsAlphabetically([...dbStudents]);
                const studentsWithCounts = sortedStudents.map(std => {
                    const stuRecs = cachedAudioSubmissions.filter(a => String(a.student_id) === String(std.id));
                    const pendingCount = stuRecs.filter(a => a.status === 'pending').length;
                    return { std, totalCount: stuRecs.length, pendingCount };
                }).sort((a, b) => b.pendingCount - a.pendingCount);

                foldersGrid.innerHTML = studentsWithCounts.map(item => {
                    const s = item.std;
                    const hasNew = item.pendingCount > 0;
                    return `
                        <div onclick="openStudentAudioFolder('${s.id}')" class="p-4 rounded-2xl ${hasNew ? 'bg-rose-50 border-2 border-rose-400' : 'bg-slate-50 border border-slate-200'} cursor-pointer hover-lift flex items-center justify-between relative">
                            ${hasNew ? `<span id="stu-audio-badge-${s.id}" class="absolute -top-2 -left-2 bg-rose-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full animate-bounce">🔔 ${item.pendingCount} ${isAr ? 'جديد' : 'New'}</span>` : ''}
                            <div class="flex items-center gap-3 overflow-hidden">
                                <img src="${safeUrl(s.avatar_url || 'https://ui-avatars.com/api/?name='+encodeURIComponent(s.name), '#', true)}" class="w-11 h-11 rounded-2xl object-cover border border-purple-300 shrink-0">
                                <div class="truncate">
                                    <h5 class="font-black text-xs sm:text-sm truncate">${s.name}</h5>
                                    <p class="text-[10px] text-slate-500 font-bold mt-0.5">🎙️ ${isAr ? 'التسجيلات:' : 'Recordings:'} <b class="font-mono">${item.totalCount}</b></p>
                                </div>
                            </div>
                            <span class="text-lg">📂</span>
                        </div>`;
                }).join('');

                if (selectedAudioStudentId) openStudentAudioFolder(selectedAudioStudentId);
                else if (studentsWithCounts.length > 0 && studentsWithCounts[0].totalCount > 0) openStudentAudioFolder(studentsWithCounts[0].std.id);
            } catch (err) {}
        };

        window.openStudentAudioFolder = function(studentId) {
            selectedAudioStudentId = studentId;
            const container = document.getElementById('pending-audio-container');
            if (!container) return;
            const isAr = (currentLang === 'ar');

            const studentObj = dbStudents.find(s => String(s.id) === String(studentId));
            const studentName = studentObj ? studentObj.name : (isAr ? 'الطالب' : 'Student');
            const studentRecs = cachedAudioSubmissions.filter(a => String(a.student_id) === String(studentId));

            if (studentRecs.length === 0) {
                container.innerHTML = `<div class="text-center py-12 bg-white rounded-2xl border border-purple-100"><span class="text-4xl">📭</span><h4 class="font-black text-slate-800 text-sm mt-3">${isAr ? `لا توجد تسجيلات صوتية مرسلة من الطالب (${studentName})` : `No audio recordings from (${studentName})`}</h4></div>`;
                return;
            }

            container.innerHTML = `
                <h4 class="font-black text-purple-950 text-base mb-4 pb-2 border-b border-purple-200">🎧 ${isAr ? `سجل التلاوات الصوتية للطالب: ${studentName}` : `Audio Recitations for: ${studentName}`}</h4>
                <div class="space-y-4">
                    ${studentRecs.map((assignment, idx) => {
                        const isPending = assignment.status === 'pending';
                        const safeStuName = (studentName || '').replace(/'/g, "\\'");
                        return `
                            <div class="bg-white p-5 rounded-2xl border-2 ${isPending ? 'border-rose-400 shadow-md' : 'border-purple-100'} transition" id="audio-card-${assignment.id}">
                                <div class="flex justify-between items-center mb-3">
                                    <span class="font-black text-xs sm:text-sm text-slate-800">#${studentRecs.length - idx} — ${assignment.title || assignment.surah_name || (isAr ? 'تلاوة صوتية مرسلة' : 'Audio Recitation')}</span>
                                    <span id="audio-status-pill-${assignment.id}" class="${isPending ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'} text-[10px] font-black px-3 py-1 rounded-full">${isPending ? (isAr ? '🔔 جديد - اضغط للاستماع' : '🔔 New - Play to review') : (isAr ? '✔️ تمت المراجعة' : '✔️ Reviewed')}</span>
                                </div>
                                <p class="text-[10px] sm:text-[11px] text-slate-500 font-bold mb-2" dir="rtl">\u{1F4C5} ${window.safwatFormatRecordingDate(assignment)}</p>
                                <audio controls onplay="onAudioPlayedByTeacher('${assignment.id}', '${assignment.student_id}', '${assignment.audio_url}')" class="w-full h-10 mb-3 rounded-full outline-none" src="${safeUrl(assignment.audio_url, '#', true)}"></audio>
                                <div class="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
                                    <div class="flex items-center gap-1 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-xl">
                                        <span>⭐</span>
                                        <input type="number" id="stars-${assignment.id}" value="3" min="1" max="5" class="w-12 text-center font-mono font-black text-xs bg-transparent outline-none">
                                    </div>
                                    <input type="text" id="notes-${assignment.id}" placeholder="${isAr ? 'اكتب ملاحظات التجويد والتصويب للطالب...' : 'Write Tajweed feedback...'}" class="flex-1 min-w-[200px] p-2.5 border border-purple-200 rounded-xl text-xs font-bold bg-slate-50 outline-none">
                                    <button onclick="submitAudioEvaluationAndPurge('${assignment.id}', '${assignment.student_id}', '${safeStuName}', ${studentObj?.stars_balance || 0}, '${assignment.audio_url}')" class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-black cursor-pointer">${isAr ? 'اعتماد التقييم وحذف التسجيل ✔️' : 'Approve Grade & Delete Audio ✔️'}</button>
                                </div>
                            </div>`;
                    }).join('')}
                </div>`;
        };

        window.onAudioPlayedByTeacher = async function(assignmentId, studentId, audioUrl) {
            const item = cachedAudioSubmissions.find(a => String(a.id) === String(assignmentId));
            if (item && item.status === 'pending') {
                item.status = 'reviewed';
                const remainingPending = cachedAudioSubmissions.filter(a => a.status === 'pending').length;

                const navBadge = document.getElementById('audio-nav-badge');
                const totalPill = document.getElementById('audio-total-pending-pill');
                if (navBadge) { navBadge.innerText = remainingPending; navBadge.classList.toggle('hidden', remainingPending === 0); }
                if (totalPill) totalPill.innerText = currentLang === 'ar' ? `🔔 ${remainingPending} تسجيل جديد بانتظار التقييم` : `🔔 ${remainingPending} New Pending Audio`;

                const statusPill = document.getElementById(`audio-status-pill-${assignmentId}`);
                if (statusPill) {
                    statusPill.className = 'bg-emerald-100 text-emerald-800 text-[10px] font-black px-3 py-1 rounded-full';
                    statusPill.innerText = currentLang === 'ar' ? '🎧 جاري الاستماع (تم خصم الإشعار)' : '🎧 Playing (Badge Updated)';
                }

                const stuPending = cachedAudioSubmissions.filter(a => String(a.student_id) === String(studentId) && a.status === 'pending').length;
                const stuBadge = document.getElementById(`stu-audio-badge-${studentId}`);
                if (stuBadge) {
                    if (stuPending > 0) stuBadge.innerText = `🔔 ${stuPending}`;
                    else stuBadge.remove();
                }

                try { await supabaseClient.from('audio_assignments').update({ status: 'reviewed' }).eq('id', assignmentId); } catch(e) {}
            }
        };

        window.submitAudioEvaluationAndPurge = async function(assignmentId, studentId, studentName, currentStars, audioUrl) {
            const notesInput = document.getElementById(`notes-${assignmentId}`)?.value.trim() || '';
            const starsInput = Math.min(5, Math.max(1, parseInt(document.getElementById(`stars-${assignmentId}`)?.value) || 3));
            const stdObj = dbStudents.find(s => String(s.id) === String(studentId));
            const isStuEn = (getStudentPreferredLang(stdObj) === 'en');

            try {
                await supabaseClient.from('students').update({ stars_balance: (currentStars || 0) + starsInput }).eq('id', studentId);
                await supabaseClient.from('student_notifications').insert([{
                    target: studentName, type: 'success',
                    title: isStuEn ? `⭐ Audio Recitation Graded (+${starsInput} Stars)` : `⭐ تقييم واجب التلاوة الصوتية (+${starsInput} نجوم)`,
                    body: isStuEn
                        ? `Your teacher listened to your recitation and awarded you (+${starsInput}) stars! Notes: ${notesInput || 'Well done, Mashallah!'}`
                        : `استمع المعلم لتلاوتك ومنحك (${starsInput}) نجوم! ملاحظات المعلم: ${notesInput || 'أحسنت وبارك الله فيك'}`
                }]);

                if (stdObj && typeof sendSilentCloudWhatsApp === 'function') {
                    const waText = isStuEn
                        ? `🕌 *Safwat Al-Huffaz Academy*\n🎙️ *Audio Recitation Evaluation for (${studentName})*\n⭐ *Stars Awarded:* +${starsInput}\n💬 *Teacher Feedback:* ${notesInput || 'Blessed recitation, Mashallah!'}`
                        : `🕌 *أكاديمية صفوة الحفاظ*\n🎙️ *تقييم التلاوة الصوتية للطالب (${studentName})*\n⭐ *النجوم الممنوحة:* +${starsInput}\n💬 *ملاحظات المعلم:* ${notesInput || 'تلاوة طيبة ومباركة!'}`;
                    sendSilentCloudWhatsApp(stdObj, waText);
                }

                if (audioUrl) {
                    try {
                        const _cleanUrl = String(audioUrl).split('?')[0];
                        const fileName = decodeURIComponent(_cleanUrl.substring(_cleanUrl.lastIndexOf('/') + 1));
                        await supabaseClient.storage.from('audio_assignments').remove([fileName]);
                    } catch(e) {}
                }
                /* [Safwat AudioFix] الصفوف اللي جاية من التخزين ملهاش id في الداتابيز */
                if (String(assignmentId).indexOf('storage:') !== 0) {
                    await supabaseClient.from('audio_assignments').delete().eq('id', assignmentId);
                }
                showToast(currentLang === 'ar' ? '✅ تم اعتماد التقييم وحذف التسجيل وإشعار الطالب بلغته!' : '✅ Evaluation saved & audio purged!', 'success');
                fetchPendingAudioAssignments();
            } catch (err) { showToast('❌ ' + err.message, 'error'); }
        };
        // ================= 📜 محرك موسوعة الأحاديث النبوية المرقمة والتكليفات =================
        window.loadHadithBankData = async function() {
            let stored = JSON.parse(localStorage.getItem('Safwat_Academy_Hadith_Bank') || 'null');
            try {
                const { data } = await supabaseClient.from('hadith_bank').select('*').order('number', { ascending: true });
                if (data && data.length > 0) {
                    stored = data;
                    localStorage.setItem('Safwat_Academy_Hadith_Bank', JSON.stringify(stored));
                }
            } catch (e) {}

            if (!stored || !Array.isArray(stored) || stored.length === 0) {
                stored = [...defaultHadithBank];
                localStorage.setItem('Safwat_Academy_Hadith_Bank', JSON.stringify(stored));
            }
            cachedHadithBank = stored;
            populateHadithReportDropdowns();
            renderHadithBankGrid();
        };

        window.filterHadithBank = function(flt) {
            currentHadithFilter = flt;
            ['all', 'kids', 'adults'].forEach(k => {
                const btn = document.getElementById(`had-flt-${k}`);
                if (btn) {
                    btn.className = (k === flt)
                        ? "px-4 py-2 rounded-lg text-xs font-black bg-amber-900 text-white cursor-pointer"
                        : "px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-white cursor-pointer";
                }
            });
            renderHadithBankGrid();
        };

        window.renderHadithBankGrid = function() {
            const grid = document.getElementById('hadith-bank-grid');
            if (!grid) return;
            const isAr = (currentLang === 'ar');
            const q = (document.getElementById('hadith-search-input')?.value || '').trim().toLowerCase();

            const filtered = cachedHadithBank.filter(h => {
                if (currentHadithFilter !== 'all' && h.category !== currentHadithFilter) return false;
                if (q) {
                    const matchNum = String(h.number) === q || `#${h.number}` === q;
                    const matchTxt = String(h.title || '').toLowerCase().includes(q) || String(h.text_ar || '').toLowerCase().includes(q) || String(h.text_en || '').toLowerCase().includes(q);
                    return matchNum || matchTxt;
                }
                return true;
            }).sort((a, b) => a.category.localeCompare(b.category) || parseInt(a.number) - parseInt(b.number));

            const badge = document.getElementById('hadith-count-badge');
            if (badge) badge.innerText = isAr ? `${filtered.length} حديث مرقّم` : `${filtered.length} Hadiths`;

            if (filtered.length === 0) {
                grid.innerHTML = `<p class="col-span-full text-center py-10 text-slate-400 font-bold">${isAr ? 'لا توجد أحاديث مطابقة للبحث.' : 'No matching Hadiths found.'}</p>`;
                return;
            }

            grid.innerHTML = filtered.map(h => {
                const isKids = h.category === 'kids';
                const catBadge = isKids
                    ? `<span class="bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-black px-2.5 py-0.5 rounded-full">🌱 ${isAr ? 'أطفال (Kids)' : 'Kids'}</span>`
                    : `<span class="bg-indigo-100 text-indigo-900 border border-indigo-300 text-[10px] font-black px-2.5 py-0.5 rounded-full">🌳 ${isAr ? 'كبار (Adults)' : 'Adults'}</span>`;

                return `
                    <div class="bg-amber-50/40 rounded-3xl border-2 border-amber-200/80 p-5 shadow-xs flex flex-col justify-between space-y-3 hover-lift">
                        <div class="space-y-2">
                            <div class="flex items-center justify-between border-b border-amber-200/60 pb-2.5">
                                <div class="flex items-center gap-2">
                                    <span class="w-9 h-9 rounded-xl bg-amber-900 text-amber-300 font-mono font-black text-sm flex items-center justify-center shadow-sm">#${h.number}</span>
                                    <div>
                                        <h4 class="font-black text-slate-900 text-xs sm:text-sm">${h.title}</h4>
                                        ${catBadge}
                                    </div>
                                </div>
                                <div class="flex items-center gap-1">
                                    <button type="button" onclick="openAddHadithModal('${h.id}')" class="p-1.5 bg-white hover:bg-amber-100 text-amber-800 rounded-lg border border-amber-200 text-xs cursor-pointer" title="Edit">✏️</button>
                                    <button type="button" onclick="deleteHadithFromBank('${h.id}')" class="p-1.5 bg-white hover:bg-rose-100 text-rose-600 rounded-lg border border-rose-200 text-xs cursor-pointer" title="Delete">🗑️</button>
                                </div>
                            </div>
                            <p class="text-sm font-bold text-emerald-950 bg-white p-3 rounded-2xl border border-amber-100 leading-relaxed" style="font-family: 'Amiri', serif;" dir="rtl">${h.text_ar}</p>
                            <p class="text-xs font-bold text-blue-950 bg-blue-50/60 p-3 rounded-2xl border border-blue-200 leading-relaxed" dir="ltr">${h.text_en}</p>
                        </div>

                        <div class="grid grid-cols-3 gap-2 pt-2 border-t border-amber-200/50">
                            <button type="button" onclick="quickAssignHadithToReport('${h.category}', ${h.number}, 'current')" class="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black py-2 px-2 rounded-xl cursor-pointer transition">
                                ✅ ${isAr ? 'تسميع بالحصة' : 'Set as Recited'}
                            </button>
                            <button type="button" onclick="quickAssignHadithToReport('${h.category}', ${h.number}, 'next')" class="bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-black py-2 px-2 rounded-xl cursor-pointer transition">
                                🎯 ${isAr ? 'تكليف للقادم' : 'Assign Next HW'}
                            </button>
                            <button type="button" onclick="sendSingleHadithToStudentWhatsApp('${h.id}')" class="bg-slate-900 hover:bg-slate-800 text-amber-300 text-[10px] font-black py-2 px-2 rounded-xl cursor-pointer transition">
                                📲 ${isAr ? 'إرسال لطالب' : 'Send to Student'}
                            </button>
                        </div>
                    </div>`;
            }).join('');
        };

        window.suggestNextHadithNumber = function() {
            const cat = document.getElementById('hadith-modal-category')?.value || 'kids';
            const sameCat = cachedHadithBank.filter(h => h.category === cat);
            const maxNum = sameCat.reduce((max, h) => Math.max(max, parseInt(h.number) || 0), 0);
            const numInput = document.getElementById('hadith-modal-number');
            if (numInput) numInput.value = maxNum + 1;
        };

        let editingHadithId = null;
        window.openAddHadithModal = function(editId = null) {
            editingHadithId = editId;
            const modal = document.getElementById('add-hadith-modal');
            if (!modal) return;

            if (editId) {
                const found = cachedHadithBank.find(h => String(h.id) === String(editId));
                if (found) {
                    document.getElementById('hadith-modal-category').value = found.category;
                    document.getElementById('hadith-modal-number').value = found.number;
                    document.getElementById('hadith-modal-title').value = found.title;
                    document.getElementById('hadith-modal-ar').value = found.text_ar;
                    document.getElementById('hadith-modal-en').value = found.text_en;
                }
            } else {
                document.getElementById('hadith-modal-title').value = '';
                document.getElementById('hadith-modal-ar').value = '';
                document.getElementById('hadith-modal-en').value = '';
                suggestNextHadithNumber();
            }
            modal.classList.remove('hidden');
        };

        window.submitNewHadithToBank = async function(e) {
            e.preventDefault();
            const category = document.getElementById('hadith-modal-category').value;
            const number = parseInt(document.getElementById('hadith-modal-number').value) || 1;
            const title = document.getElementById('hadith-modal-title').value.trim();
            const text_ar = document.getElementById('hadith-modal-ar').value.trim();
            const text_en = document.getElementById('hadith-modal-en').value.trim();

            const hadithObj = {
                id: editingHadithId || `had_${category}_${number}_${Date.now()}`,
                category,
                number,
                title,
                text_ar,
                text_en
            };

            if (editingHadithId) {
                const idx = cachedHadithBank.findIndex(h => String(h.id) === String(editingHadithId));
                if (idx !== -1) cachedHadithBank[idx] = hadithObj;
            } else {
                const existingIdx = cachedHadithBank.findIndex(h => h.category === category && parseInt(h.number) === number);
                if (existingIdx !== -1) cachedHadithBank[existingIdx] = hadithObj;
                else cachedHadithBank.push(hadithObj);
            }

            localStorage.setItem('Safwat_Academy_Hadith_Bank', JSON.stringify(cachedHadithBank));
            try { await supabaseClient.from('hadith_bank').upsert(hadithObj); } catch (err) {}

            document.getElementById('add-hadith-modal').classList.add('hidden');
            populateHadithReportDropdowns();
            renderHadithBankGrid();
            showToast(currentLang === 'ar' ? `✅ تم حفظ الحديث رقم (#${number}) وربطه بالتقارير بنجاح!` : `✅ Hadith (#${number}) saved & linked!`, 'success');
        };

        window.deleteHadithFromBank = async function(id) {
            if (!confirm(currentLang === 'ar' ? 'هل تريد حذف هذا الحديث من الموسوعة؟' : 'Delete this Hadith from bank?')) return;
            cachedHadithBank = cachedHadithBank.filter(h => String(h.id) !== String(id));
            localStorage.setItem('Safwat_Academy_Hadith_Bank', JSON.stringify(cachedHadithBank));
            try { await supabaseClient.from('hadith_bank').delete().eq('id', id); } catch (e) {}
            populateHadithReportDropdowns();
            renderHadithBankGrid();
        };

        window.quickAssignHadithToReport = function(category, number, mode = 'next') {
            switchTab('reports');
            toggleReportMode('daily');
            if (mode === 'current') {
                const cb = document.getElementById('enable-hadith-track');
                if (cb) cb.checked = true;
                document.getElementById('hadith-track-body')?.classList.remove('hidden');
                document.getElementById('hadith-category-select').value = category;
                populateHadithReportDropdowns();
                document.getElementById('hadith-number-input').value = number;
                previewSelectedHadithInReport('current');
            } else {
                const cb = document.getElementById('enable-hadith-next');
                if (cb) cb.checked = true;
                document.getElementById('hadith-next-body')?.classList.remove('hidden');
                document.getElementById('hadith-next-category-select').value = category;
                populateHadithReportDropdowns();
                document.getElementById('hadith-next-number-input').value = number;
                previewSelectedHadithInReport('next');
            }
            showToast(currentLang === 'ar' ? `📜 تم إدراج الحديث رقم (#${number}) في التقرير!` : `📜 Hadith (#${number}) assigned in report!`, 'success');
        };

        window.sendSingleHadithToStudentWhatsApp = function(hadithId) {
            const h = cachedHadithBank.find(x => String(x.id) === String(hadithId));
            if (!h) return;
            const stdId = document.getElementById('form-student-select')?.value || (dbStudents[0]?.id);
            const std = dbStudents.find(s => String(s.id) === String(stdId)) || dbStudents[0];
            if (!std) return showToast(currentLang === 'ar' ? 'لا يوجد طالب محدد' : 'No student selected', 'warning');

            const isStuEn = (getStudentPreferredLang(std) === 'en');
            const msg = isStuEn
                ? `🕌 *Safwat Al-Huffaz Academy*\n📜 *Prophetic Hadith Assignment (#${h.number})*\n👤 *Student:* ${std.name}\n📌 *Topic:* ${h.title}\n\n🇸🇦 *Arabic Text:*\n${h.text_ar}\n\n🇬🇧 *English Meaning:*\n${h.text_en}`
                : `🕌 *أكاديمية صفوة الحفاظ للقرآن الكريم*\n📜 *تكليف حفظ الحديث النبوي الشريف رقم (#${h.number})*\n👤 *الطالب البطل:* ${std.name}\n📌 *الموضوع:* ${h.title}\n\n✨ *نص الحديث الشريف:*\n${h.text_ar}\n\n🇬🇧 *English Translation:*\n${h.text_en}`;

            dispatchMessageViaFreeWhatsAppGatewayOrDirect(std, msg);
        };

        // ================= 🌐 مولد التقارير الشامل حسب لغة كل طالب تلقائياً (`is_arab`) =================
        window.getStudentPreferredLang = function(studentObj) {
            if (!studentObj) return currentLang || 'ar';
            if (studentObj.is_arab === false || String(studentObj.is_arab) === 'false') return 'en';
            return 'ar';
        };

        function formatRatingForStudentLang(rawRating, isStuEn) {
            if (!rawRating) return isStuEn ? 'Excellent' : 'ممتاز';
            const parts = String(rawRating).split('/');
            if (parts.length > 1) return isStuEn ? parts[1].trim() : parts[0].trim();
            return rawRating;
        }

        window.buildFullStudentReportText = function(std, reportData, dateStr) {
            const isStuEn = (getStudentPreferredLang(std) === 'en');
            const getSName = (id) => {
                const s = quranSurahs.find(x => parseInt(x.id) === parseInt(id));
                return s ? (isStuEn ? s.en : s.ar) : id;
            };

            let lines = [];
            if (isStuEn) {
                lines.push(`🕌 *Safwat Al-Huffaz Academy*`);
                lines.push(`📋 *Official Session Progress Report (#${reportData.session || 1})*`);
                lines.push(`━━━━━━━━━━━━━━━━━━`);
                lines.push(`👤 *Student:* ${std.name}`);
                lines.push(`📅 *Date:* ${dateStr} | ⏱️ *Duration:* ${reportData.duration || '60 mins'}`);
                lines.push(`━━━━━━━━━━━━━━━━━━`);

                if (reportData.track === 'arabic' && reportData.arabic) {
                    const a = reportData.arabic;
                    const unitObj = (arabicLessons[a.level || "1"] || []).find(u => String(u.id) === String(a.unitId));
                    lines.push(`📚 *Track:* Arabic Between Your Hands (Level ${a.level || 1})`);
                    lines.push(`📖 *Lesson:* ${unitObj ? unitObj.en : 'Unit ' + a.unitId}`);
                    lines.push(`⭐ *Evaluation:* ${formatRatingForStudentLang(a.rt, true)}`);
                    if (a.next) lines.push(`🎯 *Next Homework:* ${a.next}`);
                    if (a.notes) lines.push(`💬 *Teacher Notes:*\n${a.notes}`);
                } else if (reportData.quran) {
                    const q = reportData.quran;
                    if (q.new && q.new.sF) {
                        lines.push(`🟢 *New Memorization:* Surah ${getSName(q.new.sF)} (${q.new.aF}) to Surah ${getSName(q.new.sT)} (${q.new.aT}) — *Grade:* [${formatRatingForStudentLang(q.new.rt, true)}]`);
                    }
                    if (q.rec && q.rec.sF) {
                        lines.push(`🔵 *Recent Revision:* Surah ${getSName(q.rec.sF)} (${q.rec.aF}) to Surah ${getSName(q.rec.sT)} (${q.rec.aT}) — *Grade:* [${formatRatingForStudentLang(q.rec.rt, true)}]`);
                    }
                    if (q.dis && q.dis.sF) {
                        lines.push(`🟡 *Distant Revision:* Surah ${getSName(q.dis.sF)} (${q.dis.aF}) to Surah ${getSName(q.dis.sT)} (${q.dis.aT}) — *Grade:* [${formatRatingForStudentLang(q.dis.rt, true)}]`);
                    }
                    if (q.matn && q.matn.name) {
                        const mObj = tajweedMutoonDB.find(m => m.name === q.matn.name || m.nameEn === q.matn.name);
                        lines.push(`🟣 *Tajweed Matn:* ${mObj ? mObj.nameEn : q.matn.name} (Lines ${q.matn.from} to ${q.matn.to}) — [${formatRatingForStudentLang(q.matn.rating, true)}]`);
                    }
                    if (q.hadith && q.hadith.num) {
                        const hObj = getHadithObjectByCatAndNum(q.hadith.cat, q.hadith.num);
                        lines.push(`📜 *Hadith Recited Today:* Hadith #${q.hadith.num} (${q.hadith.cat === 'kids' ? 'Kids' : 'Adults'})${hObj ? ' — ' + hObj.text_en : ''}`);
                    }

                    lines.push(`━━━━━━━━━━━━━━━━━━`);
                    lines.push(`🎯 *Next Session Homework Assignment:*`);
                    if (q.next_new && q.next_new.sF) {
                        lines.push(`• *Next New Hifz:* Surah ${getSName(q.next_new.sF)} (${q.next_new.aF}) to Surah ${getSName(q.next_new.sT)} (${q.next_new.aT})`);
                    }
                    if (q.next_rec && q.next_rec.sF) {
                        lines.push(`• *Next Recent Revision:* Surah ${getSName(q.next_rec.sF)} (${q.next_rec.aF}) to Surah ${getSName(q.next_rec.sT)} (${q.next_rec.aT})`);
                    }
                    if (q.next_dis && q.next_dis.sF) {
                        lines.push(`• *Next Distant Revision:* Surah ${getSName(q.next_dis.sF)} (${q.next_dis.aF}) to Surah ${getSName(q.next_dis.sT)} (${q.next_dis.aT})`);
                    }
                    if (q.next_matn && q.next_matn.name) {
                        const mObj = tajweedMutoonDB.find(m => m.name === q.next_matn.name || m.nameEn === q.next_matn.name);
                        lines.push(`• *Next Matn:* ${mObj ? mObj.nameEn : q.next_matn.name} (Lines ${q.next_matn.from} to ${q.next_matn.to})`);
                    }
                    if (q.next_hadith && q.next_hadith.num) {
                        const nhObj = getHadithObjectByCatAndNum(q.next_hadith.cat, q.next_hadith.num);
                        lines.push(`• *Next Hadith Assignment (#${q.next_hadith.num}):*\n${nhObj ? nhObj.text_ar + '\n' + nhObj.text_en : 'Hadith #' + q.next_hadith.num}`);
                    }
                    if (q.notes) {
                        lines.push(`━━━━━━━━━━━━━━━━━━`);
                        lines.push(`💬 *Teacher Notes & Corrections:*\n${q.notes}`);
                    }
                }
                if (reportData.teacher_voice_url) {
                    lines.push(`🎙️ *Teacher Voice Note:* ${reportData.teacher_voice_url}`);
                }
                lines.push(`━━━━━━━━━━━━━━━━━━`);
                lines.push(`✨ *May Allah bless your efforts in learning the Book of Allah!*`);
            } else {
                lines.push(`🕌 *أكاديمية صفوة الحفاظ للقرآن الكريم واللغات*`);
                lines.push(`📋 *تقرير متابعة الحلقة رقم (${reportData.session || 1})*`);
                lines.push(`━━━━━━━━━━━━━━━━━━`);
                lines.push(`👤 *الطالب البطل:* ${std.name}`);
                lines.push(`📅 *التاريخ:* ${dateStr} | ⏱️ *مدة الحلقة:* ${reportData.duration || '60 دقيقة'}`);
                lines.push(`━━━━━━━━━━━━━━━━━━`);

                if (reportData.track === 'arabic' && reportData.arabic) {
                    const a = reportData.arabic;
                    const unitObj = (arabicLessons[a.level || "1"] || []).find(u => String(u.id) === String(a.unitId));
                    lines.push(`📚 *المسار:* العربية بين يديك (المستوى ${a.level || 1})`);
                    lines.push(`📖 *الوحدة والدرس:* ${unitObj ? unitObj.ar : 'الوحدة ' + a.unitId}`);
                    lines.push(`⭐ *التقييم العام:* ${formatRatingForStudentLang(a.rt, false)}`);
                    if (a.next) lines.push(`🎯 *الواجب القادم:* ${a.next}`);
                    if (a.notes) lines.push(`💬 *ملاحظات المعلم:*\n${a.notes}`);
                } else if (reportData.quran) {
                    const q = reportData.quran;
                    if (q.new && q.new.sF) {
                        lines.push(`🟢 *الحفظ الجديد:* من سورة ${getSName(q.new.sF)} (${q.new.aF}) إلى سورة ${getSName(q.new.sT)} (${q.new.aT}) — التقييم: [${formatRatingForStudentLang(q.new.rt, false)}]`);
                    }
                    if (q.rec && q.rec.sF) {
                        lines.push(`🔵 *المراجعة القريبة:* من سورة ${getSName(q.rec.sF)} (${q.rec.aF}) إلى سورة ${getSName(q.rec.sT)} (${q.rec.aT}) — التقييم: [${formatRatingForStudentLang(q.rec.rt, false)}]`);
                    }
                    if (q.dis && q.dis.sF) {
                        lines.push(`🟡 *المراجعة البعيدة:* من سورة ${getSName(q.dis.sF)} (${q.dis.aF}) إلى سورة ${getSName(q.dis.sT)} (${q.dis.aT}) — التقييم: [${formatRatingForStudentLang(q.dis.rt, false)}]`);
                    }
                    if (q.matn && q.matn.name) {
                        lines.push(`🟣 *متن التجويد:* ${q.matn.name} (من البيت ${q.matn.from} إلى ${q.matn.to}) — [${formatRatingForStudentLang(q.matn.rating, false)}]`);
                    }
                    if (q.hadith && q.hadith.num) {
                        const hObj = getHadithObjectByCatAndNum(q.hadith.cat, q.hadith.num);
                        lines.push(`📜 *تسميع الحديث الشريف:* حديث رقم (#${q.hadith.num})${hObj ? ' — ' + hObj.text_ar : ''}`);
                    }

                    lines.push(`━━━━━━━━━━━━━━━━━━`);
                    lines.push(`🎯 *تكليف وواجب الحلقة القادمة:*`);
                    if (q.next_new && q.next_new.sF) {
                        lines.push(`• *الجديد للقادم:* من سورة ${getSName(q.next_new.sF)} (${q.next_new.aF}) إلى سورة ${getSName(q.next_new.sT)} (${q.next_new.aT})`);
                    }
                    if (q.next_rec && q.next_rec.sF) {
                        lines.push(`• *المراجعة القريبة للقادم:* من سورة ${getSName(q.next_rec.sF)} (${q.next_rec.aF}) إلى سورة ${getSName(q.next_rec.sT)} (${q.next_rec.aT})`);
                    }
                    if (q.next_dis && q.next_dis.sF) {
                        lines.push(`• *المراجعة البعيدة للقادم:* من سورة ${getSName(q.next_dis.sF)} (${q.next_dis.aF}) إلى سورة ${getSName(q.next_dis.sT)} (${q.next_dis.aT})`);
                    }
                    if (q.next_matn && q.next_matn.name) {
                        lines.push(`• *واجب المتن القادم:* ${q.next_matn.name} (من البيت ${q.next_matn.from} إلى ${q.next_matn.to})`);
                    }
                    if (q.next_hadith && q.next_hadith.num) {
                        const nhObj = getHadithObjectByCatAndNum(q.next_hadith.cat, q.next_hadith.num);
                        lines.push(`• *تكليف الحديث القادم رقم (#${q.next_hadith.num}):*\n${nhObj ? nhObj.text_ar : 'حديث رقم ' + q.next_hadith.num}`);
                    }
                    if (q.notes) {
                        lines.push(`━━━━━━━━━━━━━━━━━━`);
                        lines.push(`💬 *ملاحظات وتوجيهات المعلم:*\n${q.notes}`);
                    }
                }
                if (reportData.teacher_voice_url) {
                    lines.push(`🎙️ *توجيه صوتي مسجل من المعلم:* ${reportData.teacher_voice_url}`);
                }
                lines.push(`━━━━━━━━━━━━━━━━━━`);
                lines.push(`✨ *بارك الله في همتكم وجعل القرآن العظيم ربيع قلوبكم!*`);
            }
            return lines.join('\n');
        };

        // ================= 💰 نظام الفواتير وساعات الحضور وكشف حساب الحلقات لولي الأمر =================
        function summarizeSessionReportNote(rawNotes, isAr = true) {
            if (!rawNotes) return isAr ? 'حضور حلقة تعليمية منتظمة' : 'Regular attended session';
            if (!rawNotes.includes('[JSON_REPORT]')) return rawNotes;

            try {
                const rep = JSON.parse(rawNotes.replace('[JSON_REPORT]', '').trim());
                const getSName = (id) => {
                    const s = quranSurahs.find(x => parseInt(x.id) === parseInt(id));
                    return s ? (isAr ? s.ar : s.en) : id;
                };

                if (rep.track === 'sanad') {
                    const sF = getSName(rep.read_from?.surah);
                    const aF = rep.read_from?.ayah || 1;
                    const sT = getSName(rep.read_to?.surah);
                    const aT = rep.read_to?.ayah || 1;
                    return isAr
                        ? `إقراء سند (${rep.khatma || ''}): من ${sF} (${aF}) إلى ${sT} (${aT}) | التقييم: ${formatRatingForStudentLang(rep.general_evaluation, false)}`
                        : `Sanad (${rep.khatma || ''}): ${sF} (${aF}) to ${sT} (${aT}) | Grade: ${formatRatingForStudentLang(rep.general_evaluation, true)}`;
                }

                if (rep.track === 'arabic' && rep.arabic) {
                    const a = rep.arabic;
                    return isAr
                        ? `اللغة العربية (مستوى ${a.level || 1}): وحدة ${a.unitId} | التقييم: ${formatRatingForStudentLang(a.rt, false)}`
                        : `Arabic Track (Level ${a.level || 1}): Unit ${a.unitId} | Grade: ${formatRatingForStudentLang(a.rt, true)}`;
                }

                if (rep.quran) {
                    const q = rep.quran;
                    let parts = [];
                    if (q.new && q.new.sF) {
                        parts.push(isAr
                            ? `حفظ جديد: ${getSName(q.new.sF)} (${q.new.aF}) إلى ${getSName(q.new.sT)} (${q.new.aT}) [${formatRatingForStudentLang(q.new.rt, false)}]`
                            : `New Hifz: ${getSName(q.new.sF)} (${q.new.aF}) to ${getSName(q.new.sT)} (${q.new.aT}) [${formatRatingForStudentLang(q.new.rt, true)}]`);
                    }
                    if (q.rec && q.rec.sF) {
                        parts.push(isAr
                            ? `مراجعة: ${getSName(q.rec.sF)} (${q.rec.aF}) إلى ${getSName(q.rec.sT)} (${q.rec.aT})`
                            : `Revision: ${getSName(q.rec.sF)} (${q.rec.aF}) to ${getSName(q.rec.sT)} (${q.rec.aT})`);
                    }
                    if (q.hadith && q.hadith.num) {
                        parts.push(isAr ? `حديث #${q.hadith.num}` : `Hadith #${q.hadith.num}`);
                    }
                    if (q.notes) parts.push(q.notes);
                    return parts.length > 0 ? parts.join(' • ') : (isAr ? 'حلقة قرآن كريم وتجويد' : 'Quran & Tajweed Session');
                }
            } catch (e) {}
            return isAr ? 'حضور حلقة تعليمية مكتملة' : 'Completed educational session';
        }

        window.renderFinancials = async function() {
            const list = document.getElementById('financial-students-list');
            if(!list || !currentTeacherId) return;

            const isAr = (currentLang === 'ar');
            const monthPicker = document.getElementById('financial-month-picker');
            const selectedMonthVal = (monthPicker && monthPicker.value) ? monthPicker.value : new Date().toISOString().slice(0, 7);
            const [yearNum, monthNum] = selectedMonthVal.split('-').map(Number);

            const startOfMonth = `${selectedMonthVal}-01`;
            const endDay = new Date(yearNum, monthNum, 0).getDate();
            const endOfMonth = `${selectedMonthVal}-${String(endDay).padStart(2, '0')}`;

            try {
                const { data: attData } = await supabaseClient.from('attendance')
                    .select('*')
                    .eq('teacher_id', currentTeacherId)
                    .gte('date', startOfMonth)
                    .lte('date', endOfMonth)
                    .order('date', { ascending: true });

                cachedMonthlyAttendanceByStudent = {};
                let totalAttendanceSum = 0;

                if (attData) {
                    attData.forEach(row => {
                        if (row.status === 'present' || row.status === 'absent_unexcused' || row.status === 'حضور منتظم') {
                            if (!cachedMonthlyAttendanceByStudent[row.student_id]) {
                                cachedMonthlyAttendanceByStudent[row.student_id] = [];
                            }
                            cachedMonthlyAttendanceByStudent[row.student_id].push(row);
                            totalAttendanceSum++;
                        }
                    });
                }

                let grandTotalMoney = 0;
                let grandTotalMinutes = 0;

                const sortedStudents = sortStudentsAlphabetically([...dbStudents]);
                if (!sortedStudents.length) {
                    list.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-slate-400 font-bold">${isAr ? 'لا يوجد طلاب مسجلين حالياً.' : 'No students enrolled.'}</td></tr>`;
                    return;
                }

                list.innerHTML = sortedStudents.map(std => {
                    const stuSessions = cachedMonthlyAttendanceByStudent[std.id] || [];
                    const sessionsCount = stuSessions.length;
                    const monthlyQuota = parseInt(std.sessions_per_month) || 8;
                    const sessionDurMins = parseInt(std.session_duration) || 60;
                    const totalStudentMins = sessionsCount * sessionDurMins;
                    grandTotalMinutes += totalStudentMins;

                    const hoursFloat = (totalStudentMins / 60).toFixed(1).replace(/\.0$/, '');
                    const hoursText = isAr ? `${hoursFloat} ساعة (${totalStudentMins} د)` : `${hoursFloat} hrs (${totalStudentMins} m)`;

                    const rate = parseFloat(std.session_price) || (parseFloat(currentTeacherObj?.rate) || 8);
                    const studentTotalMoney = sessionsCount * rate;
                    grandTotalMoney += studentTotalMoney;

                    const isRenewedByAdmin = std.is_paid === true || (std.remaining_sessions !== undefined && parseInt(std.remaining_sessions) > 2);
                    const isQuotaReached = sessionsCount >= monthlyQuota || (std.remaining_sessions !== undefined && parseInt(std.remaining_sessions) <= 0);

                    let renewalBadge = '';
                    if (isQuotaReached && !std.is_paid) {
                        renewalBadge = `<span class="bg-rose-100 text-rose-800 border border-rose-300 text-[10px] font-black px-2.5 py-1 rounded-full inline-flex items-center gap-1 animate-pulse">🔴 ${isAr ? 'انتهت الباقة - مطلوب التجديد' : 'Package Ended - Renewal Due'}</span>`;
                    } else if (isRenewedByAdmin) {
                        renewalBadge = `<span class="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-black px-2.5 py-1 rounded-full inline-flex items-center gap-1">🟢 ${isAr ? 'تم التجديد بالأكاديمية' : 'Renewed & Active'}</span>`;
                    } else {
                        renewalBadge = `<span class="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black px-2.5 py-1 rounded-full inline-flex items-center gap-1">⏳ ${isAr ? `ساري (${sessionsCount}/${monthlyQuota} حصص)` : `In Progress (${sessionsCount}/${monthlyQuota})`}</span>`;
                    }

                    return `
                        <tr class="border-b border-slate-100 hover:bg-emerald-50/30 transition">
                            <td class="p-4">
                                <div class="flex items-center gap-3">
                                    <img src="${safeUrl(std.avatar_url || 'https://ui-avatars.com/api/?name='+encodeURIComponent(std.name), '#', true)}" class="w-10 h-10 rounded-2xl border border-slate-200">
                                    <div>
                                        <div class="font-black text-slate-900 text-sm">${escHtml(std.name)}</div>
                                        <div class="mt-1">${renewalBadge}</div>
                                    </div>
                                </div>
                            </td>
                            <td class="p-4 text-center">
                                <span class="bg-blue-50 text-blue-800 border border-blue-200 font-mono font-black text-xs px-3 py-1 rounded-xl">${sessionsCount} / ${monthlyQuota} ${isAr ? 'حلقات' : 'Sessions'}</span>
                            </td>
                            <td class="p-4 text-center">
                                <span class="bg-amber-50 text-amber-900 border border-amber-200 font-mono font-black text-xs px-3 py-1.5 rounded-xl">⏱️ ${hoursText}</span>
                            </td>
                            <td class="p-4 text-center font-mono font-black text-slate-700 text-sm">$${rate.toFixed(2)}</td>
                            <td class="p-4 text-center">
                                <span class="bg-emerald-100 text-emerald-900 border border-emerald-300 font-mono font-black text-base px-3.5 py-1.5 rounded-xl">$${studentTotalMoney.toFixed(2)}</span>
                            </td>
                            <td class="p-4 text-center">
                                <div class="flex flex-wrap items-center justify-center gap-1.5">
                                    <button type="button" onclick="printStudentMonthlyInvoice('${std.id}')" class="bg-slate-900 hover:bg-emerald-800 text-white text-[11px] font-black px-3 py-2 rounded-xl cursor-pointer inline-flex items-center gap-1">
                                        <span>🖨️</span> <span>${isAr ? 'الفاتورة (بلغة الطالب)' : 'Print Statement'}</span>
                                    </button>
                                    <button type="button" onclick="sendRenewalReminderToStudentAndParent('${std.id}')" class="bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black px-3 py-2 rounded-xl cursor-pointer inline-flex items-center gap-1">
                                        <span>🔔</span> <span>${isAr ? 'تذكير بالتجديد' : 'Remind Renewal'}</span>
                                    </button>
                                </div>
                            </td>
                        </tr>`;
                }).join('');

                const totalHoursFormatted = (grandTotalMinutes / 60).toFixed(1).replace(/\.0$/, '') + (isAr ? ' ساعة' : 'h');
                if (document.getElementById('fin-summary-sessions')) document.getElementById('fin-summary-sessions').innerText = totalAttendanceSum;
                if (document.getElementById('fin-summary-hours')) document.getElementById('fin-summary-hours').innerText = totalHoursFormatted;
                if (document.getElementById('total-income-display')) document.getElementById('total-income-display').innerText = `$${grandTotalMoney.toFixed(2)}`;
                if (document.getElementById('stat-payments-sum')) document.getElementById('stat-payments-sum').innerText = `$${grandTotalMoney.toFixed(2)}`;
            } catch(e) {}
        };

        // 📥 ميزة مضافة في المراجعة: تصدير كشف الشهر المالي كملف CSV (متوافق مع Excel ويدعم العربية عبر BOM)
        window.exportMonthlyFinancialsCSV = function() {
            const isAr = (currentLang === 'ar');
            const monthPicker = document.getElementById('financial-month-picker');
            const selectedMonthVal = (monthPicker && monthPicker.value) ? monthPicker.value : new Date().toISOString().slice(0, 7);
            const sortedStudents = sortStudentsAlphabetically([...dbStudents]);
            if (!sortedStudents.length) return showToast(isAr ? '⚠️ لا يوجد طلاب للتصدير.' : '⚠️ No students to export.', 'warning');

            const escCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
            const header = isAr
                ? ['اسم الطالب', 'المادة', 'الحلقات المنجزة', 'إجمالي الدقائق', 'سعر الحلقة ($)', 'الإجمالي ($)']
                : ['Student', 'Subject', 'Completed Sessions', 'Total Minutes', 'Rate ($)', 'Total ($)'];
            const rows = [header];
            let grand = 0;
            sortedStudents.forEach(std => {
                const sessionsCount = (cachedMonthlyAttendanceByStudent[std.id] || []).length;
                const rate = parseFloat(std.session_price) || (parseFloat(currentTeacherObj?.rate) || 8);
                const total = sessionsCount * rate;
                grand += total;
                rows.push([std.name, std.subject || '', sessionsCount, sessionsCount * (parseInt(std.session_duration) || 60), rate.toFixed(2), total.toFixed(2)]);
            });
            rows.push([isAr ? 'الإجمالي العام' : 'Grand Total', '', '', '', '', grand.toFixed(2)]);

            const csv = '\ufeff' + rows.map(r => r.map(escCsv).join(',')).join('\r\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `Safwat_Financials_${selectedMonthVal}.csv`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showToast(isAr ? '✅ تم تصدير كشف الشهر (CSV) بنجاح!' : '✅ Monthly statement exported (CSV)!', 'success');
        };

        window.printStudentMonthlyInvoice = function(studentId) {
            const std = dbStudents.find(s => String(s.id) === String(studentId));
            if (!std) return;

            const isAr = (getStudentPreferredLang(std) !== 'en');
            const monthPicker = document.getElementById('financial-month-picker');
            const selectedMonthVal = (monthPicker && monthPicker.value) ? monthPicker.value : new Date().toISOString().slice(0, 7);
            const [y, m] = selectedMonthVal.split('-').map(Number);
            const monthLabel = new Date(y, m - 1, 1).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { month: 'long', year: 'numeric' });

            const stuSessions = cachedMonthlyAttendanceByStudent[std.id] || [];
            const sessionsCount = stuSessions.length;
            const sessionDurMins = parseInt(std.session_duration) || 60;
            const totalMins = sessionsCount * sessionDurMins;
            const hoursFormatted = (totalMins / 60).toFixed(1).replace(/\.0$/, '') + (isAr ? ' ساعة' : ' Hours');
            const rate = parseFloat(std.session_price) || (parseFloat(currentTeacherObj?.rate) || 8);
            const totalDue = sessionsCount * rate;

            const zone = document.getElementById('invoice-print-zone');
            zone.setAttribute('dir', isAr ? 'rtl' : 'ltr');

            document.getElementById('inv-academy-title').innerText = isAr ? 'أكاديمية صفوة الحفاظ للقرآن الكريم واللغات' : 'Safwat Al-Huffaz Academy for Quran & Languages';
            document.getElementById('inv-doc-subtitle').innerText = isAr ? 'بيان تفصيلي بتواريخ وتقارير الحلقات ومطالبة سداد المصروفات' : 'Official Session Attendance Log & Tuition Statement';
            document.getElementById('inv-issue-date').innerText = `Date: ${new Date().toISOString().split('T')[0]}`;
            document.getElementById('inv-lbl-student').innerText = isAr ? 'اسم الطالب:' : 'Student Name:';
            document.getElementById('inv-val-student').innerText = std.name;
            document.getElementById('inv-lbl-teacher').innerText = isAr ? 'المعلم المشرف:' : 'Instructor:';
            document.getElementById('inv-val-teacher').innerText = isAr ? (currentTeacherObj?.name_ar || 'معلم الأكاديمية') : (currentTeacherObj?.name_en || currentTeacherObj?.name_ar || 'Teacher');
            document.getElementById('inv-lbl-month').innerText = isAr ? 'فترة التقرير:' : 'Billing Period:';
            document.getElementById('inv-val-month').innerText = monthLabel;
            document.getElementById('inv-lbl-subject').innerText = isAr ? 'المسار الدراسي:' : 'Study Track:';
            document.getElementById('inv-val-subject').innerText = std.subject || (isAr ? 'القرآن الكريم' : 'Holy Quran');
            document.getElementById('inv-lbl-sessions').innerText = isAr ? 'عدد الحلقات' : 'Total Sessions';
            document.getElementById('inv-val-sessions').innerText = sessionsCount;
            document.getElementById('inv-lbl-hours').innerText = isAr ? 'إجمالي الساعات' : 'Total Hours';
            document.getElementById('inv-val-hours').innerText = hoursFormatted;
            document.getElementById('inv-lbl-rate').innerText = isAr ? 'قيمة الحلقة' : 'Session Rate';
            document.getElementById('inv-val-rate').innerText = `$${rate.toFixed(2)}`;
            document.getElementById('inv-lbl-total').innerText = isAr ? 'الإجمالي المستحق' : 'Total Amount Due';
            document.getElementById('inv-val-total').innerText = `$${totalDue.toFixed(2)}`;
            document.getElementById('inv-table-heading').innerText = isAr ? '📅 سجل تواريخ الحلقات وتفاصيل الإنجاز التعليمي:' : '📅 Detailed Sessions Log & Academic Progress:';
            document.getElementById('inv-th-date').innerText = isAr ? 'التاريخ' : 'Date';
            document.getElementById('inv-th-status').innerText = isAr ? 'حالة الحضور' : 'Status';
            document.getElementById('inv-th-dur').innerText = isAr ? 'مدة الحلقة' : 'Duration';
            document.getElementById('inv-th-summary').innerText = isAr ? 'ملخص التقرير وما تم إنجازه' : 'Session Summary & Progress';

            const tbody = document.getElementById('inv-sessions-tbody');
            tbody.innerHTML = stuSessions.map((row, idx) => {
                const isPres = (row.status === 'present' || row.status === 'حضور منتظم');
                return `
                    <tr class="border-b border-slate-200">
                        <td class="p-2.5 border text-center font-mono font-black">${idx + 1}</td>
                        <td class="p-2.5 border text-center font-mono font-bold" dir="ltr">${row.date}</td>
                        <td class="p-2.5 border text-center font-bold ${isPres ? 'text-emerald-800' : 'text-rose-700'}">${isPres ? (isAr ? '✔️ حضور فعلي' : '✔️ Attended') : (isAr ? '⚠️ غياب محتسب' : '⚠️ Unexcused Absence')}</td>
                        <td class="p-2.5 border text-center font-mono font-bold">${sessionDurMins} ${isAr ? 'د' : 'm'}</td>
                        <td class="p-2.5 border font-bold text-slate-800">${summarizeSessionReportNote(row.notes, isAr)}</td>
                    </tr>`;
            }).join('') || `<tr><td colspan="5" class="p-6 text-center text-slate-400 font-bold">${isAr ? 'لا توجد حلقات مسجلة في هذا الشهر.' : 'No sessions recorded for this month.'}</td></tr>`;

            document.body.classList.add('print-invoice');
            window.print();
            setTimeout(() => document.body.classList.remove('print-invoice'), 1000);
        };

        window.sendRenewalReminderToStudentAndParent = async function(studentId) {
            const std = dbStudents.find(s => String(s.id) === String(studentId));
            if (!std) return;

            const isEn = (getStudentPreferredLang(std) === 'en');
            const stuSessions = cachedMonthlyAttendanceByStudent[std.id] || [];
            const sessionsCount = stuSessions.length;
            const monthlyQuota = parseInt(std.sessions_per_month) || 8;
            const sessionDurMins = parseInt(std.session_duration) || 60;
            const totalHours = ((sessionsCount * sessionDurMins) / 60).toFixed(1).replace(/\.0$/, '');
            const rate = parseFloat(std.session_price) || (parseFloat(currentTeacherObj?.rate) || 8);
            const totalDue = ((sessionsCount > 0 ? sessionsCount : monthlyQuota) * rate).toFixed(2);
            const datesList = stuSessions.map((r, i) => `(${i + 1}) ${r.date}`).join(' ، ');

            try {
                await supabaseClient.from('student_notifications').insert([{
                    student_id: std.id, target: std.name, type: 'warning',
                    title: isEn ? `🔔 Subscription Renewal Reminder` : `🔔 تذكير بتجديد باقة الاشتراك الشهري`,
                    body: isEn ? `Completed ${sessionsCount}/${monthlyQuota} sessions ($${totalDue}).` : `تم إنجاز (${sessionsCount} من ${monthlyQuota}) حلقات. يرجى تجديد الباقة ($${totalDue}).`
                }]);
            } catch (e) {}

            const waMessage = isEn
                ? `🕌 *Safwat Al-Huffaz Academy*\n🔔 *Subscription Renewal Notice*\n👤 *Student:* ${std.name}\n✅ *Completed:* ${sessionsCount}/${monthlyQuota} sessions (${totalHours} Hrs)\n📅 *Dates:* ${datesList || 'Current Cycle'}\n💰 *Amount Due:* *$${totalDue}*\n✨ Thank you for your continued support!`
                : `🕌 *أكاديمية صفوة الحفاظ للقرآن الكريم*\n🔔 *تذكير بتجديد باقة الاشتراك الشهري*\n👤 *الطالب:* ${std.name}\n✅ *الحلقات المنجزة:* ${sessionsCount} من ${monthlyQuota} (${totalHours} ساعة)\n📅 *التواريخ:* ${datesList || 'الدورة الحالية'}\n💰 *القيمة المستحقة:* *$${totalDue}*\n✨ بارك الله فيكم وفي أبنائكم!`;

            await dispatchMessageViaFreeWhatsAppGatewayOrDirect(std, waMessage);
        };

        // ================= لوحة الشرف والطلاب (مرتبين أبجدياً بالكامل) =================
    window.renderLeaderboard = async function() {
    const container = document.getElementById('leaderboard-container');
    if (!container) return;
    try {
        const { data: studentsList } = await supabaseClient.from('students').select('*');
        if (!studentsList || studentsList.length === 0) return;

        studentsList.forEach(s => { s.effective_score = s.stars_balance || 0; });
        studentsList.sort((a, b) => b.effective_score - a.effective_score || String(a.name || '').localeCompare(String(b.name || ''), ['ar', 'en']));

        container.innerHTML = studentsList.map((std, index) => {
            const rank = index + 1;
            // رابط الصورة أو صورة افتراضية بالاسم لو مش موجودة
            const studentImg = std.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(std.name)}&background=047857&color=fff`;

            return `
                <div class="bg-slate-900 border border-slate-700 text-white p-4 rounded-3xl flex items-center justify-between mb-2">
                    <div class="flex items-center gap-3">
                        <!-- صورة الطالب الدائرية مع إطار خفيف -->
                        <div class="relative">
                            <img src="${safeUrl(studentImg, '#', true)}" class="w-11 h-11 rounded-2xl object-cover border-2 border-amber-400/50 shadow-md" alt="${std.name}">
                            <span class="absolute -bottom-1 -left-1 bg-amber-500 text-slate-950 font-black text-[9px] px-1.5 py-0.2 rounded-full font-mono">#${rank}</span>
                        </div>
                        <div>
                            <h4 class="font-black text-sm">${std.name}</h4>
                            <span class="text-[10px] text-slate-400">${std.subject || (currentLang === 'ar' ? 'القرآن الكريم' : 'Holy Quran')}</span>
                        </div>
                    </div>
                    <div class="bg-amber-400 text-slate-950 px-4 py-1.5 rounded-2xl font-mono font-black text-sm shadow-sm">⭐ ${std.effective_score}</div>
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
            if (diff <= 0) { timerEl.innerText = currentLang === 'ar' ? 'تم تجديد الموسم! ✨' : 'Season Reset! ✨'; return; }
            const d = Math.floor(diff / 86400000);
            const h = Math.floor((diff % 86400000) / 3600000);
            const m = Math.floor((diff % 3600000) / 60000);
            const s = Math.floor((diff % 60000) / 1000);
            timerEl.innerText = `${d}d | ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
        };

        if (!window.monthlyTimerIntervalSet) {
            window.monthlyTimerIntervalSet = true;
            setInterval(updateMonthlyResetTimer, 1000);
        }

        /* ---------- [Safwat Hours] ساعات الحضور الفعلية للشهر ---------- */
        // يستخرج عدد الدقائق من نص حر: "60 دقيقة" / "60 mins" / "01:15" / "Actual"
        function safwatParseMinutes(raw) {
            if (raw === null || raw === undefined) return null;
            const s = String(raw).trim();
            if (!s) return null;
            const hm = s.match(/^(\d{1,2})\s*:\s*(\d{1,2})$/);
            if (hm) {
                const hh = parseInt(hm[1], 10), mm = parseInt(hm[2], 10);
                if (isFinite(hh) && isFinite(mm) && (hh > 0 || mm > 0)) return hh * 60 + mm;
            }
            const num = s.match(/(\d+(?:[.,]\d+)?)/);
            if (!num) return null;
            const v = parseFloat(num[1].replace(',', '.'));
            return (isFinite(v) && v > 0) ? v : null;
        }

        // مدة الحصة: من تقرير الحضور (notes كـ JSON) ثم خطة الطالب ثم 60 دقيقة
        function safwatSessionMinutes(row, stu) {
            let payload = null;
            if (row && row.notes) {
                try { payload = JSON.parse(row.notes); } catch (e) { payload = null; }
                if (!payload || typeof payload !== 'object') payload = null;
            }
            const fromReport = payload ? safwatParseMinutes(payload.duration) : null;
            if (fromReport) return fromReport;
            const planned = stu ? safwatParseMinutes(stu.session_duration) : null;
            return planned || 60;
        }

        // كارت «ساعات الحضور (الشهر)»: مجموع مدة الحصص المحضورة هذا الشهر ÷ 60
        window.renderMonthlyHoursStat = async function() {
            const el = document.getElementById('stat-attendance-sum');
            if (!el || !currentTeacherId) return;
            const now = new Date();
            const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
            const startOfMonth = `${ym}-01`;
            const endOfMonth = `${ym}-${String(new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()).padStart(2, '0')}`;
            const stuById = {};
            (dbStudents || []).forEach(s => { stuById[String(s.id)] = s; });
            try {
                const { data } = await supabaseClient.from('attendance')
                    .select('student_id,status,date,notes')
                    .eq('teacher_id', currentTeacherId)
                    .gte('date', startOfMonth)
                    .lte('date', endOfMonth);
                let totalMins = 0;
                (data || []).forEach(row => {
                    if (row.status === 'present' || row.status === 'حضور منتظم') {
                        totalMins += safwatSessionMinutes(row, stuById[String(row.student_id)]);
                    }
                });
                const hours = totalMins / 60;
                el.innerText = (hours % 1 === 0) ? String(Math.round(hours)) : hours.toFixed(1);
            } catch (e) {
                el.innerText = '0';
            }
        };

        window.renderAllDataDynamic = async function() {
            const isAr = currentLang === "ar";
            dbStudents = sortStudentsAlphabetically(dbStudents || []);
            if (document.getElementById('stat-students-count')) document.getElementById('stat-students-count').innerText = dbStudents.length;
            if (typeof window.renderMonthlyHoursStat === 'function') { try { window.renderMonthlyHoursStat(); } catch (e) {} }

            const stdContainer = document.getElementById('live-students-list');
            const selectDropdown = document.getElementById('form-student-select');
            const sanadSelect = document.getElementById('sanad-student-select');
            const sanadRepSelect = document.getElementById('sanad-form-student');
            const examSelect = document.getElementById('exam-student-select');
            const placementSelect = document.getElementById('placement-student-select');
            const certSelect = document.getElementById('cert-student-select');
            
            [stdContainer, selectDropdown, sanadSelect, sanadRepSelect, examSelect, placementSelect, certSelect].forEach(el => { if(el) el.innerHTML = ''; });
            if (dbStudents.length === 0) return;

            let slotsData = [];
            if (currentTeacherId) {
                const { data } = await supabaseClient.from('teacher_slots').select('*').eq('teacher_id', currentTeacherId).eq('status', 'booked');
                if (data) slotsData = data;
            }

            dbStudents.forEach((std, idx) => {
                const stdIdStr = String(std.id).trim();
                const isNonArab = (std.is_arab === false || String(std.is_arab) === 'false');
                const natBadge = isNonArab ? (isAr ? "أعجمي 🇬🇧 (تقرير EN)" : "Non-Arab 🇬🇧 (EN)") : (isAr ? "عربي 🇸🇦 (تقرير AR)" : "Arab 🇸🇦 (AR)");
                const studentSlots = slotsData.filter(s => String(s.student_id || '').trim() === stdIdStr);
                const studentSlotsHtml = studentSlots.length > 0
                    ? studentSlots.map(slot => `<span class="bg-emerald-50 border border-emerald-200 text-emerald-700 px-2 py-0.5 rounded-lg text-[10px] font-bold" dir="ltr">📅 ${isAr ? daysAr[slot.day_index] : daysEn[slot.day_index]} ${hoursGrid[slot.hour_index]}</span>`).join(' ')
                    : `<span class="bg-rose-50 border border-rose-200 text-rose-600 px-2 py-0.5 rounded-lg text-[10px] font-bold">${isAr ? '⚠️ غير مسكّن' : '⚠️ Unscheduled'}</span>`;

                if(stdContainer) {
                    const safeName = escJsAttr(std.name);
                    stdContainer.innerHTML += `
                        <tr class="hover-lift border-b border-slate-100">
                            <td class="p-4 font-bold text-slate-900">
                                <div class="flex items-center gap-3">
                                    <span class="text-[10px] font-mono text-slate-400 w-5">${idx + 1}.</span>
                                    <img src="${safeUrl(std.avatar_url || 'https://ui-avatars.com/api/?name='+encodeURIComponent(std.name), '#', true)}" class="w-9 h-9 rounded-full border">
                                    <div><span>${escHtml(std.name)}</span> <span class="bg-slate-100 text-[10px] px-2 py-0.5 rounded ml-1 text-slate-600 font-bold">${natBadge}</span></div>
                                </div>
                            </td>
                            <td class="p-4"><div class="text-[11px] font-black text-slate-700 mb-1">${std.subject || ''} | ${std.sessions_per_month || 8} ${isAr ? 'حصص/شهر' : 'sessions/mo'}</div><div class="flex flex-wrap gap-1">${studentSlotsHtml}</div></td>
                            <td class="p-4 text-center"><span class="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-lg text-[11px] font-bold">${isAr ? 'نشط ✔️' : 'Active ✔️'}</span></td>
                            <td class="p-4 text-center">
                                <div class="flex items-center justify-center gap-1.5">
                                    <button onclick="switchTab('reports'); document.getElementById('form-student-select').value='${std.id}'; onStudentChange('${std.id}');" class="bg-blue-50 text-blue-700 text-[10px] px-2.5 py-1.5 rounded-lg font-bold cursor-pointer border border-blue-100">${isAr ? 'تقرير 📝' : 'Report 📝'}</button>
                                    <button onclick="awardStudentStars('${std.id}', '${safeName}')" class="bg-amber-50 text-amber-700 text-[10px] px-2.5 py-1.5 rounded-lg font-bold cursor-pointer border border-amber-100">${isAr ? '⚖️ مكافأة' : '⚖️ Merit'}</button>
                                    <button onclick="openStudentPointsHistory('${std.id}', '${safeName}', ${std.stars_balance || 0})" class="bg-indigo-50 text-indigo-700 text-[10px] px-2.5 py-1.5 rounded-lg font-bold cursor-pointer border border-indigo-100">${isAr ? '🏅 السجل' : '🏅 Log'}</button>
                                    <button onclick="openQuranTrackerModal('${std.id}', '${safeName}')" class="bg-emerald-50 text-emerald-700 text-[10px] px-2.5 py-1.5 rounded-lg font-bold cursor-pointer border border-emerald-100">${isAr ? '🌳 الشجرة' : '🌳 Tree'}</button>
                                    <button onclick="deleteStudentSchedule('${std.id}', '${safeName}')" class="bg-rose-50 text-rose-700 text-[10px] px-2.5 py-1.5 rounded-lg font-bold cursor-pointer border border-rose-100">🗑️</button>
                                </div>
                            </td>
                        </tr>`;
                }

                const optionHtml = `<option value="${std.id}">${escHtml(std.name)} ${isNonArab ? '(🇬🇧 EN)' : '(🇸🇦 AR)'}</option>`;
                [selectDropdown, placementSelect, sanadSelect, sanadRepSelect, examSelect, certSelect].forEach(sel => { if(sel) sel.innerHTML += optionHtml; });
            });

            if(selectDropdown && selectDropdown.options.length > 0) {
                selectDropdown.value = dbStudents[0].id;
                onStudentChange(dbStudents[0].id, true);
            }
            if(sanadSelect && sanadSelect.options.length > 0) renderStudentKhatmas(sanadSelect.value);
            if(sanadRepSelect && sanadRepSelect.options.length > 0) populateSanadKhatmasForReport(sanadRepSelect.value, true);
            if(examSelect && examSelect.options.length > 0) onExamStudentChange(examSelect.value);
            await renderUnscheduledStudentsDropdown();
        };

        window.deleteStudentSchedule = async function(studentId, studentName) {
            if(!confirm(currentLang === 'ar' ? `هل أنت متأكد من حذف جميع مواعيد الطالب (${studentName}) من الجدول؟` : `Delete all schedule slots for (${studentName})?`)) return;
            await supabaseClient.from('teacher_slots').delete().eq('teacher_id', currentTeacherId).eq('student_id', studentId);
            showToast(currentLang === 'ar' ? `✅ تم حذف مواعيد الطالب بنجاح!` : `✅ Student schedule deleted!`, 'success');
            fetchMySchedule();
            renderBookingGrid();
            renderAllDataDynamic();
        };

        window.renderUnscheduledStudentsDropdown = async function() {
            const schedSelect = document.getElementById('schedule-student-select');
            if (!schedSelect) return;
            const isAr = (currentLang === 'ar');
            const { data: bookedSlots } = await supabaseClient.from('teacher_slots').select('student_id').eq('teacher_id', currentTeacherId).not('student_id', 'is', null);
            const scheduledIds = new Set(bookedSlots ? bookedSlots.map(s => String(s.student_id)) : []);
            const unscheduled = sortStudentsAlphabetically(dbStudents.filter(std => !scheduledIds.has(String(std.id)) && std.status !== 'deleted'));
            schedSelect.innerHTML = unscheduled.length > 0
                ? `<option value="">${isAr ? '-- اختر طالباً غير مسكّن (أبجدياً) --' : '-- Select Unscheduled Student (A-Z) --'}</option>` + unscheduled.map(s => `<option value="${s.id}">⚠️ ${s.name}</option>`).join('')
                : `<option value="">${isAr ? '🎉 جميع طلابك مسكنين في الجدول!' : '🎉 All your students are scheduled!'}</option>`;
        };

        // ================= ⚖️ محرك حوكمة المكافآت + شجرة القرآن + السند =================
        window.awardStudentStars = async function(id, name) {
            document.getElementById('reward-student-id').value = id;
            document.getElementById('reward-student-name').innerText = name;
            document.getElementById('selected-stars').value = 0;
            document.getElementById('merit-calculated-display').innerText = '0 ⭐';
            document.getElementById('reward-note').value = '';
            document.querySelectorAll('.merit-cb').forEach(cb => cb.checked = false);

            const banner = document.getElementById('reward-eligibility-banner');
            const submitBtn = document.getElementById('btn-submit-merit-reward');
            document.getElementById('reward-modal').classList.remove('hidden');

            try {
                const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
                const { data: attData } = await supabaseClient.from('attendance').select('id').eq('student_id', id).in('status', ['present', 'حضور منتظم']).gte('date', sevenDaysAgo);
                const recentPresents = attData ? attData.length : 0;

                if (recentPresents === 0) {
                    currentStudentIsEligibleForMerit = false;
                    banner.className = "mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-black text-rose-800";
                    banner.innerText = currentLang === 'ar' ? "⛔ لا يمكن منح مكافأة: لم يُسجل للطالب أي حضور فعلي خلال آخر 7 أيام." : "⛔ Ineligible: No attended sessions logged in the last 7 days.";
                    if (submitBtn) submitBtn.disabled = true;
                } else {
                    currentStudentIsEligibleForMerit = true;
                    banner.className = "mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-900";
                    banner.innerText = currentLang === 'ar' ? `✅ مؤهل للاستحقاق: حضر (${recentPresents}) حلقات هذا الأسبوع.` : `✅ Eligible: Attended (${recentPresents}) sessions this week.`;
                    if (submitBtn) submitBtn.disabled = false;
                }
            } catch (e) { currentStudentIsEligibleForMerit = true; }
        };

        window.recalcMeritStars = function() {
            let sum = 0;
            let reasons = [];
            const id = document.getElementById('reward-student-id')?.value;
            const std = dbStudents.find(s => String(s.id) === String(id));
            const isStuEn = (getStudentPreferredLang(std) === 'en');

            document.querySelectorAll('.merit-cb:checked').forEach(cb => {
                sum += parseInt(cb.value) || 0;
                reasons.push(isStuEn ? cb.getAttribute('data-label-en') : cb.getAttribute('data-label-ar'));
            });
            document.getElementById('selected-stars').value = sum;
            document.getElementById('merit-calculated-display').innerText = `${sum} ⭐`;
            document.getElementById('reward-note').value = reasons.length > 0 ? (isStuEn ? `Merit Award: ${reasons.join(' + ')}` : `استحقاق معياري: ${reasons.join(' + ')}`) : '';
        };

        window.closeRewardModal = function() { document.getElementById('reward-modal').classList.add('hidden'); };

        window.submitReward = async function() {
            if (!currentStudentIsEligibleForMerit) return showToast(currentLang === 'ar' ? '⛔ الطالب غير مؤهل حالياً!' : '⛔ Student is currently ineligible!', 'error');
            const stars = parseInt(document.getElementById('selected-stars').value);
            const id = document.getElementById('reward-student-id').value;
            const name = document.getElementById('reward-student-name').innerText;
            const note = document.getElementById('reward-note').value;
            if(!stars || stars <= 0) return showToast(currentLang === 'ar' ? '⚠️ اختر معياراً واحداً على الأقل!' : '⚠️ Select at least one criterion!', 'warning');

            try {
                const std = dbStudents.find(s => String(s.id) === String(id));
                const isStuEn = (getStudentPreferredLang(std) === 'en');
                const newBal = (std?.stars_balance || 0) + stars;
                await supabaseClient.from('students').update({ stars_balance: newBal }).eq('id', id);
                await supabaseClient.from('student_notifications').insert([{
                    target: name, type: 'success',
                    title: isStuEn ? `🌟 Merit Reward (+${stars} Stars)` : `🌟 مكافأة استحقاق (${stars} نجوم)`,
                    body: note
                }]);
                if (std && typeof sendSilentCloudWhatsApp === 'function') {
                    const waText = isStuEn
                        ? `🕌 *Safwat Al-Huffaz Academy*\n🌟 *Congratulations to (${name}) for earning (+${stars} Merit Stars)!*\n📌 *Reason:* ${note}\n🏆 *Total Balance:* ${newBal} Stars!`
                        : `🕌 *أكاديمية صفوة الحفاظ*\n🌟 *مبارك للطالب البطل (${name}) الحصول على (+${stars} نجوم استحقاق)*\n📌 *السبب:* ${note}\n🏆 *إجمالي الرصيد الحالي:* ${newBal} نجمة!`;
                    sendSilentCloudWhatsApp(std, waText);
                }
                showToast(currentLang === 'ar' ? `✅ تم اعتماد ومنح (${stars} نجوم) للطالب!` : `✅ Awarded (+${stars} stars) successfully!`, 'success');
                closeRewardModal();
                fetchMyStudents();
            } catch(e){ showToast('❌ ' + e.message, 'error'); }
        };

        window.openQuranTrackerModal = async function(studentId, studentName) {
            const modal = document.getElementById('quran-tracker-modal');
            const gridEl = document.getElementById('teacher-quran-grid');
            const isAr = (currentLang === 'ar');
            modal.classList.remove('hidden');
            document.getElementById('tracker-student-name').innerText = `${isAr ? 'الطالب:' : 'Student:'} ${studentName}`;
            window.currentEditingStudentId = studentId;

            const { data } = await supabaseClient.from('students').select('quran_progress').eq('id', studentId).single();
            let progress = data?.quran_progress || {};
            if(typeof progress === 'string') { try{ progress = JSON.parse(progress); }catch(e){ progress = {}; } }
            window.currentStudentQuranProgress = progress;

            gridEl.innerHTML = quranSurahs.map(s => {
                const st = progress[s.id] || 'locked';
                let bg = st === 'completed' ? 'bg-emerald-500 text-white' : (st === 'learning' ? 'bg-amber-400 text-slate-900' : 'bg-slate-50 text-slate-500');
                let txt = st === 'completed' ? (isAr ? 'مكتملة' : 'Done') : (st === 'learning' ? (isAr ? 'قيد الحفظ' : 'Learning') : (isAr ? 'لم تبدأ' : 'Locked'));
                return `
                    <div onclick="toggleSurahStatus(${s.id}, this)" data-surah="${s.id}" data-status="${st}" class="cursor-pointer rounded-xl border-2 ${bg} p-2 text-center flex flex-col justify-center items-center h-20 select-none hover:scale-105 transition">
                        <span class="text-[9px] font-bold opacity-75">${s.id}</span>
                        <span class="text-xs font-black font-calligraphy truncate w-full">${isAr ? s.ar : s.en}</span>
                        <span class="text-[8px] font-bold mt-1 bg-black/10 px-1.5 py-0.5 rounded-full">${txt}</span>
                    </div>`;
            }).join('');
        };

        window.toggleSurahStatus = function(surahId, el) {
            const isAr = (currentLang === 'ar');
            let st = el.getAttribute('data-status');
            let next = st === 'locked' ? 'learning' : (st === 'learning' ? 'completed' : 'locked');
            window.currentStudentQuranProgress[surahId] = next;
            el.setAttribute('data-status', next);
            let bg = next === 'completed' ? 'bg-emerald-500 text-white' : (next === 'learning' ? 'bg-amber-400 text-slate-900' : 'bg-slate-50 text-slate-500');
            let txt = next === 'completed' ? (isAr ? 'مكتملة' : 'Done') : (next === 'learning' ? (isAr ? 'قيد الحفظ' : 'Learning') : (isAr ? 'لم تبدأ' : 'Locked'));
            el.className = `cursor-pointer rounded-xl border-2 ${bg} p-2 text-center flex flex-col justify-center items-center h-20 select-none hover:scale-105 transition`;
            el.querySelector('span:last-child').innerText = txt;
        };

        window.saveQuranTracker = async function() {
            await supabaseClient.from('students').update({ quran_progress: window.currentStudentQuranProgress }).eq('id', window.currentEditingStudentId);
            showToast(currentLang === 'ar' ? '✅ تم حفظ شجرة الإنجاز!' : '✅ Quran Tree saved!', 'success');
            document.getElementById('quran-tracker-modal').classList.add('hidden');
        };

        window.submitPlacementTest = async function(e) {
            e.preventDefault();
            const stdId = document.getElementById('placement-student-select').value;
            const std = dbStudents.find(s => String(s.id) === String(stdId));
            const levelResult = document.getElementById('placement-level-result').value;
            const notes = document.getElementById('placement-notes').value.trim();
            if (!std || !notes) return;

            const isStuEn = (getStudentPreferredLang(std) === 'en');
            await supabaseClient.from('student_notifications').insert([{
                target: std.name, type: 'success',
                title: isStuEn ? `🎯 Placement Test Evaluation` : `🎯 نتيجة اختبار تحديد المستوى`,
                body: isStuEn ? `Recommended Level: [${levelResult}]. Teacher Notes: ${notes}` : `المستوى المقترح: [${levelResult}]. ملاحظات المعلم: ${notes}`
            }]);
            if (typeof sendSilentCloudWhatsApp === 'function') {
                const waText = isStuEn
                    ? `🕌 *Safwat Al-Huffaz Academy*\n🎯 *Placement Test Evaluation for (${std.name})*\n📊 *Recommended Level:* ${levelResult}\n💬 *Teacher Recommendation:* ${notes}`
                    : `🕌 *أكاديمية صفوة الحفاظ*\n🎯 *نتيجة تحديد المستوى للطالب (${std.name})*\n📊 *المستوى:* ${levelResult}\n💬 *التوصية:* ${notes}`;
                sendSilentCloudWhatsApp(std, waText);
            }
            showToast(currentLang === 'ar' ? '🚀 تم اعتماد التقييم وإرساله بلغة الطالب!' : '🚀 Placement evaluation sent!', 'success');
        };

        window.renderSanadSection = function() {
            const qContainer = document.getElementById('qiraat-container');
            const mContainer = document.getElementById('mutoon-container');
            const rContainer = document.getElementById('ruwat-container');
            if(qContainer) qContainer.innerHTML = Object.keys(qiraatMap).map(q => `<button type="button" onclick="toggleQiraa('${q}')" class="px-3 py-2 rounded-xl text-xs font-bold ${selectedQiraat.has(q) ? 'bg-amber-600 text-white' : 'bg-white border text-slate-700'} cursor-pointer">${q}</button>`).join('');
            if(rContainer) {
                if (selectedQiraat.size === 0) rContainer.innerHTML = `<p class="text-xs text-slate-400 py-2">${currentLang === 'ar' ? 'اختر قراءة أولاً' : 'Select a Qira\'ah first'}</p>`;
                else {
                    let rHtml = '';
                    selectedQiraat.forEach(q => qiraatMap[q].forEach(r => { rHtml += `<button type="button" onclick="toggleRewaya('${r}')" class="px-3 py-2 rounded-xl text-xs font-bold ${selectedRuwat.has(r) ? 'bg-blue-600 text-white' : 'bg-white border text-slate-700'} cursor-pointer">${r}</button>`; }));
                    rContainer.innerHTML = rHtml;
                }
            }
            if(mContainer) mContainer.innerHTML = mutoonList.map(m => `<button type="button" onclick="toggleMatn('${m}')" class="px-3 py-2 rounded-xl text-xs font-bold ${selectedMutoon.has(m) ? 'bg-emerald-600 text-white' : 'bg-white border text-slate-700'} cursor-pointer">${m}</button>`).join('');
        };

        window.toggleQiraa = function(q) { if(selectedQiraat.has(q)) { selectedQiraat.delete(q); qiraatMap[q].forEach(r => selectedRuwat.delete(r)); } else selectedQiraat.add(q); renderSanadSection(); };
        window.toggleRewaya = function(r) { selectedRuwat.has(r) ? selectedRuwat.delete(r) : selectedRuwat.add(r); renderSanadSection(); };
        window.toggleMatn = function(m) { selectedMutoon.has(m) ? selectedMutoon.delete(m) : selectedMutoon.add(m); renderSanadSection(); };

        window.requestKhatmaApproval = async function(e) {
            e.preventDefault();
            if(selectedQiraat.size === 0) return alert(currentLang === 'ar' ? 'يرجى اختيار قراءة واحدة على الأقل!' : 'Please select at least one Qira\'ah!');
            const studentId = document.getElementById('sanad-student-select').value;
            const student = dbStudents.find(s => String(s.id) === String(studentId));
            if(!student) return;

            await supabaseClient.from('notifications').insert([{
                target_id: 'admin', target_name: 'الإدارة العامة', type: 'warning',
                title: `طلب اعتماد ختمة سند جديدة: ${student.name}`,
                body: `القراءة: [${Array.from(selectedQiraat).join(' + ')} - ${Array.from(selectedRuwat).join(' + ')}]. المتن: [${Array.from(selectedMutoon).join('، ')}]`
            }]);
            showToast(currentLang === 'ar' ? '✅ تم إرسال الطلب للإدارة بنجاح!' : '✅ Request sent to Admin!', 'success');
            selectedQiraat.clear(); selectedRuwat.clear(); selectedMutoon.clear();
            renderSanadSection();
        };

        window.renderStudentKhatmas = function(studentId) {
            const container = document.getElementById('active-khatmas-container');
            if(!container) return;
            const student = dbStudents.find(s => String(s.id) === String(studentId));
            if(!student || !student.active_khatmas || student.active_khatmas.length === 0) {
                container.innerHTML = `<p class="text-xs text-slate-600 font-bold text-center py-4 bg-white rounded-xl border">${currentLang === 'ar' ? 'لا توجد ختمات معتمدة لهذا الطالب حتى الآن.' : 'No approved Khatmas for this student yet.'}</p>`;
                return;
            }
            container.innerHTML = student.active_khatmas.map((k, idx) => `<div class="bg-white p-4 rounded-xl border-l-4 border-l-amber-500 shadow-sm"><span class="text-[10px] font-black bg-amber-50 text-amber-700 px-2 py-0.5 rounded">#${idx + 1}</span><h5 class="font-black text-slate-800 text-sm mt-1">${k.qiraa} (${k.rewayah})</h5><p class="text-[11px] font-bold text-emerald-600 mt-1">${k.matn}</p></div>`).join('');
        };

        window.populateSanadKhatmasForReport = function(studentId) { 
            const khatmaSelect = document.getElementById('sanad-form-khatma');
            if(!khatmaSelect) return;
            const student = dbStudents.find(s => String(s.id) === String(studentId));
            khatmaSelect.innerHTML = (!student || !student.active_khatmas || student.active_khatmas.length === 0)
                ? `<option value="ختمة السند المتصل">${currentLang === 'ar' ? 'ختمة السند المتصل (افتراضي)' : 'Connected Sanad Khatma (Default)'}</option>`
                : student.active_khatmas.map((k, idx) => `<option value="${k.qiraa} - ${k.rewayah}">${idx + 1}. ${k.qiraa} (${k.rewayah})</option>`).join('');
        };

        window.submitSanadReport = async function(e) {
            if (e) e.preventDefault();
            const stdId = document.getElementById('sanad-form-student')?.value;
            const std = dbStudents.find(s => String(s.id).trim() === String(stdId).trim());
            if (!std || !currentTeacherObj) return;

            const isStuEn = (getStudentPreferredLang(std) === 'en');
            const khatmaName = document.getElementById('sanad-form-khatma')?.value || 'Sanad Khatma';
            const generalEval = document.getElementById('sanad-general-rating')?.value || 'ممتاز / Excellent';
            const notes = document.getElementById('sanad-rep-notes')?.value.trim();
            const dateStr = document.getElementById('form-date-input')?.value || new Date().toISOString().split('T')[0];

            const sF = document.getElementById('sanad-rep-s-from')?.value;
            const aF = document.getElementById('sanad-rep-a-from')?.value;
            const sT = document.getElementById('sanad-rep-s-to')?.value;
            const aT = document.getElementById('sanad-rep-a-to')?.value;

            const sFromObj = quranSurahs.find(s => s.id == sF);
            const sToObj = quranSurahs.find(s => s.id == sT);

            const reportData = { track: 'sanad', khatma: khatmaName, read_from: { surah: sF, ayah: aF }, read_to: { surah: sT, ayah: aT }, general_evaluation: generalEval, notes: notes };
            const jsonPayload = `[JSON_REPORT] ${JSON.stringify(reportData)}`;
            

            try {
                await supabaseClient.from('attendance').delete().eq('student_id', stdId).eq('date', dateStr);
                await supabaseClient.from('attendance').insert([{ teacher_id: currentTeacherObj.id, tName: currentTeacherObj.name_ar, student_id: stdId, sName: std.name, date: dateStr, status: 'present', notes: jsonPayload }]);
                await supabaseClient.from('student_notifications').insert([{
                    target: std.name, type: 'success',
                    title: isStuEn ? '🎓 New Sanad Session Report' : '🎓 تقرير إقراء السند الجديد',
                    body: isStuEn
                        ? `Sanad session (${khatmaName}) logged from Surah ${sFromObj?.en || sF} (${aF}) to Surah ${sToObj?.en || sT} (${aT}). Grade: ${formatRatingForStudentLang(generalEval, true)}.`
                        : `تم توثيق مجلس إقراء السند (${khatmaName}) من سورة ${sFromObj?.ar || sF} (${aF}) إلى سورة ${sToObj?.ar || sT} (${aT}). التقييم: ${formatRatingForStudentLang(generalEval, false)}.`
                }]);

                if (document.getElementById('autopilot-on-report-cb')?.checked !== false && typeof sendSilentCloudWhatsApp === 'function') {
                    const waText = isStuEn
                        ? `🕌 *Safwat Al-Huffaz Academy*\n🎓 *Connected Sanad Recitation Report*\n👤 *Student:* ${std.name}\n📜 *Khatma:* ${khatmaName}\n📖 *Recited:* Surah ${sFromObj?.en || sF} (${aF}) to Surah ${sToObj?.en || sT} (${aT})\n⭐ *Grade:* ${formatRatingForStudentLang(generalEval, true)}\n📌 *Notes:* ${notes}`
                        : `🕌 *أكاديمية صفوة الحفاظ*\n🎓 *تقرير مجلس إقراء السند المتصل*\n👤 *الطالب:* ${std.name}\n📜 *الختمة:* ${khatmaName}\n📖 *المقدار المقروء:* من سورة ${sFromObj?.ar || sF} (${aF}) إلى سورة ${sToObj?.ar || sT} (${aT})\n⭐ *التقييم:* ${formatRatingForStudentLang(generalEval, false)}\n📌 *الملاحظات:* ${notes}`;
                    sendSilentCloudWhatsApp(std, waText);
                }

                showToast(currentLang === 'ar' ? '✅ تم حفظ وإرسال تقرير السند بلغة الطالب!' : '✅ Sanad report saved & sent!', 'success');
                renderFinancials();
            } catch (err) { showToast('❌ ' + err.message, 'error'); }
        };

        window.calcSanadPages = async function() {
            const sF = document.getElementById('sanad-rep-s-from')?.value;
            const aF = document.getElementById('sanad-rep-a-from')?.value;
            const sT = document.getElementById('sanad-rep-s-to')?.value;
            const aT = document.getElementById('sanad-rep-a-to')?.value;
            const badge = document.getElementById('sanad-pages-calc-badge');
            if (!sF || !aF || !sT || !aT || !badge) return;
            try {
                const [r1, r2] = await Promise.all([
                    fetch(`https://api.quran.com/api/v4/verses/by_key/${sF}:${aF}`).then(res => res.json()),
                    fetch(`https://api.quran.com/api/v4/verses/by_key/${sT}:${aT}`).then(res => res.json())
                ]);
                const p1 = r1?.verse?.page_number, p2 = r2?.verse?.page_number;
                if (p1 && p2) {
                    badge.innerText = currentLang === 'ar'
                        ? `📖 إجمالي المقدار: ${Math.max(1, p2 - p1 + 1)} صفحات (من ص ${p1} إلى ص ${p2})`
                        : `📖 Total Pages: ${Math.max(1, p2 - p1 + 1)} pages (Page ${p1} to ${p2})`;
                }
            } catch(e) {}
        };

        // ================= 🖨️ طباعة التقارير (تتكيف تلقائياً مع لغة الطالب المختار `is_arab`) =================
        function collectCurrentFormReportData() {
            return {
                track: currentActiveReportTrack,
                duration: document.getElementById('form-duration')?.value || '60 mins',
                session: document.getElementById('form-lesson-num')?.value || '1',
                quran: currentActiveReportTrack === 'quran' ? {
                    new: document.getElementById('enable-quran-new')?.checked ? { sF: document.getElementById('quran-new-s-from')?.value, aF: document.getElementById('quran-new-a-from')?.value, sT: document.getElementById('quran-new-s-to')?.value, aT: document.getElementById('quran-new-a-to')?.value, rt: document.getElementById('quran-new-rating')?.value } : null,
                    rec: document.getElementById('enable-quran-rec')?.checked ? { sF: document.getElementById('quran-rec-s-from')?.value, aF: document.getElementById('quran-rec-a-from')?.value, sT: document.getElementById('quran-rec-s-to')?.value, aT: document.getElementById('quran-rec-a-to')?.value, rt: document.getElementById('quran-rec-rating')?.value } : null,
                    dis: document.getElementById('enable-quran-dis')?.checked ? { sF: document.getElementById('quran-dis-s-from')?.value, aF: document.getElementById('quran-dis-a-from')?.value, sT: document.getElementById('quran-dis-s-to')?.value, aT: document.getElementById('quran-dis-a-to')?.value, rt: document.getElementById('quran-dis-rating')?.value } : null,
                    matn: document.getElementById('enable-matn-track')?.checked ? { name: document.getElementById('matn-name-select')?.value, from: document.getElementById('matn-line-from')?.value, to: document.getElementById('matn-line-to')?.value, rating: document.getElementById('matn-rating-select')?.value } : null,
                    hadith: document.getElementById('enable-hadith-track')?.checked ? { cat: document.getElementById('hadith-category-select')?.value, num: document.getElementById('hadith-number-input')?.value } : null,
                    next_new: document.getElementById('enable-quran-next')?.checked ? { sF: document.getElementById('quran-next-s-from')?.value, aF: document.getElementById('quran-next-a-from')?.value, sT: document.getElementById('quran-next-s-to')?.value, aT: document.getElementById('quran-next-a-to')?.value } : null,
                    next_rec: document.getElementById('enable-quran-next-rec')?.checked ? { sF: document.getElementById('quran-next-rec-s-from')?.value, aF: document.getElementById('quran-next-rec-a-from')?.value, sT: document.getElementById('quran-next-rec-s-to')?.value, aT: document.getElementById('quran-next-rec-a-to')?.value } : null,
                    next_dis: document.getElementById('enable-quran-next-dis')?.checked ? { sF: document.getElementById('quran-next-dis-s-from')?.value, aF: document.getElementById('quran-next-dis-a-from')?.value, sT: document.getElementById('quran-next-dis-s-to')?.value, aT: document.getElementById('quran-next-dis-a-to')?.value } : null,
                    next_matn: document.getElementById('enable-matn-next')?.checked ? { name: document.getElementById('matn-next-name-select')?.value, from: document.getElementById('matn-next-line-from')?.value, to: document.getElementById('matn-next-line-to')?.value } : null,
                    next_hadith: document.getElementById('enable-hadith-next')?.checked ? { cat: document.getElementById('hadith-next-category-select')?.value, num: document.getElementById('hadith-next-number-input')?.value } : null,
                    notes: document.getElementById('quran-final-notes')?.value.trim()
                } : null,
                arabic: currentActiveReportTrack === 'arabic' ? {
                    level: document.getElementById('arabic-level-select')?.value,
                    unitId: document.getElementById('arabic-lesson-select')?.value,
                    rt: document.getElementById('arabic-rating')?.value,
                    next: document.getElementById('arabic-next-assignment')?.value.trim(),
                    notes: document.getElementById('arabic-notes')?.value.trim()
                } : null
            };
        }

        window.printDailyReport = function() {
            const stdId = document.getElementById('form-student-select').value;
            const std = dbStudents.find(s => String(s.id).trim() === String(stdId).trim());
            if(!std) return;

            const isStuEn = (getStudentPreferredLang(std) === 'en');
            const dateStr = document.getElementById('form-date-input').value;
            const repData = collectCurrentFormReportData();
            const formattedText = buildFullStudentReportText(std, repData, dateStr).replace(/\*/g, '');

            const zone = document.getElementById('daily-print-zone');
            zone.setAttribute('dir', isStuEn ? 'ltr' : 'rtl');
            document.getElementById('p-daily-title').innerText = isStuEn ? 'Safwat Al-Huffaz Academy for Quran & Languages' : 'أكاديمية صفوة الحفاظ للقرآن واللغات';
            document.getElementById('p-daily-sub').innerText = isStuEn ? 'Official Session Progress Report' : 'تقرير متابعة الحصة التعليمية';
            document.getElementById('p-lbl-student').innerText = isStuEn ? 'Student Name:' : 'اسم الطالب:';
            document.getElementById('print-daily-student').innerText = std.name;
            document.getElementById('p-lbl-date').innerText = isStuEn ? 'Date:' : 'التاريخ:';
            document.getElementById('print-daily-date').innerText = dateStr;
            document.getElementById('p-lbl-teacher').innerText = isStuEn ? 'Certified Academy Instructor' : 'معلم الأكاديمية المعتمد';
            document.getElementById('print-daily-teacher').innerText = isStuEn ? (currentTeacherObj?.name_en || currentTeacherObj?.name_ar || 'Instructor') : (currentTeacherObj?.name_ar || 'معلم الأكاديمية');
            document.getElementById('print-daily-content').innerHTML = `<pre class="p-5 bg-slate-50 rounded-2xl border text-xs font-bold whitespace-pre-wrap leading-relaxed font-sans">${formattedText}</pre>`;

            document.body.classList.add('print-daily');
            window.print();
            setTimeout(() => document.body.classList.remove('print-daily'), 1000);
        };

        window.printExamReport = function(e) {
            if(e) e.preventDefault();
            const stdId = document.getElementById('exam-student-select').value;
            const std = dbStudents.find(s => String(s.id) === String(stdId));
            if(!std) return;

            const isStuEn = (getStudentPreferredLang(std) === 'en');
            const zone = document.getElementById('exam-print-zone');
            zone.setAttribute('dir', isStuEn ? 'ltr' : 'rtl');

            document.getElementById('p-exam-title').innerText = isStuEn ? 'Official Exam Evaluation Certificate' : 'تقرير تقييم واختبار';
            document.getElementById('p-exam-sub').innerText = isStuEn ? 'Safwat Al-Huffaz Academy for Quran & Languages' : 'أكاديمية صفوة الحفاظ للقرآن الكريم واللغات';
            document.getElementById('p-ex-lbl-student').innerText = isStuEn ? 'Student Name:' : 'اسم الطالب:';
            document.getElementById('print-exam-student-name').innerText = std.name;
            document.getElementById('p-ex-lbl-date').innerText = isStuEn ? 'Date:' : 'التاريخ:';
            document.getElementById('print-exam-date').innerText = new Date().toISOString().split('T')[0];
            document.getElementById('p-ex-lbl-title').innerText = isStuEn ? 'Exam Title:' : 'عنوان الاختبار:';
            document.getElementById('print-exam-type-val').innerText = document.getElementById('exam-title-input').value || (isStuEn ? 'Evaluation Exam' : 'اختبار تقييم');
            document.getElementById('p-ex-lbl-track').innerText = isStuEn ? 'Study Track:' : 'مسار الدراسة:';
            document.getElementById('print-exam-track-val').innerText = std.subject || (isStuEn ? 'Holy Quran' : 'القرآن الكريم');
            document.getElementById('p-ex-lbl-result').innerText = isStuEn ? 'Final Score & Percentage' : 'النتيجة والدرجة المستحقة';
            document.getElementById('print-exam-score-display').innerText = `${document.getElementById('exam-student-score-input')?.value || 95} / ${document.getElementById('exam-max-score-input')?.value || 100}`;
            document.getElementById('print-exam-perc-display').innerText = document.getElementById('exam-perc-badge')?.innerText || '95%';
            document.getElementById('p-ex-lbl-notes').innerText = isStuEn ? 'Instructor Feedback:' : 'ملاحظات المعلم وتوصياته:';
            document.getElementById('print-exam-notes-val').innerText = document.getElementById('exam-final-notes')?.value || (isStuEn ? 'Excellent performance, Mashallah.' : 'ممتاز وبارك الله فيك.');
            document.getElementById('p-ex-lbl-sign').innerText = isStuEn ? 'Certified Instructor Signature' : 'توقيع المعلم المعتمد';
            document.getElementById('print-teacher-sign').innerText = isStuEn ? (currentTeacherObj?.name_en || currentTeacherObj?.name_ar || 'Instructor') : (currentTeacherObj?.name_ar || 'معلم الأكاديمية');

            document.body.classList.add('print-exam');
            window.print();
            setTimeout(() => document.body.classList.remove('print-exam'), 1000);
        };

        // ================= 📖 محرك المصحف الملكي الفاخر للقراءات العشر وتصحيح الأخطاء =================
        let currentAssessmentStudent = null;
        window.__smGetAssessedStudent = () => currentAssessmentStudent;
        let currentAssessedSurah = 1;
        let currentAssessedMistakes = [];
        window.__smGetMistakes = () => currentAssessedMistakes;
        let currentSelectedWords = [];
        let currentMushafFontSize = 30;
        let currentMushafTheme = 'cream';
        let currentMushafLangMode = 'ar';
        let lastPresetErrEn = '';

        const mistakeCategoryDict = {
            'major': { key: 'major', ar: 'لحن جلي (تشكيل/حرف)', en: 'Major Mistake (Vowel / Letter)', defaultErrAr: 'تغيير حركة / مخرج حرف', defaultErrEn: 'Incorrect vowel or letter articulation', defaultNoteAr: 'يرجى الانتباه لضبط حركات الإعراب وتحقيق مخارج الحروف', defaultNoteEn: 'Pronounce the vowel and letter articulation point accurately', weight: 2.5, badgeClass: 'bg-rose-600 text-white ring-2 ring-rose-300', cardBadge: 'bg-rose-100 text-rose-800 border-rose-300' },
            'tajweed': { key: 'tajweed', ar: 'لحن خفي (تجويد/مد/غنة)', en: 'Tajweed Rule (Madd / Ghunnah)', defaultErrAr: 'عدم إتمام حكم التجويد', defaultErrEn: 'Incomplete Tajweed rule', defaultNoteAr: 'مراعاة أزمنة الغنن ومقادير المدود والتفخيم والترقيق', defaultNoteEn: 'Maintain proper duration for Ghunnah and Madd', weight: 1.0, badgeClass: 'bg-orange-500 text-white ring-2 ring-orange-300', cardBadge: 'bg-orange-100 text-orange-800 border-orange-300' },
            'waqf': { key: 'waqf', ar: 'خطأ في الوقف والابتداء', en: 'Stopping & Starting (Waqf)', defaultErrAr: 'وقف أو ابتداء غير تام', defaultErrEn: 'Improper pause or restart', defaultNoteAr: 'اختيار موضع وقف حسن يتم به المعنى', defaultNoteEn: 'Pause at a complete meaning and reconnect properly', weight: 1.0, badgeClass: 'bg-blue-500 text-white ring-2 ring-blue-300', cardBadge: 'bg-blue-100 text-blue-800 border-blue-300' },
            'hifz': { key: 'hifz', ar: 'تردد / ضعف حفظ', en: 'Hesitation / Memorization (Hifz)', defaultErrAr: 'تردد في استحضار الكلمة', defaultErrEn: 'Hesitation in recalling word', defaultNoteAr: 'يحتاج لتكرار الآية وربطها بما بعدها', defaultNoteEn: 'Repeat the verse 10 times and link it with the next Ayah', weight: 0.5, badgeClass: 'bg-yellow-400 text-slate-900 ring-2 ring-yellow-300', cardBadge: 'bg-yellow-100 text-yellow-900 border-yellow-400' },
            'riwayah': { key: 'riwayah', ar: 'خلف في أصول/فرش الرواية', en: 'Riwayah Variation', defaultErrAr: 'عدم ضبط وجه الرواية', defaultErrEn: 'Did not apply Riwayah rule', defaultNoteAr: 'الالتزام بأصول وفرش الرواية المقروء بها', defaultNoteEn: 'Follow the specific Usul and Farsh of the selected Riwayah', weight: 2.0, badgeClass: 'bg-purple-600 text-white ring-2 ring-purple-300', cardBadge: 'bg-purple-100 text-purple-800 border-purple-300' }
        };

        const riwayahMetadataDB = {
            'hafs': { nameAr: 'رواية حفص عن عاصم', nameEn: 'Hafs \'an \'Asim', rulesAr: 'الأصول المعتمدة: رواية حفص عن عاصم من طريق الشاطبية • توسط المتصل والمنفصل (4-5 حركات).', rulesEn: 'Usul: Hafs from Asim • Madd (4-5 counts).' },
            'warsh': { nameAr: 'رواية ورش عن نافع المدني', nameEn: 'Warsh \'an Nafi\'', rulesAr: 'أصول ورش: حذف الألف في (مَلِكِ) • نقل حركة الهمز للساكن قبله • إبدال الهمز الساكن.', rulesEn: 'Warsh Usul: (Maliki) without Alif • Naql • Replacing silent Hamza.' },
            'qaloon': { nameAr: 'رواية قالون عن نافع المدني', nameEn: 'Qaloon \'an Nafi\'', rulesAr: 'أصول قالون: قصر (مَلِكِ) بلا ألف • إسكان وصِلَة ميم الجمع.', rulesEn: 'Qaloon Usul: (Maliki) without Alif • Silah of Meem Al-Jam\'.' },
            'shouba': { nameAr: 'رواية شعبة عن عاصم الكوفي', nameEn: 'Shu\'bah \'an \'Asim', rulesAr: 'أصول وفرش شعبة: همز (هُزُؤًا، كُفُؤًا) • إمالة أدرى ورمى وأعمى.', rulesEn: 'Shu\'bah Usul: Pronouncing Hamza in (Huzu\'an, Kufu\'an).' },
            'bazzi': { nameAr: 'رواية البزي عن ابن كثير المكي', nameEn: 'Al-Bazzi \'an Ibn Kathir', rulesAr: 'أصول البزي: (مَلِكِ) بلا ألف • صلة ميم الجمع بواو لفظية مطلقاً.', rulesEn: 'Al-Bazzi: Full Silah of Meem Al-Jam\'.' },
            'qunbul': { nameAr: 'رواية قنبل عن ابن كثير المكي', nameEn: 'Qunbul \'an Ibn Kathir', rulesAr: 'أصول قنبل: قراءة (ٱلسِّرَٰطَ) بالسين الخالصة • صلة ميم الجمع مطلقاً.', rulesEn: 'Qunbul: Reading (As-Sirat) with Seen.' },
            'doori': { nameAr: 'رواية الدوري عن أبي عمرو البصري', nameEn: 'Ad-Doori \'an Abi \'Amr', rulesAr: 'أصول الدوري: (مَلِكِ) بلا ألف • إمالة ذوات الراء.', rulesEn: 'Ad-Doori: Imalah of words ending with Ra + Alif.' },
            'susi': { nameAr: 'رواية السوسي عن أبي عمرو البصري', nameEn: 'As-Susi \'an Abi \'Amr', rulesAr: 'أصول السوسي: الإدغام الكبير للمتماثلين والمتقاربين • إبدال الهمز المفرد الساكن.', rulesEn: 'As-Susi: Major Idgham • Replacing silent Hamza.' },
            'ibn_amir': { nameAr: 'قراءة ابن عامر الشامي', nameEn: 'Ibn \'Amir Ash-Shami', rulesAr: 'أصول ابن عامر: (مَلِكِ) بلا ألف • توسط المنفصل والمتصل.', rulesEn: 'Ibn Amir: (Maliki) without Alif.' },
            'hamza': { nameAr: 'قراءة حمزة والكسائي الكوفيين', nameEn: 'Hamzah & Al-Kisa\'i', rulesAr: 'أصول حمزة والكسائي: طول المتصل والمنفصل (6 حركات) • الإمالة الكبرى.', rulesEn: 'Hamzah & Kisa\'i: 6 counts Madd • Major Imalah.' },
            'abu_jaafar': { nameAr: 'قراءة أبي جعفر المدني ويعقوب الحضرمي', nameEn: 'Abu Ja\'far & Ya\'qub', rulesAr: 'أصول أبي جعفر ويعقوب: صلة ميم الجمع لأبي جعفر • إثبات هاء السكت ليعقوب.', rulesEn: 'Abu Ja\'far & Ya\'qub: Silah of Meem Al-Jam\'.' },
            'indopak': { nameAr: 'المصحف بالرسم الهندي (IndoPak Script)', nameEn: 'IndoPak Script Mushaf', rulesAr: 'الرسم الهندي الواضح لغير الناطقين بالعربية.', rulesEn: 'Clear IndoPak script ideal for non-Arab students.' }
        };

        function transformWordByRiwayah(wordText, surahNum, ayahNum, riwayahKey) {
            let transformed = wordText, farshNoteAr = '', farshNoteEn = '';
            if (surahNum === 1 && ayahNum === 4 && (wordText.includes('مَٰلِكِ') || wordText.includes('مَالِكِ')) && ['warsh', 'qaloon', 'bazzi', 'qunbul', 'doori', 'susi', 'ibn_amir'].includes(riwayahKey)) {
                transformed = 'مَلِكِ'; farshNoteAr = 'فرش الرواية: بحذف الألف (مَلِكِ)'; farshNoteEn = 'Riwayah Farsh: Without Alif (Maliki)';
            }
            if ((wordText.includes('ٱلصِّرَٰطَ') || wordText.includes('صِرَٰطَ')) && riwayahKey === 'qunbul') {
                transformed = wordText.replace('صِّ', 'سِّ').replace('صِ', 'سِ'); farshNoteAr = 'فرش قنبل: بالسين الخالصة'; farshNoteEn = 'Qunbul Farsh: Read with Seen';
            }
            if (wordText.includes('عَلَيْهِمْ') || wordText.includes('إِلَيْهِمْ') || wordText.includes('لَدَيْهِمْ')) {
                if (riwayahKey === 'hamza') { transformed = wordText.replace('هِمْ', 'هُمْ'); farshNoteAr = 'أصول حمزة: بضم الهاء'; farshNoteEn = 'Hamzah Usul: Dammah on Ha'; }
                else if (['bazzi', 'qunbul', 'abu_jaafar', 'qaloon'].includes(riwayahKey)) { transformed = wordText.replace('هِمْ', 'هِمُو'); farshNoteAr = 'أصول الرواية: صلة ميم الجمع بواو لفظية'; farshNoteEn = 'Riwayah Usul: Silah of Meem Al-Jam\''; }
            }
            if (['warsh', 'susi', 'abu_jaafar'].includes(riwayahKey) && (wordText.includes('يُؤْمِنُ') || wordText.includes('مُؤْمِن'))) {
                transformed = wordText.replace('ؤْ', 'و'); farshNoteAr = 'أصول الرواية: إبدال الهمز الساكن حرف مد'; farshNoteEn = 'Riwayah Usul: Replacing silent Hamza';
            }
            return { text: transformed, isFarsh: farshNoteAr !== '', farshNoteAr, farshNoteEn };
        }

        window.onMushafReportLangChange = function(langMode) { currentMushafLangMode = langMode; renderMushafMistakesSidePanel(); };
        window.changeMushafFontSize = function(delta) {
            currentMushafFontSize = Math.min(48, Math.max(20, currentMushafFontSize + delta));
            document.querySelectorAll('#mushaf-words-canvas .mushaf-text').forEach(el => { el.style.fontSize = `${currentMushafFontSize}px`; });
        };
        window.setMushafPaperTheme = function(theme) {
            currentMushafTheme = theme;
            document.querySelectorAll('#mushaf-words-canvas .mushaf-paper').forEach(paper => {
                paper.classList.remove('theme-sepia', 'theme-night');
                if (theme === 'sepia') paper.classList.add('theme-sepia');
                if (theme === 'night') paper.classList.add('theme-night');
            });
        };
        window.applyMushafAyahFilter = function() {
            const fromAyah = parseInt(document.getElementById('mushaf-filter-from')?.value) || 1;
            const toAyah = parseInt(document.getElementById('mushaf-filter-to')?.value) || 286;
            document.querySelectorAll('#mushaf-words-canvas [data-ayah-num]').forEach(el => {
                const aNum = parseInt(el.getAttribute('data-ayah-num'));
                el.style.display = (aNum >= fromAyah && aNum <= toAyah) ? 'inline' : 'none';
            });
        };

        window.openMushafAssessment = async function(studentId, surahNumber = 1) {
            if (!studentId) return showToast(currentLang === 'ar' ? '⚠️ يرجى تحديد الطالب أولاً!' : '⚠️ Please select a student first!', 'warning');
            currentAssessmentStudent = dbStudents.find(s => String(s.id).trim() === String(studentId).trim());
            currentAssessedSurah = parseInt(surahNumber) || 1;
            currentAssessedMistakes = [];

            const stuLang = getStudentPreferredLang(currentAssessmentStudent);
            currentMushafLangMode = (stuLang === 'en') ? 'en' : 'ar';
            const langModeSel = document.getElementById('mushaf-report-lang-mode');
            if (langModeSel) langModeSel.value = currentMushafLangMode;
            
            const surahPicker = document.getElementById('mushaf-surah-picker');
            if (surahPicker) surahPicker.innerHTML = quranSurahs.map(s => `<option value="${s.id}" ${s.id === currentAssessedSurah ? 'selected' : ''}>${s.id}. ${s.ar} - ${s.en} (${s.ayahs})</option>`).join('');

            const badgeEl = document.getElementById('mushaf-target-student-badge');
            if (badgeEl) badgeEl.innerText = `${currentAssessmentStudent?.name || '---'} • [${stuLang === 'en' ? '🇬🇧 Non-Arab (English Report)' : '🇸🇦 طالب عربي (تقرير عربي)'}]`;
            
            document.getElementById('mushaf-assessment-modal').classList.remove('hidden');
            renderMushafMistakesSidePanel();
            await loadMushafSurahWords(currentAssessedSurah);
        };

        window.loadMushafSurahWords = async function(surahId) {
            currentAssessedSurah = parseInt(surahId) || 1;
            const canvas = document.getElementById('mushaf-words-canvas');
            if (!canvas) return;

            const sObj = quranSurahs.find(s => s.id === currentAssessedSurah);
            if (document.getElementById('mushaf-filter-from')) document.getElementById('mushaf-filter-from').value = 1;
            if (document.getElementById('mushaf-filter-to') && sObj) document.getElementById('mushaf-filter-to').value = sObj.ayahs;

            const riwayahKey = document.getElementById('mushaf-riwayah-select')?.value || 'hafs';
            const riwayahMeta = riwayahMetadataDB[riwayahKey] || riwayahMetadataDB['hafs'];
            if (document.getElementById('riwayah-active-rules-text')) document.getElementById('riwayah-active-rules-text').innerText = currentMushafLangMode === 'en' ? riwayahMeta.rulesEn : riwayahMeta.rulesAr;

            const apiEdition = (riwayahKey === 'indopak') ? 'quran-indopak' : 'quran-uthmani';
            canvas.innerHTML = `<div class="py-32 text-slate-600 font-black animate-pulse">${currentLang === 'ar' ? `⏳ جاري فتح الصحيفة الشريفة (${riwayahMeta.nameAr})...` : `⏳ Loading Royal Mushaf (${riwayahMeta.nameEn})...`}</div>`;

            try {
                const res = await fetch(`https://api.alquran.cloud/v1/surah/${currentAssessedSurah}/${apiEdition}`);
                const json = await res.json();
                const cleanSurahTitle = (json.data.name || '').replace(/^(سُورَةُ|سورة)\s+/g, '').trim();
                const revelationTypeAr = json.data.revelationType === 'Meccan' ? 'مكية' : 'مدنية';
                const ayahsData = json.data.ayahs;
                const pagesMap = {};
                ayahsData.forEach(ayah => { if (!pagesMap[ayah.page]) pagesMap[ayah.page] = []; pagesMap[ayah.page].push(ayah); });

                let themeClass = currentMushafTheme === 'sepia' ? 'theme-sepia' : (currentMushafTheme === 'night' ? 'theme-night' : '');
                let html = '';

                for (const [pageNum, pageAyahs] of Object.entries(pagesMap)) {
                    const firstAyah = pageAyahs[0];
                    html += `
                    <div class="mushaf-paper ${themeClass}">
                        <div class="mushaf-frame">
                            <span class="mushaf-corner tl"></span><span class="mushaf-corner tr"></span>
                            <span class="mushaf-corner bl"></span><span class="mushaf-corner br"></span>
                            <div class="mushaf-frame-inner">
                                <div class="mushaf-header">
                                    <span class="mushaf-header-ribbon"><span>❖</span> <span>الجزء ${firstAyah.juz.toLocaleString('ar-EG')}</span></span>
                                    <span class="mushaf-header-ribbon"><span>📖</span> <span>سُورَةُ ${cleanSurahTitle} (${riwayahMeta.nameAr})</span></span>
                                    <span class="mushaf-header-ribbon"><span>صحيفة ${parseInt(pageNum).toLocaleString('ar-EG')}</span> <span>❖</span></span>
                                </div>`;

                    if (firstAyah.numberInSurah === 1) {
                        html += `
                            <div class="surah-cartouche-wrapper">
                                <div class="surah-cartouche">
                                    <span class="surah-cartouche-side">${revelationTypeAr}</span>
                                    <span class="text-2xl sm:text-3xl font-black tracking-wide">سُورَةُ ${cleanSurahTitle}</span>
                                    <span class="surah-cartouche-side">آياتها ${(sObj?.ayahs || ayahsData.length).toLocaleString('ar-EG')}</span>
                                </div>
                            </div>`;
                        if (currentAssessedSurah !== 1 && currentAssessedSurah !== 9) {
                            html += `<div class="mushaf-basmalah text-2xl sm:text-3xl text-[#0b3b24] mb-6 font-black w-full text-center" style="font-family: 'Amiri Quran', serif;">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>`;
                        }
                    }

                    html += `<div class="mushaf-text" style="font-size: ${currentMushafFontSize}px;" dir="rtl">`;
                    pageAyahs.forEach(ayah => {
                        let ayahText = ayah.text;
                        if (currentAssessedSurah !== 1 && ayah.numberInSurah === 1) {
                            ["بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ", "بسم الله الرحمن الرحيم", "بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ"].forEach(b => {
                                if (ayahText.startsWith(b)) ayahText = ayahText.substring(b.length).trim();
                            });
                        }

                        const words = ayahText.split(/\s+/).filter(w => w.trim().length > 0);
                        html += `<span data-ayah-num="${ayah.numberInSurah}">`;

                        words.forEach((rawWordText, wordIdx) => {
                            const wordPos = wordIdx + 1;
                            const wordKey = `w_${currentAssessedSurah}_${ayah.numberInSurah}_${wordPos}`;
                            const farshResult = transformWordByRiwayah(rawWordText, currentAssessedSurah, ayah.numberInSurah, riwayahKey);
                            const wordText = farshResult.text;

                            let badgeClass = "q-word-default text-slate-950 hover:bg-amber-500/25";
                            if (farshResult.isFarsh) badgeClass += " word-riwayah-farsh px-1";

                            const safeWord = escJsAttr(wordText);
                            const safeFarshAr = escJsAttr(farshResult.farshNoteAr || '');
                            const safeFarshEn = escJsAttr(farshResult.farshNoteEn || '');

                            html += `<span id="${wordKey}" data-farsh-ar="${safeFarshAr}" data-farsh-en="${safeFarshEn}" onclick="onWordClicked(event, '${wordKey}', '${safeWord}', ${ayah.numberInSurah}, ${wordPos})" class="inline-block px-[3px] rounded-md cursor-pointer transition-all select-none ${badgeClass}">${escHtml(wordText)}</span> `;
                        });

                        html += `<span onclick="playAyahRecitationAudio(${ayah.number})" title="Listen to Sheikh Al-Husary" class="ayah-medallion cursor-pointer hover:scale-110 transition">${ayah.numberInSurah.toLocaleString('ar-EG')}</span> </span>`;
                    });

                    html += `<div class="mt-6 pt-3 border-t border-amber-600/20 text-center"><span class="text-[11px] font-bold text-amber-800/80 font-sans">✦ الصحيفة (${parseInt(pageNum).toLocaleString('ar-EG')}) • ${riwayahMeta.nameAr} • (🔊) ✦</span></div></div></div></div>`;
                }
                canvas.innerHTML = html;
            } catch (err) {
                canvas.innerHTML = `<div class="py-20 text-rose-600 font-bold">Error loading Mushaf page.</div>`;
            }
        };

        let currentMushafAudioPlayer = null;
        window.playAyahRecitationAudio = function(globalAyahNum) {
            if (currentMushafAudioPlayer) { currentMushafAudioPlayer.pause(); }
            currentMushafAudioPlayer = new Audio(`https://cdn.islamic.network/quran/audio/128/ar.husary/${globalAyahNum}.mp3`);
            currentMushafAudioPlayer.play();
            showToast(currentLang === 'ar' ? '🔊 جاري تلاوة الآية بصوت الشيخ محمود خليل الحصري...' : '🔊 Playing Ayah audio (Sheikh Al-Husary)...', 'info');
        };

        window.closeMushafModal = function() {
            document.getElementById('mushaf-assessment-modal')?.classList.add('hidden');
            if (currentMushafAudioPlayer) currentMushafAudioPlayer.pause();
            closeFloatingToolbar();
        };

        window.onWordClicked = function(event, domId, wordText, ayahNum, wordPos) {
            if(event) event.stopPropagation();
            const riwayahKey = document.getElementById('mushaf-riwayah-select')?.value || 'hafs';
            const riwayahMeta = riwayahMetadataDB[riwayahKey] || riwayahMetadataDB['hafs'];
            const wordEl = document.getElementById(domId);

            currentSelectedWords = [{ domId, wordText, ayahNum, wordPos, surahNum: currentAssessedSurah, riwayah: riwayahMeta.nameAr, riwayahEn: riwayahMeta.nameEn, farshAr: wordEl?.getAttribute('data-farsh-ar') || '', farshEn: wordEl?.getAttribute('data-farsh-en') || '' }];
            document.getElementById('floating-toolbar-word-preview').innerText = wordText;

            const alreadyLogged = currentAssessedMistakes.some(m => m.domId.split(',').includes(domId));
            document.getElementById('btn-remove-word-mistake')?.classList.toggle('hidden', !alreadyLogged);

            const toolbar = document.getElementById('quick-floating-toolbar');
            const rect = wordEl.getBoundingClientRect();
            toolbar.classList.remove('hidden');
            setTimeout(() => {
                const tbRect = toolbar.getBoundingClientRect();
                toolbar.style.top = `${Math.max(15, rect.top - tbRect.height - 12)}px`;
                toolbar.style.left = `${Math.max(12, Math.min(window.innerWidth - tbRect.width - 12, rect.left + (rect.width / 2) - (tbRect.width / 2)))}px`;
                toolbar.classList.remove('opacity-0', 'scale-95');
                toolbar.classList.add('opacity-100', 'scale-100');
            }, 10);
        };

        window.closeFloatingToolbar = function() {
            const toolbar = document.getElementById('quick-floating-toolbar');
            if (toolbar) {
                toolbar.classList.remove('opacity-100', 'scale-100');
                toolbar.classList.add('opacity-0', 'scale-95');
                setTimeout(() => toolbar.classList.add('hidden'), 150);
            }
        };

        function renderMushafMistakesSidePanel() {
            const listEl = document.getElementById('mushaf-mistakes-side-list');
            let totalDeducted = 0;
            currentAssessedMistakes.forEach(m => { totalDeducted += (mistakeCategoryDict[m.catKey]?.weight || 1); });
            const finalScore = Math.max(50, (100 - totalDeducted)).toFixed(1).replace(/\.0$/, '');

            if (document.getElementById('session-mistakes-counter')) document.getElementById('session-mistakes-counter').innerText = currentAssessedMistakes.length;
            if (document.getElementById('mushaf-side-score')) document.getElementById('mushaf-side-score').innerText = `${finalScore}%`;
            if (document.getElementById('mushaf-live-score-badge')) document.getElementById('mushaf-live-score-badge').innerText = `${finalScore}% 🌟`;
            if (!listEl) return;

            const isEnMode = (currentMushafLangMode === 'en');
            listEl.innerHTML = currentAssessedMistakes.map((m, idx) => {
                const sObj = quranSurahs.find(s => parseInt(s.id) === parseInt(m.surahNum));
                const sName = isEnMode ? (sObj?.en || m.surahNum) : (sObj?.ar || m.surahNum);
                const catObj = mistakeCategoryDict[m.catKey] || mistakeCategoryDict['major'];
                return `
                    <div class="bg-white p-3.5 rounded-2xl border shadow-2xs space-y-1.5">
                        <div class="flex justify-between items-center">
                            <span class="text-[10px] font-black px-2 py-0.5 rounded-full border ${catObj.cardBadge}">${isEnMode ? catObj.en : catObj.ar}</span>
                            <div class="flex items-center gap-1.5"><span class="text-[10px] font-bold text-slate-600">${isEnMode ? 'Surah' : 'سورة'} ${sName} • ${isEnMode ? 'Ayah' : 'آية'} ${m.ayahNum}</span><button onclick="deleteMistakeByIndex(${idx})" class="text-rose-600 text-xs cursor-pointer">🗑️</button></div>
                        </div>
                        <div class="flex justify-between bg-slate-50 px-3 py-1.5 rounded-xl text-sm">
                            <div><span class="text-[9px] text-emerald-600 block">${isEnMode ? 'Correct:' : 'الصواب:'}</span><strong class="text-emerald-800">${escHtml(m.wordText)}</strong></div>
                            <div class="text-end"><span class="text-[9px] text-rose-600 block">${isEnMode ? 'Error:' : 'نطق الطالب:'}</span><strong class="text-xs text-rose-700">${escHtml(isEnMode ? (m.studentMistakeEn || m.studentMistake) : m.studentMistake)}</strong></div>
                        </div>
                        ${(isEnMode ? m.noteEn : m.note) ? `<p class="text-[11px] font-bold text-amber-900 bg-amber-50 px-2.5 py-1 rounded-lg">💡 ${escHtml(isEnMode ? m.noteEn : m.note)}</p>` : ''}
                    </div>`;
            }).join('') || `<div class="text-center py-12 opacity-60"><span class="text-4xl block mb-2">✨</span><p class="text-xs font-black text-slate-700">${isEnMode ? 'No mistakes logged yet.. MashaAllah!' : 'لم يتم رصد أخطاء حتى الآن.. قراءة موفقة!'}</p></div>`;
        }

        window.deleteMistakeByIndex = function(idx) {
            const removed = currentAssessedMistakes[idx];
            if (!removed) return;
            removed.domId.split(',').forEach(id => {
                const el = document.getElementById(id);
                if (el) el.className = "inline-block px-[3px] rounded-md cursor-pointer q-word-default text-slate-950 hover:bg-amber-500/25";
            });
            currentAssessedMistakes.splice(idx, 1);
            renderMushafMistakesSidePanel();
        };

        window.removeMistakeFromCurrentWord = function() {
            if (!currentSelectedWords.length) return;
            const foundIdx = currentAssessedMistakes.findIndex(m => m.domId.split(',').includes(currentSelectedWords[0].domId));
            if (foundIdx !== -1) deleteMistakeByIndex(foundIdx);
            closeFloatingToolbar();
        };

        window.clearAllSessionMistakes = function() { while (currentAssessedMistakes.length > 0) deleteMistakeByIndex(0); };

        window.quickLogMistake = function(catKey) {
            if (!currentSelectedWords.length || !currentAssessmentStudent) return;
            const mainWord = currentSelectedWords[0];
            const catObj = mistakeCategoryDict[catKey] || mistakeCategoryDict['major'];
            currentAssessedMistakes.unshift({ domId: mainWord.domId, catKey, wordText: mainWord.wordText, ayahNum: mainWord.ayahNum, surahNum: mainWord.surahNum, riwayah: mainWord.riwayah, riwayahEn: mainWord.riwayahEn, studentMistake: catObj.defaultErrAr, studentMistakeEn: catObj.defaultErrEn, type: catObj.ar, typeEn: catObj.en, note: mainWord.farshAr || catObj.defaultNoteAr, noteEn: mainWord.farshEn || catObj.defaultNoteEn });
            const el = document.getElementById(mainWord.domId);
            if (el) el.className = `inline-block px-1.5 mx-0.5 rounded-lg cursor-pointer ${catObj.badgeClass} shadow-md font-bold`;
            renderMushafMistakesSidePanel();
            closeFloatingToolbar();
        };

        window.openFullMistakeModal = function() {
            closeFloatingToolbar();
            updatePopoverWordDisplay();
            document.getElementById('popover-student-error').value = '';
            document.getElementById('popover-qiraa-note').value = '';
            document.getElementById('popover-qiraa-note-en').value = '';
            document.getElementById('word-mistake-popover').classList.remove('hidden');
        };

        window.copyCorrectWordToErrorInput = function() {
            const inputEl = document.getElementById('popover-student-error');
            if (inputEl) { inputEl.value = document.getElementById('popover-correct-word')?.innerText || ''; inputEl.focus(); }
        };

        window.insertDiacritic = function(char) {
            const inputEl = document.getElementById('popover-student-error');
            if (!inputEl) return;
            inputEl.value += char;
            inputEl.focus();
        };

        window.applyBilingualMistakePreset = function(catKey, errAr, errEn, noteAr, noteEn) {
            document.getElementById('popover-mistake-type').value = catKey;
            lastPresetErrEn = errEn;
            document.getElementById('popover-student-error').value = currentMushafLangMode === 'en' ? errEn : errAr;
            document.getElementById('popover-qiraa-note').value = noteAr;
            document.getElementById('popover-qiraa-note-en').value = noteEn;
        };

        window.updatePopoverWordDisplay = function() {
            document.getElementById('popover-correct-word').innerText = currentSelectedWords.map(w => w.wordText).join(' ');
        };

        window.expandMistakeSelection = function(dir) {
            if(!currentSelectedWords.length) return;
            const ref = dir === 'next' ? currentSelectedWords[currentSelectedWords.length - 1] : currentSelectedWords[0];
            const nextPos = dir === 'next' ? ref.wordPos + 1 : ref.wordPos - 1;
            const nextDomId = `w_${currentAssessedSurah}_${ref.ayahNum}_${nextPos}`;
            const nextEl = document.getElementById(nextDomId);
            if(nextEl && !currentSelectedWords.some(w => w.domId === nextDomId)) {
                currentSelectedWords.push({ domId: nextDomId, wordText: nextEl.innerText.trim(), ayahNum: ref.ayahNum, wordPos: nextPos, surahNum: currentAssessedSurah, riwayah: ref.riwayah, riwayahEn: ref.riwayahEn });
                updatePopoverWordDisplay();
            }
        };

        window.closeMistakePopover = function() { document.getElementById('word-mistake-popover').classList.add('hidden'); };

        window.confirmSaveMistake = async function() {
            if (!currentSelectedWords.length || !currentAssessmentStudent) return;
            const catKey = document.getElementById('popover-mistake-type')?.value || 'major';
            const catObj = mistakeCategoryDict[catKey] || mistakeCategoryDict['major'];
            const errorSpoken = document.getElementById('popover-student-error').value.trim() || catObj.defaultErrAr;
            const qiraaNoteAr = document.getElementById('popover-qiraa-note')?.value.trim() || catObj.defaultNoteAr;
            const qiraaNoteEn = document.getElementById('popover-qiraa-note-en')?.value.trim() || catObj.defaultNoteEn;
            const combinedText = currentSelectedWords.map(w => w.wordText).join(' ');
            const mainWord = currentSelectedWords[0];

            currentAssessedMistakes.unshift({ domId: currentSelectedWords.map(w=>w.domId).join(','), catKey, wordText: combinedText, ayahNum: mainWord.ayahNum, surahNum: mainWord.surahNum, riwayah: mainWord.riwayah, riwayahEn: mainWord.riwayahEn, studentMistake: errorSpoken, studentMistakeEn: lastPresetErrEn || errorSpoken, type: catObj.ar, typeEn: catObj.en, note: qiraaNoteAr, noteEn: qiraaNoteEn });
            currentSelectedWords.forEach(w => {
                const el = document.getElementById(w.domId);
                if (el) el.className = `inline-block px-1.5 mx-0.5 rounded-lg cursor-pointer ${catObj.badgeClass} shadow-md font-bold`;
            });
            renderMushafMistakesSidePanel();
            closeMistakePopover();
        };

        // بناء جدول أخطاء المصحف حسب لغة الطالب (عربي أو إنجليزي)
        function buildFormattedMistakesTableText(studentObj = null) {
            const targetStu = studentObj || currentAssessmentStudent;
            const isStuEn = (getStudentPreferredLang(targetStu) === 'en');
            const scoreStr = document.getElementById('mushaf-side-score')?.innerText || '100%';

            if (isStuEn) {
                let text = `\n📌 [Recitation Corrections Log | Mastery Score: ${scoreStr}]:\n`;
                currentAssessedMistakes.forEach((m, idx) => {
                    const surahObj = quranSurahs.find(s => parseInt(s.id) === parseInt(m.surahNum));
                    text += `${idx + 1}. Surah ${surahObj ? surahObj.en : m.surahNum} (Ayah ${m.ayahNum}): [Word: ${m.wordText}] ➡️ [Error: ${m.studentMistakeEn || m.studentMistake}] | (${m.typeEn})${m.noteEn ? ' — Tip: ' + m.noteEn : ''}\n`;
                });
                return text;
            } else {
                let text = `\n📌 [تقرير رصد وتصويب أخطاء التلاوة | نسبة الإتقان: ${scoreStr}]:\n`;
                currentAssessedMistakes.forEach((m, idx) => {
                    const surahObj = quranSurahs.find(s => parseInt(s.id) === parseInt(m.surahNum));
                    text += `${idx + 1}. سورة ${surahObj ? surahObj.ar : m.surahNum} (آية ${m.ayahNum}): [الصواب: ${m.wordText}] ⬅️ [قرأها: ${m.studentMistake}] | (${m.type})${m.note ? ' — التصويب: ' + m.note : ''}\n`;
                });
                return text;
            }
        }

        window.applyMistakesToDailyReport = function() {
            if (!currentAssessedMistakes.length) return closeMushafModal();
            const quranNotesEl = document.getElementById('quran-final-notes');
            if (quranNotesEl) quranNotesEl.value = (quranNotesEl.value + '\n' + buildFormattedMistakesTableText(currentAssessmentStudent)).trim();
            closeMushafModal(); switchTab('reports'); toggleReportMode('daily');
            showToast(currentLang === 'ar' ? '✅ تم إدراج جدول الأخطاء بلغة الطالب في التقرير اليومي!' : '✅ Mistakes log inserted into Daily Report!', 'success');
        };

        window.applyMistakesToSanadReport = function() {
            if (!currentAssessedMistakes.length) return closeMushafModal();
            const sanadNotesEl = document.getElementById('sanad-rep-notes');
            if (sanadNotesEl) sanadNotesEl.value = (sanadNotesEl.value + '\n' + buildFormattedMistakesTableText(currentAssessmentStudent)).trim();
            closeMushafModal(); switchTab('reports'); toggleReportMode('sanad');
            showToast(currentLang === 'ar' ? '✅ تم إدراج جدول الأخطاء في تقرير السند!' : '✅ Mistakes log inserted into Sanad Report!', 'success');
        };

        window.sendMushafMistakesWhatsApp = function() {
            if (!currentAssessmentStudent || !currentAssessedMistakes.length) return;
            const isStuEn = (getStudentPreferredLang(currentAssessmentStudent) === 'en');
            const msg = isStuEn
                ? `🕌 *Safwat Al-Huffaz Academy*\n📖 *Quran Recitation Corrections Report*\n👤 *Student:* ${currentAssessmentStudent.name}\n${buildFormattedMistakesTableText(currentAssessmentStudent)}\n✨ Please review and practice these words carefully!`
                : `🕌 *أكاديمية صفوة الحفاظ*\n📖 *تقرير تصويب أخطاء التلاوة*\n👤 *الطالب:* ${currentAssessmentStudent.name}\n${buildFormattedMistakesTableText(currentAssessmentStudent)}\n✨ نرجو مراجعة هذه الكلمات وتكرارها بالضبط الصحيح!`;
            openParentWhatsAppChat(currentAssessmentStudent, msg, false);
        };

        // ================= 🎙️ تسجيل توجيه صوتي بصوت المعلم داخل التقرير =================
        window.toggleTeacherReportVoiceRecord = async function() {
            const btn = document.getElementById('btn-record-teacher-voice');
            const preview = document.getElementById('teacher-voice-note-preview');

            if (teacherVoiceRecorder && teacherVoiceRecorder.state === 'recording') {
                teacherVoiceRecorder.stop();
                btn.innerText = currentLang === 'ar' ? '🎙️ إعادة التسجيل' : '🎙️ Re-record';
                btn.className = 'bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-4 py-2 rounded-xl cursor-pointer';
                return;
            }

            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                teacherVoiceChunks = [];
                teacherVoiceRecorder = new MediaRecorder(stream);
                teacherVoiceRecorder.ondataavailable = e => { if (e.data.size > 0) teacherVoiceChunks.push(e.data); };
                teacherVoiceRecorder.onstop = () => {
                    recordedTeacherVoiceBlob = new Blob(teacherVoiceChunks, { type: 'audio/webm' });
                    if (preview) {
                        preview.src = URL.createObjectURL(recordedTeacherVoiceBlob);
                        preview.classList.remove('hidden');
                    }
                    stream.getTracks().forEach(t => t.stop());
                    showToast(currentLang === 'ar' ? '✅ تم تسجيل الملاحظة الصوتية بنجاح! ستُرفق مع التقرير تلقائياً.' : '✅ Voice note recorded!', 'success');
                };
                teacherVoiceRecorder.start();
                btn.innerText = currentLang === 'ar' ? '⏹️ إيقاف التسجيل...' : '⏹️ Stop Recording...';
                btn.className = 'bg-rose-600 animate-pulse text-white text-xs font-black px-4 py-2 rounded-xl cursor-pointer';
            } catch (err) {
                showToast(currentLang === 'ar' ? '⚠️ يرجى السماح بصلاحية المايكروفون لتسجيل التوجيه الصوتي.' : '⚠️ Please allow microphone access.', 'warning');
            }
        };

        // ================= حفظ التقرير اليومي (شاملاً الأحاديث المرقمة + صوت المعلم + إرساله بلغة الطالب تلقائياً) =================
        document.addEventListener('DOMContentLoaded', () => {
            initMatnDropdown();
            const repForm = document.getElementById('report-form');
            if(repForm) {
                repForm.onsubmit = async function(e) {
                    e.preventDefault();
                    const stdId = document.getElementById('form-student-select').value;
                    const std = dbStudents.find(s => String(s.id).trim() === String(stdId).trim());
                    const dateStr = document.getElementById('form-date-input').value;
                    if(!std || !currentTeacherObj) return;

                    const isStuEn = (getStudentPreferredLang(std) === 'en');
                    let uploadedAttachments = [];
                    const fileInput = document.getElementById('report-attachment-file');
                    if (fileInput && fileInput.files[0]) {
                        const file = fileInput.files[0];
                        const fileName = `rep_${Date.now()}.${file.name.split('.').pop()}`;
                        const { error: upErr } = await supabaseClient.storage.from('documents').upload(fileName, file);
                        if (!upErr) {
                            const { data: urlData } = supabaseClient.storage.from('documents').getPublicUrl(fileName);
                            uploadedAttachments.push({ url: urlData.publicUrl, name: file.name });
                        }
                    }

                    let teacherVoiceUrl = null;
                    if (recordedTeacherVoiceBlob) {
                        const vFileName = `teacher_voice_${Date.now()}.webm`;
                        const { error: vErr } = await supabaseClient.storage.from('documents').upload(vFileName, recordedTeacherVoiceBlob);
                        if (!vErr) {
                            const { data: vUrlData } = supabaseClient.storage.from('documents').getPublicUrl(vFileName);
                            teacherVoiceUrl = vUrlData.publicUrl;
                            uploadedAttachments.push({ url: teacherVoiceUrl, name: isStuEn ? '🎙️ Teacher Voice Note' : '🎙️ توجيه صوتي من المعلم' });
                        }
                        recordedTeacherVoiceBlob = null;
                        document.getElementById('teacher-voice-note-preview')?.classList.add('hidden');
                    }

                    const currentSessionNum = document.getElementById('form-lesson-num').value;
                    let reportData = collectCurrentFormReportData();
                    reportData.teacher_voice_url = teacherVoiceUrl;
                    reportData.attachments = uploadedAttachments;

                    const jsonPayload = `[JSON_REPORT] ${JSON.stringify(reportData)}`;
                    const fullStudentLangText = buildFullStudentReportText(std, reportData, dateStr);

                    try {
                        if (window.currentEditingAttendanceId) {
                            await supabaseClient.from('attendance').update({ notes: jsonPayload }).eq('id', window.currentEditingAttendanceId);
                            window.currentEditingAttendanceId = null;
                            showToast(currentLang === 'ar' ? '✅ تم تحديث التقرير بنجاح!' : '✅ Report updated!', 'success');
                        } else {
                            await supabaseClient.from('attendance').delete().eq('student_id', stdId).eq('date', dateStr);
                            await supabaseClient.from('attendance').insert([{ teacher_id: currentTeacherObj.id, tName: currentTeacherObj.name_ar, student_id: stdId, sName: std.name, date: dateStr, status: 'present', notes: jsonPayload }]);
                            await supabaseClient.from('student_notifications').insert([{
                                target: std.name, type: 'success',
                                title: isStuEn ? `📝 Session #${currentSessionNum} Progress Report` : `📝 تقرير الحصة رقم (${currentSessionNum})`,
                                body: summarizeSessionReportNote(jsonPayload, !isStuEn)
                            }]);

                            if (document.getElementById('autopilot-on-report-cb')?.checked !== false && typeof sendSilentCloudWhatsApp === 'function') {
                                sendSilentCloudWhatsApp(std, fullStudentLangText);
                            }

                            showToast(currentLang === 'ar' ? `🚀 تم حفظ التقرير وإرساله بلغة الطالب (${isStuEn ? 'English' : 'العربية'})!` : `🚀 Report saved & sent in ${isStuEn ? 'English' : 'Arabic'}!`, 'success');
                            document.getElementById('form-lesson-num').value = parseInt(currentSessionNum) + 1;
                            renderFinancials();
                        }
                    } catch(err) { showToast('❌ ' + err.message, 'error'); }
                };
            }
        });

        window.fetchTeacherStudentsRewardsLog = async function() {
            const tbody = document.getElementById('teacher-rewards-log');
            if (!tbody || !currentTeacherId || !dbStudents.length) return;
            const isAr = (currentLang === 'ar');
            try {
                const { data: logs } = await supabaseClient.from('reward_orders').select('*').in('student_id', dbStudents.map(s => s.id)).order('created_at', { ascending: false }).limit(20);
                tbody.innerHTML = (logs || []).map(log => `
                    <tr class="border-b"><td class="p-3 text-xs font-mono">${new Date(log.created_at).toLocaleDateString(isAr ? 'ar-EG' : 'en-US')}</td><td class="p-3 font-black text-blue-900">${log.student_name}</td><td class="p-3 font-bold">${log.reward_name}</td><td class="p-3 text-center">⭐ ${log.cost}</td><td class="p-3 text-center text-xs">${log.status === 'approved' ? (isAr ? 'تم التسليم ✔️' : 'Delivered ✔️') : (isAr ? 'قيد المعالجة ⏳' : 'Pending ⏳')}</td></tr>
                `).join('') || `<tr><td colspan="5" class="p-6 text-center text-slate-600 font-bold">${isAr ? 'لا توجد جوائز مسجلة بعد.' : 'No reward orders yet.'}</td></tr>`;
            } catch (e) {}
        };

        window.openTeacherReportsHistory = async function(mode = 'normal') {
            const studentId = mode === 'sanad' ? document.getElementById('sanad-form-student').value : document.getElementById('form-student-select').value;
            if(!studentId) return;
            const modal = document.getElementById('teacher-reports-history-modal');
            const content = document.getElementById('teacher-reports-history-content');
            modal.classList.remove('hidden');
            const { data: reports } = await supabaseClient.from('attendance').select('*').eq('student_id', studentId).in('status', ['present', 'حضور منتظم']).order('date', { ascending: false }).limit(15);
            content.innerHTML = (reports || []).map(rep => `<div class="p-3 bg-slate-50 border rounded-xl flex justify-between items-center mb-2"><b>📅 ${rep.date}</b><button onclick="editAcademicReport('${rep.id}', '${rep.date}')" class="bg-slate-800 text-white px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer">✏️ ${currentLang === 'ar' ? 'تعديل' : 'Edit'}</button></div>`).join('') || `<p class="text-center py-6 text-slate-600">${currentLang === 'ar' ? 'لا توجد تقارير سابقة.' : 'No past reports.'}</p>`;
        };

        window.editAcademicReport = async function(reportId, reportDate) {
            document.getElementById('teacher-reports-history-modal').classList.add('hidden');
            const { data: rep } = await supabaseClient.from('attendance').select('*').eq('id', reportId).single();
            if(!rep) return;
            document.getElementById('form-date-input').value = reportDate;
            window.currentEditingAttendanceId = reportId;
            switchTab('reports');
            showToast(currentLang === 'ar' ? '✏️ التقرير جاهز للتعديل!' : '✏️ Report loaded for editing!', 'info');
        };

        window.openStudentPointsHistory = async function(studentId, studentName, currentBalance) {
            const modal = document.getElementById('student-points-modal');
            const content = document.getElementById('points-history-content');
            document.getElementById('points-modal-student-name').innerText = `${currentLang === 'ar' ? 'الطالب:' : 'Student:'} ${studentName}`;
            document.getElementById('points-modal-total').innerText = currentBalance || 0;
            modal.classList.remove('hidden');
            const { data: notifs } = await supabaseClient.from('student_notifications').select('*').eq('target', studentName).order('created_at', { ascending: false }).limit(15);
            content.innerHTML = (notifs || []).map(n => `<div class="bg-slate-800/70 p-3.5 rounded-2xl border border-slate-700 flex justify-between items-center"><div class="text-xs"><b>${n.title}</b><p class="text-slate-400 mt-0.5">${n.body}</p></div></div>`).join('') || `<p class="text-center py-8 text-slate-600">${currentLang === 'ar' ? 'لا توجد سجلات بعد.' : 'No records yet.'}</p>`;
        };

        // ================= 📲 محرك الواتساب (يرسل دائماً بلغة الطالب المختار `is_arab`) =================
// دالة موحدة لبيانات دخول الطالب (تُرفق فقط في الرسائل الخاصة وليس في الجروبات العامة)
window.getStudentLoginFooter = function(studentObj) {
    if (!studentObj) return '';
    const isStuEn = (typeof getStudentPreferredLang === 'function' && getStudentPreferredLang(studentObj) === 'en');
    const platformLink = window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '/index.html');
    const username = studentObj.email || studentObj.username || studentObj.user_email || studentObj.phone || studentObj.name || '---';
    // [Safwat Sec] تم منع إرسال كلمات المرور النصية عبر واتساب/الحافظة
    return isStuEn
        ? `\n━━━━━━━━━━━━━━━━━━\n🌐 *Student Portal:*\n🔗 *Portal Link:* ${platformLink}\n👤 *Account:* ${username}\n🔒 *Password:* Use your account password (or Forgot Password on the login page).`
        : `\n━━━━━━━━━━━━━━━━━━\n🌐 *بوابة الطالب:*\n🔗 *رابط المنصة:* ${platformLink}\n👤 *الحساب:* ${username}\n🔒 *كلمة المرور:* استخدم كلمة مرور حسابك (أو خيار نسيت كلمة المرور من صفحة الدخول).`;
};

window.openParentWhatsAppChat = function(studentObj, messageText, forceGroup = false) {
    // عدم إرفاق كلمة المرور إذا كانت الرسالة مرسلة لجروب عام
    if (!forceGroup && studentObj && !messageText.includes('رابط المنصة:') && !messageText.includes('Portal Link:') && !messageText.includes('Platform Link:')) {
        messageText += getStudentLoginFooter(studentObj);
    }
    if (navigator.clipboard) navigator.clipboard.writeText(messageText).catch(() => {});
    const encodedMsg = encodeURIComponent(messageText);

    if (forceGroup) {
        window.open(`https://api.whatsapp.com/send?text=${encodedMsg}`, '_blank', 'noopener,noreferrer');
        return;
    }

    let rawPhone = studentObj ? (studentObj.parent_phone || studentObj.guardian_phone || studentObj.whatsapp || studentObj.phone || '') : '';
    let cleanPhone = String(rawPhone).replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('00')) cleanPhone = cleanPhone.substring(2);
    if (cleanPhone.length === 11 && cleanPhone.startsWith('01')) cleanPhone = '2' + cleanPhone;

    if (cleanPhone.length >= 10) window.open(`https://wa.me/${cleanPhone}?text=${encodedMsg}`, '_blank', 'noopener,noreferrer');
    else window.open(`https://api.whatsapp.com/send?text=${encodedMsg}`, '_blank', 'noopener,noreferrer');
};
window.sendSilentCloudWhatsApp = async function(studentObj, messageText) {
    const instId = ''; // [Safwat Sec] disabled in browser
    const token = '';
    if (!instId || !token || !studentObj) return false;

    if (!messageText.includes('رابط المنصة:') && !messageText.includes('Platform Link:')) {
        messageText += getStudentLoginFooter(studentObj);
    }

    let rawPhone = studentObj.parent_phone || studentObj.guardian_phone || studentObj.whatsapp || studentObj.phone || '';
    let cleanPhone = String(rawPhone).replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('00')) cleanPhone = cleanPhone.substring(2);
    if (cleanPhone.length === 11 && cleanPhone.startsWith('01')) cleanPhone = '2' + cleanPhone;
    if (cleanPhone.length < 10) return false;

    try {
        const res = await fetch(`https://api.green-api.com/waInstance${instId}/sendMessage/${token}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chatId: `${cleanPhone}@c.us`, message: messageText })
        });
        if (res.ok) {
            showToast(currentLang === 'ar' ? `🤖 تم إرسال إشعار واتساب تلقائي صامت لـ (${studentObj.name})` : `🤖 Auto-WhatsApp sent to (${studentObj.name})`, 'success');
            return true;
        }
    } catch (e) {}
    return false;
};

        async function dispatchMessageViaFreeWhatsAppGatewayOrDirect(studentObj, messageText) {
            const sentSilently = await sendSilentCloudWhatsApp(studentObj, messageText);
            if (!sentSilently) openParentWhatsAppChat(studentObj, messageText, false);
        }

        window.sendDailyReportToParent = function(forceGroup = false) {
            const stdId = document.getElementById('form-student-select')?.value;
            const std = dbStudents.find(s => String(s.id).trim() === String(stdId).trim());
            if (!std) return;
            const dateStr = document.getElementById('form-date-input')?.value || new Date().toISOString().split('T')[0];
            const repData = collectCurrentFormReportData();
            const fullMsg = buildFullStudentReportText(std, repData, dateStr);
            openParentWhatsAppChat(std, fullMsg, forceGroup);
        };

        window.sendSanadReportToParent = function(forceGroup = false) {
            const stdId = document.getElementById('sanad-form-student')?.value;
            const std = dbStudents.find(s => String(s.id).trim() === String(stdId).trim());
            if (!std) return;
            const isStuEn = (getStudentPreferredLang(std) === 'en');
            const khatmaName = document.getElementById('sanad-form-khatma')?.value || 'Sanad Khatma';
            const generalEval = document.getElementById('sanad-general-rating')?.value || 'Excellent';
            const notes = document.getElementById('sanad-rep-notes')?.value || '';
            const msg = isStuEn
                ? `🕌 *Safwat Al-Huffaz Academy*\n🎓 *Connected Sanad Recitation Report*\n👤 *Student:* ${std.name}\n📜 *Khatma:* ${khatmaName}\n⭐ *Grade:* ${formatRatingForStudentLang(generalEval, true)}\n📌 *Notes:* ${notes}`
                : `🕌 *أكاديمية صفوة الحفاظ*\n🎓 *تقرير مجلس إقراء السند*\n👤 *الطالب:* ${std.name}\n📜 *الختمة:* ${khatmaName}\n⭐ *التقييم:* ${formatRatingForStudentLang(generalEval, false)}\n📌 *الملاحظات:* ${notes}`;
            openParentWhatsAppChat(std, msg, forceGroup);
        };

        window.sendPlacementReportToParent = function(forceGroup = false) {
            const stdId = document.getElementById('placement-student-select')?.value;
            const std = dbStudents.find(s => String(s.id).trim() === String(stdId).trim());
            if (!std) return;
            const isStuEn = (getStudentPreferredLang(std) === 'en');
            const lvl = document.getElementById('placement-level-result')?.value || '';
            const notes = document.getElementById('placement-notes')?.value || '';
            const msg = isStuEn
                ? `🕌 *Safwat Al-Huffaz Academy*\n🎯 *Placement Test Result*\n👤 *Student:* ${std.name}\n📊 *Recommended Level:* ${lvl}\n💬 *Notes:* ${notes}`
                : `🕌 *أكاديمية صفوة الحفاظ*\n🎯 *نتيجة تحديد المستوى*\n👤 *الطالب:* ${std.name}\n📊 *المستوى:* ${lvl}\n💬 *التوصية:* ${notes}`;
            openParentWhatsAppChat(std, msg, forceGroup);
        };

        window.sendExamResultToParent = function(forceGroup = false) {
            const stdId = document.getElementById('exam-student-select')?.value;
            const std = dbStudents.find(s => String(s.id).trim() === String(stdId).trim());
            if (!std) return;
            const isStuEn = (getStudentPreferredLang(std) === 'en');
            const title = document.getElementById('exam-title-input')?.value || '';
            const score = document.getElementById('exam-student-score-input')?.value || 95;
            const max = document.getElementById('exam-max-score-input')?.value || 100;
            const notes = document.getElementById('exam-final-notes')?.value || '';
            const msg = isStuEn
                ? `🕌 *Safwat Al-Huffaz Academy*\n🏆 *Official Exam Result: ${title}*\n👤 *Student:* ${std.name}\n🎯 *Score:* ${score} / ${max}\n💬 *Feedback:* ${notes || 'Excellent work!'}`
                : `🕌 *أكاديمية صفوة الحفاظ*\n🏆 *نتيجة اختبار: ${title}*\n👤 *الطالب:* ${std.name}\n🎯 *الدرجة:* ${score}/${max}\n💬 *الملاحظات:* ${notes || 'بارك الله فيك!'}`;
            openParentWhatsAppChat(std, msg, forceGroup);
        };

        // ================= 📡 رادار نشاط الطلاب (مرتب أبجدياً + الجهاز والـ IP والدولة + الحصاد الأسبوعي بلغة الطالب) =================
        window.filterActivityList = function(filterType) {
            currentActivityFilter = filterType;
            ['all', 'online', 'today', 'inactive'].forEach(function(k){
                var b = document.getElementById('act-flt-' + k);
                if (b) b.classList.toggle('is-active', k === filterType);
            });
            renderStudentActivityMonitor();
        };

        function formatRelativeTime(dateObj) {
            const isAr = (currentLang === 'ar');
            if (!dateObj || isNaN(dateObj.getTime())) return isAr ? 'لم يسجل دخول بعد' : 'Never logged in';
            const diffMins = Math.floor((Date.now() - dateObj.getTime()) / 60000);
            if (diffMins < 5) return isAr ? 'متصل الآن 🟢' : 'Online Now 🟢';
            if (diffMins < 60) return isAr ? `منذ ${diffMins} دقيقة` : `${diffMins}m ago`;
            const diffHours = Math.floor(diffMins / 60);
            if (diffHours < 24) return isAr ? `منذ ${diffHours} ساعة` : `${diffHours}h ago`;
            return isAr ? `منذ ${Math.floor(diffHours / 24)} أيام` : `${Math.floor(diffHours / 24)}d ago`;
        }

       // 📡 رادار المعلم المحدث (يجلب أحدث بصمة IP وجهاز ودولة مباشرة من قاعدة البيانات)
window.renderStudentActivityMonitor = async function() {
    const tbody = document.getElementById('student-activity-tbody');
    if (!tbody || !currentTeacherId) return;
    const isAr = (currentLang === 'ar');

    try {
        // 1. جلب أحدث بيانات الطلاب من السيرفر فوراً لضمان قراءة آخر ظهور وبيانات الجهاز والـ IP
        const { data: freshStudents } = await supabaseClient
            .from('students')
            .select('*')
            .eq('teacher_id', currentTeacherId);

        if (freshStudents && freshStudents.length > 0) {
            dbStudents = sortStudentsAlphabetically(freshStudents);
        }
        if (!dbStudents.length) return;

        const sortedStudents = sortStudentsAlphabetically([...dbStudents]);
        const myStudentIds = sortedStudents.map(s => s.id);

        const [questsRes, audioRes] = await Promise.all([
            supabaseClient.from('daily_quests_log').select('student_id, created_at, date').in('student_id', myStudentIds).order('created_at', { ascending: false }).limit(150),
            supabaseClient.from('audio_assignments').select('student_id, created_at').in('student_id', myStudentIds).order('created_at', { ascending: false }).limit(100)
        ]);

        const latestActivityMap = {};
        const registerAction = (sId, timeStr, actionAr, actionEn) => {
            if (!sId || !timeStr) return;
            const d = new Date(timeStr);
            if (isNaN(d.getTime())) return;
            const prev = latestActivityMap[String(sId)];
            if (!prev || d > prev.date) latestActivityMap[String(sId)] = { date: d, actionAr, actionEn };
        };

        sortedStudents.forEach(s => {
            let devTime = null;
            try {
                const parsedDev = typeof s.device_info === 'string' ? JSON.parse(s.device_info) : s.device_info;
                if (parsedDev?.timestamp) devTime = parsedDev.timestamp;
            } catch (e) {}
            const bestSeen = s.last_seen || devTime || s.last_login;
            if (bestSeen) registerAction(s.id, bestSeen, 'فتح بوابة الطالب 💻', 'Opened Student Portal 💻');
        });
        if (questsRes.data) questsRes.data.forEach(q => registerAction(q.student_id, q.created_at || (q.date + 'T12:00:00'), 'إنجاز مهمة يومية 🎯', 'Completed Daily Quest 🎯'));
        if (audioRes.data) audioRes.data.forEach(a => registerAction(a.student_id, a.created_at, 'إرسال تلاوة صوتية 🎙️', 'Submitted Audio Recitation 🎙️'));

        let onlineCount = 0, todayCount = 0, inactiveCount = 0;
        const enrichedStudents = sortedStudents.map(std => {
            const act = latestActivityMap[String(std.id)];
            const lastDate = act ? act.date : null;
            const diffMins = lastDate ? Math.floor((Date.now() - lastDate.getTime()) / 60000) : Infinity;
            const isOnline = onlinePresenceStudentIds.has(String(std.id)) || diffMins < 10;
            const isToday = diffMins < 1440;
            const isInactive = diffMins > 4320;
            if (isOnline) onlineCount++;
            if (isToday) todayCount++;
            if (isInactive) inactiveCount++;
            return { std, lastDate, diffMins, isOnline, isToday, isInactive, actionText: act ? (isAr ? act.actionAr : act.actionEn) : (isAr ? 'لا يوجد نشاط مسجل' : 'No recorded activity') };
        });

        if (document.getElementById('act-stat-online')) document.getElementById('act-stat-online').innerText = onlineCount;
        if (document.getElementById('act-stat-today')) document.getElementById('act-stat-today').innerText = todayCount;
        if (document.getElementById('act-stat-inactive')) document.getElementById('act-stat-inactive').innerText = inactiveCount;
        if (document.getElementById('online-students-nav-badge')) document.getElementById('online-students-nav-badge').innerText = onlineCount;

        const searchQ = (document.getElementById('activity-search-input')?.value || '').trim().toLowerCase();
        const filtered = enrichedStudents.filter(item => {
            if (searchQ && !String(item.std.name || '').toLowerCase().includes(searchQ)) return false;
            if (currentActivityFilter === 'online') return item.isOnline;
            if (currentActivityFilter === 'today') return item.isToday;
            if (currentActivityFilter === 'inactive') return item.isInactive;
            return true;
        });

        tbody.innerHTML = filtered.map(item => {
            const s = item.std;
            let devObj = {};
            try { if (s.device_info) devObj = typeof s.device_info === 'string' ? JSON.parse(s.device_info) : s.device_info; } catch(e) {}

            const deviceBadge = devObj.device
                ? `<span class="bg-slate-100 text-slate-800 border border-slate-300 text-[10px] font-black px-2.5 py-0.5 rounded-md">${devObj.device}</span>`
                : `<span class="bg-slate-50 text-slate-600 text-[10px] px-2 py-0.5 rounded">📱 ${isAr ? 'بانتظار الدخول' : 'Awaiting Login'}</span>`;

            const locText = devObj.location || s.country_code || 'Global';
            const ipText = devObj.ip ? ` | IP: ${devObj.ip}` : '';
            const ipBadge = `<span class="bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-md" dir="ltr">🌍 ${locText}${ipText}</span>`;

            let statusBadge = item.isOnline
                ? `<span class="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-black">🟢 ${isAr ? 'متصل الآن' : 'Online'}</span>`
                : (item.isToday ? `<span class="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold">⚡ ${isAr ? 'نشط اليوم' : 'Active Today'}</span>` : `<span class="bg-rose-100 text-rose-800 px-3 py-1 rounded-full text-xs font-bold">⚠️ ${isAr ? 'خامل' : 'Inactive'}</span>`);

            return `
                <tr class="hover:bg-slate-50 transition">
                    <td class="p-4">
                        <div class="font-black text-slate-900">${s.name}</div>
                        <div class="flex flex-wrap gap-1.5 mt-1">${deviceBadge} ${ipBadge}</div>
                    </td>
                    <td class="p-4 text-center">${statusBadge}</td>
                    <td class="p-4 text-center font-bold text-xs">${formatRelativeTime(item.lastDate)}</td>
                    <td class="p-4 text-xs font-bold text-slate-700">${item.actionText}</td>
                    <td class="p-4 text-center">
                        <div class="flex justify-center gap-1.5">
                            <button type="button" onclick="sendActivityCheckInWhatsApp('${s.id}', false)" class="bg-emerald-600 text-white text-[10px] font-black px-2.5 py-1.5 rounded-xl cursor-pointer">📲 ${isAr ? 'تذكير' : 'Remind'}</button>
                            <button type="button" onclick="sendWeeklyParentDigest('${s.id}')" class="bg-amber-500 text-slate-950 text-[10px] font-black px-2.5 py-1.5 rounded-xl cursor-pointer">📊 ${isAr ? 'حصاد الأسبوع' : 'Weekly Digest'}</button>
                        </div>
                    </td>
                </tr>`;
        }).join('');
    } catch (err) {}
};

function setupLiveStudentPresenceChannel() {
    const presenceChannel = supabaseClient.channel('online_students_radar', { config: { presence: { key: 'teacher_' + (currentTeacherId || 'main') } } });
    presenceChannel.on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        onlinePresenceStudentIds.clear();
        Object.values(state).forEach(presences => {
            presences.forEach(p => { if (p.student_id) onlinePresenceStudentIds.add(String(p.student_id)); });
        });
        const navBadge = document.getElementById('online-students-nav-badge');
        if (navBadge && onlinePresenceStudentIds.size > 0) navBadge.innerText = onlinePresenceStudentIds.size;
        if (!document.getElementById('sec-activity')?.classList.contains('hidden')) renderStudentActivityMonitor();
    }).subscribe();

    // الاستماع الفوري لأي تحديث على جدول الطلاب (عندما يدخل أي طالب من جهازه)
    if (currentTeacherId) {
        supabaseClient.channel('students_radar_db_updates')
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'students', filter: `teacher_id=eq.${currentTeacherId}` }, () => {
                if (!document.getElementById('sec-activity')?.classList.contains('hidden')) {
                    renderStudentActivityMonitor();
                }
            }).subscribe();
    }
}

        window.sendActivityCheckInWhatsApp = function(studentId, forceGroup = false) {
            const std = dbStudents.find(s => String(s.id).trim() === String(studentId).trim());
            if (!std) return;
            const isStuEn = (getStudentPreferredLang(std) === 'en');
            const msg = isStuEn
                ? `🕌 *Safwat Al-Huffaz Academy*\nAssalamu Alaikum Dear Parent of *(${std.name})* 🌟\nKindly encourage our hero to log in to the Student Portal today to complete their daily Quranic quests and revision.`
                : `🕌 *أكاديمية صفوة الحفاظ*\nالسلام عليكم ولي أمر الطالب *(${std.name})* 🌟\nنرجو تشجيع البطل للدخول لبوابة الطالب ومتابعة ورده ومهامه اليومية.`;
            dispatchMessageViaFreeWhatsAppGatewayOrDirect(std, msg);
        };

        window.sendWeeklyParentDigest = async function(targetStudentId = 'all') {
            const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
            const targetList = targetStudentId === 'all' ? dbStudents : dbStudents.filter(s => String(s.id) === String(targetStudentId));
            if (!targetList.length) return;

            showToast(currentLang === 'ar' ? '⏳ جاري تجميع وإرسال بطاقة الحصاد الأسبوعي بلغة كل طالب...' : '⏳ Sending Weekly Digests in each student\'s language...', 'info');
            const { data: attWeek } = await supabaseClient.from('attendance').select('*').eq('teacher_id', currentTeacherId).gte('date', sevenDaysAgo);

            for (let stu of targetList) {
                const stuAtt = (attWeek || []).filter(a => String(a.student_id) === String(stu.id) && a.status === 'present');
                const isEn = (getStudentPreferredLang(stu) === 'en');
                const digestMsg = isEn
                    ? `🕌 *Safwat Al-Huffaz Academy*\n📊 *Weekly Student Progress Digest*\n━━━━━━━━━━━━━━━━━━\n👤 *Student:* ${stu.name}\n✅ *Sessions Attended (7 Days):* ${stuAtt.length} sessions\n⭐ *Current Merit Stars:* ${stu.stars_balance || 0} ⭐\n📖 *Latest Achievement:* ${stuAtt[0] ? summarizeSessionReportNote(stuAtt[0].notes, false) : 'Active revision'}\n━━━━━━━━━━━━━━━━━━\n✨ *Jazakum Allahu Khairan for your continuous follow-up!*`
                    : `🕌 *أكاديمية صفوة الحفاظ للقرآن الكريم*\n📊 *بطاقة الحصاد الأسبوعي لولي الأمر*\n━━━━━━━━━━━━━━━━━━\n👤 *الطالب البطل:* ${stu.name}\n✅ *الحلقات المنجزة هذا الأسبوع:* ${stuAtt.length} حلقات\n⭐ *رصيد نجوم الشرف:* ${stu.stars_balance || 0} نجمة\n📖 *آخر إنجاز مسجل:* ${stuAtt[0] ? summarizeSessionReportNote(stuAtt[0].notes, true) : 'مراجعة وتثبيت'}\n━━━━━━━━━━━━━━━━━━\n✨ *شكر الله حرصكم ومتابعتكم الطيبة لبطل القرآن!*`;

                await dispatchMessageViaFreeWhatsAppGatewayOrDirect(stu, digestMsg);
            }
        };


        function setupTeacherRealtimeAlerts() {
            if (!currentTeacherId) return;
            supabaseClient.channel('teacher_live_audio_alerts')
                .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'audio_assignments', filter: `teacher_id=eq.${currentTeacherId}` }, () => {
                    showToast(currentLang === 'ar' ? '🎙️ وصل تسجيل تلاوة صوتي جديد من أحد طلابك!' : '🎙️ New audio recitation received!', 'info');
                    refreshAudioBadgeSilently();
                    if (!document.getElementById('sec-audiolab')?.classList.contains('hidden')) fetchPendingAudioAssignments();
                }).subscribe();
        }

        // ================= 🎥 تحديث رابط الزوم من الموقع + حساب المدة الفعلية للحلقة =================
        window.updateTeacherZoomLinkFromPortal = async function() {
            const newZoom = document.getElementById('quick-zoom-link-input')?.value.trim();
            if (!newZoom || !currentTeacherId) return showToast(currentLang === 'ar' ? '⚠️ يرجى إدخال رابط زوم صحيح!' : '⚠️ Please enter a valid Zoom URL!', 'warning');

            try {
                await supabaseClient.from('teachers').update({ zoom_link: newZoom }).eq('id', currentTeacherId);
                if (currentTeacherObj) currentTeacherObj.zoom_link = newZoom;

                if (dbStudents.length > 0) {
                    const notifs = dbStudents.map(s => {
                        const isStuEn = (getStudentPreferredLang(s) === 'en');
                        return {
                            student_id: s.id, target: s.name, type: 'info',
                            title: isStuEn ? '🎥 Live Session Zoom Link Updated' : '🎥 تحديث رابط غرفة الحلقة المباشرة (Zoom)',
                            body: isStuEn ? `Your teacher updated the Zoom room link. You can join directly from your portal.` : `تم تحديث رابط غرفة الزوم الخاصة بمعلمك. يمكنك الآن الدخول للحلقة مباشرة من بوابتك في الموقع.`
                        };
                    });
                    await supabaseClient.from('student_notifications').insert(notifs);
                }
                showToast(currentLang === 'ar' ? '✅ تم حفظ رابط الزوم الجديد في الموقع وإشعار جميع طلابك فوراً!' : '✅ Zoom link updated & students notified!', 'success');
            } catch (e) { showToast('❌ ' + e.message, 'error'); }
        };

        window.startActualSessionFromPortal = function(studentId) {
            const zoomUrl = currentTeacherObj?.zoom_link || document.getElementById('quick-zoom-link-input')?.value || 'https://zoom.us';
            window.open(zoomUrl, '_blank', 'noopener,noreferrer');

            const stu = dbStudents.find(s => String(s.id) === String(studentId)) || dbStudents[0];
            activeSessionStudentId = stu ? stu.id : studentId;
            activeSessionStartTime = Date.now();

            const timerBox = document.getElementById('actual-session-timer-box');
            const stuLbl = document.getElementById('actual-session-student-lbl');
            if (timerBox) timerBox.classList.remove('hidden');
            if (stuLbl && stu) stuLbl.innerText = currentLang === 'ar' ? `الحلقة الجارية (${stu.name}):` : `Live Session (${stu.name}):`;

            if (actualSessionInterval) clearInterval(actualSessionInterval);
            actualSessionInterval = setInterval(() => {
                const diffSecs = Math.floor((Date.now() - activeSessionStartTime) / 1000);
                const h = String(Math.floor(diffSecs / 3600)).padStart(2, '0');
                const m = String(Math.floor((diffSecs % 3600) / 60)).padStart(2, '0');
                const s = String(diffSecs % 60).padStart(2, '0');
                const disp = document.getElementById('actual-session-timer-display');
                if (disp) disp.innerText = `${h}:${m}:${s}`;
            }, 1000);

            showToast(currentLang === 'ar' ? '⏱️ بدأ احتساب الوقت الفعلي للحلقة الآن!' : '⏱️ Live session duration timer started!', 'info');
        };

        window.endActualSessionAndRecordDuration = function() {
            if (!activeSessionStartTime) return;
            clearInterval(actualSessionInterval);

            const actualMins = Math.max(1, Math.round((Date.now() - activeSessionStartTime) / 60000));
            const stuId = activeSessionStudentId;
            const stu = dbStudents.find(s => String(s.id) === String(stuId));
            const isStuEn = (getStudentPreferredLang(stu) === 'en');
            document.getElementById('actual-session-timer-box')?.classList.add('hidden');
            activeSessionStartTime = null;

            quickMarkPresentAndOpenReport(stuId).then(() => {
                const durInput = document.getElementById('form-duration');
                if (durInput) durInput.value = isStuEn ? `${actualMins} mins (Actual)` : `${actualMins} دقيقة (فعلي)`;
                showToast(currentLang === 'ar' ? `✅ تم إنهاء الحلقة! المدة الفعلية المحتسبة: (${actualMins} دقيقة).` : `✅ Session ended! Actual duration: (${actualMins} mins).`, 'success');
            });
        };

        // ================= 🌍 الساعات العالمية الـ 12 + الجدول اليومي + المؤقت =================
        function getExactCairoTimeParts() {
            const now = new Date();
            const formatter = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', weekday: 'short', hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false });
            const parts = formatter.formatToParts(now);
            let weekdayStr = 'Sat', h = 0, m = 0, s = 0;
            for (let p of parts) {
                if (p.type === 'weekday') weekdayStr = p.value;
                if (p.type === 'hour') h = parseInt(p.value, 10);
                if (p.type === 'minute') m = parseInt(p.value, 10);
                if (p.type === 'second') s = parseInt(p.value, 10);
            }
            if (h === 24) h = 0;
            const dayMap = { 'Sat': 0, 'Sun': 1, 'Mon': 2, 'Tue': 3, 'Wed': 4, 'Thu': 5, 'Fri': 6 };
            const dayIndex = dayMap[weekdayStr] !== undefined ? dayMap[weekdayStr] : ((now.getDay() + 1) % 7);
            return { dayIndex, hours: h, mins: m, secs: s, totalMins: h * 60 + m, totalSecsInDay: (h * 3600) + (m * 60) + s, totalSecsInWeek: (dayIndex * 86400) + (h * 3600) + (m * 60) + s };
        }

        window.updateClocks = function() {
            const now = new Date();
            const updateCityClock = (tz, clkId, dnId) => {
                try {
                    const timeString = now.toLocaleTimeString('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
                    const hour24 = parseInt(now.toLocaleTimeString('en-US', { timeZone: tz, hour: 'numeric', hour12: false }), 10);
                    const clkEl = document.getElementById(clkId);
                    const dnEl = document.getElementById(dnId);
                    if (clkEl) clkEl.innerText = timeString;
                    if (dnEl) dnEl.innerText = (hour24 >= 6 && hour24 < 18) ? '☀️' : '🌙';
                } catch (e) {}
            };
            updateCityClock('Africa/Cairo', 'clk-cairo', 'dn-cairo');
            updateCityClock('Asia/Riyadh', 'clk-makkah', 'dn-makkah');
            updateCityClock('Asia/Dubai', 'clk-dubai', 'dn-dubai');
            updateCityClock('Asia/Qatar', 'clk-doha', 'dn-doha');
            updateCityClock('Europe/London', 'clk-london', 'dn-london');
            updateCityClock('Europe/Berlin', 'clk-berlin', 'dn-berlin');
            updateCityClock('America/Toronto', 'clk-toronto', 'dn-toronto');
            updateCityClock('America/Edmonton', 'clk-vancouver', 'dn-vancouver');
            updateCityClock('America/New_York', 'clk-philly', 'dn-philly');
            updateCityClock('America/Chicago', 'clk-chicago', 'dn-chicago');
            updateCityClock('America/Los_Angeles', 'clk-la', 'dn-la');
            updateCityClock('Australia/Sydney', 'clk-india', 'dn-india');
        };

        function mergeRawTeacherSlots(rawBookedSlots, studentsMap) {
            const sorted = [...rawBookedSlots].sort((a, b) => a.day_index - b.day_index || a.hour_index - b.hour_index);
            const merged = [];
            sorted.forEach(slot => {
                const stu = studentsMap[slot.student_id] || { id: slot.student_id, name: 'Student', subject: 'القرآن الكريم', session_duration: 60 };
                const startMins = slot.hour_index * 30;
                const prev = merged[merged.length - 1];
                if (prev && prev.day_index === slot.day_index && String(prev.student.id) === String(stu.id) && (startMins - prev.lastSlotStartMins === 30)) {
                    prev.lastSlotStartMins = startMins;
                    prev.slotsCount += 1;
                    prev.durationMins = prev.slotsCount * 30;
                    prev.endMins = prev.startMins + prev.durationMins;
                    prev.endTimeLabel = hoursGrid[Math.floor((prev.endMins % 1440) / 30)] || '';
                } else {
                    const endMins = startMins + 30;
                    merged.push({ slot, student: stu, day_index: slot.day_index, dayName: currentLang === 'ar' ? daysAr[slot.day_index] : daysEn[slot.day_index], startMins, lastSlotStartMins: startMins, slotsCount: 1, durationMins: 30, endMins, timeLabel: hoursGrid[slot.hour_index] || '00:00 AM', endTimeLabel: hoursGrid[Math.floor((endMins % 1440) / 30)] || '' });
                }
            });
            return merged;
        }

        window.fetchMySchedule = async function() {
            if (!currentTeacherId) return;
            const tbody = document.getElementById('live-schedule-view-list');
            const isAr = (currentLang === 'ar');
            try {
                const { data: slots } = await supabaseClient.from('teacher_slots').select('*').eq('teacher_id', currentTeacherId).neq('status', 'closed').order('day_index').order('hour_index');
                if (!slots || !slots.length) {
                    if (tbody) tbody.innerHTML = `<tr><td colspan="5" class="p-4 text-center text-slate-600">${isAr ? 'لا توجد مواعيد مسكنة حالياً.' : 'No scheduled slots.'}</td></tr>`;
                    activeTodayPrivateSlots = []; /* [Safwat TimelinePrivate] */
                    updateNextSessionCountdown([]);
                    return;
                }

                let studentsMap = {};
                dbStudents.forEach(st => { studentsMap[st.id] = st; });
                const cairoNow = getExactCairoTimeParts();
                const bookedRaw = slots.filter(s => s.status === 'booked' && s.student_id);
                const allMergedSessions = mergeRawTeacherSlots(bookedRaw, studentsMap);
                activeTodayScheduleSlots = allMergedSessions.filter(m => m.day_index === cairoNow.dayIndex);
                /* [Safwat TimelinePrivate] المواعيد الخاصة تظهر في تايم لاين اليوم بس (من غير زر التقرير، ومن غير الطيار الآلي والعدّاد) */
                activeTodayPrivateSlots = [];
                (function () {
                    const privSorted = slots.filter(s => s.status === 'private' && s.day_index === cairoNow.dayIndex).sort((a, b) => a.hour_index - b.hour_index);
                    privSorted.forEach(slot => {
                        const label = (slot.notes && String(slot.notes).trim()) ? String(slot.notes).trim() : (isAr ? 'موعد خاص' : 'Private');
                        const startMins = slot.hour_index * 30;
                        const prev = activeTodayPrivateSlots[activeTodayPrivateSlots.length - 1];
                        if (prev && prev.student.name === label && startMins - prev.lastSlotStartMins === 30) {
                            prev.lastSlotStartMins = startMins; prev.durationMins += 30; prev.endMins = prev.startMins + prev.durationMins;
                            prev.endTimeLabel = hoursGrid[Math.floor((prev.endMins % 1440) / 30)] || '';
                        } else {
                            const endMins = startMins + 30;
                            activeTodayPrivateSlots.push({ isPrivate: true, slot, student: { id: '__private__', name: label, avatar_url: null }, day_index: slot.day_index, startMins, lastSlotStartMins: startMins, durationMins: 30, endMins, timeLabel: hoursGrid[slot.hour_index] || '', endTimeLabel: hoursGrid[Math.floor((endMins % 1440) / 30)] || '' });
                        }
                    });
                })();

                if (tbody) {
                    tbody.innerHTML = slots.filter(s => s.status === 'booked' && s.student_id).map(slot => {
                        const stu = studentsMap[slot.student_id] || { id: slot.student_id, name: isAr ? 'طالب مسجل' : 'Student' };
                        const converted = convertCairoToStudentTime(slot.day_index, slot.hour_index, stu.country_code || stu.local_tz);
                        return `<tr class="border-b"><td class="p-4 font-bold">${isAr ? daysAr[slot.day_index] : daysEn[slot.day_index]}</td><td class="p-4 text-xs font-mono font-black text-emerald-600" dir="ltr">${hoursGrid[slot.hour_index]}</td><td class="p-4 text-xs font-bold text-blue-600" dir="ltr">${converted ? `${converted.day} ${converted.time}` : '---'}</td><td class="p-4 font-bold">👤 ${stu.name}</td><td class="p-4 text-center"><button onclick="startActualSessionFromPortal('${stu.id}')" class="bg-emerald-600 text-white text-[10px] px-3 py-1.5 rounded-lg font-bold cursor-pointer">${isAr ? '🚀 بدء وحساب المدة' : '🚀 Start & Track'}</button></td></tr>`;
                    }).join('');
                }

                renderTodayLiveCards(cairoNow.totalMins);
                updateNextSessionCountdown(allMergedSessions);
                renderUnscheduledStudentsDropdown();
            } catch (err) {}
        };

        window.renderTodayLiveCards = function(currentCairoMins) {
            const container = document.getElementById('live-today-sessions');
            if (!container) return;
            const isAr = (currentLang === 'ar');

            const timelineItems = [...activeTodayScheduleSlots, ...(activeTodayPrivateSlots || [])].sort((a, b) => a.startMins - b.startMins);
            const totalToday = timelineItems.length;
            let doneToday = 0;
            timelineItems.forEach(item => { if (item.endMins <= currentCairoMins) doneToday++; });
            const percToday = totalToday > 0 ? Math.round((doneToday / totalToday) * 100) : 0;

            if (document.getElementById('stat-today-count')) document.getElementById('stat-today-count').innerText = totalToday;
            if (document.getElementById('tl-total-count')) document.getElementById('tl-total-count').innerText = totalToday;
            if (document.getElementById('tl-done-count')) document.getElementById('tl-done-count').innerText = doneToday;
            if (document.getElementById('tl-rem-count')) document.getElementById('tl-rem-count').innerText = Math.max(0, totalToday - doneToday);
            if (document.getElementById('tl-progress-perc')) document.getElementById('tl-progress-perc').innerText = `${percToday}%`;
            if (document.getElementById('tl-progress-bar')) document.getElementById('tl-progress-bar').style.width = `${percToday}%`;

            const activeOrUpcoming = timelineItems.filter(item => item.endMins > currentCairoMins);
            if (!activeOrUpcoming.length) {
                container.innerHTML = `<div class="text-center py-10 bg-slate-900/60 rounded-2xl border border-slate-800"><span class="text-3xl block mb-2">🎉</span><p class="text-slate-300 font-black text-sm">${isAr ? 'أتممت كافة حلقات اليوم بحمد الله!' : 'All sessions for today are completed!'}</p></div>`;
                return;
            }

            container.innerHTML = activeOrUpcoming.map(item => {
                const isLiveNow = (currentCairoMins >= item.startMins && currentCairoMins < item.endMins);
                return `
                    <div class="p-4 rounded-2xl border ${isLiveNow ? 'bg-emerald-950 border-emerald-400' : 'bg-slate-900 border-slate-800'} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div class="flex items-center gap-3">
                            ${item.isPrivate ? '<div class="w-11 h-11 rounded-2xl border border-rose-500/50 bg-gradient-to-br from-[#4c0519] to-[#1f2937] flex items-center justify-center text-lg">🔒</div>' : `<img src="${safeUrl(item.student.avatar_url || 'https://ui-avatars.com/api/?name='+encodeURIComponent(item.student.name), '#', true)}" class="w-11 h-11 rounded-2xl border border-white/20">`}
                            <div>
                                <h4 class="font-black text-sm text-white">${item.student.name} ${isLiveNow ? `<span class="bg-rose-600 text-white text-[10px] px-2 py-0.5 rounded-full ml-1 animate-pulse">${isAr ? 'جارية الآن 🔴' : 'LIVE NOW 🔴'}</span>` : ''}</h4>
                                <p class="text-[11px] text-emerald-700 font-mono mt-0.5" dir="ltr">${item.timeLabel} → ${item.endTimeLabel} (${item.durationMins}m)</p>
                            </div>
                        </div>
                        <div class="flex items-center gap-1.5">
                            ${item.isPrivate ? `<span class="text-[10px] font-black text-rose-200 bg-rose-950/60 border border-rose-500/40 px-2.5 py-1.5 rounded-xl">${isAr ? '🔒 موعد خاص' : '🔒 Private'}</span><button type="button" onclick="window.open(currentTeacherObj?.zoom_link || 'https://zoom.us', '_blank', 'noopener,noreferrer')" class="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black px-3 py-1.5 rounded-xl cursor-pointer">${isAr ? '🎥 فتح الزوم' : '🎥 Open Zoom'}</button>` : `<button type="button" onclick="startActualSessionFromPortal('${item.student.id}')" class="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black px-3 py-1.5 rounded-xl cursor-pointer">${isAr ? '🚀 بدء وحساب المدة' : '🚀 Start & Track'}</button>
                            <button type="button" onclick="quickMarkPresentAndOpenReport('${item.student.id}')" class="bg-emerald-600/30 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-500/40 text-[10px] font-black px-2.5 py-1.5 rounded-xl cursor-pointer">${isAr ? '📝 التقرير' : '📝 Report'}</button>`}
                        </div>
                    </div>`;
            }).join('');
        };

        window.updateNextSessionCountdown = function(allMergedSessions) {
            if (countdownTimerInterval) clearInterval(countdownTimerInterval);
            if (!allMergedSessions || !allMergedSessions.length) return;

            document.getElementById('next-session-action-box')?.classList.remove('hidden');

            const tick = () => {
                const cairoNow = getExactCairoTimeParts();
                const currentTotalSecsInWeek = cairoNow.totalSecsInWeek;
                let liveSession = null, nextSession = null, minDiff = Infinity;

                allMergedSessions.forEach(item => {
                    const durSecs = (item.durationMins || 60) * 60;
                    const startSecs = (item.day_index * 86400) + (item.startMins * 60);
                    const endSecs = startSecs + durSecs;
                    if (currentTotalSecsInWeek >= startSecs && currentTotalSecsInWeek < endSecs) {
                        liveSession = { ...item, remainingSecs: endSecs - currentTotalSecsInWeek };
                    } else {
                        let diff = startSecs - currentTotalSecsInWeek;
                        if (diff <= 0) diff += 7 * 86400;
                        if (diff < minDiff) { minDiff = diff; nextSession = item; }
                    }
                });

                const target = liveSession || nextSession;
                if (!target) return;
                window.currentTargetSessionStuId = target.student.id;
                document.getElementById('next-session-target-title').innerText = target.student.name;
                document.getElementById('next-session-student-sub').innerText = `${target.timeLabel} → ${target.endTimeLabel}`;
                document.getElementById('btn-quick-mark-present').onclick = () => quickMarkPresentAndOpenReport(target.student.id);

                const secsToDisplay = liveSession ? liveSession.remainingSecs : minDiff;
                document.getElementById('cd-hours').innerText = String(Math.floor(secsToDisplay / 3600)).padStart(2, '0');
                document.getElementById('cd-mins').innerText = String(Math.floor((secsToDisplay % 3600) / 60)).padStart(2, '0');
                document.getElementById('cd-secs').innerText = String(secsToDisplay % 60).padStart(2, '0');
            };
            tick();
            countdownTimerInterval = setInterval(tick, 1000);
        };

        // ================= 📚 المكتبة + 🎓 الدورات + 🏅 الشهادات بالختمين (مترجمة بالكامل) + 🔔 الإشعارات والطيار الآلي =================
        window.filterLibraryBooks = function(flt) {
            currentLibraryFilter = flt;
            renderLibraryBooksGrid();
        };

        window.loadAcademyLibraryBooks = async function() {
            let books = JSON.parse(localStorage.getItem('Safwat_Academy_Library_Books') || '[]');
            try {
                const { data } = await supabaseClient.from('library_books').select('*').order('created_at', { ascending: false });
                if (data && data.length > 0) { books = data; localStorage.setItem('Safwat_Academy_Library_Books', JSON.stringify(books)); }
            } catch (e) {}
            cachedLibraryBooks = books;
            renderLibraryBooksGrid();
        };

        function renderLibraryBooksGrid() {
            const grid = document.getElementById('library-books-grid');
            if (!grid) return;
            const isAr = (currentLang === 'ar');
            const filtered = cachedLibraryBooks.filter(b => currentLibraryFilter === 'all' || b.audience === currentLibraryFilter);
            if (document.getElementById('library-books-count-badge')) document.getElementById('library-books-count-badge').innerText = isAr ? `${filtered.length} كتاب متاح` : `${filtered.length} Books`;

            grid.innerHTML = filtered.map(b => `
                <div class="bg-white rounded-3xl border p-5 shadow-xs flex flex-col justify-between">
                    <div>
                        <h4 class="font-black text-slate-900 text-sm mb-1">📕 ${escHtml(b.title)}</h4>
                        <span class="text-[10px] font-bold text-teal-700 block mb-2">${escHtml(b.category || '')}</span>
                    </div>
                    <div class="flex gap-2 mt-4 pt-3 border-t">
                        <a href="${safeUrl(b.file_url, '#')}" target="_blank" class="flex-1 bg-teal-600 text-white text-xs font-black py-2.5 rounded-xl text-center" rel="noopener noreferrer">📖 ${isAr ? 'فتح PDF' : 'Open PDF'}</a>
                    </div>
                </div>`).join('') || `<p class="col-span-full text-center py-10 text-slate-600 font-bold">${isAr ? 'لا توجد كتب مرفوعة بعد.' : 'No books uploaded yet.'}</p>`;
        }

       // ================= 🎓 المحرك الاحترافي المتكامل لإدارة الدورات عند المعلم (LMS Pro) =================
        window.activeTeacherCourseId = null;

        window.generateRandomCourseCode = function() {
            const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
            let code = 'SAFWAT-';
            for (let i = 0; i < 4; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
            const input = document.getElementById('course-access-code-input');
            if (input) input.value = code;
        };

        /* [Safwat] إنشاء الدورات وحذفها من لوحة الأكاديمية فقط — لا مسار للمعلم */
        window.openCreateCourseModal = function() {
            showToast(currentLang === 'ar' ? 'إنشاء الدورات من لوحة الأكاديمية فقط.' : 'Courses are created from the academy panel only.', 'info');
        };

        window.submitNewAcademyCourse = function(e) {
            if (e && e.preventDefault) e.preventDefault();
            showToast(currentLang === 'ar' ? 'إنشاء الدورات من لوحة الأكاديمية فقط.' : 'Courses are created from the academy panel only.', 'info');
        };

        window.deleteAcademyCourse = function() {
            showToast(currentLang === 'ar' ? 'حذف الدورات من لوحة الأكاديمية فقط.' : 'Courses are deleted from the academy panel only.', 'info');
        };

        window.openAddCourseMaterialModal = function(crsId = '') {
            const targetId = crsId || window.activeTeacherCourseId || '';
            const sel = document.getElementById('mat-course-select');
            if (sel) sel.innerHTML = cachedAcademyCourses.map(c => `<option value="${c.id}" ${String(c.id) === String(targetId) ? 'selected' : ''}>${c.title}</option>`).join('');
            document.getElementById('add-course-material-modal').classList.remove('hidden');
        };

        window.submitNewCourseMaterial = async function(e) {
            e.preventDefault();
            const course_id = document.getElementById('mat-course-select').value;
            const title = document.getElementById('mat-title-input').value.trim();
            const file_type = document.getElementById('mat-type-select').value;
            const fileInput = document.getElementById('mat-file-input');
            let file_url = document.getElementById('mat-url-input').value.trim();

            if (fileInput && fileInput.files[0]) {
                showToast(currentLang === 'ar' ? '⏳ جاري رفع ملف المحاضرة...' : '⏳ Uploading lecture file...', 'info');
                const file = fileInput.files[0];
                const fileName = `crs_mat_${Date.now()}.${file.name.split('.').pop()}`;
                const { error } = await supabaseClient.storage.from('documents').upload(fileName, file);
                if (!error) file_url = supabaseClient.storage.from('documents').getPublicUrl(fileName).data.publicUrl;
            }

            if (!file_url) return showToast(currentLang === 'ar' ? '⚠️ يرجى اختيار ملف أو وضع رابط مباشر!' : '⚠️ Please select a file or URL!', 'warning');

            await supabaseClient.from('course_materials').insert([{
                id: 'mat_' + Date.now(),
                course_id,
                teacher_id: currentTeacherId,
                title,
                file_type,
                file_url,
                created_at: new Date().toISOString()
            }]);

            document.getElementById('add-course-material-modal').classList.add('hidden');
            e.target.reset();
            await renderAcademyCoursesSection();
            showToast(currentLang === 'ar' ? '✅ تم رفع المحاضرة وإتاحتها للقراءة والتحميل!' : '✅ Lecture uploaded!', 'success');
        };

        window.deleteCourseMaterial = async function(matId) {
            if (!confirm(currentLang === 'ar' ? 'حذف هذا العنصر من الدورة؟' : 'Delete this item?')) return;
            await supabaseClient.from('course_materials').delete().eq('id', matId);
            await renderAcademyCoursesSection();
        };

        window.openAddCourseAssignmentModal = function(crsId = '') {
            const targetId = crsId || window.activeTeacherCourseId || '';
            const sel = document.getElementById('assign-course-select');
            if (sel) sel.innerHTML = cachedAcademyCourses.map(c => `<option value="${c.id}" ${String(c.id) === String(targetId) ? 'selected' : ''}>${c.title}</option>`).join('');
            document.getElementById('add-assignment-modal').classList.remove('hidden');
        };

        window.deleteCourseAssignment = async function(assId) {
            if (!confirm(currentLang === 'ar' ? 'حذف هذا التكليف؟' : 'Delete this assignment?')) return;
            await supabaseClient.from('course_assignments').delete().eq('id', assId);
            await renderAcademyCoursesSection();
        };

        window.openEnrollStudentCourseModal = function(courseId, courseTitle, accessCode, price) {
            document.getElementById('enroll-target-course-id').value = courseId;
            document.getElementById('enroll-course-info-banner').innerText = `🎓 ${courseTitle} | 🔐 Code: (${accessCode})`;
            const stuSel = document.getElementById('enroll-student-select');
            const sorted = sortStudentsAlphabetically([...dbStudents]);
            if (stuSel) stuSel.innerHTML = sorted.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
            document.getElementById('enroll-student-course-modal').classList.remove('hidden');
        };

        window.confirmStudentEnrollmentInCourse = async function(sendWhatsAppCode = false) {
            const courseId = document.getElementById('enroll-target-course-id').value;
            const studentId = document.getElementById('enroll-student-select').value;
            const std = dbStudents.find(s => String(s.id) === String(studentId));
            const courseObj = cachedAcademyCourses.find(c => String(c.id) === String(courseId));
            if (!std || !courseObj) return;

            const isStuEn = (getStudentPreferredLang(std) === 'en');
            await supabaseClient.from('course_enrollments').upsert(
                { course_id: courseId, student_id: std.id, student_name: std.name },
                { onConflict: 'course_id, student_id' }
            );

            await supabaseClient.from('student_notifications').insert([{
                student_id: std.id,
                target: std.name,
                type: 'success',
                title: isStuEn ? `🎓 Course Unlocked: ${courseObj.title}` : `🎓 تم تفعيل دورة: ${courseObj.title}`,
                body: isStuEn ? `Access Code: ${courseObj.access_code}. You can now enter the course classroom.` : `كود الدخول: ${courseObj.access_code}. يمكنك الآن دخول قاعة الدورة وتصفح المحاضرات.`
            }]);

            if (sendWhatsAppCode) {
                const waText = isStuEn
                    ? `🕌 *Safwat Al-Huffaz Academy*\n🎓 *Course Enrollment Activated: (${courseObj.title})*\n🔐 *Secret Access Code:* *${courseObj.access_code}*`
                    : `🕌 *أكاديمية صفوة الحفاظ*\n🎓 *تفعيل اشتراكك في دورة (${courseObj.title})*\n🔐 *كود الدخول السري:* *${courseObj.access_code}*`;
                await dispatchMessageViaFreeWhatsAppGatewayOrDirect(std, waText);
            }

            document.getElementById('enroll-student-course-modal').classList.add('hidden');
            await renderAcademyCoursesSection();
            showToast(currentLang === 'ar' ? `✅ تم تفعيل الطالب (${std.name}) في الدورة!` : `✅ Student enrolled!`, 'success');
        };

        function parseTeacherCourseItem(item) {
            const rawTitle = String(item.title || '');
            let type = item.item_type || 'lecture';
            let cleanTitle = rawTitle;
            let extraMeta = {};

            if (rawTitle.startsWith('[ASSIGNMENT]')) {
                type = 'assignment';
                cleanTitle = rawTitle.replace('[ASSIGNMENT]', '').trim();
            } else if (rawTitle.startsWith('[EXAM]')) {
                type = 'exam';
                cleanTitle = rawTitle.replace('[EXAM]', '').trim();
            } else if (rawTitle.startsWith('[RESULT]')) {
                type = 'result';
                cleanTitle = rawTitle.replace('[RESULT]', '').trim();
                try { extraMeta = JSON.parse(item.file_url || '{}'); } catch (e) {}
            } else if (rawTitle.startsWith('[CERT]')) {
                type = 'certificate';
                cleanTitle = rawTitle.replace('[CERT]', '').trim();
            }

            let fileUrl = item.file_url || item.pdf_url || '';
            if (!fileUrl && cleanTitle.includes('||PDF:')) {
                const parts = cleanTitle.split('||PDF:');
                cleanTitle = parts[0].trim();
                fileUrl = (parts[1] || '').trim();
            }

            return { ...item, type, cleanTitle, fileUrl, extraMeta };
        }

        window.openTeacherPdfPreview = function(url, title) {
            if (!url || url === '#') return showToast('⚠️ لا يوجد ملف مرفق للمعاينة', 'warning');
            window.currentTeacherPreviewUrl = url;
            window.currentTeacherPreviewName = title || 'Document';
            const modal = document.getElementById('teacher-pdf-preview-modal');
            const area = document.getElementById('teacher-pdf-preview-area');
            const titleEl = document.getElementById('teacher-pdf-preview-title');
            if (!modal || !area) return;

            if (titleEl) titleEl.innerText = `📖 قراءة ومعاينة: ${title}`;
            if (url.toLowerCase().includes('.pdf')) {
                area.innerHTML = `<iframe src="https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true" class="w-full h-full bg-white border-0" frameborder="0"></iframe>`;
            } else {
                area.innerHTML = `<img src="${safeUrl(url, '#', true)}" class="max-w-full max-h-full object-contain rounded-2xl shadow-lg">`;
            }
            modal.classList.remove('hidden');
        };

        window.forceDownloadTeacherFile = async function(url, filename) {
            if (!url || url === '#') return;
            const ext = url.toLowerCase().includes('.png') ? '.png' : (url.toLowerCase().includes('.jpg') ? '.jpg' : '.pdf');
            const cleanName = (filename || 'Course_File').replace(/[^a-zA-Z0-9\u0600-\u06FF_\-\s]/g, '') + ext;
            try {
                const res = await fetch(url);
                const blob = await res.blob();
                const blobUrl = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = blobUrl;
                a.download = cleanName;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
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

        window.renderAcademyCoursesSection = async function() {
            const container = document.getElementById('courses-list-container');
            if (!container) return;
            const isAr = (currentLang === 'ar');

            try {
                // الدورات المسندة لهذا المعلم فقط — الإنشاء والإسناد من لوحة الأكاديمية
                const _crsScoped = supabaseClient.from('academy_courses').select('*').eq('teacher_id', currentTeacherId || '__none__');
                const [crsRes, matRes, assRes, enrRes] = await Promise.all([
                    _crsScoped.order('created_at', { ascending: false }),
                    supabaseClient.from('course_materials').select('*').order('created_at', { ascending: true }),
                    supabaseClient.from('course_assignments').select('*').order('created_at', { ascending: false }),
                    supabaseClient.from('course_enrollments').select('*')
                ]);

                cachedAcademyCourses = crsRes.data || [];
                cachedCourseMaterials = (matRes.data || []).map(parseTeacherCourseItem);
                cachedCourseAssignments = (assRes.data || []).map(a => parseTeacherCourseItem({ ...a, item_type: 'assignment' }));
                cachedCourseEnrollments = enrRes.data || [];

                container.innerHTML = cachedAcademyCourses.map(crs => {
                    const cId = String(crs.id);
                    const secretCode = crs.access_code || 'SAFWAT-2026';
                    const cMats = cachedCourseMaterials.filter(m => String(m.course_id) === cId);
                    const lectures = cMats.filter(m => m.type === 'lecture');
                    const assignments = cachedCourseAssignments.filter(a => String(a.course_id) === cId);
                    const exams = cMats.filter(m => m.type === 'exam');
                    const enrolled = cachedCourseEnrollments.filter(e => String(e.course_id) === cId);

                    return `
                        <div class="bg-white rounded-[2rem] border-2 border-slate-200 hover:border-indigo-400 shadow-lg overflow-hidden flex flex-col justify-between transition-all hover-lift">
                            <div class="mt-brand-head p-6 text-white border-b border-amber-400/20">
                                <div class="flex justify-between items-start gap-2">
                                    <div>
                                        <span class="bg-amber-400/20 border border-amber-300/70 text-amber-100 text-[10px] font-black px-3 py-0.5 rounded-full">
                                            🎓 ${crs.sessions_count || 8} ${isAr ? 'محاضرات' : 'Lectures'} • $${crs.price || 0}
                                        </span>
                                        <h4 class="font-black mt-gold text-xl font-diwani mt-2">${crs.title}</h4>
                                    </div>
                                    
                                </div>
                                <p class="text-xs mt-soft font-bold mt-2 line-clamp-2">${crs.description || ''}</p>
                            </div>

                            <div class="p-6 space-y-4">
                                <div class="bg-slate-900 text-white p-3.5 rounded-2xl flex flex-wrap justify-between items-center gap-2 text-xs">
                                    <div>
                                        <span class="text-[10px] text-indigo-300 block">${isAr ? 'كود التفعيل السري:' : 'Secret Access Code:'}</span>
                                        <strong class="font-mono text-amber-700 text-sm tracking-widest" dir="ltr">${escHtml(secretCode)}</strong>
                                    </div>
                                    <button type="button" onclick="openEnrollStudentCourseModal('${escJsAttr(crs.id)}', '${escJsAttr(crs.title||'')}', '${escJsAttr(secretCode)}', ${Number(crs.price)||0})" class="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-3.5 py-2 rounded-xl cursor-pointer text-[11px]">
                                        🔑 ${isAr ? 'تفعيل طالب / إرسال الكود' : 'Enroll & Send Code'}
                                    </button>
                                </div>

                                <div class="grid grid-cols-4 gap-2 text-center">
                                    <div class="bg-emerald-50 border border-emerald-200 p-2.5 rounded-2xl">
                                        <strong class="text-sm font-black text-emerald-900 block">${lectures.length}</strong>
                                        <span class="text-[10px] font-bold text-slate-700">${isAr ? 'محاضرات' : 'Lectures'}</span>
                                    </div>
                                    <div class="bg-amber-50 border border-amber-200 p-2.5 rounded-2xl">
                                        <strong class="text-sm font-black text-amber-900 block">${assignments.length}</strong>
                                        <span class="text-[10px] font-bold text-slate-700">${isAr ? 'تكليفات' : 'Tasks'}</span>
                                    </div>
                                    <div class="bg-indigo-50 border border-indigo-200 p-2.5 rounded-2xl">
                                        <strong class="text-sm font-black text-indigo-900 block">${exams.length}</strong>
                                        <span class="text-[10px] font-bold text-slate-700">${isAr ? 'امتحانات' : 'Exams'}</span>
                                    </div>
                                    <div class="bg-purple-50 border border-purple-200 p-2.5 rounded-2xl">
                                        <strong class="text-sm font-black text-purple-900 block">${enrolled.length}</strong>
                                        <span class="text-[10px] font-bold text-slate-700">${isAr ? 'مشتركون' : 'Students'}</span>
                                    </div>
                                </div>

                                <button type="button" onclick="openTeacherCourseClassroom('${crs.id}')" class="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:to-purple-500 text-white font-black text-xs sm:text-sm py-3.5 px-5 rounded-2xl shadow-lg cursor-pointer transition flex items-center justify-center gap-2">
                                    <span>🚪</span>
                                    <span>${isAr ? 'دخول قاعة الدورة وإدارة المحتوى والنتائج' : 'Enter Course Studio & Manage Content'}</span>
                                </button>
                            </div>
                        </div>`;
                }).join('') || `<p class="col-span-full text-center py-10 text-slate-600 font-bold bg-white rounded-3xl border">${isAr ? 'لا توجد دورات مضافة بعد.' : 'No courses added yet.'}</p>`;

                if (window.activeTeacherCourseId) {
                    renderTeacherClassroomDetails(window.activeTeacherCourseId);
                }
            } catch (e) {}
        };

        window.openTeacherCourseClassroom = function(courseId) {
            window.activeTeacherCourseId = String(courseId);
            document.getElementById('courses-list-container')?.classList.add('hidden');
            document.getElementById('teacher-courses-top-banner')?.classList.add('hidden');
            document.getElementById('teacher-course-classroom-view')?.classList.remove('hidden');

            renderTeacherClassroomDetails(courseId);
            switchTeacherClassroomTab('lectures');
        };

        window.closeTeacherCourseClassroom = function() {
            window.activeTeacherCourseId = null;
            document.getElementById('teacher-course-classroom-view')?.classList.add('hidden');
            document.getElementById('courses-list-container')?.classList.remove('hidden');
            document.getElementById('teacher-courses-top-banner')?.classList.remove('hidden');
        };

        window.switchTeacherClassroomTab = function(tabName) {
            document.querySelectorAll('.tc-cls-panel').forEach(p => p.classList.add('hidden'));
            document.getElementById(`tc-cls-panel-${tabName}`)?.classList.remove('hidden');

            document.querySelectorAll('.tc-cls-tab-btn').forEach(btn => {
                btn.className = 'tc-cls-tab-btn bg-white/10 hover:bg-white/20 text-white font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer transition shrink-0 flex items-center gap-1.5';
            });
            const activeBtn = document.getElementById(`tc-tab-btn-${tabName}`);
            if (activeBtn) {
                activeBtn.className = 'tc-cls-tab-btn bg-amber-400 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer transition shrink-0 flex items-center gap-1.5 shadow-md';
            }
        };

        window.openEnrollStudentFromClassroom = function() {
            const crs = cachedAcademyCourses.find(c => String(c.id) === String(window.activeTeacherCourseId));
            if (!crs) return;
            openEnrollStudentCourseModal(crs.id, crs.title, crs.access_code || 'SAFWAT-2026', crs.price || 0);
        };

      window.renderTeacherClassroomDetails = function(courseId) {
    const cId = String(courseId);
    const crs = cachedAcademyCourses.find(c => String(c.id) === cId);
    if (!crs) return;
    const isAr = (currentLang === 'ar');

    document.getElementById('tc-cls-title').innerText = `🎓 ${crs.title}`;
    document.getElementById('tc-cls-desc').innerText = crs.description || '';
    document.getElementById('tc-cls-secret-code').innerText = crs.access_code || 'SAFWAT-2026';

    // ✅ جلب الطلاب المشتركين في هذه الدورة فقط!
    const enrolledRecords = cachedCourseEnrollments.filter(e => String(e.course_id) === cId);
    const enrolledStudentIds = new Set(enrolledRecords.map(e => String(e.student_id)));
    const enrolledStudentsObjects = sortStudentsAlphabetically(
        dbStudents.filter(s => enrolledStudentIds.has(String(s.id)))
    );

    // إذا كان هناك طلاب مفعلون في جدول enrollments ولكن غير موجودين في dbStudents نضيفهم احتياطياً
    enrolledRecords.forEach(e => {
        if (!enrolledStudentsObjects.some(s => String(s.id) === String(e.student_id))) {
            enrolledStudentsObjects.push({ id: e.student_id, name: e.student_name || 'طالب مشترك' });
        }
    });

    document.getElementById('tc-cls-enrolled-pill').innerText = `👥 ${isAr ? 'المشتركون في الدورة:' : 'Enrolled:'} ${enrolledStudentsObjects.length} (${enrolledStudentsObjects.map(s => s.name).join('، ') || (isAr ? 'لا يوجد مشتركين بعد' : 'None')})`;

    // 1. تعبئة قوائم (النتائج + الشهادات) بالطلاب المشتركين في الدورة فقط
    const stuOptions = enrolledStudentsObjects.length > 0
        ? enrolledStudentsObjects.map(s => `<option value="${s.id}">${s.name}</option>`).join('')
        : `<option value="">${isAr ? '⚠️ لا يوجد طلاب مشتركين في هذه الدورة بعد' : '⚠️ No enrolled students in this course yet'}</option>`;

    if (document.getElementById('tc-res-student')) document.getElementById('tc-res-student').innerHTML = stuOptions;
    if (document.getElementById('tc-cert-student')) document.getElementById('tc-cert-student').innerHTML = stuOptions;

    // 2. تعبئة قائمة اختيار الطلاب في (امتحان الدورة) بالمشتركين في الدورة فقط
    const examCountBadge = document.getElementById('tc-exam-enrolled-count-badge');
    if (examCountBadge) examCountBadge.innerText = isAr ? `${enrolledStudentsObjects.length} طالب مشترك بالدورة` : `${enrolledStudentsObjects.length} Enrolled`;

    const examCheckboxes = document.getElementById('tc-exam-enrolled-students-Checkboxes');
    if (examCheckboxes) {
        examCheckboxes.innerHTML = enrolledStudentsObjects.length > 0
            ? enrolledStudentsObjects.map(s => `
                <label class="flex items-center gap-2 bg-white border border-indigo-200 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer hover:border-indigo-500">
                    <input type="checkbox" value="${s.id}" data-name="${s.name}" checked class="tc-crs-exam-stu-cb w-4 h-4 accent-indigo-600 rounded">
                    <span class="truncate text-slate-800">${s.name}</span>
                </label>
            `).join('')
            : `<p class="col-span-full text-center text-xs text-rose-600 font-bold py-2">${isAr ? '⚠️ قم بتفعيل طالب واحد على الأقل في الدورة (من زر تفعيل طالب بالأعلى) لتتمكن من إرسال اختبار له.' : '⚠️ Please enroll at least one student in this course first.'}</p>`;
    }

    const cMats = cachedCourseMaterials.filter(m => String(m.course_id) === cId);
    const lectures = cMats.filter(m => m.type === 'lecture');
    const assignments = cachedCourseAssignments.filter(a => String(a.course_id) === cId);
    const exams = cMats.filter(m => m.type === 'exam');
    const results = cMats.filter(m => m.type === 'result');
    const certificates = cMats.filter(m => m.type === 'certificate');

    // عرض المحاضرات
    const lecEl = document.getElementById('tc-cls-lectures-list');
    if (lecEl) {
        lecEl.innerHTML = lectures.map((m, i) => `
            <div class="bg-white border border-slate-200 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                <div class="flex items-center gap-3">
                    <span class="w-9 h-9 rounded-xl bg-emerald-700 text-amber-700 font-mono font-black text-xs flex items-center justify-center">${i + 1}</span>
                    <div>
                        <h5 class="font-black text-slate-900 text-sm">${m.cleanTitle}</h5>
                        <span class="text-[10px] font-bold text-emerald-700">📄 ${m.file_type || 'PDF'} • متاح للمشتركين للقراءة والتحميل</span>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <button type="button" onclick="openTeacherPdfPreview('${m.fileUrl}', '${m.cleanTitle.replace(/'/g, "\\'")}')" class="bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📖 ${isAr ? 'قراءة' : 'Read'}</button>
                    <button type="button" onclick="forceDownloadTeacherFile('${m.fileUrl}', '${m.cleanTitle.replace(/'/g, "\\'")}')" class="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📥 ${isAr ? 'تحميل' : 'Download'}</button>
                    <button type="button" onclick="deleteCourseMaterial('${m.id}')" class="bg-rose-50 hover:bg-rose-100 text-rose-600 font-black text-xs px-3 py-2 rounded-xl cursor-pointer">🗑️</button>
                </div>
            </div>
        `).join('') || `<p class="text-center py-8 text-xs text-slate-400 font-bold bg-white rounded-2xl border">${isAr ? 'لا توجد محاضرات مرفوعة بعد.' : 'No lectures uploaded yet.'}</p>`;
    }

    // عرض التكليفات
    const assEl = document.getElementById('tc-cls-assignments-list');
    if (assEl) {
        assEl.innerHTML = assignments.map((a, i) => `
            <div class="bg-white border border-amber-200 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                <div>
                    <span class="bg-amber-100 text-amber-900 text-[10px] font-black px-2.5 py-0.5 rounded-lg">#${i + 1} • ⏰ ${a.due_date || ''}</span>
                    <h5 class="font-black text-slate-900 text-sm mt-1">🎯 ${a.cleanTitle}</h5>
                </div>
                <div class="flex items-center gap-2">
                    ${a.fileUrl ? `
                        <button type="button" onclick="openTeacherPdfPreview('${a.fileUrl}', '${a.cleanTitle.replace(/'/g, "\\'")}')" class="bg-slate-900 text-amber-300 font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📖 ${isAr ? 'قراءة PDF' : 'Read PDF'}</button>
                        <button type="button" onclick="forceDownloadTeacherFile('${a.fileUrl}', '${a.cleanTitle.replace(/'/g, "\\'")}')" class="bg-emerald-600 text-white font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📥 ${isAr ? 'تحميل' : 'Download'}</button>
                    ` : `<span class="text-[11px] font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-lg">${isAr ? 'تكليف نصي' : 'Text Task'}</span>`}
                    <button type="button" onclick="deleteCourseAssignment('${a.id}')" class="bg-rose-50 hover:bg-rose-100 text-rose-600 font-black text-xs px-3 py-2 rounded-xl cursor-pointer">🗑️</button>
                </div>
            </div>
        `).join('') || `<p class="text-center py-8 text-xs text-slate-400 font-bold bg-white rounded-2xl border">${isAr ? 'لا توجد تكليفات مضافة بعد.' : 'No assignments added yet.'}</p>`;
    }

    // عرض امتحانات الدورة
    const exEl = document.getElementById('tc-cls-exams-list');
    if (exEl) {
        exEl.innerHTML = exams.map((ex, i) => {
            const cleanDisplayTitle = ex.cleanTitle.split('||TARGETS:')[0].trim();
            return `
                <div class="bg-white border border-indigo-200 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <span class="bg-indigo-100 text-indigo-900 text-[10px] font-black px-2.5 py-0.5 rounded-lg">⚡ ${isAr ? 'امتحان رقم' : 'Exam'} #${i + 1}</span>
                        <h5 class="font-black text-slate-900 text-sm mt-1">${cleanDisplayTitle}</h5>
                    </div>
                    <div class="flex items-center gap-2">
                        <button type="button" onclick="openTeacherPdfPreview('${ex.fileUrl}', '${cleanDisplayTitle.replace(/'/g, "\\'")}')" class="bg-indigo-600 text-white font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📖 ${isAr ? 'معاينة / فتح' : 'Open'}</button>
                        <button type="button" onclick="forceDownloadTeacherFile('${ex.fileUrl}', '${cleanDisplayTitle.replace(/'/g, "\\'")}')" class="bg-amber-500 text-slate-950 font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📥 ${isAr ? 'تحميل' : 'Download'}</button>
                        <button type="button" onclick="deleteCourseMaterial('${ex.id}')" class="bg-rose-50 text-rose-600 font-black text-xs px-3 py-2 rounded-xl cursor-pointer">🗑️</button>
                    </div>
                </div>`;
        }).join('') || `<p class="text-center py-6 text-xs text-slate-600 font-bold bg-white rounded-2xl border">${isAr ? 'لا توجد امتحانات مرفوعة في هذه الدورة.' : 'No exams uploaded yet.'}</p>`;
    }

    // عرض النتائج المرصودة
    const resEl = document.getElementById('tc-cls-results-list');
    if (resEl) {
        resEl.innerHTML = results.map(r => `
            <div class="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                <div>
                    <span class="bg-emerald-700 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full">👤 ${r.extraMeta.student_name || ''}</span>
                    <h5 class="font-black text-slate-900 text-sm mt-1">${r.cleanTitle} — <span class="text-emerald-700 font-mono">${r.extraMeta.score || 0}/${r.extraMeta.max || 100}</span></h5>
                    <p class="text-xs font-bold text-slate-600">${r.extraMeta.notes || ''}</p>
                </div>
                <button type="button" onclick="deleteCourseMaterial('${r.id}')" class="bg-rose-100 text-rose-700 font-black text-xs px-3 py-2 rounded-xl cursor-pointer">🗑️</button>
            </div>
        `).join('') || `<p class="text-center py-6 text-xs text-slate-600 font-bold bg-white rounded-2xl border">${isAr ? 'لم يتم رصد نتائج بعد.' : 'No results recorded yet.'}</p>`;
    }

    // عرض الشهادات الصادرة
    const certEl = document.getElementById('tc-cls-certificates-list');
    if (certEl) {
        certEl.innerHTML = certificates.map(c => {
            const cleanCertTitle = c.cleanTitle.split('||STU:')[0].trim();
            return `
                <div class="bg-amber-50 border border-amber-300 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <span class="bg-amber-500 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full">🏅 شهادة معتمدة</span>
                        <h5 class="font-black text-slate-900 text-sm mt-1">${cleanCertTitle}</h5>
                    </div>
                    <div class="flex items-center gap-2">
                        <button type="button" onclick="openTeacherPdfPreview('${c.fileUrl}', '${cleanCertTitle.replace(/'/g, "\\'")}')" class="bg-slate-900 text-amber-300 font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📖 ${isAr ? 'قراءة الشهادة' : 'Preview'}</button>
                        <button type="button" onclick="forceDownloadTeacherFile('${c.fileUrl}', '${cleanCertTitle.replace(/'/g, "\\'")}')" class="bg-emerald-600 text-white font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📥 ${isAr ? 'تحميل PDF' : 'Download'}</button>
                        <button type="button" onclick="deleteCourseMaterial('${c.id}')" class="bg-rose-100 text-rose-700 font-black text-xs px-3 py-2 rounded-xl cursor-pointer">🗑️</button>
                    </div>
                </div>`;
        }).join('') || `<p class="text-center py-6 text-xs text-slate-400 font-bold bg-white rounded-2xl border">${isAr ? 'لم يتم رفع شهادات لهذه الدورة بعد.' : 'No certificates issued yet.'}</p>`;
    }
};

// نشر امتحان للدورة للطلاب المشتركين المحددين فقط!
window.submitCourseExamFromClassroom = async function(e) {
    e.preventDefault();
    if (!window.activeTeacherCourseId) return;

    const checkedBoxes = Array.from(document.querySelectorAll('.tc-crs-exam-stu-cb:checked'));
    if (checkedBoxes.length === 0) {
        return showToast(currentLang === 'ar' ? '⚠️ يرجى تحديد طالب واحد على الأقل من المشتركين في الدورة!' : '⚠️ Please select at least one enrolled student!', 'warning');
    }

    const title = document.getElementById('tc-exam-title').value.trim();
    const fileInput = document.getElementById('tc-exam-file');
    let fileUrl = document.getElementById('tc-exam-url').value.trim();

    if (fileInput && fileInput.files[0]) {
        showToast(currentLang === 'ar' ? '⏳ جاري رفع ورقة الامتحان PDF...' : '⏳ Uploading exam PDF...', 'info');
        const file = fileInput.files[0];
        const fileName = `crs_exam_${Date.now()}.${file.name.split('.').pop()}`;
        const { error } = await supabaseClient.storage.from('documents').upload(fileName, file);
        if (!error) fileUrl = supabaseClient.storage.from('documents').getPublicUrl(fileName).data.publicUrl;
    }

    if (!fileUrl) return showToast('⚠️ يرجى رفع ملف امتحان PDF أو وضع رابط الاختبار!', 'warning');

    const targetIds = checkedBoxes.map(cb => cb.value);
    const storedExamTitle = `[EXAM] ${title} ||TARGETS:${targetIds.join(',')}`;

    await supabaseClient.from('course_materials').insert([{
        id: 'ex_' + Date.now(),
        course_id: window.activeTeacherCourseId,
        teacher_id: currentTeacherId,
        title: storedExamTitle,
        file_type: 'pdf',
        file_url: fileUrl,
        created_at: new Date().toISOString()
    }]);

    // إرسال إشعار وواتساب للطلاب المشتركين المحددين فقط
    const crs = cachedAcademyCourses.find(c => String(c.id) === String(window.activeTeacherCourseId));
    const notifs = [];
    checkedBoxes.forEach(cb => {
        const stuId = cb.value;
        const stuName = cb.getAttribute('data-name') || '';
        const stObj = dbStudents.find(s => String(s.id) === String(stuId));
        const isStuEn = (getStudentPreferredLang(stObj) === 'en');
        notifs.push({
            student_id: stuId,
            target: stuName,
            type: 'warning',
            title: isStuEn ? `⚡ New Course Exam (${crs?.title || ''}): ${title}` : `⚡ امتحان جديد في دورة (${crs?.title || ''}): ${title}`,
            body: isStuEn ? `A new exam has been published in your course classroom.` : `تم نشر اختبار جديد لك داخل قاعة الدورة. يمكنك فتحه أو تحميله الآن.`
        });
        if (stObj && typeof sendSilentCloudWhatsApp === 'function') {
            sendSilentCloudWhatsApp(stObj, `🕌 *أكاديمية صفوة الحفاظ*\n⚡ *امتحان جديد في دورة (${crs?.title || ''})*\n📌 *الاختبار:* ${title}\n🔗 *الرابط:* ${fileUrl}`);
        }
    });
    if (notifs.length > 0) await supabaseClient.from('student_notifications').insert(notifs);

    e.target.reset();
    await renderAcademyCoursesSection();
    showToast(currentLang === 'ar' ? `🚀 تم نشر امتحان الدورة لـ (${checkedBoxes.length}) من طلاب الدورة المشتركين فقط!` : '🚀 Course exam published to enrolled students!', 'success');
};

// رفع وإصدار شهادة إتمام الدورة لطالب مشترك محدد فقط
window.submitCourseCertificateFromClassroom = async function(e) {
    e.preventDefault();
    if (!window.activeTeacherCourseId) return;
    const stuId = document.getElementById('tc-cert-student').value;
    if (!stuId) return showToast('⚠️ لا يوجد طالب مشترك محدد لإصدار الشهادة له!', 'warning');

    const std = dbStudents.find(s => String(s.id) === String(stuId));
    const title = document.getElementById('tc-cert-title').value.trim();
    const fileInput = document.getElementById('tc-cert-file');

    if (!fileInput || !fileInput.files[0]) return;
    showToast(currentLang === 'ar' ? '⏳ جاري رفع وإصدار شهادة الدورة...' : '⏳ Uploading course certificate...', 'info');

    const file = fileInput.files[0];
    const fileName = `crs_cert_${Date.now()}.${file.name.split('.').pop()}`;
    const { error } = await supabaseClient.storage.from('documents').upload(fileName, file);
    if (error) return showToast('❌ ' + error.message, 'error');

    const fileUrl = supabaseClient.storage.from('documents').getPublicUrl(fileName).data.publicUrl;

    await supabaseClient.from('course_materials').insert([{
        id: 'cert_' + Date.now(),
        course_id: window.activeTeacherCourseId,
        teacher_id: currentTeacherId,
        title: `[CERT] ${title} — (${std ? std.name : ''}) ||STU:${stuId}`,
        file_type: 'pdf',
        file_url: fileUrl,
        created_at: new Date().toISOString()
    }]);

    if (std) {
        await supabaseClient.from('student_notifications').insert([{
            student_id: std.id,
            target: std.name,
            type: 'success',
            title: `🏅 شهادة إتمام الدورة: ${title}`,
            body: 'تم إصدار شهادة الدورة الخاصة بك! يمكنك قراءتها وتحميلها من قاعة الدورة.'
        }]);
    }

    e.target.reset();
    await renderAcademyCoursesSection();
    showToast(currentLang === 'ar' ? `🏅 تم إصدار شهادة الدورة للطالب (${std?.name || ''}) وإتاحتها للقراءة والتحميل!` : '🏅 Course certificate issued!', 'success');
};
        // 🏅 استوديو الشهادات الملكية بالختمين (يتكيف تلقائياً مع لغة الطالب المختار)
        window.initCertificateStudio = function() {
            const stuSel = document.getElementById('cert-student-select');
            const sorted = sortStudentsAlphabetically([...dbStudents]);
            if (stuSel && sorted.length > 0 && stuSel.options.length === 0) {
                stuSel.innerHTML = sorted.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
            }
            if (stuSel && stuSel.value) onCertStudentSelected(stuSel.value);
            else updateCertificateLivePreview();
        };

        window.onCertStudentSelected = function(studentId) {
            const std = dbStudents.find(s => String(s.id) === String(studentId));
            if (std) {
                const isStuEn = (getStudentPreferredLang(std) === 'en');
                const langSel = document.getElementById('cert-lang-select');
                if (langSel) langSel.value = isStuEn ? 'en' : 'ar';
                onCertTypeOrLangChange();
            } else {
                updateCertificateLivePreview();
            }
        };

        window.onCertTypeOrLangChange = function() {
            const lang = document.getElementById('cert-lang-select')?.value || 'ar';
            const type = document.getElementById('cert-type-select')?.value || 'juz';
            const achInput = document.getElementById('cert-achievement-input');
            const msgInput = document.getElementById('cert-message-input');

            const presets = {
                juz: {
                    ar: { ach: 'إتمام حفظ وإتقان الجزء الثلاثين (جزء عمّ) بتقدير ممتاز', msg: 'نسأل الله العظيم أن يجعله شفيعاً لك يوم القيامة، وأن يلبس والديك تاج الوقار، وإلى مزيد من الهمة والإتقان.' },
                    en: { ach: 'Successfully Memorizing & Mastering Juz 30 (Juz Amma) with Excellence', msg: 'May Allah make the Glorious Quran an intercessor for you and crown your parents with honor and light.' }
                },
                excellence: {
                    ar: { ach: 'التفوق والتميز والأداء المثالي في حلقات القرآن الكريم', msg: 'مبارك لك هذا التميز المبارك، نسأل الله أن يزيدك علماً ونوراً وتوفيقاً.' },
                    en: { ach: 'Outstanding Academic Excellence & Dedication in Quran Sessions', msg: 'Congratulations on your remarkable dedication! May Allah bless your knowledge and elevate your rank.' }
                },
                tajweed: {
                    ar: { ach: 'إتقان أحكام التجويد ومخارج الحروف وتطبيقها العملي', msg: 'هنيئاً لك إتقان الترتيل والتجويد، زادك الله فصاحة وإتقاناً لكتابه العزيز.' },
                    en: { ach: 'Mastery of Tajweed Rules & Proper Quranic Articulation (Makharij)', msg: 'Well done on mastering the rules of Tajweed and reciting the Book of Allah with beauty and precision.' }
                },
                commitment: {
                    ar: { ach: 'وسام الانضباط والمواظبة والالتزام الكامل بمواعيد الحلقات', msg: 'شكر الله حرصك وانضباطك المثالي، فالمواظبة مفتاح التفوق والختم بإذن الله.' },
                    en: { ach: 'Medal of Punctuality, Discipline & Exemplary Commitment', msg: 'Thank you for your consistent attendance and dedication. Consistency is the key to mastering the Quran!' }
                }
            };

            const chosen = presets[type]?.[lang] || presets.juz[lang];
            if (achInput) achInput.value = chosen.ach;
            if (msgInput) msgInput.value = chosen.msg;
            updateCertificateLivePreview();
        };


        /* [Safwat Seals] نص الأختام على القوس — عربي/إنجليزي كل واحد باتجاهه */
        window.safwatPaintCertificateSeals = function(isEn) {
            const arc = (textId, pathId, text, size, family) => {
                const t = document.getElementById(textId);
                const p = document.getElementById(pathId);
                if (!t || !p) return;
                t.setAttribute('font-size', String(size));
                t.setAttribute('font-family', family);
                const tp = t.querySelector('textPath');
                if (tp) {
                    // النص لازم يتحط جوه الـ textPath نفسه — لو حطيناه على <text> الـ textPath بيتشال
                    tp.setAttribute('href', '#' + pathId);
                    tp.textContent = text;
                } else {
                    t.textContent = text;
                }
            };
            const latin = 'Quicksand, Arial, sans-serif';
            const arabic = "'Aref Ruqaa', 'Amiri', 'Tajawal', serif";
            // ختم المعلم
            arc('seal-t-top', isEn ? 'seal-t-top-en' : 'seal-t-top-ar',
                isEn ? 'SAFWAT AL-HUFFAZ' : 'أكاديمية صفوة الحفاظ',
                isEn ? 7.4 : 7.2, isEn ? latin : arabic);
            arc('seal-t-bot', isEn ? 'seal-t-bot-en' : 'seal-t-bot-ar',
                isEn ? 'CERTIFIED TEACHER' : 'معتمد ومجاز للإقراء',
                isEn ? 6.8 : 7.0, isEn ? latin : arabic);
            // ختم الأكاديمية
            arc('seal-a-top', isEn ? 'seal-a-top-en' : 'seal-a-top-ar',
                isEn ? 'SAFWAT AL-HUFFAZ' : 'أكاديمية صفوة الحفاظ',
                isEn ? 7.4 : 7.2, isEn ? latin : arabic);
        };

        window.updateCertificateLivePreview = function() {
            const stdId = document.getElementById('cert-student-select')?.value;
            const std = dbStudents.find(s => String(s.id) === String(stdId)) || dbStudents[0];
            const lang = document.getElementById('cert-lang-select')?.value || 'ar';
            const isEn = (lang === 'en');

            const wrapper = document.getElementById('cert-live-preview-wrapper');
            if (wrapper) wrapper.setAttribute('dir', isEn ? 'ltr' : 'rtl');

            document.getElementById('prev-cert-academy').innerText = isEn ? 'SAFWAT AL-HUFFAZ ACADEMY FOR QURAN & LANGUAGES' : 'أكاديمية صفوة الحفاظ للقرآن الكريم واللغات';
            document.getElementById('prev-cert-main-title').innerText = isEn ? 'Certificate of Excellence & Mastery' : 'شهادة شكر وتقدير وإتقان';
            document.getElementById('prev-cert-intro').innerText = isEn ? 'The Academy Administration & Respected Instructor proudly present this honor to:' : 'تتشرف إدارة الأكاديمية ومعلم الحلقة بمنح هذا الوسام المبارك للطالب:';
            document.getElementById('prev-cert-student-name').innerText = std ? std.name : '---';
            document.getElementById('prev-cert-for-lbl').innerText = isEn ? 'In recognition of their blessed achievement in:' : 'وذلك تقديراً لجهوده المباركة في:';
            document.getElementById('prev-cert-achievement').innerText = document.getElementById('cert-achievement-input')?.value || '';
            document.getElementById('prev-cert-message').innerText = document.getElementById('cert-message-input')?.value || '';
            document.getElementById('prev-cert-teacher-lbl').innerText = isEn ? 'Certified Instructor Seal' : 'ختم المعلم المشرف';
            document.getElementById('prev-cert-seal-top').innerText = isEn ? 'AUTHORIZED IJAZAH' : 'معتمد ومجاز للإقراء';
            document.getElementById('prev-cert-teacher-name').innerText = isEn ? (currentTeacherObj?.name_en || currentTeacherObj?.name_ar || 'Instructor') : (currentTeacherObj?.name_ar || 'فضيلة المعلم');
            document.getElementById('prev-cert-academy-seal-sub').innerText = isEn ? 'OFFICIAL SEAL' : 'ختم الاعتماد الرسمي';
            document.getElementById('prev-cert-date-lbl').innerText = isEn ? 'Issue Date & Verification' : 'تاريخ الإصدار والتوثيق';
            document.getElementById('prev-cert-date').innerText = new Date().toISOString().split('T')[0];
            if (typeof window.safwatPaintCertificateSeals === 'function') window.safwatPaintCertificateSeals(isEn);
        };

        window.printRoyalCertificate = function() {
            const previewHtml = document.getElementById('cert-live-preview-wrapper')?.outerHTML;
            const printZone = document.getElementById('certificate-print-zone');
            if (!previewHtml || !printZone) return;
            printZone.innerHTML = previewHtml;
            document.body.classList.add('print-certificate');
            window.print();
            setTimeout(() => document.body.classList.remove('print-certificate'), 1000);
        };

        window.sendCertificateToStudentPortal = async function() {
            const stdId = document.getElementById('cert-student-select')?.value;
            const std = dbStudents.find(s => String(s.id) === String(stdId));
            if (!std) return;
            const isStuEn = (getStudentPreferredLang(std) === 'en');
            const ach = document.getElementById('cert-achievement-input')?.value || '';
            await supabaseClient.from('student_notifications').insert([{
                student_id: std.id, target: std.name, type: 'success',
                title: isStuEn ? `🏅 Royal Certificate of Appreciation: ${ach}` : `🏅 شهادة تقدير ملكية: ${ach}`,
                body: isStuEn ? `Congratulations! Your teacher awarded you an official Certificate of Excellence.` : `مبارك يا بطل! منحك معلمك شهادة تقدير موثقة بختم الأكاديمية.`
            }]);
            showToast(currentLang === 'ar' ? `✅ تم إرسال الشهادة لبوابة الطالب (${std.name})!` : `✅ Certificate sent to (${std.name})!`, 'success');
        };

        window.sendCertificateWhatsApp = function() {
            const stdId = document.getElementById('cert-student-select')?.value;
            const std = dbStudents.find(s => String(s.id) === String(stdId));
            if (!std) return;
            const isStuEn = (getStudentPreferredLang(std) === 'en');
            const ach = document.getElementById('cert-achievement-input')?.value || '';
            const msg = document.getElementById('cert-message-input')?.value || '';
            const waText = isStuEn
                ? `🕌 *Safwat Al-Huffaz Academy*\n🏅 *Official Certificate of Excellence*\n👑 *Honored Student:* ${std.name}\n🌟 *Achievement:* ${ach}\n💬 *Teacher's Message:* ${msg}`
                : `🕌 *أكاديمية صفوة الحفاظ*\n🏅 *شهادة شكر وتقدير وتفوق*\n👑 *الطالب البطل:* ${std.name}\n🌟 *الإنجاز:* ${ach}\n💬 *تهنئة المعلم:* ${msg}`;
            dispatchMessageViaFreeWhatsAppGatewayOrDirect(std, waText);
        };

        // ================= 🔔 مركز الإشعارات والربط السحابي والطيار الآلي (بلغة كل طالب) =================
        window.initNotificationsCenter = function() {
            const instId = ''; // [Safwat Sec] disabled in browser
            const token = '';
            if (document.getElementById('green-api-instance-id')) document.getElementById('green-api-instance-id').value = instId;
            if (document.getElementById('green-api-token')) document.getElementById('green-api-token').value = token;
            loadSentStudentNotificationsLog();
        };

        window.saveCloudWhatsAppCredentials = function() {
            // [Safwat Sec] تم تعطيل حفظ Green-API Token داخل المتصفح لحماية الحساب — استخدم صندوق wa.me أو انقل الربط إلى Edge Function
            try { localStorage.removeItem('Safwat_GreenAPI_Id'); localStorage.removeItem('Safwat_GreenAPI_Token'); } catch (e) {}
            showToast(currentLang === 'ar' ? '🛡️ لحماية مفتاح الواتساب تم تعطيل حفظه في المتصفح. استخدم صندوق واتساب الآمن أو انقله لـ Supabase Edge Function.' : '🛡️ For security, storing WhatsApp API tokens in the browser is disabled. Use the safe WhatsApp queue or a Supabase Edge Function.', 'warning');
        };

        window.testCloudWhatsAppConnection = async function() {
            const testPhone = prompt(currentLang === 'ar' ? 'أدخل رقم هاتفك بالصيغة الدولية (مثال: 201012345678):' : 'Enter phone number in international format (e.g. 201012345678):');
            if (!testPhone) return;
            await dispatchMessageViaFreeWhatsAppGatewayOrDirect({ name: 'Test', phone: testPhone }, '🕌 *أكاديمية صفوة الحفاظ | Safwat Al-Huffaz*\n✅ تم تفعيل الطيار الآلي للواتساب السحابي بنجاح!');
        };

        window.sendCustomTeacherNotification = async function(e) {
            e.preventDefault();
            const targetVal = document.getElementById('notif-center-target').value;
            const typeVal = document.getElementById('notif-center-type').value;
            const titleVal = document.getElementById('notif-center-title').value.trim();
            const bodyVal = document.getElementById('notif-center-body').value.trim();
            const sendWa = document.getElementById('notif-auto-whatsapp-cb')?.checked;

            let targetList = targetVal === 'arab' ? dbStudents.filter(s => s.is_arab !== false) : (targetVal === 'non_arab' ? dbStudents.filter(s => s.is_arab === false) : [...dbStudents]);
            if (!targetList.length) return;

            const rows = targetList.map(s => ({ student_id: s.id, target: s.name, type: typeVal, title: titleVal, body: bodyVal }));
            await supabaseClient.from('student_notifications').insert(rows);
            if (sendWa) {
                for (let stu of targetList) await sendSilentCloudWhatsApp(stu, `🕌 *Safwat Al-Huffaz | أكاديمية صفوة الحفاظ*\n📢 *${titleVal}*\n\n${bodyVal}`);
            }
            showToast(currentLang === 'ar' ? `✅ تم إرسال الإشعار لـ (${targetList.length}) طالب!` : `✅ Notification sent to (${targetList.length}) students!`, 'success');
            e.target.reset();
            loadSentStudentNotificationsLog();
        };

       window.loadSentStudentNotificationsLog = async function() {
    const logEl = document.getElementById('sent-student-notifs-log');
    if (!logEl) return;
    const myStudentNames = (dbStudents || []).map(s => s.name).filter(Boolean);
    if (myStudentNames.length === 0) {
        logEl.innerHTML = `<p class="text-xs text-slate-600 text-center py-4">لا توجد إشعارات مرسلة بعد.</p>`;
        return;
    }
    const { data } = await supabaseClient
        .from('student_notifications')
        .select('*')
        .in('target', myStudentNames)
        .order('created_at', { ascending: false })
        .limit(20);

    logEl.innerHTML = (data || []).map(n => {
        const icon = n.type === 'success' ? '🌟' : (n.type === 'warning' ? '⚠️' : '🔔');
        const isRead = (n.is_read === true || n.read === true || n.read_at != null);
        const when = n.created_at ? new Date(n.created_at).toLocaleString(currentLang === 'ar' ? 'ar-EG' : 'en-GB', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
        const readLbl = isRead ? (currentLang === 'ar' ? 'مقروء' : 'Read') : (currentLang === 'ar' ? 'غير مقروء' : 'Unread');
        return `<div class="p-3 mt-cream rounded-xl border border-amber-200/70 text-xs space-y-1">
            <div class="flex items-center justify-between gap-2">
                <b class="text-emerald-950">${icon} ${escHtml(n.title || '')}</b>
                <span class="text-[10px] font-black px-2 py-0.5 rounded-lg ${isRead ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${readLbl}</span>
            </div>
            ${n.body ? `<p class="text-[11px] text-slate-700 font-bold line-clamp-2">${escHtml(n.body)}</p>` : ''}
            <div class="flex items-center justify-between text-[10px] text-slate-500 font-bold"><span>👤 ${escHtml(n.target || '')}</span><span dir="ltr">${when}</span></div>
        </div>`;
    }).join('') || `<p class="text-xs text-slate-600 text-center py-4">لا توجد إشعارات مرسلة بعد.</p>`;
};

        // 🤖 محرك الطيار الآلي الشامل (يرسل التذكيرات بلغة كل طالب `is_arab` تلقائياً)
        function startAutoPilotSessionDaemon() {
            setInterval(async () => {
                if (!activeTodayScheduleSlots || !activeTodayScheduleSlots.length) return;
                const cairoNow = getExactCairoTimeParts();
                const todayDateStr = new Date().toISOString().split('T')[0];
                let autoLog = safeJsonParse(localStorage.getItem('Safwat_AutoPilot_Log'), {});
                // تنظيف مفاتيح الأيام السابقة حتى لا يتضخم التخزين المحلي مع مرور الوقت
                Object.keys(autoLog).forEach(k => { if (!k.includes(todayDateStr)) delete autoLog[k]; });
                const zoomUrl = currentTeacherObj?.zoom_link || 'https://zoom.us';

                for (let item of activeTodayScheduleSlots) {
                    const stu = item.student;
                    const isStuEn = (getStudentPreferredLang(stu) === 'en');
                    const diffBeforeStart = item.startMins - cairoNow.totalMins;
                    const diffAfterStart = cairoNow.totalMins - item.startMins;

                    // 1. قبل الحلقة بـ 15 دقيقة
                    const key15Min = `pre15_${todayDateStr}_${stu.id}_${item.startMins}`;
                    if (document.getElementById('autopilot-15min-cb')?.checked !== false && diffBeforeStart >= 14 && diffBeforeStart <= 16 && !autoLog[key15Min]) {
                        autoLog[key15Min] = true;
                        localStorage.setItem('Safwat_AutoPilot_Log', JSON.stringify(autoLog));
                        await supabaseClient.from('student_notifications').insert([{
                            student_id: stu.id, target: stu.name, type: 'warning',
                            title: isStuEn ? '⏰ Your Session Starts in 15 Minutes!' : '⏰ باقي 15 دقيقة على موعد حلقتك!',
                            body: isStuEn ? 'Please get ready and join the session from your portal.' : 'يرجى الاستعداد والدخول للحلقة من بوابتك في الموقع.'
                        }]);
                        const waPreMsg = isStuEn
                            ? `🕌 *Safwat Al-Huffaz Academy*\n⏰ *Automatic Reminder: Session in 15 Mins*\n👤 *Student:* ${stu.name}\n🕒 *Time:* ${item.timeLabel} (Cairo Time)\n🎥 *Join Link:* ${zoomUrl}`
                            : `🕌 *أكاديمية صفوة الحفاظ*\n⏰ *تذكير تلقائي: باقي 15 دقيقة على موعد الحلقة*\n👤 *الطالب:* ${stu.name}\n🕒 *الموعد:* ${item.timeLabel} (بتوقيت القاهرة)\n🎥 *رابط الدخول:* ${zoomUrl}`;
                        await sendSilentCloudWhatsApp(stu, waPreMsg);
                    }

                    // 2. إذا مرت 10 دقائق على بدء الحلقة ولم يدخل الطالب
                    const key10Late = `late10_${todayDateStr}_${stu.id}_${item.startMins}`;
                    if (document.getElementById('autopilot-10min-late-cb')?.checked !== false && diffAfterStart >= 10 && diffAfterStart <= 12 && String(activeSessionStudentId) !== String(stu.id) && !autoLog[key10Late]) {
                        autoLog[key10Late] = true;
                        localStorage.setItem('Safwat_AutoPilot_Log', JSON.stringify(autoLog));
                        await supabaseClient.from('student_notifications').insert([{
                            student_id: stu.id, target: stu.name, type: 'error',
                            title: isStuEn ? '🚨 Your Session Started 10 Mins Ago!' : '🚨 بدأت حلقتك والمعلم في انتظارك الآن!',
                            body: isStuEn ? 'Your teacher is waiting for you in the room. Please join immediately.' : 'مرت 10 دقائق من وقت الحلقة، يرجى الدخول فوراً من الموقع.'
                        }]);
                        const waLateMsg = isStuEn
                            ? `🕌 *Safwat Al-Huffaz Academy*\n🚨 *Alert: Session Started 10 Minutes Ago*\n👤 *Student:* ${stu.name}\nYour teacher is currently waiting for you in the session room. Please join immediately:\n🔗 ${zoomUrl}`
                            : `🕌 *أكاديمية صفوة الحفاظ*\n🚨 *تنبيه: بدأت الحلقة منذ 10 دقائق*\n👤 *الطالب:* ${stu.name}\nفضيلة المعلم في انتظار البطل الآن داخل غرفة الحلقة، نرجو الدخول فوراً عبر البوابة أو الرابط:\n🔗 ${zoomUrl}`;
                        await sendSilentCloudWhatsApp(stu, waLateMsg);
                    }
                }
            }, 60000);
        }
        // مزامنة المتغيرات العامة مع كائن window لضمان قراءتها في جميع السكريبتات الإضافية
window.syncGlobalTeacherState = function() {
    window.currentTeacherId = currentTeacherId;
    window.currentTeacherObj = currentTeacherObj;
    window.dbStudents = dbStudents;
    window.cachedAcademyCourses = cachedAcademyCourses;
    window.cachedCourseMaterials = cachedCourseMaterials;
    window.cachedCourseAssignments = cachedCourseAssignments;
    window.cachedCourseEnrollments = cachedCourseEnrollments;
};

/* ---- block 1 ---- */
(function initSafwatMasterUnifiedEngine() {

    // =========================================================================
    // 0. ⚡ تحسين أداء الساعات العالمية الـ 12 ومنع استهلاك المعالج + Debounce للجدول
    // =========================================================================
    const cityClockFormatters = {};
    const worldClocksConfig = [
        { tz: 'Africa/Cairo', clkId: 'clk-cairo', dnId: 'dn-cairo' },
        { tz: 'Asia/Riyadh', clkId: 'clk-makkah', dnId: 'dn-makkah' },
        { tz: 'Asia/Dubai', clkId: 'clk-dubai', dnId: 'dn-dubai' },
        { tz: 'Asia/Qatar', clkId: 'clk-doha', dnId: 'dn-doha' },
        { tz: 'Europe/London', clkId: 'clk-london', dnId: 'dn-london' },
        { tz: 'Europe/Berlin', clkId: 'clk-berlin', dnId: 'dn-berlin' },
        { tz: 'America/Toronto', clkId: 'clk-toronto', dnId: 'dn-toronto' },
        { tz: 'America/Edmonton', clkId: 'clk-vancouver', dnId: 'dn-vancouver' },
        { tz: 'America/New_York', clkId: 'clk-philly', dnId: 'dn-philly' },
        { tz: 'America/Chicago', clkId: 'clk-chicago', dnId: 'dn-chicago' },
        { tz: 'America/Los_Angeles', clkId: 'clk-la', dnId: 'dn-la' },
        { tz: 'Australia/Sydney', clkId: 'clk-india', dnId: 'dn-india' }
    ];

    worldClocksConfig.forEach(c => {
        try {
            cityClockFormatters[c.tz] = {
                timeFmt: new Intl.DateTimeFormat('en-US', { timeZone: c.tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }),
                hourFmt: new Intl.DateTimeFormat('en-US', { timeZone: c.tz, hour: 'numeric', hour12: false })
            };
        } catch (e) {}
    });

    updateClocks = window.updateClocks = function() {
        const dashSec = document.getElementById('sec-dashboard');
        if (dashSec && dashSec.classList.contains('hidden')) return;
        const now = new Date();
        for (let i = 0; i < worldClocksConfig.length; i++) {
            const c = worldClocksConfig[i];
            const fmts = cityClockFormatters[c.tz];
            if (!fmts) continue;
            const clkEl = document.getElementById(c.clkId);
            const dnEl = document.getElementById(c.dnId);
            if (clkEl) clkEl.innerText = fmts.timeFmt.format(now);
            if (dnEl) {
                const hour24 = parseInt(fmts.hourFmt.format(now), 10);
                dnEl.innerText = (hour24 >= 6 && hour24 < 18) ? '☀️' : '🌙';
            }
        }
    };

    // تغليف fetchMySchedule بـ Debounce ذكي لمنع عاصفة التحديثات المتتالية عند تعديل عدة خانات بالجدول
    const _rawFetchMySchedule = window.fetchMySchedule;
    let fetchScheduleDebounceTimer = null;
    fetchMySchedule = window.fetchMySchedule = function(immediate = false) {
        if (immediate && typeof _rawFetchMySchedule === 'function') {
            return _rawFetchMySchedule();
        }
        clearTimeout(fetchScheduleDebounceTimer);
        return new Promise((resolve) => {
            fetchScheduleDebounceTimer = setTimeout(async () => {
                if (typeof _rawFetchMySchedule === 'function') {
                    await _rawFetchMySchedule();
                }
                resolve();
            }, 220);
        });
    };

    // =========================================================================
    // 1. 🔐 إدارة بيانات دخول الطالب والواتساب التلقائي الآمن (بدون تسريب في الجروبات)
    // =========================================================================
    window.getStudentLoginFooter = function(studentObj) {
        if (!studentObj) return '';
        const isStuEn = (typeof getStudentPreferredLang === 'function' && getStudentPreferredLang(studentObj) === 'en');
        const portalUrl = window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '/index.html');
        const username = studentObj.email || studentObj.username || studentObj.user_email || studentObj.phone || studentObj.name || '---';
        // [Safwat Sec] تم إزالة إرسال كلمات المرور النصية عبر واتساب/الحافظة — يستخدم الطالب كلمة مروره أو "نسيت كلمة المرور"
        return isStuEn
            ? `\n━━━━━━━━━━━━━━━━━━\n🌐 *Student Portal:*\n🔗 *Portal Link:* ${portalUrl}\n👤 *Account:* ${username}\n🔒 *Password:* Use your account password (or Forgot Password on the login page).`
            : `\n━━━━━━━━━━━━━━━━━━\n🌐 *بوابة الطالب:*\n🔗 *رابط المنصة:* ${portalUrl}\n👤 *الحساب:* ${username}\n🔒 *كلمة المرور:* استخدم كلمة مرور حسابك (أو خيار نسيت كلمة المرور من صفحة الدخول).`;
    };

    window.appendCredentialsIfMissing = function(studentObj, messageText) {
        if (!studentObj || !messageText) return messageText;
        if (messageText.includes('رابط المنصة:') || messageText.includes('Portal Link:') || messageText.includes('Platform Link:')) {
            return messageText;
        }
        return messageText + window.getStudentLoginFooter(studentObj);
    };

    window.openParentWhatsAppChat = function(studentObj, messageText, forceGroup = false) {
        if (!forceGroup && studentObj) {
            messageText = window.appendCredentialsIfMissing(studentObj, messageText);
        }
        if (navigator.clipboard) navigator.clipboard.writeText(messageText).catch(() => {});
        const encodedMsg = encodeURIComponent(messageText);

        if (forceGroup) {
            window.open(`https://api.whatsapp.com/send?text=${encodedMsg}`, '_blank', 'noopener,noreferrer');
            return;
        }

        let rawPhone = studentObj ? (studentObj.parent_phone || studentObj.guardian_phone || studentObj.whatsapp || studentObj.phone || '') : '';
        let cleanPhone = String(rawPhone).replace(/[^0-9]/g, '');
        if (cleanPhone.startsWith('00')) cleanPhone = cleanPhone.substring(2);
        if (cleanPhone.length === 11 && cleanPhone.startsWith('01')) cleanPhone = '2' + cleanPhone;

        if (cleanPhone.length >= 10) window.open(`https://wa.me/${cleanPhone}?text=${encodedMsg}`, '_blank', 'noopener,noreferrer');
        else window.open(`https://api.whatsapp.com/send?text=${encodedMsg}`, '_blank', 'noopener,noreferrer');
    };

    window.sendSilentCloudWhatsApp = async function(studentObj, messageText) {
        const instId = ''; // [Safwat Sec] disabled in browser
        const token = '';
        if (!instId || !token || !studentObj) return false;

        const enrichedMsg = window.appendCredentialsIfMissing(studentObj, messageText);

        let rawPhone = studentObj.parent_phone || studentObj.guardian_phone || studentObj.whatsapp || studentObj.phone || '';
        let cleanPhone = String(rawPhone).replace(/[^0-9]/g, '');
        if (cleanPhone.startsWith('00')) cleanPhone = cleanPhone.substring(2);
        if (cleanPhone.length === 11 && cleanPhone.startsWith('01')) cleanPhone = '2' + cleanPhone;
        if (cleanPhone.length < 10) return false;

        try {
            const res = await fetch(`https://api.green-api.com/waInstance${instId}/sendMessage/${token}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chatId: `${cleanPhone}@c.us`, message: enrichedMsg })
            });
            if (res.ok) {
                showToast(currentLang === 'ar' ? `🤖 تم إرسال إشعار واتساب تلقائي صامت لـ (${studentObj.name})` : `🤖 Auto-WhatsApp sent to (${studentObj.name})`, 'success');
                return true;
            }
        } catch (e) {}
        return false;
    };

    window.sendAutoWhatsAppOnAnyAction = async function(studentObj, msgAr, msgEn) {
        if (!studentObj) return;
        const isStuEn = (typeof getStudentPreferredLang === 'function' && getStudentPreferredLang(studentObj) === 'en');
        const finalMsg = isStuEn ? (msgEn || msgAr) : msgAr;
        const sentSilently = await window.sendSilentCloudWhatsApp(studentObj, finalMsg);
        if (!sentSilently) {
            window.openParentWhatsAppChat(studentObj, finalMsg, false);
        }
    };

    // =========================================================================
    // 2. ❄️☀️ محرك التوقيت الشتوي/الصيفي الذكي واقتراح المواعيد
    // =========================================================================
    window.getCairoCurrentUtcOffsetHours = function() {
        try {
            const now = new Date();
            const utcDate = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
            const cairoDate = new Date(now.toLocaleString('en-US', { timeZone: 'Africa/Cairo' }));
            return Math.round((cairoDate - utcDate) / 3600000);
        } catch (e) { return 2; }
    };

    convertCairoToStudentTime = window.convertCairoToStudentTime = function(dIdx, hIdx, studentTz) {
        if (!studentTz) return null;
        try {
            const offsetHours = getCairoOffset(studentTz);
            let cairoTotalMins = hIdx * 30;
            let studentTotalMins = cairoTotalMins + (offsetHours * 60);
            let studentDayIdx = dIdx;

            if (studentTotalMins < 0) {
                studentTotalMins += 1440;
                studentDayIdx = (studentDayIdx - 1 + 7) % 7;
            } else if (studentTotalMins >= 1440) {
                studentTotalMins -= 1440;
                studentDayIdx = (studentDayIdx + 1) % 7;
            }

            const stuSlotIdx = Math.floor(studentTotalMins / 30);
            const dayLabel = currentLang === 'ar' ? daysAr[studentDayIdx] : daysEn[studentDayIdx];
            return {
                dayIdx: studentDayIdx,
                hourIdx: stuSlotIdx,
                day: dayLabel,
                time: hoursGrid[stuSlotIdx] || '00:00 AM',
                tz: studentTz,
                studentHour24: Math.floor(studentTotalMins / 60)
            };
        } catch (e) { return null; }
    };

    window.runTeacherSmartSuggestions = function() {
        const sId = document.getElementById('sugg-student')?.value;
        const container = document.getElementById('suggest-results-container');
        if (!sId || !container) return;

        const student = dbStudents.find(s => String(s.id) === String(sId));
        const duration = student ? (student.session_duration || 60) : 60;
        const slotsCount = Math.ceil(duration / 30);
        const studentTz = student?.country_code || student?.local_tz || 'Africa/Cairo';

        const suggestions = [];
        for (let d = 0; d < 7; d++) {
            for (let h = 0; h < 48; h++) {
                let isAvailable = true;
                for (let i = 0; i < slotsCount; i++) {
                    const slotInfo = getSlotKeyForOffset(d, h, i);
                    const cell = dbAvailability[currentTeacherId]?.[slotInfo.key];
                    if (cell && (cell.status === 'booked' || cell.status === 'closed')) {
                        isAvailable = false;
                        break;
                    }
                }

                if (isAvailable) {
                    const studentTime = window.convertCairoToStudentTime(d, h, studentTz);
                    if (studentTime) {
                        const studentHourNum = studentTime.studentHour24 !== undefined ? studentTime.studentHour24 : 16;
                        const isPrime = (studentHourNum >= 14 && studentHourNum <= 22);

                        suggestions.push({
                            dIdx: d, hIdx: h,
                            cairoDay: currentLang === 'ar' ? daysAr[d] : daysEn[d],
                            cairoTime: hoursGrid[h],
                            studentDay: studentTime.day,
                            studentTime: studentTime.time,
                            isPrime: isPrime
                        });
                    }
                }
            }
        }

        suggestions.sort((a, b) => (b.isPrime ? 1 : 0) - (a.isPrime ? 1 : 0));

        container.innerHTML = suggestions.slice(0, 8).map(sugg => `
            <div class="p-3 bg-slate-50 border ${sugg.isPrime ? 'border-amber-400 bg-amber-50/40' : 'border-slate-200'} rounded-xl flex items-center justify-between text-xs">
                <div>
                    ${sugg.isPrime ? `<span class="text-[9px] bg-amber-500 text-white font-black px-2 py-0.5 rounded-full mb-1 inline-block">${currentLang === 'ar' ? '✨ وقت مثالي للطالب' : '✨ Prime Student Time'}</span>` : ''}
                    <p class="font-bold">${currentLang === 'ar' ? 'القاهرة:' : 'Cairo:'} <b class="text-slate-800">${sugg.cairoDay} ${sugg.cairoTime}</b></p>
                    <p class="text-blue-700 font-bold">${currentLang === 'ar' ? 'توقيت الطالب:' : 'Student Local:'} <b>${sugg.studentDay} ${sugg.studentTime}</b></p>
                </div>
                <button onclick="applySuggestedSlotToStudent('${sId}', ${sugg.dIdx}, ${sugg.hIdx})" class="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-3 py-1.5 rounded-lg cursor-pointer">${currentLang === 'ar' ? 'تسكين ✔️' : 'Book ✔️'}</button>
            </div>
        `).join('');
    };

    window.syncScheduleWithStudentWinterTime = async function(isManualClick = false) {
        if (!currentTeacherId || !dbStudents || dbStudents.length === 0) return;

        try {
            const { data: slots, error } = await supabaseClient
                .from('teacher_slots')
                .select('*')
                .eq('teacher_id', currentTeacherId)
                .eq('status', 'booked');

            if (error || !slots || slots.length === 0) {
                if (isManualClick) showToast('لا توجد مواعيد محجوزة لمزامنتها.', 'warning');
                return;
            }

            const seasonSyncKey = `Safwat_WinterSync_2026_${currentTeacherId}`;
            const alreadySyncedThisSeason = localStorage.getItem(seasonSyncKey) === 'true';

            let updatedCount = 0;
            const slotsToDelete = [];
            const slotsToInsert = [];
            const anchorUpdates = [];

            for (let slot of slots) {
                const std = dbStudents.find(s => String(s.id) === String(slot.student_id));
                if (!std) continue;

                const stuTz = std.country_code || std.local_tz || 'Africa/Cairo';
                if (stuTz === 'Africa/Cairo') continue;

                const notesStr = String(slot.notes || '');
                let anchorMatch = notesStr.match(/STU_ANCHOR:(\d+)_(\d+)/);

                let targetCairoDay = slot.day_index;
                let targetCairoHour = slot.hour_index;
                let newNotes = notesStr;

                if (anchorMatch) {
                    const stuFixedDay = parseInt(anchorMatch[1], 10);
                    const stuFixedHour = parseInt(anchorMatch[2], 10);
                    const converted = convertStudentTimeToCairo(stuFixedDay, stuFixedHour, stuTz);
                    targetCairoDay = converted.dayIdx;
                    targetCairoHour = converted.hourIdx;
                } else if (isManualClick && !alreadySyncedThisSeason) {
                    let totalHalfHours = (slot.day_index * 48) + slot.hour_index - 2;
                    if (totalHalfHours < 0) totalHalfHours += (7 * 48);
                    targetCairoDay = Math.floor(totalHalfHours / 48) % 7;
                    targetCairoHour = totalHalfHours % 48;

                    const stuTimeObj = window.convertCairoToStudentTime(targetCairoDay, targetCairoHour, stuTz);
                    if (stuTimeObj) {
                        newNotes = `${notesStr ? notesStr + ' | ' : ''}STU_ANCHOR:${stuTimeObj.dayIdx}_${stuTimeObj.hourIdx}`;
                    }
                } else {
                    const stuTimeObj = window.convertCairoToStudentTime(slot.day_index, slot.hour_index, stuTz);
                    if (stuTimeObj && !notesStr.includes('STU_ANCHOR:')) {
                        newNotes = `${notesStr ? notesStr + ' | ' : ''}STU_ANCHOR:${stuTimeObj.dayIdx}_${stuTimeObj.hourIdx}`;
                        anchorUpdates.push(supabaseClient.from('teacher_slots').update({ notes: newNotes }).eq('id', slot.id));
                    }
                    continue;
                }

                if (targetCairoDay !== slot.day_index || targetCairoHour !== slot.hour_index) {
                    slotsToDelete.push(slot.id);
                    slotsToInsert.push({
                        teacher_id: currentTeacherId,
                        student_id: slot.student_id,
                        day_index: targetCairoDay,
                        hour_index: targetCairoHour,
                        status: 'booked',
                        notes: newNotes
                    });
                    updatedCount++;
                }
            }

            if (anchorUpdates.length > 0) await Promise.all(anchorUpdates);

            if (isManualClick && !alreadySyncedThisSeason) {
                localStorage.setItem(seasonSyncKey, 'true');
            }

            if (updatedCount > 0) {
                if (slotsToDelete.length > 0) {
                    await supabaseClient.from('teacher_slots').delete().in('id', slotsToDelete);
                }
                await supabaseClient.from('teacher_slots').upsert(slotsToInsert, { onConflict: 'teacher_id, day_index, hour_index' });

                showToast(
                    currentLang === 'ar'
                        ? `❄️ تم تعديل (${updatedCount}) مواعيد في جدولك تلقائياً لتتوافق مع التوقيت الشتوي وثبات موعد الطالب!`
                        : `❄️ Auto-adjusted (${updatedCount}) slots to Winter Time based on student local time!`,
                    'success'
                );
                await fetchMySchedule(true);
                await renderBookingGrid();
                await renderAllDataDynamic();
            } else if (isManualClick) {
                showToast(
                    currentLang === 'ar'
                        ? '✅ جميع مواعيد جدولك متزامنة بالفعل مع التوقيت الشتوي وتوقيتات الطلاب!'
                        : '✅ All schedule slots are already synced with student timezones!',
                    'info'
                );
            }
        } catch (e) {
            if (isManualClick) showToast('❌ ' + e.message, 'error');
        }
    };

    // =========================================================================
    // 3. 📅 إدارة الجدول والتسكين والحذف المتوازي السريع (Promise.all)
    // =========================================================================
    window.saveStudentSchedule = async function() {
        if (!currentTeacherId) return;
        const studentId = document.getElementById('schedule-student-select')?.value;
        if (!studentId) return;

        const studentObj = dbStudents.find(s => String(s.id) === String(studentId));
        const duration = studentObj ? (studentObj.session_duration || 60) : 60;
        const slotsCount = Math.ceil(duration / 30);
        const stuTz = studentObj?.country_code || studentObj?.local_tz || 'Africa/Cairo';

        const rows = document.querySelectorAll('.schedule-row-item');
        const slotsToUpload = [];
        const scheduleSummaryAr = [];
        const scheduleSummaryEn = [];

        rows.forEach(row => {
            const idx = row.getAttribute('data-index');
            const dayIndex = parseInt(document.getElementById(`day-select-${idx}`).value);
            const slotIndex = parseInt(document.getElementById(`cairo-h-${idx}`).getAttribute('data-real-slot'));
            const dayShift = parseInt(document.getElementById(`cairo-h-${idx}`).getAttribute('data-day-shift') || '0');
            const actualCairoDay = (dayIndex + dayShift + 7) % 7;

            const stuTimeInfo = window.convertCairoToStudentTime(actualCairoDay, slotIndex, stuTz);
            scheduleSummaryAr.push(`• ${daysAr[dayIndex]} الساعة ${stuTimeInfo ? stuTimeInfo.time : hoursGrid[slotIndex]}`);
            scheduleSummaryEn.push(`• ${daysEn[dayIndex]} at ${stuTimeInfo ? stuTimeInfo.time : hoursGrid[slotIndex]}`);

            for (let i = 0; i < slotsCount; i++) {
                const slotInfo = getSlotKeyForOffset(actualCairoDay, slotIndex, i);
                const subStuTime = window.convertCairoToStudentTime(slotInfo.dayIdx, slotInfo.hourIdx, stuTz);
                const anchorNote = subStuTime ? `STU_ANCHOR:${subStuTime.dayIdx}_${subStuTime.hourIdx}` : null;

                slotsToUpload.push({
                    teacher_id: currentTeacherId,
                    student_id: studentId,
                    day_index: slotInfo.dayIdx,
                    hour_index: slotInfo.hourIdx,
                    status: 'booked',
                    notes: anchorNote
                });
            }
        });

        try {
            // Upsert أولاً ثم حذف المواعيد القديمة غير المختارة — يمنع ضياع جدول الطالب لو انقطع الاتصال في منتصف الحفظ
            if (slotsToUpload.length) {
                const { error } = await supabaseClient.from('teacher_slots').upsert(slotsToUpload, { onConflict: 'teacher_id,day_index,hour_index' });
                if (error) throw error;
            }
            const keepKeys = new Set(slotsToUpload.map(s => `${s.day_index}_${s.hour_index}`));
            const { data: existingStuSlots } = await supabaseClient.from('teacher_slots').select('day_index, hour_index').match({ teacher_id: currentTeacherId, student_id: studentId });
            const staleSlots = (existingStuSlots || []).filter(s => !keepKeys.has(`${s.day_index}_${s.hour_index}`));
            for (const stale of staleSlots) {
                await supabaseClient.from('teacher_slots').delete().match({ teacher_id: currentTeacherId, student_id: studentId, day_index: stale.day_index, hour_index: stale.hour_index });
            }

            if (studentObj) {
                await window.sendAutoWhatsAppOnAnyAction(
                    studentObj,
                    `🕌 *أكاديمية صفوة الحفاظ*\n📅 *اعتماد جدول الحلقات الأسبوعي*\n👤 *الطالب:* ${studentObj.name}\n⏱️ *مدة الحلقة:* ${duration} دقيقة\n📌 *المواعيد بتوقيتكم المحلي:*\n${scheduleSummaryAr.join('\n')}\n✨ بارك الله في أوقاتكم!`,
                    `🕌 *Safwat Al-Huffaz Academy*\n📅 *Weekly Schedule Confirmed*\n👤 *Student:* ${studentObj.name}\n⏱️ *Duration:* ${duration} mins\n📌 *Your Local Schedule:*\n${scheduleSummaryEn.join('\n')}`
                );
            }

            showToast(currentLang === 'ar' ? '✅ تم التسكين وإرسال الجدول للواتساب تلقائياً!' : '✅ Schedule saved & sent via WhatsApp!', 'success');
            fetchMySchedule(true);
            renderUnscheduledStudentsDropdown();
            renderBookingGrid();
            switchTab('bookings');
        } catch (e) { showToast('❌ ' + e.message, 'error'); }
    };

    window.saveEditedAvailableSlot = async function() {
        const hiddenKeyEl = document.getElementById('edit-slot-key-hidden');
        const originalKey = hiddenKeyEl.value;
        const studentId = document.getElementById('edit-slot-student-hidden').value;
        const newCairoDay = parseInt(hiddenKeyEl.getAttribute('data-new-cairo-day') || document.getElementById('edit-slot-day').value);
        const newCairoHourIdx = parseInt(hiddenKeyEl.getAttribute('data-new-cairo-hour') || 0);

        let sId = (studentId === 'null' || !studentId) ? null : studentId;
        try {
            const [oldDay, oldHour] = originalKey.split('_').map(Number);
            const studentObj = sId ? dbStudents.find(s => String(s.id) === String(sId)) : null;
            const slotsCount = Math.ceil((studentObj?.session_duration || 60) / 30);
            const stuTz = studentObj?.country_code || studentObj?.local_tz || 'Africa/Cairo';

            const newSlotsPayload = [];
            for (let i = 0; i < slotsCount; i++) {
                const newSlot = getSlotKeyForOffset(newCairoDay, newCairoHourIdx, i);
                const subStuTime = studentObj ? window.convertCairoToStudentTime(newSlot.dayIdx, newSlot.hourIdx, stuTz) : null;
                newSlotsPayload.push({
                    teacher_id: currentTeacherId,
                    day_index: newSlot.dayIdx,
                    hour_index: newSlot.hourIdx,
                    status: sId ? 'booked' : 'available',
                    student_id: sId,
                    notes: subStuTime ? `STU_ANCHOR:${subStuTime.dayIdx}_${subStuTime.hourIdx}` : null
                });
            }
            // Upsert أولاً ثم حذف الفترات القديمة غير المتداخلة — لا يترك الموعد فارغاً عند فشل الشبكة
            const { error: slotUpsertErr } = await supabaseClient.from('teacher_slots').upsert(newSlotsPayload, { onConflict: 'teacher_id,day_index,hour_index' });
            if (slotUpsertErr) throw slotUpsertErr;

            const newKeys = new Set(newSlotsPayload.map(s => `${s.day_index}_${s.hour_index}`));
            const deletePromises = [];
            for (let i = 0; i < slotsCount; i++) {
                const oldSlot = getSlotKeyForOffset(oldDay, oldHour, i);
                if (newKeys.has(oldSlot.key)) continue;
                deletePromises.push(
                    supabaseClient.from('teacher_slots').delete().match({ teacher_id: currentTeacherId, day_index: oldSlot.dayIdx, hour_index: oldSlot.hourIdx })
                );
            }
            await Promise.all(deletePromises);

            document.getElementById('edit-slot-modal').classList.add('hidden');
            fetchMySchedule(true);
            renderBookingGrid();

            if (studentObj) {
                const newLocal = window.convertCairoToStudentTime(newCairoDay, newCairoHourIdx, stuTz);
                await window.sendAutoWhatsAppOnAnyAction(
                    studentObj,
                    `🕌 *أكاديمية صفوة الحفاظ*\n🔄 *تعديل موعد الحلقة*\n👤 *الطالب:* ${studentObj.name}\n📌 *الموعد الجديد بتوقيتكم:* يوم ${newLocal ? newLocal.day : daysAr[newCairoDay]} الساعة ${newLocal ? newLocal.time : hoursGrid[newCairoHourIdx]}`,
                    `🕌 *Safwat Al-Huffaz Academy*\n🔄 *Session Rescheduled*\n👤 *Student:* ${studentObj.name}\n📌 *New Time (Your Local Time):* ${newLocal ? newLocal.day : daysEn[newCairoDay]} at ${newLocal ? newLocal.time : hoursGrid[newCairoHourIdx]}`
                );
            }
            showToast(currentLang === 'ar' ? '✅ تم نقل الموعد وإشعار الطالب عبر الواتساب!' : '✅ Slot moved & WhatsApp sent!', 'success');
        } catch (e) { showToast('❌ ' + e.message, 'error'); }
    };

    window.deleteBookedSlot = async function(dayIdx, hourIdx, studentId, studentName) {
        if (!confirm(currentLang === 'ar' ? `حذف وكنسلة موعد الطالب (${studentName}) وإشعاره على الواتساب؟` : `Cancel slot for (${studentName}) and notify via WhatsApp?`)) return;
        const studentObj = dbStudents.find(s => String(s.id) === String(studentId));
        const slotsCount = Math.ceil((studentObj?.session_duration || 60) / 30);

        const delPromises = [];
        for (let i = 0; i < slotsCount; i++) {
            const slotInfo = getSlotKeyForOffset(dayIdx, hourIdx, i);
            delPromises.push(
                supabaseClient.from('teacher_slots').delete().match({
                    teacher_id: currentTeacherId,
                    day_index: slotInfo.dayIdx,
                    hour_index: slotInfo.hourIdx,
                    student_id: studentId
                })
            );
        }
        await Promise.all(delPromises);

        if (studentObj) {
            await window.sendAutoWhatsAppOnAnyAction(
                studentObj,
                `🕌 *أكاديمية صفوة الحفاظ*\n❌ *إشعار إلغاء موعد حلقة*\n👤 *الطالب:* ${studentObj.name}\nتم إلغاء موعد يوم (${daysAr[dayIdx]} - ${hoursGrid[hourIdx]}) من الجدول. يرجى التواصل لتحديد موعد بديل.`,
                `🕌 *Safwat Al-Huffaz Academy*\n❌ *Session Slot Cancelled*\n👤 *Student:* ${studentObj.name}\nThe session slot on (${daysEn[dayIdx]} - ${hoursGrid[hourIdx]}) has been cancelled.`
            );
        }

        fetchMySchedule(true);
        renderBookingGrid();
        showToast(currentLang === 'ar' ? '🗑️ تم إلغاء الموعد وإرسال إشعار واتساب للطالب!' : '🗑️ Slot cancelled & WhatsApp sent!', 'info');
    };

    window.deleteStudentSchedule = async function(studentId, studentName) {
        if (!confirm(currentLang === 'ar' ? `هل أنت متأكد من حذف جميع مواعيد الطالب (${studentName}) وإشعاره بالواتساب؟` : `Delete all schedule slots for (${studentName})?`)) return;
        const studentObj = dbStudents.find(s => String(s.id) === String(studentId));
        await supabaseClient.from('teacher_slots').delete().eq('teacher_id', currentTeacherId).eq('student_id', studentId);

        if (studentObj) {
            await window.sendAutoWhatsAppOnAnyAction(
                studentObj,
                `🕌 *أكاديمية صفوة الحفاظ*\n📅 *تحديث جدول الحلقات*\n👤 *الطالب:* ${studentObj.name}\nتم إخلاء مواعيدكم السابقة في الجدول لإعادة جدولة مواعيد جديدة تناسبكم.`,
                `🕌 *Safwat Al-Huffaz Academy*\n📅 *Schedule Update*\n👤 *Student:* ${studentObj.name}\nYour previous session slots have been cleared for rescheduling.`
            );
        }

        showToast(currentLang === 'ar' ? `✅ تم حذف مواعيد الطالب وإشعاره بالواتساب!` : `✅ Schedule deleted & notified!`, 'success');
        fetchMySchedule(true);
        renderBookingGrid();
        renderAllDataDynamic();
    };

    // =========================================================================
    // 4. ✅ خصم الحصص الآمن، الحضور الجماعي، التوجيه الصوتي، وتعديل التقارير
    // =========================================================================
    window.deductStudentSessionOncePerDate = async function(studentId, dateStr) {
        if (!studentId || !dateStr) return;
        const std = dbStudents.find(s => String(s.id) === String(studentId));
        if (!std) return;

        // حارس ضد الضغط المزدوج/التنفيذ المتزامن لنفس الطالب في نفس اليوم
        const deductKey = `${studentId}_${dateStr}`;
        window._deductInFlight = window._deductInFlight || new Set();
        if (window._deductInFlight.has(deductKey)) return;
        window._deductInFlight.add(deductKey);

        try {
            const { data: existing } = await supabaseClient
                .from('attendance')
                .select('id, status')
                .eq('student_id', studentId)
                .eq('date', dateStr);

            const alreadyCounted = (existing || []).some(r => r.status === 'present' || r.status === 'حضور منتظم' || r.status === 'absent_unexcused');

            if (!alreadyCounted) {
                // قراءة الرصيد الحديث من القاعدة مباشرة بدل الكاش المحلي لتفادي خصم مزدوج من نسختين مفتوحتين
                const { data: freshStu } = await supabaseClient.from('students').select('remaining_sessions').eq('id', studentId).maybeSingle();
                let currentRem = parseInt(freshStu ? freshStu.remaining_sessions : std.remaining_sessions);
                if (!isNaN(currentRem) && currentRem > 0) {
                    let newRem = Math.max(0, currentRem - 1);
                    await supabaseClient.from('students').update({ remaining_sessions: newRem }).eq('id', studentId);
                    std.remaining_sessions = newRem;
                }
            }
        } catch (e) {} finally { window._deductInFlight.delete(deductKey); }
    };

    window.quickMarkPresentAndOpenReport = async function(studentId) {
        const attDate = document.getElementById('attendance-date')?.value || new Date().toISOString().split('T')[0];
        const std = dbStudents.find(s => String(s.id) === String(studentId));
        if (!std) return;

        showToast(currentLang === 'ar' ? '⏳ جاري تسجيل الحضور وفتح التقرير...' : '⏳ Logging attendance & opening report...', 'info');

        try {
            await window.deductStudentSessionOncePerDate(studentId, attDate);

            await window.saveAttendanceRowSafely({
                teacher_id: currentTeacherId,
                tName: currentTeacherObj?.name_ar || 'المعلم',
                student_id: studentId,
                sName: std.name,
                date: attDate,
                status: 'present',
                notes: 'حضور الحصة المباشرة'
            });

            const dateObj = new Date(attDate);
            const dayIndex = (dateObj.getDay() + 1) % 7;

            await supabaseClient
                .from('teacher_slots')
                .update({ status: 'available', student_id: null, notes: null })
                .match({ teacher_id: currentTeacherId, student_id: studentId, day_index: dayIndex, notes: 'makeup_temp' });

            showToast(currentLang === 'ar' ? `✅ تم توثيق الحضور وتحديث رصيد الطالب!` : `✅ Attendance logged!`, 'success');

            if (typeof fetchMySchedule === 'function') fetchMySchedule();
            if (typeof renderBookingGrid === 'function') renderBookingGrid();

            switchTab('reports');
            const formSelect = document.getElementById('form-student-select');
            if (formSelect) {
                formSelect.value = studentId;
                await onStudentChange(studentId);
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (e) {
            showToast('❌ ' + e.message, 'error');
        }
    };

    window.markAllPresent = function() {
        const rows = document.querySelectorAll('#live-attendance-list tr');
        rows.forEach(r => {
            r.setAttribute('data-marked-present', 'true');
            r.classList.add('bg-emerald-50/70');
            const btn = r.querySelector('button');
            if (btn) btn.classList.add('ring-4', 'ring-emerald-400');
        });
        showToast(currentLang === 'ar' ? '✔️ تم تحديد جميع طلاب اليوم كـ (حاضر) — اضغط (حفظ الكشف كاملاً) للتأكيد!' : '✔️ All marked present — Click Save Full Log to confirm!', 'info');
    };

    window.saveAttendanceLog = async function() {
        const attDate = document.getElementById('attendance-date')?.value || new Date().toISOString().split('T')[0];
        const noteInputs = document.querySelectorAll('#live-attendance-list input[id^="note-"]');
        if (!noteInputs.length) {
            return showToast(currentLang === 'ar' ? '⚠️ لا يوجد طلاب مجدولين في هذا اليوم لحفظهم.' : '⚠️ No scheduled students to save.', 'warning');
        }

        showToast(currentLang === 'ar' ? '⏳ جاري حفظ كشف الحضور بالكامل في قاعدة البيانات...' : '⏳ Saving full attendance log...', 'info');
        let savedCount = 0;

        try {
            for (const input of noteInputs) {
                const studentId = input.id.replace('note-', '');
                const std = dbStudents.find(s => String(s.id) === String(studentId));
                if (!std) continue;

                const customNote = input.value.trim() || 'حضور منتظم (كشف الحضور اليومي)';
                const { data: existing } = await supabaseClient.from('attendance').select('id').eq('student_id', studentId).eq('date', attDate);

                if (!existing || existing.length === 0) {
                    await window.deductStudentSessionOncePerDate(studentId, attDate);
                    await supabaseClient.from('attendance').insert([{
                        teacher_id: currentTeacherId,
                        tName: currentTeacherObj?.name_ar || 'المعلم',
                        student_id: studentId,
                        sName: std.name,
                        date: attDate,
                        status: 'present',
                        notes: customNote
                    }]);
                    savedCount++;
                }
            }

            showToast(
                currentLang === 'ar'
                    ? `✅ تم حفظ وتوثيق حضور (${savedCount}) طلاب بنجاح!`
                    : `✅ Saved attendance for (${savedCount}) students!`,
                'success'
            );
            renderFinancials();
            updateAttendanceDayAndList();
        } catch (e) {
            showToast('❌ ' + e.message, 'error');
        }
    };

    function getTeacherSupportedAudioMime() {
        if (typeof MediaRecorder === 'undefined') return { mime: 'audio/webm', ext: 'webm' };
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) return { mime: 'audio/webm;codecs=opus', ext: 'webm' };
        if (MediaRecorder.isTypeSupported('audio/webm')) return { mime: 'audio/webm', ext: 'webm' };
        if (MediaRecorder.isTypeSupported('audio/mp4')) return { mime: 'audio/mp4', ext: 'm4a' };
        return { mime: '', ext: 'webm' };
    }

    window.toggleTeacherReportVoiceRecord = async function() {
        const btn = document.getElementById('btn-record-teacher-voice');
        const preview = document.getElementById('teacher-voice-note-preview');

        if (teacherVoiceRecorder && teacherVoiceRecorder.state === 'recording') {
            teacherVoiceRecorder.stop();
            btn.innerText = currentLang === 'ar' ? '🎙️ إعادة التسجيل' : '🎙️ Re-record';
            btn.className = 'bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-4 py-2 rounded-xl cursor-pointer';
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const fmt = getTeacherSupportedAudioMime();
            window._teacherVoiceExt = fmt.ext;
            window._teacherVoiceMime = fmt.mime || 'audio/webm';
            teacherVoiceChunks = [];
            teacherVoiceRecorder = fmt.mime ? new MediaRecorder(stream, { mimeType: fmt.mime }) : new MediaRecorder(stream);
            teacherVoiceRecorder.ondataavailable = e => { if (e.data.size > 0) teacherVoiceChunks.push(e.data); };
            teacherVoiceRecorder.onstop = () => {
                recordedTeacherVoiceBlob = new Blob(teacherVoiceChunks, { type: window._teacherVoiceMime });
                if (preview) {
                    preview.src = URL.createObjectURL(recordedTeacherVoiceBlob);
                    preview.classList.remove('hidden');
                }
                stream.getTracks().forEach(t => t.stop());
                showToast(currentLang === 'ar' ? '✅ تم تسجيل الملاحظة الصوتية بنجاح! ستُرفق مع التقرير تلقائياً.' : '✅ Voice note recorded!', 'success');
            };
            teacherVoiceRecorder.start();
            btn.innerText = currentLang === 'ar' ? '⏹️ إيقاف التسجيل...' : '⏹️ Stop Recording...';
            btn.className = 'bg-rose-600 animate-pulse text-white text-xs font-black px-4 py-2 rounded-xl cursor-pointer';
        } catch (err) {
            showToast(currentLang === 'ar' ? '⚠️ يرجى السماح بصلاحية المايكروفون لتسجيل التوجيه الصوتي.' : '⚠️ Please allow microphone access.', 'warning');
        }
    };

    // ربط حفظ التقرير داخل DOMContentLoaded لضمان عدم استبداله بالدالة القديمة في السكريبت الأول
    function bindModernReportFormSubmit() {
        const repForm = document.getElementById('report-form');
        if (!repForm) return;
        repForm.onsubmit = async function(e) {
            e.preventDefault();
            const stdId = document.getElementById('form-student-select').value;
            const std = dbStudents.find(s => String(s.id).trim() === String(stdId).trim());
            const dateStr = document.getElementById('form-date-input').value;
            if (!std || !currentTeacherObj) return;

            const isStuEn = (getStudentPreferredLang(std) === 'en');
            let uploadedAttachments = [];
            const fileInput = document.getElementById('report-attachment-file');
            if (fileInput && fileInput.files[0]) {
                const file = fileInput.files[0];
                const fileName = `rep_${Date.now()}.${file.name.split('.').pop()}`;
                const { error: upErr } = await supabaseClient.storage.from('documents').upload(fileName, file);
                if (!upErr) {
                    const { data: urlData } = supabaseClient.storage.from('documents').getPublicUrl(fileName);
                    uploadedAttachments.push({ url: urlData.publicUrl, name: file.name });
                }
            }

            let teacherVoiceUrl = null;
            if (recordedTeacherVoiceBlob) {
                const ext = window._teacherVoiceExt || 'webm';
                const mime = window._teacherVoiceMime || 'audio/webm';
                const vFileName = `teacher_voice_${Date.now()}.${ext}`;
                const { error: vErr } = await supabaseClient.storage.from('documents').upload(vFileName, recordedTeacherVoiceBlob, { contentType: mime });
                if (!vErr) {
                    const { data: vUrlData } = supabaseClient.storage.from('documents').getPublicUrl(vFileName);
                    teacherVoiceUrl = vUrlData.publicUrl;
                    uploadedAttachments.push({ url: teacherVoiceUrl, name: isStuEn ? '🎙️ Teacher Voice Note' : '🎙️ توجيه صوتي من المعلم' });
                }
                recordedTeacherVoiceBlob = null;
                document.getElementById('teacher-voice-note-preview')?.classList.add('hidden');
            }

            const currentSessionNum = document.getElementById('form-lesson-num').value;
            let reportData = collectCurrentFormReportData();
            reportData.teacher_voice_url = teacherVoiceUrl;
            reportData.attachments = uploadedAttachments;

            const jsonPayload = `[JSON_REPORT] ${JSON.stringify(reportData)}`;
            const fullStudentLangText = buildFullStudentReportText(std, reportData, dateStr);

            try {
                if (window.currentEditingAttendanceId) {
                    await supabaseClient.from('attendance').update({ notes: jsonPayload, date: dateStr }).eq('id', window.currentEditingAttendanceId);
                    window.currentEditingAttendanceId = null;
                    showToast(currentLang === 'ar' ? '✅ تم تحديث التقرير بنجاح!' : '✅ Report updated!', 'success');
                } else {
                    await window.deductStudentSessionOncePerDate(stdId, dateStr);
                    await window.saveAttendanceRowSafely({
                        teacher_id: currentTeacherObj.id,
                        tName: currentTeacherObj.name_ar,
                        student_id: stdId,
                        sName: std.name,
                        date: dateStr,
                        status: 'present',
                        notes: jsonPayload
                    });
                    await supabaseClient.from('student_notifications').insert([{
                        target: std.name,
                        type: 'success',
                        title: isStuEn ? `📝 Session #${currentSessionNum} Progress Report` : `📝 تقرير الحصة رقم (${currentSessionNum})`,
                        body: summarizeSessionReportNote(jsonPayload, !isStuEn)
                    }]);

                    if (document.getElementById('autopilot-on-report-cb')?.checked !== false) {
                        window.sendSilentCloudWhatsApp(std, fullStudentLangText);
                    }

                    showToast(currentLang === 'ar' ? `🚀 تم حفظ التقرير وخصم الحصة وإرساله بلغة الطالب!` : `🚀 Report saved & sent!`, 'success');
                    document.getElementById('form-lesson-num').value = parseInt(currentSessionNum) + 1;
                }
                renderFinancials();
            } catch (err) {
                showToast('❌ ' + err.message, 'error');
            }
        };
    }

    document.addEventListener('DOMContentLoaded', bindModernReportFormSubmit);
    setTimeout(bindModernReportFormSubmit, 500);

    window.editAcademicReport = async function(reportId, reportDate) {
        document.getElementById('teacher-reports-history-modal')?.classList.add('hidden');
        try {
            const { data: rep } = await supabaseClient.from('attendance').select('*').eq('id', reportId).single();
            if (!rep) return;

            window.currentEditingAttendanceId = reportId;
            const dateInput = document.getElementById('form-date-input');
            window.__safwatLoadingReport = true; /* [Safwat ReportAccuracy] */
            setTimeout(function () { window.__safwatLoadingReport = false; }, 5000);
            if (dateInput) dateInput.value = reportDate || rep.date;

            switchTab('reports');

            if (rep.notes && rep.notes.includes('[JSON_REPORT]')) {
                const parsed = JSON.parse(rep.notes.replace('[JSON_REPORT]', '').trim());

                if (parsed.track === 'sanad') {
                    toggleReportMode('sanad');
                    if (document.getElementById('sanad-form-student')) document.getElementById('sanad-form-student').value = rep.student_id;
                    populateSanadKhatmasForReport(rep.student_id);
                    if (parsed.khatma && document.getElementById('sanad-form-khatma')) document.getElementById('sanad-form-khatma').value = parsed.khatma;
                    if (parsed.read_from?.surah) {
                        const sf = document.getElementById('sanad-rep-s-from');
                        sf.value = parsed.read_from.surah;
                        loadAyahs(sf, 'sanad-rep-a-from');
                        document.getElementById('sanad-rep-a-from').value = parsed.read_from.ayah || 1;
                    }
                    if (parsed.read_to?.surah) {
                        const st = document.getElementById('sanad-rep-s-to');
                        st.value = parsed.read_to.surah;
                        loadAyahs(st, 'sanad-rep-a-to');
                        document.getElementById('sanad-rep-a-to').value = parsed.read_to.ayah || 1;
                    }
                    if (parsed.general_evaluation && document.getElementById('sanad-general-rating')) document.getElementById('sanad-general-rating').value = parsed.general_evaluation;
                    if (document.getElementById('sanad-rep-notes')) document.getElementById('sanad-rep-notes').value = parsed.notes || '';
                } else {
                    toggleReportMode('daily');
                    if (document.getElementById('form-student-select')) document.getElementById('form-student-select').value = rep.student_id;
                    if (parsed.duration && document.getElementById('form-duration')) document.getElementById('form-duration').value = parsed.duration;
                    if (parsed.session && document.getElementById('form-lesson-num')) document.getElementById('form-lesson-num').value = parsed.session;

                    if (parsed.track === 'arabic' && parsed.arabic) {
                        setMultiTrackMode('arabic');
                        const a = parsed.arabic;
                        document.getElementById('arabic-level-select').value = a.level || '1';
                        onArabicLevelChange(a.level || '1');
                        setTimeout(() => { document.getElementById('arabic-lesson-select').value = a.unitId || 1; }, 80);
                        document.getElementById('arabic-rating').value = a.rt || 'ممتاز بطلاقة / Excellent';
                        document.getElementById('arabic-next-assignment').value = a.next || '';
                        document.getElementById('arabic-notes').value = a.notes || '';
                    } else if (parsed.quran) {
                        setMultiTrackMode('quran');
                        const q = parsed.quran;
                        const fillSec = (prefix, sec) => {
                            const cb = document.getElementById(`enable-${prefix}`);
                            const body = document.getElementById(`${prefix}-body`);
                            if (!sec || !sec.sF) {
                                if (cb) cb.checked = false;
                                if (body) body.classList.add('opacity-30', 'pointer-events-none');
                                return;
                            }
                            if (cb) cb.checked = true;
                            if (body) body.classList.remove('opacity-30', 'pointer-events-none');
                            const sF = document.getElementById(`${prefix}-s-from`);
                            if (sF) { sF.value = sec.sF; loadAyahs(sF, `${prefix}-a-from`); updateSurahToOptions(sF, `${prefix}-s-to`, `${prefix}-a-to`); }
                            if (document.getElementById(`${prefix}-a-from`)) document.getElementById(`${prefix}-a-from`).value = sec.aF || 1;
                            const sT = document.getElementById(`${prefix}-s-to`);
                            if (sT) { sT.value = sec.sT || sec.sF; loadAyahs(sT, `${prefix}-a-to`); }
                            if (document.getElementById(`${prefix}-a-to`)) document.getElementById(`${prefix}-a-to`).value = sec.aT || 5;
                            if (sec.rt && document.getElementById(`${prefix}-rating`)) document.getElementById(`${prefix}-rating`).value = sec.rt;
                        };
                        fillSec('quran-new', q.new);
                        fillSec('quran-rec', q.rec);
                        fillSec('quran-dis', q.dis);
                        fillSec('quran-next', q.next_new);
                        fillSec('quran-next-rec', q.next_rec);
                        fillSec('quran-next-dis', q.next_dis);
                        if (document.getElementById('quran-final-notes')) document.getElementById('quran-final-notes').value = q.notes || '';
                        /* [Safwat ReportAccuracy] إعادة تطبيق قيم التقرير المحفوظ بعد أي تحميل متأخر */
                        window.safwatApplyQuranReport(q);
                        setTimeout(function () { try { window.safwatApplyQuranReport(q); } catch (e) {} window.__safwatLoadingReport = false; }, 900);
                    }
                }
            }
            showToast(currentLang === 'ar' ? '✏️ تم تحميل بيانات التقرير القديم بالكامل للتعديل!' : '✏️ Past report loaded for editing!', 'info');
        } catch (e) {}
    };

    // =========================================================================
    // 5. 📡 رادار نشاط الطلاب الموحد (Presence + IP + نوع الجهاز والموديل + الدولة)
    // =========================================================================
    window.livePresenceDataByStudent = {};

    window.extractAccurateDeviceAndIP = function(studentObj) {
        const sId = String(studentObj?.id || '');
        const liveData = window.livePresenceDataByStudent[sId] || {};

        let raw = studentObj?.device_info || studentObj?.quran_progress?._radar_meta || null;
        let devObj = {};
        if (raw) {
            try { devObj = (typeof raw === 'string') ? JSON.parse(raw) : raw; }
            catch (e) { devObj = { userAgent: String(raw) }; }
        }

        const ua = String(liveData.userAgent || devObj.userAgent || devObj.ua || studentObj?.user_agent || '');
        const ip = liveData.ip || devObj.ip || devObj.ip_address || devObj.ipAddress || studentObj?.ip_address || studentObj?.last_ip || '';
        const country = liveData.location || devObj.location || devObj.country || studentObj?.country_code || studentObj?.local_tz || 'غير محدد';
        const lastTimestamp = liveData.timestamp || studentObj?.last_seen || devObj.timestamp || studentObj?.last_login || null;

        let deviceType = liveData.device_type || devObj.device_type || '';
        let deviceName = liveData.device_name || devObj.device_name || devObj.model || devObj.device || '';
        let osName = devObj.os || '';
        let browserName = devObj.browser || '';

        if (ua) {
            if (/iPhone/i.test(ua)) {
                deviceType = '📱 هاتف آيفون';
                const iosV = ua.match(/OS (\d+[_\d]*)/);
                deviceName = `Apple iPhone${iosV ? ' (iOS ' + iosV[1].replace(/_/g, '.') + ')' : ''}`;
            } else if (/iPad/i.test(ua)) {
                deviceType = '📟 آيباد';
                deviceName = 'Apple iPad';
            } else if (/Android/i.test(ua)) {
                deviceType = /Mobile/i.test(ua) ? '📱 هاتف أندرويد' : '📟 تابلت أندرويد';
                const andMatch = ua.match(/Android\s+([\d\.]+);\s*([^;)]+)/i);
                if (andMatch) {
                    osName = `Android ${andMatch[1]}`;
                    let model = andMatch[2].replace(/Build\/.*/i, '').trim();
                    if (/SM-/i.test(model)) model = `Samsung (${model})`;
                    else if (/Redmi|Mi |POCO/i.test(model)) model = `Xiaomi (${model})`;
                    else if (/CPH|OPPO/i.test(model)) model = `OPPO (${model})`;
                    else if (/RMX/i.test(model)) model = `Realme (${model})`;
                    else if (/HUAWEI|VOG|MAR|STK/i.test(model)) model = `Huawei (${model})`;
                    deviceName = (!model || model === 'K') ? `جهاز أندرويد (${osName})` : `${model} (${osName})`;
                }
            } else if (/Windows NT/i.test(ua)) {
                deviceType = '💻 كمبيوتر / لابتوب';
                deviceName = /Windows NT 10\.0/i.test(ua) ? 'Windows 10/11 PC' : 'Windows PC';
            } else if (/Macintosh|Mac OS X/i.test(ua)) {
                deviceType = '💻 ماك بوك';
                deviceName = 'Apple Mac';
            }

            if (/Edg\//i.test(ua)) browserName = 'Edge';
            else if (/Chrome\//i.test(ua)) browserName = 'Chrome';
            else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) browserName = 'Safari';
            else if (/Firefox\//i.test(ua)) browserName = 'Firefox';
        }

        const fullDeviceText = deviceName
            ? `${deviceType ? deviceType + ': ' : '📱 '}${deviceName}${browserName ? ' • ' + browserName : ''}`
            : (deviceType || '');

        return {
            hasDevice: Boolean(fullDeviceText),
            deviceText: fullDeviceText || (currentLang === 'ar' ? '📱 لم يفتح البوابة بعد' : '📱 Not captured yet'),
            ip: ip || (currentLang === 'ar' ? 'يظهر فور دخول الطالب' : 'Awaiting login'),
            country: country,
            timestamp: lastTimestamp
        };
    };

    window.renderStudentActivityMonitor = async function() {
        const tbody = document.getElementById('student-activity-tbody');
        if (!tbody || !currentTeacherId) return;
        const isAr = (currentLang === 'ar');

        try {
            const { data: freshStudents } = await supabaseClient
                .from('students')
                .select('*')
                .eq('teacher_id', currentTeacherId);

            if (freshStudents && freshStudents.length > 0) {
                dbStudents = sortStudentsAlphabetically(freshStudents);
                window.dbStudents = dbStudents;
            }
            if (!dbStudents.length) return;

            const sortedStudents = sortStudentsAlphabetically([...dbStudents]);
            const myStudentIds = sortedStudents.map(s => s.id);

            const [questsRes, audioRes] = await Promise.all([
                supabaseClient.from('daily_quests_log').select('student_id, created_at, date').in('student_id', myStudentIds).order('created_at', { ascending: false }).limit(150),
                supabaseClient.from('audio_assignments').select('student_id, created_at').in('student_id', myStudentIds).order('created_at', { ascending: false }).limit(100)
            ]);

            const latestActivityMap = {};
            const registerAction = (sId, timeStr, actionAr, actionEn) => {
                if (!sId || !timeStr) return;
                const d = new Date(timeStr);
                if (isNaN(d.getTime())) return;
                const prev = latestActivityMap[String(sId)];
                if (!prev || d > prev.date) latestActivityMap[String(sId)] = { date: d, actionAr, actionEn };
            };

            sortedStudents.forEach(s => {
                const info = window.extractAccurateDeviceAndIP(s);
                if (info.timestamp) registerAction(s.id, info.timestamp, 'فتح بوابة الطالب 💻', 'Opened Student Portal 💻');
            });
            if (questsRes.data) questsRes.data.forEach(q => registerAction(q.student_id, q.created_at || (q.date + 'T12:00:00'), 'إنجاز مهمة يومية 🎯', 'Completed Daily Quest 🎯'));
            if (audioRes.data) audioRes.data.forEach(a => registerAction(a.student_id, a.created_at, 'إرسال تلاوة صوتية 🎙️', 'Submitted Audio Recitation 🎙️'));

            let onlineCount = 0, todayCount = 0, inactiveCount = 0;
            const enrichedStudents = sortedStudents.map(std => {
                const act = latestActivityMap[String(std.id)];
                const lastDate = act ? act.date : null;
                const diffMins = lastDate ? Math.floor((Date.now() - lastDate.getTime()) / 60000) : Infinity;
                const isOnline = onlinePresenceStudentIds.has(String(std.id)) || diffMins < 10;
                const isToday = diffMins < 1440;
                const isInactive = diffMins > 4320;
                if (isOnline) onlineCount++;
                if (isToday) todayCount++;
                if (isInactive) inactiveCount++;
                return { std, lastDate, diffMins, isOnline, isToday, isInactive, actionText: act ? (isAr ? act.actionAr : act.actionEn) : (isAr ? 'لا يوجد نشاط مسجل' : 'No recorded activity') };
            });

            if (document.getElementById('act-stat-online')) document.getElementById('act-stat-online').innerText = onlineCount;
            if (document.getElementById('act-stat-today')) document.getElementById('act-stat-today').innerText = todayCount;
            if (document.getElementById('act-stat-inactive')) document.getElementById('act-stat-inactive').innerText = inactiveCount;
            if (document.getElementById('online-students-nav-badge')) document.getElementById('online-students-nav-badge').innerText = onlineCount;

            const searchQ = (document.getElementById('activity-search-input')?.value || '').trim().toLowerCase();
            const filtered = enrichedStudents.filter(item => {
                if (searchQ && !String(item.std.name || '').toLowerCase().includes(searchQ)) return false;
                if (currentActivityFilter === 'online') return item.isOnline;
                if (currentActivityFilter === 'today') return item.isToday;
                if (currentActivityFilter === 'inactive') return item.isInactive;
                return true;
            });

            tbody.innerHTML = filtered.map(item => {
                const s = item.std;
                const info = window.extractAccurateDeviceAndIP(s);
                const nm = String(s.name || '').trim();
                const parts = nm.split(/\s+/).filter(Boolean);
                const avatarText = (((parts[0] ? parts[0].charAt(0) : '') + (parts[1] ? parts[1].charAt(0) : '')) || '؟').toUpperCase();
                const safeTitle = String(item.actionText || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
                const devFull = String(info.deviceText || '');
                const devShort = (devFull.indexOf(':') > -1 ? devFull.slice(devFull.indexOf(':') + 1) : devFull.replace(/^[^\p{L}\p{N}]+/u, '')).trim() || devFull;
                const safeDev = devShort.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
                const dot = (c, live) => `<span class="act-dot${live ? ' act-dot-live' : ''}" style="background:${c};"></span>`;
                const rowState = item.isOnline ? 'on' : (item.isToday ? 'today' : 'off');
                const statusPill = item.isOnline
                    ? `<span class="act-pill act-pill-on">${dot('#0e6b57', true)}${isAr ? 'متصل الآن' : 'Online'}</span>`
                    : (item.isToday
                        ? `<span class="act-pill act-pill-today">${dot('#b8912f')}${isAr ? 'نشط اليوم' : 'Active Today'}</span>`
                        : `<span class="act-pill act-pill-off">${dot('#9f1239')}${isAr ? 'بحاجة لتذكير' : 'Inactive'}</span>`);

                return `
                    <tr class="act-row act-row-${rowState}">
                        <td class="act-cell">
                            <div style="display:flex;align-items:center;gap:.7rem;min-width:0;">
                                <span class="act-avatar">${avatarText}</span>
                                <div style="min-width:0;">
                                    <div class="act-name">${nm}</div>
                                    <div style="display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.3rem;">
                                        <span class="act-chip act-chip-dev" title="${safeDev}">${safeDev}</span>
                                        <span class="act-chip act-chip-ip" dir="ltr">${info.ip}</span>
                                        <span class="act-chip act-chip-country">${info.country}</span>
                                    </div>
                                </div>
                            </div>
                        </td>
                        <td class="act-cell" style="text-align:center;">${statusPill}</td>
                        <td class="act-cell" style="text-align:center;font-weight:800;font-size:12px;color:#475569;white-space:nowrap;">${formatRelativeTime(item.lastDate)}</td>
                        <td class="act-cell"><div class="act-activity" title="${safeTitle}">${item.actionText}</div></td>
                        <td class="act-cell" style="text-align:center;">
                            <div style="display:flex;justify-content:center;gap:.35rem;flex-wrap:wrap;">
                                <button type="button" onclick="sendActivityCheckInWhatsApp('${s.id}', false)" class="act-act-btn act-act-remind">📲 ${isAr ? 'تذكير' : 'Remind'}</button>
                                <button type="button" onclick="sendWeeklyParentDigest('${s.id}')" class="act-act-btn act-act-digest">📊 ${isAr ? 'حصاد' : 'Digest'}</button>
                            </div>
                        </td>
                    </tr>`;
            }).join('');
            if (!filtered.length) {
                tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center" style="color:#8a9a93;font-weight:800;">${isAr ? 'لا يوجد طالب مطابق لهذا الفلتر' : 'No student matches this filter'}</td></tr>`;
            }
        } catch (err) {}
    };

    setupLiveStudentPresenceChannel = window.setupLiveStudentPresenceChannel = function() {
        if (window.teacherPresenceChannel) {
            supabaseClient.removeChannel(window.teacherPresenceChannel);
        }
        window.teacherPresenceChannel = supabaseClient.channel('online_students_radar', {
            config: { presence: { key: 'teacher_' + (currentTeacherId || 'main') } }
        });

        window.teacherPresenceChannel.on('presence', { event: 'sync' }, () => {
            const state = window.teacherPresenceChannel.presenceState();
            onlinePresenceStudentIds.clear();

            Object.values(state).forEach(presences => {
                presences.forEach(p => {
                    if (p.student_id) {
                        const sId = String(p.student_id);
                        onlinePresenceStudentIds.add(sId);
                        window.livePresenceDataByStudent[sId] = p;
                    }
                });
            });

            const navBadge = document.getElementById('online-students-nav-badge');
            if (navBadge) navBadge.innerText = onlinePresenceStudentIds.size;
            if (!document.getElementById('sec-activity')?.classList.contains('hidden')) {
                window.renderStudentActivityMonitor();
            }
        }).subscribe();

        if (currentTeacherId && !window.teacherStudentsDbChannel) {
            window.teacherStudentsDbChannel = supabaseClient.channel('students_radar_db_updates')
                .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'students', filter: `teacher_id=eq.${currentTeacherId}` }, () => {
                    if (!document.getElementById('sec-activity')?.classList.contains('hidden')) {
                        window.renderStudentActivityMonitor();
                    }
                }).subscribe();
        }
    };

    // =========================================================================
    // 6. 🎓 إدارة الدورات والمحاضرات والتكليفات وقسم حلول الطلاب المستقل (LMS Pro)
    // =========================================================================
    window.removeStudentFromCourse = async function(courseId, studentId, studentName) {
        const crs = (cachedAcademyCourses || []).find(c => String(c.id) === String(courseId));
        const confirmMsg = currentLang === 'ar'
            ? `هل تريد حذف الطالب (${studentName}) من دورة (${crs?.title || ''}) وإشعاره عبر الواتساب؟`
            : `Remove (${studentName}) from course (${crs?.title || ''})?`;
        if (!confirm(confirmMsg)) return;

        try {
            await supabaseClient.from('course_enrollments').delete().match({ course_id: courseId, student_id: studentId });

            const std = dbStudents.find(s => String(s.id) === String(studentId));
            if (std) {
                const isStuEn = (getStudentPreferredLang(std) === 'en');
                await supabaseClient.from('student_notifications').insert([{
                    student_id: std.id,
                    target: std.name,
                    type: 'warning',
                    title: isStuEn ? `🎓 Course Subscription Ended: ${crs?.title || ''}` : `🎓 إلغاء الاشتراك في دورة: ${crs?.title || ''}`,
                    body: isStuEn ? `Your enrollment in (${crs?.title || ''}) has been cancelled.` : `تم إنهاء أو إلغاء اشتراكك في دورة (${crs?.title || ''}).`
                }]);

                await window.sendAutoWhatsAppOnAnyAction(
                    std,
                    `🕌 *أكاديمية صفوة الحفاظ*\n🎓 *إشعار إلغاء اشتراك في دورة*\n👤 *الطالب:* ${std.name}\n📚 *الدورة:* ${crs?.title || ''}\nتم إلغاء اشتراككم في هذه الدورة.`,
                    `🕌 *Safwat Al-Huffaz Academy*\n🎓 *Course Unenrollment Notice*\n👤 *Student:* ${std.name}\n📚 *Course:* ${crs?.title || ''}\nYour subscription to this course has been cancelled.`
                );
            }

            await window.renderAcademyCoursesSection();
            showToast(currentLang === 'ar' ? `🗑️ تم حذف المشترك (${studentName}) من الدورة وإشعاره بالواتساب!` : `🗑️ Student removed from course!`, 'info');
        } catch (e) { showToast('❌ ' + e.message, 'error'); }
    };

    window.quickAddStudentToCourseInline = async function(courseId, selectElementId) {
        const sel = document.getElementById(selectElementId);
        const studentId = sel ? sel.value : '';
        if (!studentId) return showToast(currentLang === 'ar' ? '⚠️ اختر الطالب أولاً لإضافته!' : '⚠️ Select a student first!', 'warning');

        const std = dbStudents.find(s => String(s.id) === String(studentId));
        const courseObj = (cachedAcademyCourses || []).find(c => String(c.id) === String(courseId));
        if (!std || !courseObj) return;

        const isStuEn = (getStudentPreferredLang(std) === 'en');
        try {
            await supabaseClient.from('course_enrollments').upsert(
                { course_id: courseId, student_id: std.id, student_name: std.name },
                { onConflict: 'course_id, student_id' }
            );

            await supabaseClient.from('student_notifications').insert([{
                student_id: std.id,
                target: std.name,
                type: 'success',
                title: isStuEn ? `🎓 Course Unlocked: ${courseObj.title}` : `🎓 تم تفعيل دورة: ${courseObj.title}`,
                body: isStuEn ? `Access Code: ${courseObj.access_code}. You can now enter the course classroom.` : `كود الدخول: ${courseObj.access_code}. يمكنك الآن دخول قاعة الدورة وتصفح المحاضرات.`
            }]);

            await window.sendAutoWhatsAppOnAnyAction(
                std,
                `🕌 *أكاديمية صفوة الحفاظ*\n🎓 *تفعيل اشتراكك في دورة (${courseObj.title})*\n👤 *الطالب:* ${std.name}\n🔐 *كود الدخول السري:* *${courseObj.access_code}*\n✨ يمكنك الآن دخول قاعة الدورة من بوابتك!`,
                `🕌 *Safwat Al-Huffaz Academy*\n🎓 *Course Enrollment Activated: (${courseObj.title})*\n👤 *Student:* ${std.name}\n🔐 *Secret Access Code:* *${courseObj.access_code}*`
            );

            await window.renderAcademyCoursesSection();
            showToast(currentLang === 'ar' ? `✅ تم إضافة الطالب (${std.name}) للدورة وإرسال الكود للواتساب تلقائياً!` : `✅ Student added & WhatsApp sent!`, 'success');
        } catch (e) { showToast('❌ ' + e.message, 'error'); }
    };

    window.confirmStudentEnrollmentInCourse = async function() {
        const courseId = document.getElementById('enroll-target-course-id')?.value;
        const studentId = document.getElementById('enroll-student-select')?.value;
        if (!courseId || !studentId) return;

        document.getElementById('enroll-student-course-modal')?.classList.add('hidden');
        const fakeId = 'temp-inline-enroll-sel';
        let hiddenInput = document.getElementById(fakeId);
        if (!hiddenInput) {
            hiddenInput = document.createElement('input');
            hiddenInput.type = 'hidden';
            hiddenInput.id = fakeId;
            document.body.appendChild(hiddenInput);
        }
        hiddenInput.value = studentId;
        await window.quickAddStudentToCourseInline(courseId, fakeId);
    };

    window.parseTeacherCourseItem = function(item) {
        const rawTitle = String(item.title || '');
        if (rawTitle.startsWith('[SUBMISSION]')) {
            let meta = {};
            try { meta = JSON.parse(rawTitle.replace('[SUBMISSION]', '').trim()); } catch (e) {}
            return { ...item, type: 'submission', cleanTitle: meta.assignment_title || 'حل تكليف', fileUrl: item.file_url || '', extraMeta: meta };
        }

        let type = item.item_type || 'lecture';
        let cleanTitle = rawTitle;
        let extraMeta = {};

        if (rawTitle.startsWith('[ASSIGNMENT]')) {
            type = 'assignment';
            cleanTitle = rawTitle.replace('[ASSIGNMENT]', '').trim();
        } else if (rawTitle.startsWith('[EXAM]')) {
            type = 'exam';
            cleanTitle = rawTitle.replace('[EXAM]', '').trim();
        } else if (rawTitle.startsWith('[RESULT]')) {
            type = 'result';
            cleanTitle = rawTitle.replace('[RESULT]', '').trim();
            try { extraMeta = JSON.parse(item.file_url || '{}'); } catch (e) {}
        } else if (rawTitle.startsWith('[CERT]')) {
            type = 'certificate';
            cleanTitle = rawTitle.replace('[CERT]', '').trim();
        }

        let fileUrl = item.file_url || item.pdf_url || '';
        if (!fileUrl && cleanTitle.includes('||PDF:')) {
            const parts = cleanTitle.split('||PDF:');
            cleanTitle = parts[0].trim();
            fileUrl = (parts[1] || '').trim();
        }

        return { ...item, type, cleanTitle, fileUrl, extraMeta };
    };

    function extractUrlFromText(text) {
        if (!text) return '';
        const match = String(text).match(/https?:\/\/[^\s"'<>]+/i);
        return match ? match[0] : '';
    }

    function ensureTeacherSubmissionsTabExists() {
        const tabsBar = document.getElementById('tc-tab-btn-assignments')?.parentElement;
        if (tabsBar && !document.getElementById('tc-tab-btn-submissions')) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.id = 'tc-tab-btn-submissions';
            btn.onclick = () => switchTeacherClassroomTab('submissions');
            btn.className = 'tc-cls-tab-btn bg-white/10 hover:bg-white/20 text-white font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer transition shrink-0 flex items-center gap-1.5';
            btn.innerHTML = '<span>📥</span> <span>حلول الطلاب المرفوعة</span> <span id="tc-subs-badge-count" class="bg-rose-500 text-white text-[10px] font-mono px-2 py-0.5 rounded-full">0</span>';
            tabsBar.insertBefore(btn, document.getElementById('tc-tab-btn-exams'));
        }

        const panelsContainer = document.getElementById('tc-cls-panel-assignments')?.parentElement;
        if (panelsContainer && !document.getElementById('tc-cls-panel-submissions')) {
            const panel = document.createElement('div');
            panel.id = 'tc-cls-panel-submissions';
            panel.className = 'tc-cls-panel hidden space-y-5';
            panel.innerHTML = `
                <div class="flex flex-wrap justify-between items-center gap-3 bg-white p-4 rounded-2xl border border-emerald-200">
                    <div>
                        <h4 class="font-black text-emerald-950 text-sm">📥 قسم إجابات وحلول التكليفات المرفوعة من الطلاب</h4>
                        <p class="text-[11px] text-slate-700 font-bold">مرتبة بوضوح مع اسم الطالب، وعنوان التكليف، وأزرار قراءة وتحميل الحل واعتماد الدرجة</p>
                    </div>
                </div>
                <div id="tc-cls-submissions-list" class="space-y-3"></div>
            `;
            panelsContainer.appendChild(panel);
        }
    }

    window.renderAcademyCoursesSection = async function() {
        const container = document.getElementById('courses-list-container');
        if (!container) return;
        const isAr = (currentLang === 'ar');

        try {
            // الدورات المسندة لهذا المعلم فقط — الإنشاء والإسناد من لوحة الأكاديمية
            const _crsScoped = supabaseClient.from('academy_courses').select('*').eq('teacher_id', currentTeacherId || '__none__');
            const [crsRes, matRes, assRes, enrRes] = await Promise.all([
                _crsScoped.order('created_at', { ascending: false }),
                supabaseClient.from('course_materials').select('*').order('created_at', { ascending: true }),
                supabaseClient.from('course_assignments').select('*').order('created_at', { ascending: false }),
                supabaseClient.from('course_enrollments').select('*')
            ]);

            cachedAcademyCourses = crsRes.data || [];
            cachedCourseMaterials = (matRes.data || []).map(window.parseTeacherCourseItem);
            cachedCourseAssignments = (assRes.data || []).map(a => window.parseTeacherCourseItem({ ...a, item_type: 'assignment' }));
            cachedCourseEnrollments = enrRes.data || [];
            window.cachedAcademyCourses = cachedAcademyCourses;

            const sortedAllStudents = sortStudentsAlphabetically([...dbStudents]);

            container.innerHTML = cachedAcademyCourses.map(crs => {
                const cId = String(crs.id);
                const secretCode = crs.access_code || 'SAFWAT-2026';
                const cMats = cachedCourseMaterials.filter(m => String(m.course_id) === cId);
                const lectures = cMats.filter(m => m.type === 'lecture' && !String(m.title || '').includes('[SUBMISSION]'));
                const assignments = cachedCourseAssignments.filter(a => String(a.course_id) === cId);
                const exams = cMats.filter(m => m.type === 'exam');
                const enrolled = cachedCourseEnrollments.filter(e => String(e.course_id) === cId);
                const enrolledIds = new Set(enrolled.map(e => String(e.student_id)));
                const unEnrolledStudents = sortedAllStudents.filter(s => !enrolledIds.has(String(s.id)));

                const enrolledBadgesHtml = enrolled.length > 0
                    ? enrolled.map(e => {
                        const stObj = dbStudents.find(s => String(s.id) === String(e.student_id));
                        const sName = e.student_name || stObj?.name || 'طالب';
                        const safeName = sName.replace(/'/g, "\\'");
                        return `
                            <span class="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-200 text-indigo-950 text-[11px] font-black px-2.5 py-1 rounded-xl">
                                <span>👤 ${sName}</span>
                                <button type="button" onclick="removeStudentFromCourse('${crs.id}', '${e.student_id}', '${safeName}')" class="w-4 h-4 rounded-full bg-rose-100 hover:bg-rose-600 text-rose-600 hover:text-white flex items-center justify-center text-[10px] cursor-pointer transition" title="${isAr ? 'حذف المشترك من الدورة' : 'Remove student'}">✕</button>
                            </span>`;
                    }).join('')
                    : `<span class="text-[11px] text-slate-600 font-bold">${isAr ? 'لا يوجد طلاب مشتركين حالياً' : 'No enrolled students yet'}</span>`;

                return `
                    <div class="bg-white rounded-[2rem] border-2 border-slate-200 hover:border-indigo-400 shadow-lg overflow-hidden flex flex-col justify-between transition-all hover-lift">
                        <div class="mt-brand-head p-6 text-white border-b border-amber-400/20">
                            <div class="flex justify-between items-start gap-2">
                                <div>
                                    <span class="bg-amber-400/20 border border-amber-300/70 text-amber-100 text-[10px] font-black px-3 py-0.5 rounded-full">
                                        🎓 ${crs.sessions_count || 8} ${isAr ? 'محاضرات' : 'Lectures'} • $${crs.price || 0}
                                    </span>
                                    <h4 class="font-black mt-gold text-xl font-diwani mt-2">${crs.title}</h4>
                                </div>
                                
                            </div>
                            <p class="text-xs mt-soft font-bold mt-2 line-clamp-2">${crs.description || ''}</p>
                        </div>

                        <div class="p-6 space-y-4">
                            <div class="bg-slate-900 text-white p-3.5 rounded-2xl flex flex-wrap justify-between items-center gap-2 text-xs">
                                <div>
                                    <span class="text-[10px] text-indigo-300 block">${isAr ? 'كود التفعيل السري:' : 'Secret Access Code:'}</span>
                                    <strong class="font-mono text-amber-700 text-sm tracking-widest" dir="ltr">${escHtml(secretCode)}</strong>
                                </div>
                                <span class="bg-emerald-500/20 text-emerald-700 border border-emerald-500/30 px-3 py-1 rounded-xl font-black text-[11px]">
                                    👥 ${isAr ? 'المشتركون:' : 'Enrolled:'} ${enrolled.length}
                                </span>
                            </div>

                            <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
                                <span class="text-[11px] font-black text-slate-700 block">${isAr ? '👥 إدارة المشتركين في الدورة (إضافة / حذف):' : '👥 Manage Course Subscribers:'}</span>
                                <div class="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto custom-scrollbar py-1">
                                    ${enrolledBadgesHtml}
                                </div>
                                <div class="flex items-center gap-2 pt-2 border-t border-slate-200/80">
                                    <select id="inline-add-stu-${crs.id}" class="flex-1 p-2 border border-slate-300 rounded-xl text-xs font-bold bg-white outline-none cursor-pointer">
                                        <option value="">${isAr ? '-- اختر طالباً لإضافته للدورة --' : '-- Select student to add --'}</option>
                                        ${unEnrolledStudents.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
                                    </select>
                                    <button type="button" onclick="quickAddStudentToCourseInline('${crs.id}', 'inline-add-stu-${crs.id}')" class="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer shrink-0 shadow-xs">
                                        ➕ ${isAr ? 'إضافة مشترك' : 'Add'}
                                    </button>
                                </div>
                            </div>

                            <div class="grid grid-cols-4 gap-2 text-center">
                                <div class="bg-emerald-50 border border-emerald-200 p-2.5 rounded-2xl">
                                    <strong class="text-sm font-black text-emerald-900 block">${lectures.length}</strong>
                                    <span class="text-[10px] font-bold text-slate-700">${isAr ? 'محاضرات' : 'Lectures'}</span>
                                </div>
                                <div class="bg-amber-50 border border-amber-200 p-2.5 rounded-2xl">
                                    <strong class="text-sm font-black text-amber-900 block">${assignments.length}</strong>
                                    <span class="text-[10px] font-bold text-slate-700">${isAr ? 'تكليفات' : 'Tasks'}</span>
                                </div>
                                <div class="bg-indigo-50 border border-indigo-200 p-2.5 rounded-2xl">
                                    <strong class="text-sm font-black text-indigo-900 block">${exams.length}</strong>
                                    <span class="text-[10px] font-bold text-slate-700">${isAr ? 'امتحانات' : 'Exams'}</span>
                                </div>
                                <div class="bg-purple-50 border border-purple-200 p-2.5 rounded-2xl">
                                    <strong class="text-sm font-black text-purple-900 block">${enrolled.length}</strong>
                                    <span class="text-[10px] font-bold text-slate-700">${isAr ? 'مشتركون' : 'Students'}</span>
                                </div>
                            </div>

                            <button type="button" onclick="openTeacherCourseClassroom('${crs.id}')" class="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:to-purple-500 text-white font-black text-xs sm:text-sm py-3.5 px-5 rounded-2xl shadow-lg cursor-pointer transition flex items-center justify-center gap-2">
                                <span>🚪</span>
                                <span>${isAr ? 'دخول قاعة الدورة وإدارة المحتوى والنتائج' : 'Enter Course Studio & Manage Content'}</span>
                            </button>
                        </div>
                    </div>`;
            }).join('') || `<p class="col-span-full text-center py-10 text-slate-600 font-bold bg-white rounded-3xl border">${isAr ? 'لا توجد دورات مضافة بعد.' : 'No courses added yet.'}</p>`;

            if (window.activeTeacherCourseId) {
                window.renderTeacherClassroomDetails(window.activeTeacherCourseId);
            }
        } catch (e) {}
    };

    window.renderTeacherClassroomDetails = function(courseId) {
        ensureTeacherSubmissionsTabExists();
        const cId = String(courseId);
        const crs = cachedAcademyCourses.find(c => String(c.id) === cId);
        if (!crs) return;
        const isAr = (currentLang === 'ar');

        document.getElementById('tc-cls-title').innerText = `🎓 ${crs.title}`;
        document.getElementById('tc-cls-desc').innerText = crs.description || '';
        document.getElementById('tc-cls-secret-code').innerText = crs.access_code || 'SAFWAT-2026';

        const enrolledRecords = cachedCourseEnrollments.filter(e => String(e.course_id) === cId);
        const enrolledStudentIds = new Set(enrolledRecords.map(e => String(e.student_id)));
        const enrolledStudentsObjects = sortStudentsAlphabetically(
            dbStudents.filter(s => enrolledStudentIds.has(String(s.id)))
        );

        enrolledRecords.forEach(e => {
            if (!enrolledStudentsObjects.some(s => String(s.id) === String(e.student_id))) {
                enrolledStudentsObjects.push({ id: e.student_id, name: e.student_name || 'طالب مشترك' });
            }
        });

        const pillEl = document.getElementById('tc-cls-enrolled-pill');
        if (pillEl) {
            const badges = enrolledRecords.map(e => {
                const stObj = dbStudents.find(s => String(s.id) === String(e.student_id));
                const sName = e.student_name || stObj?.name || 'طالب';
                const safeName = sName.replace(/'/g, "\\'");
                return `
                    <span class="inline-flex items-center gap-1 bg-white/15 border border-white/20 text-white text-[11px] font-black px-2.5 py-1 rounded-xl">
                        <span>👤 ${sName}</span>
                        <button type="button" onclick="removeStudentFromCourse('${cId}', '${e.student_id}', '${safeName}')" class="w-4 h-4 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center text-[9px] cursor-pointer ml-1" title="حذف من الدورة">✕</button>
                    </span>`;
            }).join(' ');
            pillEl.className = 'text-xs font-black bg-white/10 border border-white/15 p-3 rounded-2xl text-emerald-200 flex flex-wrap items-center gap-2';
            pillEl.innerHTML = `<span>👥 ${isAr ? 'المشتركون' : 'Enrolled'} (${enrolledRecords.length}):</span> ${badges || `<span>${isAr ? 'لا يوجد مشتركين' : 'None'}</span>`}`;
        }

        const stuOptions = enrolledStudentsObjects.length > 0
            ? enrolledStudentsObjects.map(s => `<option value="${s.id}">${s.name}</option>`).join('')
            : `<option value="">${isAr ? '⚠️ لا يوجد طلاب مشتركين في هذه الدورة بعد' : '⚠️ No enrolled students in this course yet'}</option>`;

        if (document.getElementById('tc-res-student')) document.getElementById('tc-res-student').innerHTML = stuOptions;
        if (document.getElementById('tc-cert-student')) document.getElementById('tc-cert-student').innerHTML = stuOptions;

        const examCountBadge = document.getElementById('tc-exam-enrolled-count-badge');
        if (examCountBadge) examCountBadge.innerText = isAr ? `${enrolledStudentsObjects.length} طالب مشترك بالدورة` : `${enrolledStudentsObjects.length} Enrolled`;

        const examCheckboxes = document.getElementById('tc-exam-enrolled-students-Checkboxes');
        if (examCheckboxes) {
            examCheckboxes.innerHTML = enrolledStudentsObjects.length > 0
                ? enrolledStudentsObjects.map(s => `
                    <label class="flex items-center gap-2 bg-white border border-indigo-200 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer hover:border-indigo-500">
                        <input type="checkbox" value="${s.id}" data-name="${s.name}" checked class="tc-crs-exam-stu-cb w-4 h-4 accent-indigo-600 rounded">
                        <span class="truncate text-slate-800">${s.name}</span>
                    </label>
                `).join('')
                : `<p class="col-span-full text-center text-xs text-rose-600 font-bold py-2">${isAr ? '⚠️ قم بتفعيل طالب واحد على الأقل في الدورة لتتمكن من إرسال اختبار له.' : '⚠️ Please enroll at least one student first.'}</p>`;
        }

        const cMats = cachedCourseMaterials.filter(m => String(m.course_id) === cId);
        const pureLectures = [];
        const studentSubmissions = [];

        cMats.forEach(m => {
            const rawTitle = String(m.title || '');
            if (rawTitle.includes('[SUBMISSION]') || m.file_type === 'submission' || m.type === 'submission') {
                let meta = m.extraMeta || {};
                if (!meta.assignment_title && rawTitle.includes('{')) {
                    try { meta = JSON.parse(rawTitle.replace('[SUBMISSION]', '').trim()); } catch (e) {}
                }
                const stuObj = (dbStudents || []).find(s => String(s.id) === String(meta.student_id));
                const realStuName = stuObj ? stuObj.name : (meta.student_name && meta.student_name !== 'طالب الأكاديمية' ? meta.student_name : (dbStudents[0]?.name || 'طالب مسجل'));

                studentSubmissions.push({
                    ...m,
                    studentId: stuObj ? stuObj.id : (meta.student_id || ''),
                    studentName: realStuName,
                    assignmentId: meta.assignment_id,
                    assignmentTitle: meta.assignment_title || 'تكليف الدورة',
                    answerText: meta.answer_text || '',
                    status: meta.status || 'pending',
                    submittedAt: meta.submitted_at || m.created_at,
                    fileUrl: m.file_url || m.fileUrl || '#'
                });
            } else if (m.type === 'lecture' && !rawTitle.startsWith('[EXAM]') && !rawTitle.startsWith('[RESULT]') && !rawTitle.startsWith('[CERT]')) {
                pureLectures.push(m);
            }
        });

        const assignments = cachedCourseAssignments.filter(a => String(a.course_id) === cId);
        const exams = cMats.filter(m => m.type === 'exam');
        const results = cMats.filter(m => m.type === 'result');
        const certificates = cMats.filter(m => m.type === 'certificate');

        const badgeEl = document.getElementById('tc-subs-badge-count');
        if (badgeEl) badgeEl.innerText = studentSubmissions.length;

        const lecEl = document.getElementById('tc-cls-lectures-list');
        if (lecEl) {
            lecEl.innerHTML = pureLectures.map((m, i) => `
                <div class="bg-white border border-slate-200 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                    <div class="flex items-center gap-3">
                        <span class="w-9 h-9 rounded-xl bg-emerald-700 text-amber-700 font-mono font-black text-xs flex items-center justify-center">${i + 1}</span>
                        <div>
                            <h5 class="font-black text-slate-900 text-sm">${m.cleanTitle || m.title}</h5>
                            <span class="text-[10px] font-bold text-emerald-700">📄 ${m.file_type || 'PDF'} • متاح للمشتركين للقراءة والتحميل</span>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <button type="button" onclick="openTeacherPdfPreview('${m.fileUrl || m.file_url}', '${(m.cleanTitle || m.title || '').replace(/'/g, "\\'")}')" class="bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📖 ${isAr ? 'قراءة' : 'Read'}</button>
                        <button type="button" onclick="forceDownloadTeacherFile('${m.fileUrl || m.file_url}', '${(m.cleanTitle || m.title || '').replace(/'/g, "\\'")}')" class="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📥 ${isAr ? 'تحميل' : 'Download'}</button>
                        <button type="button" onclick="deleteCourseMaterial('${m.id}')" class="bg-rose-50 hover:bg-rose-100 text-rose-600 font-black text-xs px-3 py-2 rounded-xl cursor-pointer">🗑️</button>
                    </div>
                </div>
            `).join('') || `<p class="text-center py-8 text-xs text-slate-400 font-bold bg-white rounded-2xl border">${isAr ? 'لا توجد محاضرات مرفوعة بعد.' : 'No lectures uploaded yet.'}</p>`;
        }

        const assEl = document.getElementById('tc-cls-assignments-list');
        if (assEl) {
            assEl.innerHTML = assignments.map((a, i) => {
                const embeddedUrl = a.fileUrl || extractUrlFromText(a.cleanTitle);
                const isPdf = embeddedUrl && embeddedUrl.toLowerCase().includes('.pdf');
                const subsForThis = studentSubmissions.filter(s =>
                    String(s.assignmentId) === String(a.id) ||
                    String(s.assignmentTitle || '').trim() === String(a.cleanTitle || '').trim()
                );

                const subsHtml = subsForThis.length > 0 ? `
                    <div class="mt-3 pt-3 border-t border-slate-200 space-y-2">
                        <h6 class="text-xs font-black text-emerald-900">📥 ${isAr ? `إجابات وحلول الطلاب المرفوعة (${subsForThis.length}):` : `Student Submissions (${subsForThis.length}):`}</h6>
                        ${subsForThis.map(sub => {
                            const isReviewed = sub.status === 'reviewed';
                            const safeStuName = (sub.studentName || '').replace(/'/g, "\\'");
                            const safeAssTitle = (a.cleanTitle || '').replace(/'/g, "\\'");
                            return `
                                <div class="bg-slate-50 border ${isReviewed ? 'border-emerald-300 bg-emerald-50/40' : 'border-amber-300'} p-3 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <div class="space-y-1">
                                        <div class="flex items-center gap-2">
                                            <strong class="font-black text-slate-900">👤 ${sub.studentName}</strong>
                                            <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${isReviewed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}">
                                                ${isReviewed ? '✔️ تمت المراجعة' : '🔔 جديد'}
                                            </span>
                                        </div>
                                        ${sub.answerText ? `<p class="text-xs font-bold text-slate-700 bg-white p-2 rounded-lg border">💬 ${escHtml(sub.answerText)}</p>` : ''}
                                    </div>
                                    <div class="flex flex-wrap items-center gap-1.5">
                                        ${sub.fileUrl && sub.fileUrl !== '#' ? `
                                            <button type="button" onclick="openTeacherPdfPreview('${escJsAttr(safeUrlRaw(sub.fileUrl))}', 'حل الطالب: ${escJsAttr(safeStuName)}')" class="bg-indigo-600 text-white font-black px-3 py-1.5 rounded-lg cursor-pointer">👁️ معاينة</button>
                                            <a href="${safeUrl(sub.fileUrl, '#')}" target="_blank" download class="bg-slate-800 text-amber-300 font-black px-3 py-1.5 rounded-lg" rel="noopener noreferrer">📥 تحميل</a>
                                        ` : ''}
                                        <button type="button" onclick="gradeStudentAssignmentSubmission('${sub.id}', '${sub.studentId}', '${safeStuName}', '${safeAssTitle}')" class="bg-emerald-600 text-white font-black px-3 py-1.5 rounded-lg cursor-pointer">⭐ اعتماد ومكافأة</button>
                                    </div>
                                </div>`;
                        }).join('')}
                    </div>` : `<div class="mt-2 pt-2 border-t border-slate-100 text-[11px] font-bold text-slate-400">${isAr ? '⏳ لم يقم الطلاب برفع حلول لهذا التكليف بعد.' : '⏳ No student submissions yet.'}</div>`;

                return `
                    <div class="bg-white border-2 border-amber-200 p-4 rounded-2xl shadow-2xs">
                        <div class="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <span class="bg-amber-100 text-amber-900 text-[10px] font-black px-2.5 py-0.5 rounded-lg">#${i + 1} • ⏰ ${a.due_date || ''}</span>
                                <h5 class="font-black text-slate-900 text-sm mt-1">🎯 ${a.cleanTitle}</h5>
                            </div>
                            <div class="flex flex-wrap items-center gap-2">
                                ${embeddedUrl ? (
                                    isPdf ? `
                                        <button type="button" onclick="openTeacherPdfPreview('${embeddedUrl}', '${a.cleanTitle.replace(/'/g, "\\'")}')" class="bg-slate-900 text-amber-300 font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📖 ${isAr ? 'قراءة PDF' : 'Read PDF'}</button>
                                        <button type="button" onclick="forceDownloadTeacherFile('${embeddedUrl}', '${a.cleanTitle.replace(/'/g, "\\'")}')" class="bg-emerald-600 text-white font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📥 ${isAr ? 'تحميل' : 'Download'}</button>
                                    ` : `
                                        <a href="${safeUrl(embeddedUrl, '#')}" target="_blank" rel="noopener noreferrer" class="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs px-4 py-2 rounded-xl shadow-xs flex items-center gap-1">🔗 ${isAr ? 'فتح الرابط' : 'Open Link'}</a>
                                    `
                                ) : `<span class="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg">${isAr ? '📝 تكليف نصي' : '📝 Text Task'}</span>`}
                                <button type="button" onclick="deleteCourseAssignment('${a.id}')" class="bg-rose-50 hover:bg-rose-100 text-rose-600 font-black text-xs px-3 py-2 rounded-xl cursor-pointer">🗑️</button>
                            </div>
                        </div>
                        ${subsHtml}
                    </div>`;
            }).join('') || `<p class="text-center py-8 text-xs text-slate-600 font-bold bg-white rounded-2xl border">${isAr ? 'لا توجد تكليفات مضافة بعد.' : 'No assignments added yet.'}</p>`;
        }

        const subsEl = document.getElementById('tc-cls-submissions-list');
        if (subsEl) {
            subsEl.innerHTML = studentSubmissions.map((sub, i) => `
                <div class="bg-white border-2 ${sub.status === 'reviewed' ? 'border-emerald-300' : 'border-amber-300'} p-5 rounded-2xl shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div class="space-y-1.5">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="w-8 h-8 rounded-xl bg-emerald-800 text-amber-700 font-mono font-black text-xs flex items-center justify-center">${i + 1}</span>
                            <span class="bg-indigo-100 text-indigo-950 border border-indigo-200 font-black text-xs px-3 py-1 rounded-xl">👤 الطالب: ${sub.studentName}</span>
                            <span class="bg-amber-100 text-amber-950 border border-amber-300 font-black text-xs px-3 py-1 rounded-xl">📝 التكليف: ${sub.assignmentTitle}</span>
                            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black ${sub.status === 'reviewed' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
                                ${sub.status === 'reviewed' ? '✔️ تمت المراجعة' : '🔔 حل جديد بانتظار المراجعة'}
                            </span>
                        </div>
                        ${sub.answerText ? `<p class="text-xs font-bold text-slate-800 bg-slate-50 p-3 rounded-xl border border-slate-200 mt-2">💬 إجابة الطالب: ${sub.answerText}</p>` : ''}
                        <p class="text-[10px] text-slate-600 font-mono">🕒 وقت التسليم: ${sub.submittedAt ? new Date(sub.submittedAt).toLocaleString(isAr ? 'ar-EG' : 'en-US') : ''}</p>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                        ${sub.fileUrl && sub.fileUrl !== '#' ? `
                            <button type="button" onclick="openTeacherPdfPreview('${sub.fileUrl}', 'حل الطالب: ${sub.studentName.replace(/'/g, "\\'")}')" class="bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs px-4 py-2 rounded-xl cursor-pointer">📖 ${isAr ? 'قراءة' : 'Read'}</button>
                            <button type="button" onclick="forceDownloadTeacherFile('${sub.fileUrl}', 'Solution_${sub.studentName.replace(/'/g, "\\'")}')" class="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-4 py-2 rounded-xl cursor-pointer">📥 ${isAr ? 'تحميل' : 'Download'}</button>
                        ` : ''}
                        <button type="button" onclick="gradeStudentAssignmentSubmission('${sub.id}', '${sub.studentId}', '${sub.studentName.replace(/'/g, "\\'")}', '${sub.assignmentTitle.replace(/'/g, "\\'")}')" class="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs px-4 py-2 rounded-xl cursor-pointer">⭐ ${isAr ? 'اعتماد ومكافأة' : 'Grade'}</button>
                        <button type="button" onclick="deleteCourseMaterial('${sub.id}')" class="bg-rose-50 hover:bg-rose-100 text-rose-600 font-black text-xs px-3 py-2 rounded-xl cursor-pointer">🗑️</button>
                    </div>
                </div>
            `).join('') || `<p class="text-center py-8 text-xs text-slate-400 font-bold bg-white rounded-2xl border">${isAr ? 'لا توجد حلول مرفوعة من الطلاب في هذه الدورة بعد.' : 'No student submissions yet.'}</p>`;
        }

        const exEl = document.getElementById('tc-cls-exams-list');
        if (exEl) {
            exEl.innerHTML = exams.map((ex, i) => {
                const cleanDisplayTitle = ex.cleanTitle.split('||TARGETS:')[0].trim();
                return `
                    <div class="bg-white border border-indigo-200 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <span class="bg-indigo-100 text-indigo-900 text-[10px] font-black px-2.5 py-0.5 rounded-lg">⚡ ${isAr ? 'امتحان رقم' : 'Exam'} #${i + 1}</span>
                            <h5 class="font-black text-slate-900 text-sm mt-1">${cleanDisplayTitle}</h5>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" onclick="openTeacherPdfPreview('${ex.fileUrl}', '${cleanDisplayTitle.replace(/'/g, "\\'")}')" class="bg-indigo-600 text-white font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📖 ${isAr ? 'معاينة / فتح' : 'Open'}</button>
                            <button type="button" onclick="forceDownloadTeacherFile('${ex.fileUrl}', '${cleanDisplayTitle.replace(/'/g, "\\'")}')" class="bg-amber-500 text-slate-950 font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📥 ${isAr ? 'تحميل' : 'Download'}</button>
                            <button type="button" onclick="deleteCourseMaterial('${ex.id}')" class="bg-rose-50 text-rose-600 font-black text-xs px-3 py-2 rounded-xl cursor-pointer">🗑️</button>
                        </div>
                    </div>`;
            }).join('') || `<p class="text-center py-6 text-xs text-slate-600 font-bold bg-white rounded-2xl border">${isAr ? 'لا توجد امتحانات مرفوعة في هذه الدورة.' : 'No exams uploaded yet.'}</p>`;
        }

        const resEl = document.getElementById('tc-cls-results-list');
        if (resEl) {
            resEl.innerHTML = results.map(r => `
                <div class="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <span class="bg-emerald-700 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full">👤 ${r.extraMeta.student_name || ''}</span>
                        <h5 class="font-black text-slate-900 text-sm mt-1">${r.cleanTitle} — <span class="text-emerald-700 font-mono">${r.extraMeta.score || 0}/${r.extraMeta.max || 100}</span></h5>
                        <p class="text-xs font-bold text-slate-600">${r.extraMeta.notes || ''}</p>
                    </div>
                    <button type="button" onclick="deleteCourseMaterial('${r.id}')" class="bg-rose-100 text-rose-700 font-black text-xs px-3 py-2 rounded-xl cursor-pointer">🗑️</button>
                </div>
            `).join('') || `<p class="text-center py-6 text-xs text-slate-600 font-bold bg-white rounded-2xl border">${isAr ? 'لم يتم رصد نتائج بعد.' : 'No results recorded yet.'}</p>`;
        }

        const certEl = document.getElementById('tc-cls-certificates-list');
        if (certEl) {
            certEl.innerHTML = certificates.map(c => {
                const cleanCertTitle = c.cleanTitle.split('||STU:')[0].trim();
                return `
                    <div class="bg-amber-50 border border-amber-300 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <span class="bg-amber-500 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full">🏅 شهادة معتمدة</span>
                            <h5 class="font-black text-slate-900 text-sm mt-1">${cleanCertTitle}</h5>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" onclick="openTeacherPdfPreview('${c.fileUrl}', '${cleanCertTitle.replace(/'/g, "\\'")}')" class="bg-slate-900 text-amber-300 font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📖 ${isAr ? 'قراءة الشهادة' : 'Preview'}</button>
                            <button type="button" onclick="forceDownloadTeacherFile('${c.fileUrl}', '${cleanCertTitle.replace(/'/g, "\\'")}')" class="bg-emerald-600 text-white font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer">📥 ${isAr ? 'تحميل PDF' : 'Download'}</button>
                            <button type="button" onclick="deleteCourseMaterial('${c.id}')" class="bg-rose-100 text-rose-700 font-black text-xs px-3 py-2 rounded-xl cursor-pointer">🗑️</button>
                        </div>
                    </div>`;
            }).join('') || `<p class="text-center py-6 text-xs text-slate-400 font-bold bg-white rounded-2xl border">${isAr ? 'لم يتم رفع شهادات لهذه الدورة بعد.' : 'No certificates issued yet.'}</p>`;
        }
    };

    window.submitNewCourseMaterial = async function(e) {
        e.preventDefault();
        const course_id = document.getElementById('mat-course-select').value;
        const title = document.getElementById('mat-title-input').value.trim();
        const file_type = document.getElementById('mat-type-select').value;
        const fileInput = document.getElementById('mat-file-input');
        let file_url = document.getElementById('mat-url-input').value.trim();

        if (fileInput && fileInput.files[0]) {
            showToast(currentLang === 'ar' ? '⏳ جاري رفع ملف المحاضرة...' : '⏳ Uploading lecture file...', 'info');
            const file = fileInput.files[0];
            const fileName = `crs_mat_${Date.now()}.${file.name.split('.').pop()}`;
            const { error } = await supabaseClient.storage.from('documents').upload(fileName, file);
            if (!error) file_url = supabaseClient.storage.from('documents').getPublicUrl(fileName).data.publicUrl;
        }

        if (!file_url) return showToast(currentLang === 'ar' ? '⚠️ يرجى اختيار ملف أو وضع رابط مباشر!' : '⚠️ Please select a file or URL!', 'warning');

        await supabaseClient.from('course_materials').insert([{
            id: 'mat_' + Date.now(), course_id, teacher_id: currentTeacherId, title, file_type, file_url, created_at: new Date().toISOString()
        }]);

        const crs = (cachedAcademyCourses || []).find(c => String(c.id) === String(course_id));
        const enrolled = (cachedCourseEnrollments || []).filter(en => String(en.course_id) === String(course_id));

        for (let en of enrolled) {
            const stObj = dbStudents.find(s => String(s.id) === String(en.student_id));
            if (stObj) {
                const isStuEn = (getStudentPreferredLang(stObj) === 'en');
                await supabaseClient.from('student_notifications').insert([{
                    student_id: stObj.id, target: stObj.name, type: 'info',
                    title: isStuEn ? `📚 New Lecture Uploaded: ${title}` : `📚 محاضرة جديدة في دورة (${crs?.title || ''}): ${title}`,
                    body: isStuEn ? `A new lecture has been uploaded to your course classroom.` : `تم رفع محاضرة جديدة (${title}) في قاعة الدورة. يمكنك قراءتها أو تحميلها الآن.`
                }]);

                await window.sendAutoWhatsAppOnAnyAction(
                    stObj,
                    `🕌 *أكاديمية صفوة الحفاظ*\n📚 *تم رفع محاضرة جديدة في دورة (${crs?.title || ''})*\n👤 *الطالب:* ${stObj.name}\n📖 *عنوان المحاضرة:* ${title}\n🔐 *كود الدورة:* ${crs?.access_code || ''}`,
                    `🕌 *Safwat Al-Huffaz Academy*\n📚 *New Lecture Uploaded in (${crs?.title || ''})*\n👤 *Student:* ${stObj.name}\n📖 *Lecture:* ${title}\n🔐 *Course Code:* ${crs?.access_code || ''}`
                );
            }
        }

        document.getElementById('add-course-material-modal').classList.add('hidden');
        e.target.reset();
        await window.renderAcademyCoursesSection();
        showToast(currentLang === 'ar' ? '✅ تم رفع المحاضرة وإشعار المشتركين!' : '✅ Lecture uploaded & students notified!', 'success');
    };

    window.submitNewCourseAssignment = async function(e) {
        e.preventDefault();
        const course_id = document.getElementById('assign-course-select')?.value || window.activeTeacherCourseId;
        const rawTitle = document.getElementById('assign-title-input')?.value.trim();
        const due_date = document.getElementById('assign-due-input')?.value;
        const fileInput = document.getElementById('assign-file-input');
        let fileUrl = document.getElementById('assign-url-input')?.value.trim() || '';

        if (!course_id || !rawTitle) return;
        if (fileInput && fileInput.files[0]) {
            const file = fileInput.files[0];
            const fileName = `crs_assign_${Date.now()}.${file.name.split('.').pop()}`;
            const { error } = await supabaseClient.storage.from('documents').upload(fileName, file);
            if (!error) fileUrl = supabaseClient.storage.from('documents').getPublicUrl(fileName).data.publicUrl;
        }

        const finalTitle = fileUrl ? `${rawTitle} ||PDF:${fileUrl}` : rawTitle;
        await supabaseClient.from('course_assignments').insert([{
            id: 'ass_' + Date.now(), course_id, teacher_id: currentTeacherId, title: finalTitle, due_date, created_at: new Date().toISOString()
        }]);

        const enrolled = (cachedCourseEnrollments || []).filter(en => String(en.course_id) === String(course_id));
        const crs = (cachedAcademyCourses || []).find(c => String(c.id) === String(course_id));
        for (let en of enrolled) {
            const stObj = dbStudents.find(s => String(s.id) === String(en.student_id));
            if (stObj) {
                await window.sendAutoWhatsAppOnAnyAction(
                    stObj,
                    `🕌 *أكاديمية صفوة الحفاظ*\n📝 *تكليف جديد في دورة (${crs?.title || ''})*\n📌 *المطلوب:* ${rawTitle}\n⏰ *آخر موعد:* ${due_date}`,
                    `🕌 *Safwat Al-Huffaz Academy*\n📝 *New Course Assignment (${crs?.title || ''})*\n📌 *Task:* ${rawTitle}\n⏰ *Due:* ${due_date}`
                );
            }
        }
        document.getElementById('add-assignment-modal')?.classList.add('hidden');
        e.target.reset();
        await window.renderAcademyCoursesSection();
        showToast('✅ تم نشر التكليف وإرساله للواتساب تلقائياً!', 'success');
    };

    window.submitCourseResultFromClassroom = async function(e) {
        e.preventDefault();
        if (!window.activeTeacherCourseId) return;
        const stuId = document.getElementById('tc-res-student')?.value;
        if (!stuId) return;
        const std = dbStudents.find(s => String(s.id) === String(stuId));
        const title = document.getElementById('tc-res-title')?.value.trim() || 'النتيجة النهائية للدورة';
        const score = parseFloat(document.getElementById('tc-res-score')?.value) || 0;
        const max = parseFloat(document.getElementById('tc-res-max')?.value) || 100;
        const notes = document.getElementById('tc-res-notes')?.value.trim() || '';

        await supabaseClient.from('course_materials').insert([{
            id: 'res_' + Date.now(),
            course_id: window.activeTeacherCourseId,
            teacher_id: currentTeacherId,
            title: `[RESULT] ${title}`,
            file_type: 'json',
            file_url: JSON.stringify({ student_id: stuId, student_name: std?.name || 'Student', score, max, notes }),
            created_at: new Date().toISOString()
        }]);

        if (std) {
            const crs = (cachedAcademyCourses || []).find(c => String(c.id) === String(window.activeTeacherCourseId));
            await window.sendAutoWhatsAppOnAnyAction(
                std,
                `🕌 *أكاديمية صفوة الحفاظ*\n📊 *إعلان نتيجة دورة (${crs?.title || ''})*\n👤 *الطالب:* ${std.name}\n🎯 *الدرجة:* ${score} / ${max}\n💬 *التقدير:* ${notes}`,
                `🕌 *Safwat Al-Huffaz Academy*\n📊 *Official Course Grade (${crs?.title || ''})*\n👤 *Student:* ${std.name}\n🎯 *Score:* ${score} / ${max}\n💬 *Notes:* ${notes}`
            );
        }
        e.target.reset();
        await window.renderAcademyCoursesSection();
        showToast('✅ تم اعتماد النتيجة وإرسالها للواتساب تلقائياً!', 'success');
    };

    window.gradeStudentAssignmentSubmission = async function(submissionRowId, studentId, studentName, assignmentTitle) {
        const feedback = prompt(
            currentLang === 'ar'
                ? `اكتب تعليقك وتقييمك لحل الطالب (${studentName}) في تكليف (${assignmentTitle}):`
                : `Enter feedback for (${studentName}):`,
            currentLang === 'ar' ? 'أحسنت يا بطل، إجابة ممتازة وموفقة بارك الله فيك! 🌟' : 'Excellent work, Mashallah! 🌟'
        );
        if (feedback === null) return;

        const starsAwarded = 2;
        try {
            const subItem = (cachedCourseMaterials || []).find(m => String(m.id) === String(submissionRowId));
            if (subItem) {
                const updatedMeta = { ...(subItem.extraMeta || {}), status: 'reviewed', feedback, stars: starsAwarded };
                await supabaseClient.from('course_materials').update({
                    title: `[SUBMISSION] ${JSON.stringify(updatedMeta)}`
                }).eq('id', submissionRowId);
            }

            const std = dbStudents.find(s => String(s.id) === String(studentId) || s.name === studentName);
            if (std) {
                const newStars = (parseInt(std.stars_balance) || 0) + starsAwarded;
                await supabaseClient.from('students').update({ stars_balance: newStars }).eq('id', std.id);
                std.stars_balance = newStars;

                const isStuEn = (getStudentPreferredLang(std) === 'en');
                await supabaseClient.from('student_notifications').insert([{
                    student_id: std.id, target: std.name, type: 'success',
                    title: isStuEn ? `✅ Assignment Reviewed (+${starsAwarded} Stars): ${assignmentTitle}` : `✅ تم اعتماد حل التكليف (+${starsAwarded} نجوم): ${assignmentTitle}`,
                    body: feedback
                }]);

                await window.sendAutoWhatsAppOnAnyAction(
                    std,
                    `🕌 *أكاديمية صفوة الحفاظ*\n✅ *اعتماد ومراجعة حل التكليف*\n👤 *الطالب:* ${std.name}\n📝 *التكليف:* ${assignmentTitle}\n⭐ *المكافأة:* +${starsAwarded} نجوم\n💬 *تعليق المعلم:* ${feedback}`,
                    `🕌 *Safwat Al-Huffaz Academy*\n✅ *Assignment Solution Reviewed*\n👤 *Student:* ${std.name}\n📝 *Assignment:* ${assignmentTitle}\n⭐ *Reward:* +${starsAwarded} Stars\n💬 *Teacher Feedback:* ${feedback}`
                );
            }

            await window.renderAcademyCoursesSection();
            showToast(currentLang === 'ar' ? `✅ تم اعتماد حل الطالب (${studentName}) وإرسال التقييم والنجوم!` : `✅ Submission approved & graded!`, 'success');
        } catch (err) { showToast('❌ ' + err.message, 'error'); }
    };

    // =========================================================================
    // 7. 🏅 محرك الشهادة الملكية الموحد (html2canvas + إرسال الصورة عبر Green-API)
    // =========================================================================
    function sanitizeClonedDocumentForHtml2Canvas(originalRoot, clonedDoc, clonedRoot) {
        clonedDoc.querySelectorAll('style').forEach(styleEl => {
            if (styleEl.textContent) {
                styleEl.textContent = styleEl.textContent
                    .replace(/oklab\([^)]+\)/gi, '#047857')
                    .replace(/oklch\([^)]+\)/gi, '#047857')
                    .replace(/color-mix\([^)]+\)/gi, '#047857');
            }
        });

        const origElements = [originalRoot, ...originalRoot.querySelectorAll('*')];
        const cloneElements = [clonedRoot, ...clonedRoot.querySelectorAll('*')];
        const ctx = document.createElement('canvas').getContext('2d');

        const toSafeColor = (val, fallback) => {
            if (!val || val === 'transparent' || val === 'rgba(0, 0, 0, 0)') return 'transparent';
            if (val.includes('okl') || val.includes('color-mix')) return fallback;
            try { ctx.fillStyle = val; return ctx.fillStyle; } catch (e) { return fallback; }
        };

        origElements.forEach((origEl, i) => {
            const cloneEl = cloneElements[i];
            if (!cloneEl) return;
            const cs = window.getComputedStyle(origEl);
            cloneEl.style.color = toSafeColor(cs.color, '#0B3B24');
            cloneEl.style.backgroundColor = toSafeColor(cs.backgroundColor, 'transparent');
            cloneEl.style.borderColor = toSafeColor(cs.borderColor, '#C59B27');
            cloneEl.style.backgroundImage = 'none';
            cloneEl.style.boxShadow = 'none';
            cloneEl.style.backdropFilter = 'none';
        });
        clonedRoot.style.backgroundColor = '#FCF6E3';
    }

    window.convertRoyalCertificateToImageAndSendWhatsApp = async function() {
        const previewEl = document.getElementById('cert-live-preview-wrapper');
        if (!previewEl) return showToast('⚠️ لا توجد معاينة للشهادة حالياً.', 'warning');

        const stdId = document.getElementById('cert-student-select')?.value;
        const std = dbStudents.find(s => String(s.id) === String(stdId)) || dbStudents[0];
        if (!std) return showToast('⚠️ يرجى اختيار الطالب أولاً.', 'warning');

        const ach = document.getElementById('cert-achievement-input')?.value || '';
        const msg = document.getElementById('cert-message-input')?.value || '';
        const isStuEn = (getStudentPreferredLang(std) === 'en');

        showToast(currentLang === 'ar' ? '⏳ جاري تصوير الشهادة الملكية وإرسالها تلقائياً للواتساب...' : '⏳ Capturing & auto-sending certificate image...', 'info');

        try {
            const canvas = await html2canvas(previewEl, {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#FCF6E3',
                onclone: (clonedDoc) => {
                    const clonedPreview = clonedDoc.getElementById('cert-live-preview-wrapper');
                    if (clonedPreview) sanitizeClonedDocumentForHtml2Canvas(previewEl, clonedDoc, clonedPreview);
                }
            });

            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png', 1.0));
            const fileName = `Certificate_${std.id}_${Date.now()}.png`;

            let publicCertImageUrl = '';
            const { error: upErr } = await supabaseClient.storage.from('documents').upload(fileName, blob, { contentType: 'image/png' });
            if (!upErr) {
                publicCertImageUrl = supabaseClient.storage.from('documents').getPublicUrl(fileName).data.publicUrl;
                /* [Safwat MediaSigned] رابط موقّع 7 أيام عشان ولي الأمر يفتح الشهادة من واتساب بعد قفل البكت */
                publicCertImageUrl = await window.safwatSignUrl(publicCertImageUrl, 31536000);
            }

            await supabaseClient.from('student_notifications').insert([{
                student_id: std.id, target: std.name, type: 'success',
                title: isStuEn ? `🏅 Royal Certificate of Excellence: ${ach}` : `🏅 شهادة تقدير ملكية: ${ach}`,
                body: `${msg}${publicCertImageUrl ? ' | ' + publicCertImageUrl : ''}`
            }]);

            let waCaption = isStuEn
                ? `🕌 *Safwat Al-Huffaz Academy*\n🏅 *Official Certificate of Excellence*\n👑 *Honored Student:* ${std.name}\n🌟 *Achievement:* ${ach}\n💬 *Teacher's Message:* ${msg}`
                : `🕌 *أكاديمية صفوة الحفاظ للقرآن الكريم*\n🏅 *شهادة شكر وتقدير وتفوق ملكية*\n👑 *الطالب البطل:* ${std.name}\n🌟 *الإنجاز:* ${ach}\n💬 *تهنئة المعلم:* ${msg}`;

            waCaption = window.appendCredentialsIfMissing(std, waCaption);

            const instId = ''; // [Safwat Sec] disabled in browser
            const token = '';
            let rawPhone = std.parent_phone || std.guardian_phone || std.whatsapp || std.phone || '';
            let cleanPhone = String(rawPhone).replace(/[^0-9]/g, '');
            if (cleanPhone.startsWith('00')) cleanPhone = cleanPhone.substring(2);
            if (cleanPhone.length === 11 && cleanPhone.startsWith('01')) cleanPhone = '2' + cleanPhone;

            if (instId && token && cleanPhone.length >= 10 && publicCertImageUrl) {
                const res = await fetch(`https://api.green-api.com/waInstance${instId}/sendFileByUrl/${token}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        chatId: `${cleanPhone}@c.us`,
                        urlFile: publicCertImageUrl,
                        fileName: `Certificate_${std.name}.png`,
                        caption: waCaption
                    })
                });
                if (res.ok) {
                    return showToast(currentLang === 'ar' ? `🤖 تم إرسال صورة الشهادة الملكية تلقائياً لواتساب (${std.name}) بنجاح!` : `🤖 Certificate image auto-sent to WhatsApp!`, 'success');
                }
            }

            if (navigator.clipboard && window.ClipboardItem) {
                try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); } catch (e) {}
            }
            const fullTextWithUrl = publicCertImageUrl ? `${waCaption}\n\n🖼️ *رابط صورة الشهادة المباشر:*\n${publicCertImageUrl}` : waCaption;
            window.openParentWhatsAppChat(std, fullTextWithUrl, false);
            showToast(currentLang === 'ar' ? '✅ تم إرسال الشهادة وفتح الواتساب تلقائياً!' : '✅ Certificate sent to WhatsApp!', 'success');
        } catch (err) {
            showToast('❌ خطأ أثناء إرسال الشهادة: ' + err.message, 'error');
        }
    };

    window.sendCertificateWhatsApp = window.convertRoyalCertificateToImageAndSendWhatsApp;
    window.sendCertificateToStudentPortal = window.convertRoyalCertificateToImageAndSendWhatsApp;

    // =========================================================================
    // 8. 🎁 سجل جوائز عجلة الحظ، الإشعارات، الإملاء الصوتي، وذاكرة المصحف
    // =========================================================================
    window.loadSentStudentNotificationsLog = async function() {
        const logEl = document.getElementById('sent-student-notifs-log');
        if (!logEl) return;
        const myStudentNames = (dbStudents || []).map(s => s.name).filter(Boolean);
        if (myStudentNames.length === 0) {
            logEl.innerHTML = `<p class="text-xs text-slate-600 text-center py-4">لا توجد إشعارات مرسلة بعد.</p>`;
            return;
        }
        const { data } = await supabaseClient
            .from('student_notifications')
            .select('*')
            .in('target', myStudentNames)
            .order('created_at', { ascending: false })
            .limit(20);

        logEl.innerHTML = (data || []).map(n => `
            <div class="p-2.5 bg-slate-50 rounded-xl border text-xs">
                <b>👤 ${escHtml(n.target)}:</b> ${escHtml(n.title)}
            </div>
        `).join('') || `<p class="text-xs text-slate-600 text-center py-4">لا توجد إشعارات مرسلة بعد.</p>`;
    };

    window.fetchTeacherStudentsRewardsLog = async function() {
        const tbody = document.getElementById('teacher-rewards-log');
        if (!tbody || !currentTeacherId) return;
        const isAr = (currentLang === 'ar');

        if (!dbStudents || dbStudents.length === 0) {
            const { data: stuData } = await supabaseClient.from('students').select('*').eq('teacher_id', currentTeacherId);
            if (stuData) dbStudents = stuData;
        }
        if (!dbStudents || dbStudents.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="p-6 text-center text-slate-600 font-bold">${isAr ? 'لا يوجد طلاب مسجلين حالياً.' : 'No students enrolled.'}</td></tr>`;
            return;
        }

        const myStudentIds = new Set(dbStudents.map(s => String(s.id).trim()));
        const myStudentNames = dbStudents.map(s => String(s.name || '').trim().toLowerCase()).filter(Boolean);

        const isMyStudent = (stuId, textOrName) => {
            if (stuId && myStudentIds.has(String(stuId).trim())) return true;
            const hay = String(textOrName || '').toLowerCase();
            return myStudentNames.some(name => name.length > 2 && hay.includes(name));
        };

        const findMatchingStudentName = (rawText) => {
            const hay = String(rawText || '').toLowerCase();
            const found = dbStudents.find(s => s.name && hay.includes(String(s.name).trim().toLowerCase()));
            return found ? found.name : (isAr ? 'طالب بالحلقة' : 'Student');
        };

        try {
            const [ordersRes, notifsRes, stuNotifsRes] = await Promise.all([
                supabaseClient.from('reward_orders').select('*').order('created_at', { ascending: false }).limit(50),
                supabaseClient.from('notifications').select('*').order('created_at', { ascending: false }).limit(80),
                supabaseClient.from('student_notifications').select('*').order('created_at', { ascending: false }).limit(80)
            ]);

            const combinedRewards = [];
            const seenKeys = new Set();

            (ordersRes.data || []).forEach(ord => {
                if (isMyStudent(ord.student_id, ord.student_name)) {
                    seenKeys.add(`ord_${ord.id}`);
                    combinedRewards.push({
                        date: ord.created_at,
                        student_name: ord.student_name || findMatchingStudentName(ord.student_name),
                        reward_name: ord.reward_name || (isAr ? 'جائزة متجر' : 'Store Reward'),
                        cost: ord.cost ? `⭐ ${ord.cost}` : (isAr ? '🎡 عجلة الحظ' : '🎡 Prize Wheel'),
                        status: ord.status || 'approved'
                    });
                }
            });

            const rewardKeywords = ['عجلة الحظ', 'جائزة', 'متجر', 'هدية', 'مكافأة', 'فاز الطالب', 'prize', 'wheel', 'reward', 'discount'];
            const parseNotifReward = (n) => {
                const fullText = `${n.title || ''} ${n.body || ''} ${n.target || ''} ${n.target_name || ''}`;
                const lowerText = fullText.toLowerCase();
                if (!rewardKeywords.some(kw => lowerText.includes(kw)) || !isMyStudent(n.student_id, fullText)) return;

                const stuName = findMatchingStudentName(fullText);
                let prizeName = n.title || '';
                const bracketMatch = String(n.body || '').match(/\[(.*?)\]/);
                const baMatch = String(n.body || '').split('بـ:');

                if (bracketMatch && bracketMatch[1]) prizeName = bracketMatch[1].trim();
                else if (baMatch.length > 1) prizeName = baMatch[1].replace(/[\[\]\.]/g, '').trim();
                else if (n.body) prizeName = n.body;

                const isWheel = lowerText.includes('عجلة') || lowerText.includes('wheel') || lowerText.includes('🎡');
                const dedupKey = `${stuName}_${prizeName}_${String(n.created_at || '').slice(0, 10)}`;
                if (seenKeys.has(dedupKey)) return;
                seenKeys.add(dedupKey);

                combinedRewards.push({
                    date: n.created_at || new Date().toISOString(),
                    student_name: stuName,
                    reward_name: prizeName,
                    cost: isWheel ? (isAr ? '🎡 عجلة الحظ' : '🎡 Prize Wheel') : '🎁 مكافأة',
                    status: 'approved'
                });
            };

            (notifsRes.data || []).forEach(parseNotifReward);
            (stuNotifsRes.data || []).forEach(parseNotifReward);

            combinedRewards.sort((a, b) => new Date(b.date) - new Date(a.date));

            tbody.innerHTML = combinedRewards.map(log => {
                const dateFormatted = log.date ? new Date(log.date).toLocaleDateString(isAr ? 'ar-EG' : 'en-US') : '---';
                const isApproved = (log.status === 'approved' || log.status === 'delivered');
                return `
                    <tr class="border-b border-slate-200 hover:bg-amber-50/30 transition">
                        <td class="p-3.5 text-xs font-mono font-bold text-slate-700">${dateFormatted}</td>
                        <td class="p-3.5 font-black text-blue-900">👤 ${log.student_name}</td>
                        <td class="p-3.5 font-black text-emerald-800"><span class="bg-amber-50 border border-amber-200 px-3 py-1 rounded-xl text-xs">${log.reward_name}</span></td>
                        <td class="p-3.5 text-center font-black text-xs text-purple-700">${log.cost}</td>
                        <td class="p-3.5 text-center">
                            <span class="px-3 py-1 rounded-full text-[11px] font-black ${isApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                                ${isApproved ? (isAr ? 'مكتمل ومعتمد ✔️' : 'Approved ✔️') : (isAr ? 'قيد المعالجة ⏳' : 'Pending ⏳')}
                            </span>
                        </td>
                    </tr>`;
            }).join('') || `<tr><td colspan="5" class="p-6 text-center text-slate-600 font-bold">${isAr ? 'لا توجد جوائز مسجلة بعد.' : 'No reward orders yet.'}</td></tr>`;
        } catch (e) {}
    };

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let activeRecognition = null;
    let activeDictationBtn = null;

    window.toggleVoiceDictationForField = function(textareaId, btnEl) {
        if (!SpeechRecognition) {
            return showToast(currentLang === 'ar' ? '⚠️ متصفحك لا يدعم الإملاء الصوتي المباشر (استخدم Chrome أو Edge).' : '⚠️ Browser does not support Speech Recognition.', 'warning');
        }
        const textarea = document.getElementById(textareaId);
        if (!textarea) return;
        if (activeRecognition) { activeRecognition.stop(); return; }

        const stdId = document.getElementById('form-student-select')?.value;
        const std = (window.dbStudents || []).find(s => String(s.id) === String(stdId));
        const isEn = (typeof getStudentPreferredLang === 'function' && getStudentPreferredLang(std) === 'en');

        const recognition = new SpeechRecognition();
        recognition.lang = isEn ? 'en-US' : 'ar-SA';
        recognition.interimResults = false;
        recognition.continuous = false;

        activeRecognition = recognition;
        activeDictationBtn = btnEl;
        btnEl.classList.add('voice-dictation-active');
        btnEl.innerHTML = currentLang === 'ar' ? '🔴 تحدث الآن...' : '🔴 Speak now...';

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            textarea.value = (textarea.value ? textarea.value.trim() + ' ' : '') + transcript;
            showToast(currentLang === 'ar' ? '✍️ تم تحويل صوتك إلى نص بنجاح!' : '✍️ Voice converted to text!', 'success');
        };
        recognition.onend = () => {
            if (activeDictationBtn) {
                activeDictationBtn.classList.remove('voice-dictation-active');
                activeDictationBtn.innerHTML = currentLang === 'ar' ? '🎤 إملاء الملاحظات بالصوت' : '🎤 Voice Dictation';
            }
            activeRecognition = null;
            activeDictationBtn = null;
        };
        recognition.start();
    };

    const _origLoadMushafWords = window.loadMushafSurahWords;
    window.loadMushafSurahWords = async function(surahId) {
        if (typeof _origLoadMushafWords === 'function') await _origLoadMushafWords(surahId);
        if (!window.currentAssessmentStudent) return;

        try {
            const { data: pastReps } = await supabaseClient
                .from('attendance')
                .select('notes, date')
                .eq('student_id', window.currentAssessmentStudent.id)
                .order('date', { ascending: false })
                .limit(12);

            if (!pastReps || !pastReps.length) return;

            let highlightedCount = 0;
            const sObj = quranSurahs.find(s => s.id === parseInt(surahId));
            const sNameAr = sObj ? sObj.ar : '';

            pastReps.forEach(rep => {
                const notes = String(rep.notes || '');
                if (!notes.includes(sNameAr)) return;
                const regexAr = new RegExp(`سورة\\s+${sNameAr}\\s*\\(آية\\s*(\\d+)\\):\\s*\\[الصواب:\\s*([^\\]]+)\\]`, 'g');
                let match;
                while ((match = regexAr.exec(notes)) !== null) {
                    const ayahNum = parseInt(match[1], 10);
                    const targetWord = match[2].trim();
                    const ayahSpan = document.querySelector(`#mushaf-words-canvas [data-ayah-num="${ayahNum}"]`);
                    if (ayahSpan) {
                        ayahSpan.querySelectorAll('span[id^="w_"]').forEach(wEl => {
                            if (wEl.innerText.trim() === targetWord && !wEl.classList.contains('word-past-mistake')) {
                                wEl.classList.add('word-past-mistake');
                                wEl.setAttribute('title', `⚠️ خطأ سابق للطالب بتاريخ (${rep.date}) — اختبره فيها!`);
                                highlightedCount++;
                            }
                        });
                    }
                }
            });

            if (highlightedCount > 0) {
                showToast(`🧠 تم تظليل (${highlightedCount}) كلمات باللون الأصفر المتقطع سبق أن أخطأ فيها الطالب!`, 'info');
            }
        } catch (e) {}
    };

    // =========================================================================
    // 9. 🎨 استوديو Microsoft Whiteboard الاحترافي الموحد (60FPS Turbo + Debounced Undo)
    // =========================================================================
    const BOARD_W = 1920, BOARD_H = 1200;
    let inkCanvas = null, inkCtx = null, tempCanvas = null, tempCtx = null;
    let stageEl = null, viewportEl = null, objectsLayer = null, cachedStageRect = null;
    let zoom = 1, panX = 0, panY = 0, isPanning = false, panStartX = 0, panStartY = 0, spacePressed = false;
    let currentTool = 'pen1', currentColor = '#0f172a', currentSize = 4, currentBgClass = 'mswb-bg-dots';
    let isDrawing = false, points = [], shapeStart = { x: 0, y: 0 };
    let rulerVisible = false, rulerAngle = 0, rulerX = 280, rulerY = 240;
    let slides = [{ inkData: null, objectsHTML: '', undoStack: [], redoStack: [] }], currentSlideIdx = 0;
    let wbRealtimeChannel = null, isLiveBroadcasting = false, allowStudentCoDraw = false, lastEmitTime = 0;
    let laserTrail = [], laserAnimFrame = null, undoSaveDebounceTimer = null;

    function buildHeaderToolsAndWhiteboardDOM() {
        const darkBtn = document.getElementById('dark-mode-btn');
        // [Safwat Remove Header Buttons] بطلب المستخدم: إزالة زرّي "سؤال فوري" و"بحث Ctrl+K" من الهيدر نهائيًا (اختصار Ctrl+K من لوحة المفاتيح ما زال شغال)
        if (darkBtn && !document.getElementById('header-wb-btn')) {
            const wbBtn = document.createElement('button');
            wbBtn.id = 'header-wb-btn';
            wbBtn.type = 'button';
            wbBtn.onclick = () => window.openTajweedWhiteboard();
            wbBtn.className = 'text-lg bg-emerald-50 border border-emerald-200 w-10 h-10 rounded-xl hover:bg-emerald-100 transition cursor-pointer shadow-2xs flex items-center justify-center';
            wbBtn.title = 'السبورة القرآنية التفاعلية (Whiteboard)';
            wbBtn.innerHTML = '🎨';
            darkBtn.parentNode.insertBefore(wbBtn, darkBtn);
        }

        if (!document.getElementById('quick-command-modal')) {
            document.body.insertAdjacentHTML('beforeend', `
            <div id="quick-command-modal" class="hidden fixed inset-0 bg-slate-950/75 z-[700] flex items-start justify-center pt-16 p-4 backdrop-blur-xs">
                <div class="bg-white rounded-3xl border-2 border-emerald-500 w-full max-w-xl shadow-2xl overflow-hidden">
                    <div class="p-4 border-b border-slate-200 flex items-center gap-3 bg-slate-50">
                        <span class="text-xl">🔍</span>
                        <input type="text" id="quick-cmd-input" oninput="renderQuickCommandResults(this.value)" placeholder="اكتب اسم الطالب للانتقال الفوري (تقرير، مصحف، تحضير، مكافأة)..." class="w-full bg-transparent text-sm font-black text-slate-900 outline-none">
                        <button type="button" onclick="document.getElementById('quick-command-modal').classList.add('hidden')" class="text-xs font-bold text-slate-600 bg-white px-2.5 py-1 rounded-lg border cursor-pointer">ESC</button>
                    </div>
                    <div id="quick-cmd-results" class="max-h-80 overflow-y-auto custom-scrollbar p-3 space-y-2 divide-y divide-slate-100"></div>
                </div>
            </div>`);
        }

        if (document.getElementById('tajweed-whiteboard-modal')) return;

        const html = `
        <div id="tajweed-whiteboard-modal" class="hidden fixed inset-0 bg-slate-950/90 z-[680] flex items-center justify-center p-0 sm:p-1.5 backdrop-blur-md" dir="rtl">
            <div id="wb-studio-container" class="bg-slate-100 w-full h-full sm:w-[99vw] sm:h-[97vh] sm:rounded-[1.75rem] border-2 border-slate-300 shadow-[0_25px_90px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden relative">

                <div onpointerdown="event.stopPropagation()" class="min-h-14 py-2 px-4 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 z-50 shrink-0 shadow-2xs">
                    <div class="flex items-center gap-2.5">
                        <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-lg shadow-xs font-black">W</div>
                        <div class="flex items-center gap-1.5">
                            <h3 class="text-xs sm:text-sm font-black text-slate-900">سبورة صفوة الحفاظ التفاعلية</h3>
                            <span class="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-black px-2 py-0.5 rounded-md">60FPS Turbo</span>
                        </div>

                        <div class="hidden md:flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-xl border border-slate-200 mr-2">
                            <button type="button" onclick="mswbSwitchSlide(-1)" class="w-6 h-6 rounded-lg hover:bg-white text-slate-700 text-xs font-black cursor-pointer">◀</button>
                            <span id="mswb-slide-label" class="text-[11px] font-black text-slate-700 px-1.5">صفحة 1 / 1</span>
                            <button type="button" onclick="mswbSwitchSlide(1)" class="w-6 h-6 rounded-lg hover:bg-white text-slate-700 text-xs font-black cursor-pointer">▶</button>
                            <button type="button" onclick="mswbAddSlide()" class="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black px-2 py-0.5 rounded-lg cursor-pointer">+ صفحة</button>
                        </div>
                    </div>

                    <div class="flex flex-wrap items-center gap-1.5">
                        <div class="flex items-center gap-1 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-xl">
                            <span class="text-[10px] text-slate-700 font-black">👤 الطالب:</span>
                            <select id="wb-target-student" class="bg-transparent text-slate-900 text-xs font-black outline-none cursor-pointer max-w-[130px]"></select>
                        </div>
                        <div class="flex items-center gap-1 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-xl">
                            <span class="text-[10px] text-slate-700 font-black">🎓 الدورة:</span>
                            <select id="wb-target-course" class="bg-transparent text-slate-900 text-xs font-black outline-none cursor-pointer max-w-[145px]"></select>
                        </div>

                        <button type="button" id="wb-live-broadcast-btn" onclick="toggleWbLiveBroadcast()" class="bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-black px-3 py-1.5 rounded-xl cursor-pointer transition flex items-center gap-1.5 shadow-xs">
                            <span id="wb-live-dot" class="w-2 h-2 rounded-full bg-white"></span>
                            <span id="wb-live-btn-text">📡 بث حي للطالب</span>
                        </button>
                        <button type="button" id="wb-allow-student-draw-btn" onclick="toggleStudentCoDrawPermission()" class="hidden bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-[10px] font-black px-2.5 py-1.5 rounded-xl cursor-pointer">
                            ✋ قلم الطالب: مغلق
                        </button>
                    </div>

                    <div class="flex items-center gap-1.5">
                        <button type="button" onclick="attachWhiteboardToStudentReport()" class="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black px-3 py-1.5 rounded-xl cursor-pointer transition shadow-xs flex items-center gap-1">
                            <span>📝</span> <span>إرفاق بالتقرير</span>
                        </button>
                        <button type="button" onclick="publishWhiteboardToCourse()" class="bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black px-3 py-1.5 rounded-xl cursor-pointer transition shadow-xs flex items-center gap-1">
                            <span>🎓</span> <span>نشر بالدورة</span>
                        </button>
                        <button type="button" onclick="sendWhiteboardDirectWhatsApp()" class="bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-black px-2.5 py-1.5 rounded-xl cursor-pointer transition shadow-xs" title="إرسال لواتساب الطالب">📲</button>
                        <button type="button" onclick="downloadWhiteboardImage()" class="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-black w-8 h-8 rounded-xl cursor-pointer" title="تنزيل كصورة PNG">📥</button>
                        <button type="button" onclick="toggleWhiteboardFullscreen()" class="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-black w-8 h-8 rounded-xl cursor-pointer" title="ملء الشاشة">⛶</button>
                        <button type="button" onclick="closeRoyalWhiteboard()" class="bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 text-xs font-black w-8 h-8 rounded-xl cursor-pointer transition">✕</button>
                    </div>
                </div>

                <div id="mswb-viewport" class="flex-1 relative overflow-hidden cursor-crosshair select-none mswb-bg-dots" style="touch-action: none;">
                    <div id="mswb-stage" class="origin-top-left relative" style="width:${BOARD_W}px; height:${BOARD_H}px;">
                        <div id="mswb-objects-layer" class="absolute inset-0 pointer-events-none"></div>
                        <canvas id="mswb-ink-canvas" width="${BOARD_W}" height="${BOARD_H}" class="absolute inset-0 pointer-events-none z-20"></canvas>
                        <canvas id="mswb-temp-canvas" width="${BOARD_W}" height="${BOARD_H}" class="absolute inset-0 pointer-events-none z-30"></canvas>

                        <div id="mswb-ruler-widget" onpointerdown="event.stopPropagation()" class="hidden flex items-center justify-between px-6 select-none">
                            <span class="text-[11px] font-black text-slate-600 bg-white/80 px-2 py-0.5 rounded">📏 مسطرة التجويد</span>
                            <div class="flex items-center gap-2">
                                <button type="button" onclick="rotateMswbRuler(-15)" class="bg-slate-800 text-white text-[10px] font-black px-2 py-1 rounded cursor-pointer">↺ -15°</button>
                                <span id="mswb-ruler-angle-lbl" class="text-xs font-mono font-black text-blue-700 bg-white px-2 py-0.5 rounded border">0°</span>
                                <button type="button" onclick="rotateMswbRuler(15)" class="bg-slate-800 text-white text-[10px] font-black px-2 py-1 rounded cursor-pointer">↻ +15°</button>
                                <button type="button" onclick="rotateMswbRuler(0, true)" class="bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-1 rounded cursor-pointer">0°</button>
                            </div>
                            <span class="text-[10px] text-slate-700 font-bold">ارسم بالقلم بمحاذاة الحافة</span>
                        </div>
                    </div>

                    <div onpointerdown="event.stopPropagation()" class="absolute top-4 right-4 z-40 flex flex-col gap-2">
                        <div class="mswb-dock p-2 rounded-2xl flex flex-col gap-1.5 border border-slate-200/80">
                            <button type="button" onclick="toggleMswbSidePanel('notes')" class="w-11 h-11 rounded-xl hover:bg-amber-50 text-slate-700 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition"><span class="text-lg">🟨</span><span class="text-[9px] font-black">ملاحظة</span></button>
                            <button type="button" onclick="toggleMswbSidePanel('quran')" class="w-11 h-11 rounded-xl hover:bg-emerald-50 text-emerald-800 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition"><span class="text-lg">📖</span><span class="text-[9px] font-black">آية</span></button>
                            <button type="button" onclick="addFloatingTextBox()" class="w-11 h-11 rounded-xl hover:bg-blue-50 text-slate-700 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition"><span class="text-lg font-black">T</span><span class="text-[9px] font-black">نص حر</span></button>
                            <button type="button" onclick="toggleMswbSidePanel('templates')" class="w-11 h-11 rounded-xl hover:bg-purple-50 text-purple-800 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition"><span class="text-lg">🗺️</span><span class="text-[9px] font-black">قوالب</span></button>
                            <button type="button" onclick="toggleMswbSidePanel('stickers')" class="w-11 h-11 rounded-xl hover:bg-rose-50 text-rose-700 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition"><span class="text-lg">⭐</span><span class="text-[9px] font-black">ملصقات</span></button>
                            <label class="w-11 h-11 rounded-xl hover:bg-slate-100 text-slate-700 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition"><span class="text-lg">🖼️</span><span class="text-[9px] font-black">صورة</span><input type="file" accept="image/*" onchange="insertImageCardOntoBoard(event)" class="hidden"></label>
                        </div>
                    </div>

                    <div id="mswb-side-drawer" onpointerdown="event.stopPropagation()" class="hidden absolute top-4 right-20 z-40 w-72 mswb-dock rounded-3xl p-4 border border-slate-200 shadow-2xl"></div>

                    <div onpointerdown="event.stopPropagation()" class="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 mswb-dock px-4 py-2 rounded-3xl flex items-center gap-1.5 sm:gap-2 border border-slate-300">
                        <button type="button" onclick="selectMswbTool('select')" id="mswb-tool-select" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer"><span class="text-base">👆</span><span class="text-[8px] font-black text-slate-600">تحديد</span></button>
                        <button type="button" onclick="selectMswbTool('hand')" id="mswb-tool-hand" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer"><span class="text-base">✋</span><span class="text-[8px] font-black text-slate-600">تحريك</span></button>
                        <div class="w-px h-8 bg-slate-200 mx-0.5"></div>
                        <button type="button" onclick="selectMswbTool('pen1', '#0f172a', 4)" id="mswb-tool-pen1" class="mswb-pen-item active w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer"><div class="w-3 h-7 rounded-t-full bg-slate-900 border-b-4 border-slate-400"></div><span class="text-[8px] font-black text-slate-700 mt-0.5">أسود</span></button>
                        <button type="button" onclick="selectMswbTool('pen2', '#e11d48', 4)" id="mswb-tool-pen2" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer"><div class="w-3 h-7 rounded-t-full bg-rose-600 border-b-4 border-rose-200"></div><span class="text-[8px] font-black text-rose-700 mt-0.5">أحمر</span></button>
                        <button type="button" onclick="selectMswbTool('pen3', '#2563eb', 4)" id="mswb-tool-pen3" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer"><div class="w-3 h-7 rounded-t-full bg-blue-600 border-b-4 border-blue-200"></div><span class="text-[8px] font-black text-blue-700 mt-0.5">أزرق</span></button>
                        <button type="button" onclick="selectMswbTool('pen4', '#047857', 4)" id="mswb-tool-pen4" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer"><div class="w-3 h-7 rounded-t-full bg-emerald-700 border-b-4 border-emerald-200"></div><span class="text-[8px] font-black text-emerald-800 mt-0.5">أخضر</span></button>
                        <button type="button" onclick="selectMswbTool('calligraphy', '#0B3B24', 6)" id="mswb-tool-calligraphy" class="mswb-pen-item w-11 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer"><span class="text-base">✒️</span><span class="text-[8px] font-black text-amber-800">خطاط</span></button>
                        <button type="button" onclick="selectMswbTool('highlighter', '#facc15', 22)" id="mswb-tool-highlighter" class="mswb-pen-item w-11 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer"><div class="w-4 h-7 rounded-t-md bg-yellow-400 border-b-4 border-amber-500"></div><span class="text-[8px] font-black text-amber-700 mt-0.5">تظليل</span></button>
                        <button type="button" onclick="selectMswbTool('eraser')" id="mswb-tool-eraser" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer"><span class="text-base">🧽</span><span class="text-[8px] font-black text-slate-600">ممحاة</span></button>
                        <button type="button" onclick="toggleMswbRuler()" id="mswb-tool-ruler" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer"><span class="text-base">📏</span><span class="text-[8px] font-black text-slate-600">مسطرة</span></button>
                        <button type="button" onclick="selectMswbTool('arrow', currentColor, 4)" id="mswb-tool-arrow" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer"><span class="text-sm font-black">↗️</span><span class="text-[8px] font-black text-slate-600">سهم</span></button>
                        <button type="button" onclick="selectMswbTool('laser')" id="mswb-tool-laser" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer"><span class="text-base">🔴</span><span class="text-[8px] font-black text-rose-600">ليزر</span></button>
                        <div class="w-px h-8 bg-slate-200 mx-0.5"></div>
                        <div class="flex items-center gap-1.5 px-1">
                            <input type="color" id="mswb-color-picker" value="#0f172a" onchange="setMswbCustomColor(this.value)" class="w-7 h-7 rounded-full cursor-pointer border-0 bg-transparent">
                            <input type="range" id="mswb-size-range" min="2" max="24" value="4" oninput="setMswbCustomSize(this.value)" class="w-16 accent-blue-600 cursor-pointer">
                        </div>
                        <div class="w-px h-8 bg-slate-200 mx-0.5"></div>
                        <button type="button" onclick="mswbUndo()" class="w-9 h-10 rounded-xl hover:bg-slate-100 text-slate-700 font-black text-sm cursor-pointer" title="تراجع">↩️</button>
                        <button type="button" onclick="mswbRedo()" class="w-9 h-10 rounded-xl hover:bg-slate-100 text-slate-700 font-black text-sm cursor-pointer" title="إعادة">↪️</button>
                        <button type="button" onclick="mswbClearAll()" class="w-9 h-10 rounded-xl hover:bg-rose-50 text-rose-600 font-black text-sm cursor-pointer" title="مسح السبورة">🗑️</button>
                    </div>

                    <div onpointerdown="event.stopPropagation()" class="absolute bottom-4 left-4 z-40 mswb-dock px-3 py-1.5 rounded-2xl flex items-center gap-2 border border-slate-200 text-xs font-black text-slate-700">
                        <button type="button" onclick="changeMswbZoom(-0.15)" class="w-6 h-6 rounded-lg hover:bg-slate-100 cursor-pointer">−</button>
                        <span id="mswb-zoom-label" onclick="resetMswbView()" class="font-mono text-[11px] cursor-pointer px-1">100%</span>
                        <button type="button" onclick="changeMswbZoom(0.15)" class="w-6 h-6 rounded-lg hover:bg-slate-100 cursor-pointer">+</button>
                    </div>
                </div>
            </div>
        </div>`;

        document.body.insertAdjacentHTML('beforeend', html);
        initMswbCoreEvents();
    }

    window.setMswbCustomColor = function(val) { currentColor = val; };
    window.setMswbCustomSize = function(val) { currentSize = parseInt(val, 10) || 4; };

    window.openQuickCommandPalette = function() {
        const modal = document.getElementById('quick-command-modal');
        const input = document.getElementById('quick-cmd-input');
        if (!modal || !input) return;
        modal.classList.remove('hidden');
        input.value = '';
        window.renderQuickCommandResults('');
        setTimeout(() => input.focus(), 50);
    };

    window.renderQuickCommandResults = function(query) {
        const container = document.getElementById('quick-cmd-results');
        if (!container) return;
        const q = String(query || '').trim().toLowerCase();
        const list = (window.dbStudents || dbStudents || []).filter(s => !q || String(s.name || '').toLowerCase().includes(q));

        container.innerHTML = list.slice(0, 8).map(s => {
            const safeName = (s.name || '').replace(/'/g, "\\'");
            return `
                <div class="py-2.5 px-2 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50 rounded-xl transition">
                    <div class="flex items-center gap-2.5">
                        <img src="${safeUrl(s.avatar_url || 'https://ui-avatars.com/api/?name='+encodeURIComponent(s.name), '#', true)}" class="w-9 h-9 rounded-xl border">
                        <div>
                            <h5 class="font-black text-xs text-slate-900">${s.name}</h5>
                            <span class="text-[10px] font-bold text-slate-600">${s.subject || 'القرآن الكريم'}</span>
                        </div>
                    </div>
                    <div class="flex flex-wrap items-center gap-1.5">
                        <button type="button" onclick="document.getElementById('quick-command-modal').classList.add('hidden'); quickMarkPresentAndOpenReport('${s.id}');" class="bg-emerald-600 text-white text-[10px] font-black px-2.5 py-1.5 rounded-lg cursor-pointer">✅ تحضير وتقرير</button>
                        <button type="button" onclick="document.getElementById('quick-command-modal').classList.add('hidden'); openMushafAssessment('${s.id}', 1);" class="bg-amber-500 text-slate-950 text-[10px] font-black px-2.5 py-1.5 rounded-lg cursor-pointer">📖 المصحف</button>
                        <button type="button" onclick="document.getElementById('quick-command-modal').classList.add('hidden'); awardStudentStars('${s.id}', '${safeName}');" class="bg-purple-100 text-purple-900 text-[10px] font-black px-2.5 py-1.5 rounded-lg cursor-pointer">⭐ نجوم</button>
                    </div>
                </div>`;
        }).join('') || `<p class="text-center py-6 text-xs text-slate-600 font-bold">لا يوجد طالب مطابق للبحث.</p>`;
    };

    function initMswbCoreEvents() {
        viewportEl = document.getElementById('mswb-viewport');
        stageEl = document.getElementById('mswb-stage');
        objectsLayer = document.getElementById('mswb-objects-layer');
        inkCanvas = document.getElementById('mswb-ink-canvas');
        tempCanvas = document.getElementById('mswb-temp-canvas');
        if (!inkCanvas || !tempCanvas) return;

        inkCtx = inkCanvas.getContext('2d', { desynchronized: true });
        tempCtx = tempCanvas.getContext('2d', { desynchronized: true });

        const slide = slides[currentSlideIdx];
        if (slide && slide.undoStack.length === 0) {
            slide.undoStack.push(inkCanvas.toDataURL('image/png'));
        }

        initRulerDrag();

        const getBoardCoordsFast = (clientX, clientY) => {
            if (!cachedStageRect) cachedStageRect = stageEl.getBoundingClientRect();
            let x = (clientX - cachedStageRect.left) / zoom;
            let y = (clientY - cachedStageRect.top) / zoom;

            if (rulerVisible && ['pen1', 'pen2', 'pen3', 'pen4', 'calligraphy', 'highlighter'].includes(currentTool)) {
                const snapped = snapPointToRulerIfClose(x, y);
                if (snapped) { x = snapped.x; y = snapped.y; }
            }
            return { x, y };
        };

        viewportEl.addEventListener('pointerdown', (e) => {
            if (
                e.target.closest('.mswb-dock') ||
                e.target.closest('#mswb-side-drawer') ||
                e.target.closest('#mswb-ruler-widget') ||
                e.target.closest('.mswb-card-controls') ||
                e.target.closest('.mswb-card-handle') ||
                e.target.closest('button') ||
                e.target.closest('input') ||
                e.target.closest('select') ||
                e.target.closest('label')
            ) {
                return;
            }
            if (currentTool === 'select') return;

            cachedStageRect = stageEl.getBoundingClientRect();

            if (currentTool === 'hand' || spacePressed || e.button === 1) {
                isPanning = true;
                panStartX = e.clientX - panX;
                panStartY = e.clientY - panY;
                viewportEl.style.cursor = 'grabbing';
                return;
            }

            if (e.button !== 0) return;
            try { viewportEl.setPointerCapture(e.pointerId); } catch (err) {}

            const pt = getBoardCoordsFast(e.clientX, e.clientY);

            if (currentTool === 'laser') {
                isDrawing = true;
                addLaserPoint(pt.x, pt.y);
                return;
            }

            isDrawing = true;
            points = [pt];
            shapeStart = pt;
        });

        viewportEl.addEventListener('pointermove', (e) => {
            if (isPanning) {
                panX = e.clientX - panStartX;
                panY = e.clientY - panStartY;
                applyStageTransform();
                return;
            }
            if (!isDrawing) return;

            const pt = getBoardCoordsFast(e.clientX, e.clientY);

            if (currentTool === 'laser') {
                addLaserPoint(pt.x, pt.y);
                emitLiveLaser(pt.x, pt.y);
                return;
            }

            if (currentTool === 'arrow') {
                points[1] = pt;
                tempCtx.clearRect(0, 0, BOARD_W, BOARD_H);
                drawArrowOnCtx(tempCtx, shapeStart.x, shapeStart.y, pt.x, pt.y, currentColor, currentSize);
                return;
            }

            points.push(pt);
            const len = points.length;

            inkCtx.save();
            if (currentTool === 'eraser') {
                inkCtx.globalCompositeOperation = 'destination-out';
                inkCtx.lineWidth = currentSize * 7;
                inkCtx.lineCap = 'round';
                inkCtx.lineJoin = 'round';
                if (len >= 2) {
                    inkCtx.beginPath();
                    inkCtx.moveTo(points[len - 2].x, points[len - 2].y);
                    inkCtx.lineTo(pt.x, pt.y);
                    inkCtx.stroke();
                }
            } else if (currentTool === 'calligraphy') {
                inkCtx.strokeStyle = currentColor;
                const prev = points[len - 2] || pt;
                const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
                const steps = Math.min(12, Math.max(1, Math.ceil(dist / 3)));
                const nib = currentSize * 2.4, angle = -Math.PI / 5;
                const dx = Math.cos(angle) * nib, dy = Math.sin(angle) * nib;
                inkCtx.beginPath();
                for (let i = 0; i <= steps; i++) {
                    const t = i / steps;
                    const cx = prev.x + (pt.x - prev.x) * t, cy = prev.y + (pt.y - prev.y) * t;
                    inkCtx.moveTo(cx - dx / 2, cy - dy / 2);
                    inkCtx.lineTo(cx + dx / 2, cy + dy / 2);
                }
                inkCtx.lineWidth = 3.2;
                inkCtx.stroke();
            } else if (currentTool === 'highlighter') {
                inkCtx.globalAlpha = 0.08;
                inkCtx.strokeStyle = currentColor;
                inkCtx.lineWidth = currentSize * 1.4;
                inkCtx.lineCap = 'square';
                if (len >= 2) {
                    inkCtx.beginPath();
                    inkCtx.moveTo(points[len - 2].x, points[len - 2].y);
                    inkCtx.lineTo(pt.x, pt.y);
                    inkCtx.stroke();
                }
            } else {
                inkCtx.strokeStyle = currentColor;
                inkCtx.lineWidth = currentSize;
                inkCtx.lineCap = 'round';
                inkCtx.lineJoin = 'round';
                inkCtx.beginPath();
                if (len < 3) {
                    inkCtx.moveTo(points[0].x, points[0].y);
                    inkCtx.lineTo(pt.x, pt.y);
                } else {
                    const p1 = points[len - 3], p2 = points[len - 2];
                    const mid1 = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
                    const mid2 = { x: (p2.x + pt.x) / 2, y: (p2.y + pt.y) / 2 };
                    inkCtx.moveTo(mid1.x, mid1.y);
                    inkCtx.quadraticCurveTo(p2.x, p2.y, mid2.x, mid2.y);
                }
                inkCtx.stroke();
            }
            inkCtx.restore();

            if (len >= 2) emitLiveStroke(points[len - 2], pt);
        });

        const finishPointer = () => {
            if (isPanning) {
                isPanning = false;
                cachedStageRect = stageEl.getBoundingClientRect();
                viewportEl.style.cursor = currentTool === 'hand' ? 'grab' : 'crosshair';
                return;
            }
            if (!isDrawing) return;
            isDrawing = false;

            if (currentTool === 'arrow' && points.length > 0) {
                tempCtx.clearRect(0, 0, BOARD_W, BOARD_H);
                const lastPt = points[points.length - 1] || shapeStart;
                drawArrowOnCtx(inkCtx, shapeStart.x, shapeStart.y, lastPt.x, lastPt.y, currentColor, currentSize);
            }
            points = [];
            if (currentTool !== 'laser') saveMswbUndoStateAsync();
        };

        viewportEl.addEventListener('pointerup', finishPointer);
        viewportEl.addEventListener('pointercancel', finishPointer);

        viewportEl.addEventListener('wheel', (e) => {
            e.preventDefault();
            if (e.ctrlKey || e.metaKey) window.changeMswbZoom(e.deltaY < 0 ? 0.1 : -0.1);
            else { panX -= e.deltaX; panY -= e.deltaY; applyStageTransform(); }
        }, { passive: false });
    }

    function drawArrowOnCtx(ctx, x1, y1, x2, y2, color, width) {
        const head = Math.max(14, width * 3.5), angle = Math.atan2(y2 - y1, x2 - x1);
        ctx.save();
        ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
        ctx.closePath(); ctx.fill(); ctx.restore();
    }

    window.toggleMswbRuler = function() {
        rulerVisible = !rulerVisible;
        document.getElementById('mswb-ruler-widget')?.classList.toggle('hidden', !rulerVisible);
        document.getElementById('mswb-tool-ruler')?.classList.toggle('active', rulerVisible);
    };

    window.rotateMswbRuler = function(delta, reset = false) {
        rulerAngle = reset ? 0 : (rulerAngle + delta) % 360;
        const r = document.getElementById('mswb-ruler-widget');
        const lbl = document.getElementById('mswb-ruler-angle-lbl');
        if (r) r.style.transform = `rotate(${rulerAngle}deg)`;
        if (lbl) lbl.innerText = `${rulerAngle}°`;
    };

    function initRulerDrag() {
        const ruler = document.getElementById('mswb-ruler-widget');
        if (!ruler) return;
        let draggingRuler = false, rx = 0, ry = 0;
        ruler.addEventListener('pointerdown', (e) => {
            if (e.target.tagName === 'BUTTON') return;
            e.stopPropagation();
            draggingRuler = true;
            rx = e.clientX / zoom - rulerX;
            ry = e.clientY / zoom - rulerY;
            try { ruler.setPointerCapture(e.pointerId); } catch (err) {}
        });
        ruler.addEventListener('pointermove', (e) => {
            if (!draggingRuler) return;
            rulerX = e.clientX / zoom - rx;
            rulerY = e.clientY / zoom - ry;
            ruler.style.left = `${rulerX}px`;
            ruler.style.top = `${rulerY}px`;
        });
        ruler.addEventListener('pointerup', () => { draggingRuler = false; });
    }

    function snapPointToRulerIfClose(px, py) {
        const cx = rulerX + 280, cy = rulerY + 37, rad = (rulerAngle * Math.PI) / 180;
        const dx = px - cx, dy = py - cy;
        const localX = dx * Math.cos(-rad) - dy * Math.sin(-rad);
        const localY = dx * Math.sin(-rad) + dy * Math.cos(-rad);
        if (Math.abs(localX) <= 300 && Math.abs(localY + 39) <= 26) {
            const snappedLocalY = -39;
            return {
                x: cx + localX * Math.cos(rad) - snappedLocalY * Math.sin(rad),
                y: cy + localX * Math.sin(rad) + snappedLocalY * Math.cos(rad)
            };
        }
        return null;
    }

   window.toggleMswbSidePanel = function(panelType) {
        const drawer = document.getElementById('mswb-side-drawer');
        if (!drawer) return;
        if (!drawer.classList.contains('hidden') && drawer.dataset.activePanel === panelType) {
            drawer.classList.add('hidden');
            return;
        }
        drawer.dataset.activePanel = panelType;
        drawer.classList.remove('hidden');

        if (panelType === 'notes') {
            drawer.innerHTML = `
                <div class="flex justify-between items-center mb-3 pb-2 border-b"><h4 class="text-xs font-black text-slate-800">🟨 إضافة ملاحظة لاصقة</h4><button type="button" onclick="document.getElementById('mswb-side-drawer').classList.add('hidden')" class="text-xs text-slate-600 cursor-pointer">✕</button></div>
                <div class="grid grid-cols-3 gap-2.5">
                    <button type="button" onclick="addStickyNoteCard('#fef08a', '#854d0e')" class="h-16 rounded-2xl bg-[#fef08a] border border-yellow-400 font-black text-xs text-yellow-900 cursor-pointer">أصفر</button>
                    <button type="button" onclick="addStickyNoteCard('#bbf7d0', '#166534')" class="h-16 rounded-2xl bg-[#bbf7d0] border border-emerald-400 font-black text-xs text-emerald-900 cursor-pointer">أخضر</button>
                    <button type="button" onclick="addStickyNoteCard('#bfdbfe', '#1e40af')" class="h-16 rounded-2xl bg-[#bfdbfe] border border-blue-400 font-black text-xs text-blue-900 cursor-pointer">أزرق</button>
                    <button type="button" onclick="addStickyNoteCard('#fecdd3', '#9f1239')" class="h-16 rounded-2xl bg-[#fecdd3] border border-rose-400 font-black text-xs text-rose-900 cursor-pointer">وردي</button>
                    <button type="button" onclick="addStickyNoteCard('#e9d5ff', '#5b21b6')" class="h-16 rounded-2xl bg-[#e9d5ff] border border-purple-400 font-black text-xs text-purple-900 cursor-pointer">بنفسجي</button>
                    <button type="button" onclick="addStickyNoteCard('#fed7aa', '#9a3412')" class="h-16 rounded-2xl bg-[#fed7aa] border border-orange-400 font-black text-xs text-orange-900 cursor-pointer">برتقالي</button>
                </div>`;
        } else if (panelType === 'quran') {
            const surahOpts = (window.quranSurahs || quranSurahs || []).map(s => `<option value="${s.id}">${s.id}. ${s.ar}</option>`).join('');
            drawer.innerHTML = `
                <div class="flex justify-between items-center mb-3 pb-2 border-b"><h4 class="text-xs font-black text-emerald-900">📖 إدراج بطاقة آية قرآنية</h4><button type="button" onclick="document.getElementById('mswb-side-drawer').classList.add('hidden')" class="text-xs text-slate-600 cursor-pointer">✕</button></div>
                <div class="space-y-3 text-xs">
                    <select id="mswb-surah-picker" class="w-full p-2.5 rounded-xl border font-black bg-slate-50">${surahOpts}</select>
                    <div class="grid grid-cols-2 gap-2">
                        <input type="number" id="mswb-ayah-from" value="1" min="1" class="w-full p-2 rounded-xl border font-mono font-black text-center">
                        <input type="number" id="mswb-ayah-to" value="1" min="1" class="w-full p-2 rounded-xl border font-mono font-black text-center">
                    </div>
                    <button type="button" onclick="insertDraggableAyahCard()" class="w-full bg-emerald-600 text-white font-black py-2.5 rounded-xl cursor-pointer">✨ إضافة الآية للسبورة</button>
                </div>`;
        } else if (panelType === 'templates') {
            drawer.innerHTML = `
                <div class="flex justify-between items-center mb-3 pb-2 border-b"><h4 class="text-xs font-black text-purple-900">🗺️ القوالب والخلفيات</h4><button type="button" onclick="document.getElementById('mswb-side-drawer').classList.add('hidden')" class="text-xs text-slate-600 cursor-pointer">✕</button></div>
                <div class="space-y-2 text-xs">
                    <div class="grid grid-cols-2 gap-1.5">
                        <button type="button" onclick="setMswbBackground('mswb-bg-dots')" class="p-2 rounded-xl border font-bold cursor-pointer">⚪ شبكة نقاط</button>
                        <button type="button" onclick="setMswbBackground('mswb-bg-grid')" class="p-2 rounded-xl border font-bold cursor-pointer">⊞ تربيعات</button>
                        <button type="button" onclick="setMswbBackground('mswb-bg-lines')" class="p-2 rounded-xl border font-bold cursor-pointer">📏 سطور</button>
                        <button type="button" onclick="setMswbBackground('mswb-bg-mushaf')" class="p-2 rounded-xl border font-bold bg-[#FCF6E3] cursor-pointer">📜 ورق مصحف</button>
                        <button type="button" onclick="setMswbBackground('mswb-bg-dark')" class="col-span-2 p-2 rounded-xl border font-bold bg-slate-900 text-amber-300 cursor-pointer">🌙 السبورة الداكنة</button>
                    </div>
                    <button type="button" onclick="insertTemplateBoardCard('makharij')" class="w-full p-2.5 rounded-xl bg-emerald-50 text-emerald-900 border font-black text-right cursor-pointer">🗣️ خريطة مخارج الحروف الخمسة</button>
                    <button type="button" onclick="insertTemplateBoardCard('noon')" class="w-full p-2.5 rounded-xl bg-blue-50 text-blue-900 border font-black text-right cursor-pointer">🌿 شجرة أحكام النون الساكنة</button>
                    <button type="button" onclick="insertTemplateBoardCard('mudood')" class="w-full p-2.5 rounded-xl bg-amber-50 text-amber-900 border font-black text-right cursor-pointer">〰️ جدول أقسام المدود ومقاديرها</button>
                </div>`;
        } else if (panelType === 'stickers') {
            const stickers = ['🌟 ممتاز بارك الله فيك', '👑 تلاوة متقنة', '✅ أحسنت الضبط', '🎯 انتبه للغنة حركتين', '🔴 انتبه لمقدار المد', '💎 حفظ متين'];
            drawer.innerHTML = `
                <div class="flex justify-between items-center mb-3 pb-2 border-b"><h4 class="text-xs font-black text-rose-900">⭐ ملصقات تشجيعية</h4><button type="button" onclick="document.getElementById('mswb-side-drawer').classList.add('hidden')" class="text-xs text-slate-600 cursor-pointer">✕</button></div>
                <div class="grid grid-cols-1 gap-1.5">${stickers.map(st => `<button type="button" onclick="addStickerBadgeCard('${st}')" class="p-2 rounded-xl bg-slate-50 hover:bg-amber-50 border text-xs font-black text-slate-800 cursor-pointer text-right">${st}</button>`).join('')}</div>`;
        }
    };

    window.addStickyNoteCard = function(bgColor = '#fef08a', textColor = '#854d0e', defaultText = 'اكتب ملاحظتك أو القاعدة هنا...') {
        document.getElementById('mswb-side-drawer')?.classList.add('hidden');
        const card = document.createElement('div');
        card.className = 'mswb-floating-card pointer-events-auto rounded-2xl p-4 w-64 min-h-[170px] flex flex-col justify-between';
        card.style.backgroundColor = bgColor;
        card.style.color = textColor;
        card.style.left = `${Math.round((-panX + 260) / zoom)}px`;
        card.style.top = `${Math.round((-panY + 140) / zoom)}px`;
        card.innerHTML = `
            <div class="mswb-card-handle flex items-center justify-between border-b border-black/10 pb-1.5 mb-2 text-[10px] font-black opacity-75">
                <span>📌 ملاحظة لاصقة (اسحب من هنا)</span>
                <button type="button" onclick="this.closest('.mswb-floating-card').remove()" class="mswb-card-controls w-5 h-5 rounded-full hover:bg-black/10 flex items-center justify-center cursor-pointer">✕</button>
            </div>
            <div contenteditable="true" onpointerdown="event.stopPropagation()" class="mswb-card-text flex-1 font-black text-sm leading-relaxed outline-none" style="color:${textColor};">${defaultText}</div>`;
        objectsLayer.appendChild(card);
        makeCardDraggable(card);
    };

    window.insertDraggableAyahCard = async function() {
        const sId = parseInt(document.getElementById('mswb-surah-picker')?.value || '1', 10);
        const aFrom = parseInt(document.getElementById('mswb-ayah-from')?.value || '1', 10);
        const aTo = Math.max(aFrom, parseInt(document.getElementById('mswb-ayah-to')?.value || aFrom, 10));
        document.getElementById('mswb-side-drawer')?.classList.add('hidden');

        showToast('⏳ جاري استدعاء الآيات الكريمة بالرسم العثماني...', 'info');
        try {
            let fullText = '', surahName = '';
            for (let a = aFrom; a <= Math.min(aTo, aFrom + 5); a++) {
                const res = await fetch(`https://api.alquran.cloud/v1/ayah/${sId}:${a}/quran-uthmani`);
                const json = await res.json();
                if (json.data?.text) {
                    fullText += `${json.data.text} ﴿${a.toLocaleString('ar-EG')}﴾ `;
                    surahName = json.data.surah?.name || '';
                }
            }
            const card = document.createElement('div');
            card.className = 'mswb-floating-card pointer-events-auto rounded-3xl p-6 w-[680px] max-w-[85vw] bg-[#FCF6E3] border-[3px] border-[#C59B27]';
            card.style.left = `${Math.round((-panX + 180) / zoom)}px`;
            card.style.top = `${Math.round((-panY + 110) / zoom)}px`;
            card.innerHTML = `
                <div class="mswb-card-handle flex items-center justify-between border-b border-[#C59B27]/40 pb-2 mb-3 text-xs font-black text-[#0B3B24]">
                    <span>📖 ${surahName} — (اسحب من هذا الشريط لتحريك البطاقة، أو ارسم فوق الآية مباشرة)</span>
                    <button type="button" onclick="this.closest('.mswb-floating-card').remove()" class="mswb-card-controls w-6 h-6 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer">✕</button>
                </div>
                <div contenteditable="true" onpointerdown="event.stopPropagation()" class="mswb-card-text text-3xl font-black text-[#0B3B24] leading-[2.1] text-center outline-none" style="font-family:'Amiri Quran', 'Amiri', serif;">${fullText.trim()}</div>`;
            objectsLayer.appendChild(card);
            makeCardDraggable(card);
            showToast('✨ تم وضع بطاقة الآية!', 'success');
        } catch (e) { showToast('⚠️ تعذر جلب الآية.', 'warning'); }
    };

    window.addFloatingTextBox = function() {
        const card = document.createElement('div');
        card.className = 'mswb-floating-card pointer-events-auto rounded-2xl p-3.5 min-w-[260px] bg-white/95 border-2 border-blue-400';
        card.style.left = `${Math.round((-panX + 320) / zoom)}px`;
        card.style.top = `${Math.round((-panY + 200) / zoom)}px`;
        card.innerHTML = `
            <div class="mswb-card-handle flex items-center justify-between text-[10px] font-bold text-blue-600 mb-1">
                <span>🔤 مربع نص حر (اسحب من هنا)</span>
                <button type="button" onclick="this.closest('.mswb-floating-card').remove()" class="mswb-card-controls text-rose-500 font-black cursor-pointer">✕</button>
            </div>
            <div contenteditable="true" onpointerdown="event.stopPropagation()" class="mswb-card-text text-xl font-black text-slate-900 outline-none">اكتب الشرح هنا...</div>`;
        objectsLayer.appendChild(card);
        makeCardDraggable(card);
    };

    window.insertTemplateBoardCard = function(type) {
        document.getElementById('mswb-side-drawer')?.classList.add('hidden');
        const card = document.createElement('div');
        card.className = 'mswb-floating-card pointer-events-auto rounded-3xl p-5 w-[740px] bg-white border-2 border-emerald-600';
        card.style.left = `${Math.round((-panX + 140) / zoom)}px`;
        card.style.top = `${Math.round((-panY + 90) / zoom)}px`;

        let title = '', bodyText = '';
        if (type === 'makharij') {
            title = '🗺️ الخريطة الكلية لمخارج الحروف العربية الخمسة';
            bodyText = '1️⃣ الجوف: حروف المد الثلاثة (ا ، و ، ي)\n2️⃣ الحلق: أقصى (ء هـ) • وسط (ع ح) • أدنى (غ خ)\n3️⃣ اللسان: 10 مخارج لـ 18 حرفاً\n4️⃣ الشفتان: الفاء (ف) • (ب ، م ، و)\n5️⃣ الخيشوم: مخرج الغنة (نّ ، مّ)';
        } else if (type === 'noon') {
            title = '🌿 شجرة أحكام النون الساكنة والتنوين';
            bodyText = '• الإظهار الحلقي: (ء هـ ع ح غ خ)\n• الإدغام (يرملون): بغنة (ينمو) | بغير غنة (ل ، ر)\n• الإقلاب: حرف الباء (ب) ميماً مخفاة بغنة\n• الإخفاء الحقيقي: باقي الحروف الـ 15';
        } else {
            title = '〰️ جدول أقسام المدود ومقاديرها في التلاوة';
            bodyText = '• المد الطبيعي الأصلي: حركتان (2)\n• المد المتصل والمنفصل: (4 - 5 حركات من الشاطبية)\n• المد العارض للسكون: (2 أو 4 أو 6 حركات)\n• المد اللازم (الكلمي والحرفي): 6 حركات لزوماً';
        }
        card.innerHTML = `
            <div class="mswb-card-handle flex items-center justify-between border-b pb-2 mb-3 text-sm font-black text-emerald-900">
                <span>${title}</span>
                <button type="button" onclick="this.closest('.mswb-floating-card').remove()" class="mswb-card-controls w-6 h-6 rounded-full bg-rose-50 text-rose-600 cursor-pointer">✕</button>
            </div>
            <div contenteditable="true" onpointerdown="event.stopPropagation()" class="mswb-card-text text-lg font-black text-slate-800 whitespace-pre-line leading-loose outline-none">${bodyText}</div>`;
        objectsLayer.appendChild(card);
        makeCardDraggable(card);
    };

    window.addStickerBadgeCard = function(text) {
        document.getElementById('mswb-side-drawer')?.classList.add('hidden');
        const card = document.createElement('div');
        card.className = 'mswb-floating-card pointer-events-auto rounded-full px-5 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-300 border-2 border-amber-600 text-slate-950 font-black text-base';
        card.style.left = `${Math.round((-panX + 350) / zoom)}px`;
        card.style.top = `${Math.round((-panY + 180) / zoom)}px`;
        card.innerHTML = `<div class="mswb-card-handle flex items-center gap-3"><span class="mswb-card-text">${text}</span><button type="button" onclick="this.closest('.mswb-floating-card').remove()" class="mswb-card-controls text-xs text-rose-800 font-black cursor-pointer">✕</button></div>`;
        objectsLayer.appendChild(card);
        makeCardDraggable(card);
    };

    window.insertImageCardOntoBoard = function(event) {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const card = document.createElement('div');
            card.className = 'mswb-floating-card pointer-events-auto rounded-2xl p-2 bg-white border-2 border-slate-300 w-96';
            card.style.left = `${Math.round((-panX + 220) / zoom)}px`;
            card.style.top = `${Math.round((-panY + 120) / zoom)}px`;
            card.innerHTML = `
                <div class="mswb-card-handle flex justify-between items-center text-[10px] font-bold text-slate-700 pb-1">
                    <span>🖼️ صورة مرفقة (اسحب من هنا)</span>
                    <button type="button" onclick="this.closest('.mswb-floating-card').remove()" class="mswb-card-controls text-rose-600 font-black cursor-pointer">✕</button>
                </div>
                <img src="${safeUrl(ev.target.result, '#', true)}" class="w-full h-auto rounded-xl pointer-events-none">`;
            objectsLayer.appendChild(card);
            makeCardDraggable(card);
        };
        reader.readAsDataURL(file);
    };

    function makeCardDraggable(card) {
        const handle = card.querySelector('.mswb-card-handle') || card;
        let dragging = false, startCx = 0, startCy = 0, initialLeft = 0, initialTop = 0;

        handle.addEventListener('pointerdown', (e) => {
            if (e.target.closest('.mswb-card-controls')) return;
            e.stopPropagation();
            document.querySelectorAll('.mswb-floating-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            dragging = true;
            startCx = e.clientX; startCy = e.clientY;
            initialLeft = parseFloat(card.style.left) || 0;
            initialTop = parseFloat(card.style.top) || 0;
            try { handle.setPointerCapture(e.pointerId); } catch (err) {}
        });

        handle.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            card.style.left = `${initialLeft + (e.clientX - startCx) / zoom}px`;
            card.style.top = `${initialTop + (e.clientY - startCy) / zoom}px`;
        });

        handle.addEventListener('pointerup', () => {
            if (dragging) {
                dragging = false;
                if (isLiveBroadcasting) setTimeout(() => window.broadcastFullBoardKeyframe(), 150);
            }
        });
    }

    window.selectMswbTool = function(tool, color, size) {
        currentTool = tool;
        if (color) {
            currentColor = color;
            const p = document.getElementById('mswb-color-picker');
            if (p) p.value = color;
        }
        if (size) {
            currentSize = size;
            const r = document.getElementById('mswb-size-range');
            if (r) r.value = size;
        }
        document.querySelectorAll('#tajweed-whiteboard-modal .mswb-pen-item').forEach(b => b.classList.remove('active'));
        document.getElementById(`mswb-tool-${tool}`)?.classList.add('active');
        if (viewportEl) viewportEl.style.cursor = tool === 'hand' ? 'grab' : (tool === 'select' ? 'default' : 'crosshair');
    };

    window.setMswbBackground = function(bgClass) {
        currentBgClass = bgClass;
        applyStageTransform();
        document.getElementById('mswb-side-drawer')?.classList.add('hidden');
        if (isLiveBroadcasting) setTimeout(() => window.broadcastFullBoardKeyframe(), 100);
    };

    window.changeMswbZoom = function(delta) {
        zoom = Math.min(2.5, Math.max(0.4, +(zoom + delta).toFixed(2)));
        applyStageTransform();
    };

    window.resetMswbView = function() { zoom = 1; panX = 0; panY = 0; applyStageTransform(); };

    function applyStageTransform() {
        if (stageEl) stageEl.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${zoom})`;
        if (viewportEl) {
            viewportEl.className = `flex-1 relative overflow-hidden cursor-crosshair select-none ${currentBgClass}`;
            const gridSize = Math.max(12, Math.round(28 * zoom));
            viewportEl.style.backgroundPosition = `${panX}px ${panY}px`;
            viewportEl.style.backgroundSize = currentBgClass === 'mswb-bg-lines' ? `100% ${Math.round(48 * zoom)}px` : `${gridSize}px ${gridSize}px`;
        }
        cachedStageRect = stageEl ? stageEl.getBoundingClientRect() : null;
        const lbl = document.getElementById('mswb-zoom-label');
        if (lbl) lbl.innerText = `${Math.round(zoom * 100)}%`;
    }

    // حفظ غير متزامن مع Debounce (650ms) لمنع تجمد القلم أثناء كتابة الحركات والتشكيل
    function saveMswbUndoStateAsync() {
        clearTimeout(undoSaveDebounceTimer);
        undoSaveDebounceTimer = setTimeout(() => {
            const slide = slides[currentSlideIdx];
            if (!slide || !inkCanvas || isDrawing) return;

            const runSnapshot = () => {
                slide.undoStack.push(inkCanvas.toDataURL('image/png'));
                if (slide.undoStack.length > 15) slide.undoStack.shift();
                slide.redoStack = [];
                if (isLiveBroadcasting) window.broadcastFullBoardKeyframe();
            };

            if (window.requestIdleCallback) {
                window.requestIdleCallback(runSnapshot, { timeout: 1000 });
            } else {
                runSnapshot();
            }
        }, 650);
    }

    window.mswbUndo = function() {
        const slide = slides[currentSlideIdx];
        if (!slide || slide.undoStack.length <= 1) {
            if (slide && slide.undoStack.length === 1) {
                slide.redoStack.push(slide.undoStack.pop());
                inkCtx.clearRect(0, 0, BOARD_W, BOARD_H);
            }
            return;
        }
        slide.redoStack.push(slide.undoStack.pop());
        restoreInkFromDataUrl(slide.undoStack[slide.undoStack.length - 1]);
        if (isLiveBroadcasting) setTimeout(() => window.broadcastFullBoardKeyframe(), 120);
    };

    window.mswbRedo = function() {
        const slide = slides[currentSlideIdx];
        if (!slide || !slide.redoStack.length) return;
        const nextSnap = slide.redoStack.pop();
        slide.undoStack.push(nextSnap);
        restoreInkFromDataUrl(nextSnap);
        if (isLiveBroadcasting) setTimeout(() => window.broadcastFullBoardKeyframe(), 120);
    };

    window.mswbClearAll = function() {
        if (!confirm('هل تريد مسح جميع الكروت والكتابة في هذه الصفحة؟')) return;
        inkCtx.clearRect(0, 0, BOARD_W, BOARD_H);
        objectsLayer.innerHTML = '';
        saveMswbUndoStateAsync();
    };

    function restoreInkFromDataUrl(url) {
        if (!url) { inkCtx.clearRect(0, 0, BOARD_W, BOARD_H); return; }
        const img = new Image();
        img.onload = () => { inkCtx.clearRect(0, 0, BOARD_W, BOARD_H); inkCtx.drawImage(img, 0, 0); };
        img.src = url;
    }

    window.mswbAddSlide = function() {
        saveCurrentSlideState();
        inkCtx.clearRect(0, 0, BOARD_W, BOARD_H);
        objectsLayer.innerHTML = '';
        slides.push({ inkData: null, objectsHTML: '', undoStack: [inkCanvas.toDataURL('image/png')], redoStack: [] });
        currentSlideIdx = slides.length - 1;
        updateMswbSlideLabel();
    };

    window.mswbSwitchSlide = function(dir) {
        const next = currentSlideIdx + dir;
        if (next < 0 || next >= slides.length) return;
        saveCurrentSlideState();
        currentSlideIdx = next;
        const target = slides[currentSlideIdx];
        inkCtx.clearRect(0, 0, BOARD_W, BOARD_H);
        if (target.inkData) restoreInkFromDataUrl(target.inkData);
        objectsLayer.innerHTML = target.objectsHTML || '';
        objectsLayer.querySelectorAll('.mswb-floating-card').forEach(makeCardDraggable);
        updateMswbSlideLabel();
    };

    function saveCurrentSlideState() {
        if (!slides[currentSlideIdx] || !inkCanvas) return;
        slides[currentSlideIdx].inkData = inkCanvas.toDataURL('image/png');
        slides[currentSlideIdx].objectsHTML = objectsLayer.innerHTML;
    }

    function updateMswbSlideLabel() {
        const el = document.getElementById('mswb-slide-label');
        if (el) el.innerText = `صفحة ${currentSlideIdx + 1} / ${slides.length}`;
    }

    function renderFlattenedBoardToCanvas(exportWidth = 1800, exportHeight = 1125) {
        const outCanvas = document.createElement('canvas');
        outCanvas.width = exportWidth; outCanvas.height = exportHeight;
        const ctx = outCanvas.getContext('2d');

        const isDark = currentBgClass === 'mswb-bg-dark', isMushaf = currentBgClass === 'mswb-bg-mushaf';
        ctx.fillStyle = isDark ? '#0f172a' : (isMushaf ? '#FCF6E3' : '#f8fafc');
        ctx.fillRect(0, 0, exportWidth, exportHeight);

        ctx.fillStyle = isDark ? '#334155' : '#cbd5e1';
        for (let x = 25; x < exportWidth; x += 28) {
            for (let y = 25; y < exportHeight; y += 28) ctx.fillRect(x, y, 1.5, 1.5);
        }

        objectsLayer.querySelectorAll('.mswb-floating-card').forEach(card => {
            const left = parseFloat(card.style.left) || 100, top = parseFloat(card.style.top) || 100;
            const w = card.offsetWidth || 280, h = card.offsetHeight || 160;
            const cs = window.getComputedStyle(card);
            ctx.save();
            ctx.fillStyle = cs.backgroundColor || '#fef08a';
            ctx.strokeStyle = cs.borderColor || '#cbd5e1';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.roundRect(left, top, w, h, 18); ctx.fill(); ctx.stroke();

            const imgEl = card.querySelector('img');
            if (imgEl && imgEl.complete) ctx.drawImage(imgEl, left + 8, top + 28, w - 16, h - 36);

            const textEl = card.querySelector('.mswb-card-text');
            if (textEl) {
                const tcs = window.getComputedStyle(textEl);
                ctx.fillStyle = tcs.color || '#0f172a';
                ctx.font = `bold ${tcs.fontSize || '18px'} ${tcs.fontFamily || 'Tajawal'}`;
                ctx.textAlign = 'right';
                let curY = top + 55;
                (textEl.innerText || '').split('\n').forEach(line => { ctx.fillText(line, left + w - 20, curY); curY += 32; });
            }
            ctx.restore();
        });

        ctx.drawImage(inkCanvas, 0, 0, exportWidth, exportHeight, 0, 0, exportWidth, exportHeight);
        return outCanvas;
    }

    window.openTajweedWhiteboard = async function(options = {}) {
        buildHeaderToolsAndWhiteboardDOM();
        document.getElementById('tajweed-whiteboard-modal').classList.remove('hidden');
        setTimeout(applyStageTransform, 30);

        const stuSel = document.getElementById('wb-target-student');
        const studentsList = await window.getGuaranteedTeacherStudents();
        if (stuSel && studentsList.length > 0) {
            const activeStu = document.getElementById('form-student-select')?.value || studentsList[0].id;
            stuSel.innerHTML = studentsList.map(s => `<option value="${s.id}" ${String(s.id) === String(activeStu) ? 'selected' : ''}>${s.name}</option>`).join('');
        }

        const crsSel = document.getElementById('wb-target-course');
        if (crsSel) {
            try {
                const { data: coursesData } = await supabaseClient.from('academy_courses').select('*').order('created_at', { ascending: false });
                if (coursesData && coursesData.length > 0) {
                    cachedAcademyCourses = coursesData;
                    window.cachedAcademyCourses = coursesData;
                    const targetCrs = options.courseId || window.activeTeacherCourseId || coursesData[0].id;
                    crsSel.innerHTML = coursesData.map(c => `<option value="${c.id}" ${String(c.id) === String(targetCrs) ? 'selected' : ''}>🎓 ${c.title}</option>`).join('');
                } else crsSel.innerHTML = `<option value="">⚠️ لا توجد دورات منشأة بعد</option>`;
            } catch (e) {}
        }
    };

    window.closeRoyalWhiteboard = function() { document.getElementById('tajweed-whiteboard-modal')?.classList.add('hidden'); };

    window.toggleWhiteboardFullscreen = function() {
        const box = document.getElementById('wb-studio-container');
        if (!document.fullscreenElement) box?.requestFullscreen?.().catch(() => {});
        else document.exitFullscreen?.().catch(() => {});
    };

    async function uploadCompositeBoard(prefix = 'mswb') {
        const flatCanvas = renderFlattenedBoardToCanvas(1800, 1125);
        const blob = await new Promise(res => flatCanvas.toBlob(res, 'image/png', 0.92));
        const fileName = `${prefix}_${Date.now()}.png`;
        const { error } = await supabaseClient.storage.from('documents').upload(fileName, blob, { contentType: 'image/png' });
        if (error) throw error;
        return { blob, publicUrl: supabaseClient.storage.from('documents').getPublicUrl(fileName).data.publicUrl };
    }

    window.attachWhiteboardToStudentReport = async function() {
        const stuId = document.getElementById('wb-target-student')?.value;
        const studentsList = await window.getGuaranteedTeacherStudents();
        const std = studentsList.find(s => String(s.id) === String(stuId)) || studentsList[0];
        if (!std) return showToast('⚠️ اختر الطالب أولاً.', 'warning');

        showToast('⏳ جاري دمج السبورة وإرفاقها بتقرير الطالب...', 'info');
        try {
            const { publicUrl } = await uploadCompositeBoard(`wb_rep_${std.id}`);
            const noteLine = `\n🎨 [لوحة شرح السبورة التفاعلية]: ${publicUrl}`;
            ['quran-final-notes', 'arabic-notes', 'sanad-rep-notes'].forEach(id => {
                const el = document.getElementById(id);
                if (el && !el.value.includes(publicUrl)) el.value = (el.value.trim() + noteLine).trim();
            });
            window.closeRoyalWhiteboard();
            switchTab('reports');
            showToast(`✅ تم إرفاق لوحة الشرح في تقرير الطالب (${std.name})!`, 'success');
        } catch (e) { showToast('❌ ' + e.message, 'error'); }
    };

    window.publishWhiteboardToCourse = async function() {
        const crsId = document.getElementById('wb-target-course')?.value;
        const crs = (cachedAcademyCourses || []).find(c => String(c.id) === String(crsId));
        if (!crs) return showToast('⚠️ اختر الدورة من القائمة العلوية أولاً.', 'warning');

        const dateStr = new Date().toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
        const autoTitle = `🎨 ملخص سبورة المحاضرة (صفحة ${currentSlideIdx + 1}) — ${dateStr}`;

        showToast(`⏳ جاري حفظ السبورة ونشرها مباشرة في دورة (${crs.title})...`, 'info');
        try {
            const { publicUrl } = await uploadCompositeBoard(`wb_crs_${crs.id}`);
            await supabaseClient.from('course_materials').insert([{
                id: 'mat_wb_' + Date.now(), course_id: crs.id, teacher_id: currentTeacherId,
                title: autoTitle, file_type: 'image', file_url: publicUrl, created_at: new Date().toISOString()
            }]);

            const { data: enrollments } = await supabaseClient.from('course_enrollments').select('*').eq('course_id', crs.id);
            const studentsList = await window.getGuaranteedTeacherStudents();

            for (const en of (enrollments || [])) {
                const stObj = studentsList.find(s => String(s.id) === String(en.student_id));
                if (stObj) {
                    await supabaseClient.from('student_notifications').insert([{
                        student_id: stObj.id, target: stObj.name, type: 'success',
                        title: `🎨 لوحة شرح جديدة في دورة (${crs.title})`,
                        body: `نشر المعلم ملخص السبورة التفاعلية (${autoTitle}) داخل قاعة الدورة.`
                    }]);
                    await window.sendAutoWhatsAppOnAnyAction(
                        stObj,
                        `🕌 *أكاديمية صفوة الحفاظ*\n🎨 *تم نشر سبورة الشرح في دورة (${crs.title})*\n👤 *الطالب:* ${stObj.name}\n📖 *العنوان:* ${autoTitle}\n🖼️ *رابط اللوحة المباشر:* ${publicUrl}`,
                        `🕌 *Safwat Al-Huffaz Academy*\n🎨 *New Whiteboard Notes Published in (${crs.title})*\n👤 *Student:* ${stObj.name}\n🖼️ *Board Link:* ${publicUrl}`
                    );
                }
            }

            window.closeRoyalWhiteboard();
            switchTab('courses');
            await window.renderAcademyCoursesSection();
            openTeacherCourseClassroom(crs.id);
            showToast(`🎓 تم نشر لوحة الشرح في دورة (${crs.title}) بنجاح!`, 'success');
        } catch (e) { showToast('❌ ' + e.message, 'error'); }
    };

    window.sendWhiteboardDirectWhatsApp = async function() {
        const stuId = document.getElementById('wb-target-student')?.value;
        const studentsList = await window.getGuaranteedTeacherStudents();
        const std = studentsList.find(s => String(s.id) === String(stuId)) || studentsList[0];
        if (!std) return showToast('⚠️ اختر الطالب أولاً.', 'warning');

        showToast('⏳ جاري إرسال لوحة الشرح لواتساب الطالب...', 'info');
        try {
            const { publicUrl } = await uploadCompositeBoard(`wb_wa_${std.id}`);
            await window.sendAutoWhatsAppOnAnyAction(
                std,
                `🕌 *أكاديمية صفوة الحفاظ*\n🎨 *لوحة الشرح التفاعلي من السبورة*\n👤 *الطالب:* ${std.name}\n🖼️ *رابط اللوحة:* ${publicUrl}`,
                `🕌 *Safwat Al-Huffaz Academy*\n🎨 *Interactive Whiteboard Notes*\n👤 *Student:* ${std.name}\n🖼️ *Board Link:* ${publicUrl}`
            );
            showToast('✅ تم إرسال لوحة الشرح لواتساب الطالب!', 'success');
        } catch (e) { showToast('❌ ' + e.message, 'error'); }
    };

    window.downloadWhiteboardImage = function() {
        const flat = renderFlattenedBoardToCanvas(1800, 1125);
        const a = document.createElement('a');
        a.download = `Safwat_Whiteboard_${Date.now()}.png`;
        a.href = flat.toDataURL('image/png', 1.0);
        a.click();
    };

    function addLaserPoint(x, y) {
        laserTrail.push({ x, y, time: Date.now() });
        if (!laserAnimFrame) renderLaserLoop();
    }

    function renderLaserLoop() {
        if (!tempCtx) return;
        tempCtx.clearRect(0, 0, BOARD_W, BOARD_H);
        const now = Date.now();
        laserTrail = laserTrail.filter(p => now - p.time < 700);
        if (laserTrail.length > 1) {
            for (let i = 1; i < laserTrail.length; i++) {
                const p1 = laserTrail[i - 1], p2 = laserTrail[i];
                const alpha = 1 - (now - p2.time) / 700;
                tempCtx.save();
                tempCtx.beginPath();
                tempCtx.moveTo(p1.x, p1.y);
                tempCtx.lineTo(p2.x, p2.y);
                tempCtx.strokeStyle = `rgba(225, 29, 72, ${alpha})`;
                tempCtx.lineWidth = 5 * alpha + 2;
                tempCtx.lineCap = 'round';
                tempCtx.stroke();
                tempCtx.restore();
            }
            laserAnimFrame = requestAnimationFrame(renderLaserLoop);
        } else {
            laserAnimFrame = null;
        }
    }

    window.toggleWbLiveBroadcast = function() {
        const btn = document.getElementById('wb-live-broadcast-btn');
        const txt = document.getElementById('wb-live-btn-text');
        const coBtn = document.getElementById('wb-allow-student-draw-btn');

        if (!isLiveBroadcasting) {
            isLiveBroadcasting = true;
            btn.className = 'bg-rose-700 text-white text-[11px] font-black px-3 py-1.5 rounded-xl cursor-pointer flex items-center gap-1.5 ring-2 ring-rose-300';
            txt.innerText = '🔴 البث نشط (إيقاف)';
            coBtn?.classList.remove('hidden');

            wbRealtimeChannel = supabaseClient.channel('safwat_royal_wb_live', { config: { broadcast: { self: false } } });
            wbRealtimeChannel.on('broadcast', { event: 'wb_student_joined' }, () => window.broadcastFullBoardKeyframe());
            wbRealtimeChannel.on('broadcast', { event: 'wb_student_stroke' }, (msg) => {
                if (!allowStudentCoDraw || !msg.payload) return;
                const p = msg.payload;
                inkCtx.save();
                inkCtx.beginPath();
                inkCtx.moveTo(p.nx1 * BOARD_W, p.ny1 * BOARD_H);
                inkCtx.lineTo(p.nx2 * BOARD_W, p.ny2 * BOARD_H);
                inkCtx.strokeStyle = p.color || '#2563eb';
                inkCtx.lineWidth = 4;
                inkCtx.lineCap = 'round';
                inkCtx.stroke();
                inkCtx.restore();
            });
            wbRealtimeChannel.subscribe((st) => {
                if (st === 'SUBSCRIBED') {
                    wbRealtimeChannel.send({ type: 'broadcast', event: 'wb_session_started', payload: {} });
                    setTimeout(() => window.broadcastFullBoardKeyframe(), 300);
                }
            });
            showToast('📡 بدأ البث المباشر للسبورة!', 'success');
        } else {
            isLiveBroadcasting = false;
            txt.innerText = '📡 بث حي للطالب';
            coBtn?.classList.add('hidden');
            if (wbRealtimeChannel) {
                wbRealtimeChannel.send({ type: 'broadcast', event: 'wb_session_ended', payload: {} });
                supabaseClient.removeChannel(wbRealtimeChannel);
                wbRealtimeChannel = null;
            }
        }
    };

    window.toggleStudentCoDrawPermission = function() {
        allowStudentCoDraw = !allowStudentCoDraw;
        const btn = document.getElementById('wb-allow-student-draw-btn');
        if (btn) btn.innerText = allowStudentCoDraw ? '✍️ قلم الطالب: مسموح' : '✋ قلم الطالب: مغلق';
        if (wbRealtimeChannel && isLiveBroadcasting) {
            wbRealtimeChannel.send({ type: 'broadcast', event: 'wb_permission', payload: { allow_draw: allowStudentCoDraw } });
        }
    };

    function emitLiveStroke(p1, p2) {
        if (!isLiveBroadcasting || !wbRealtimeChannel) return;
        const now = Date.now();
        if (now - lastEmitTime < 35) return;
        lastEmitTime = now;
        wbRealtimeChannel.send({
            type: 'broadcast',
            event: 'wb_stroke',
            payload: {
                tool: currentTool,
                color: currentColor,
                size: currentSize,
                nx1: p1.x / BOARD_W,
                ny1: p1.y / BOARD_H,
                nx2: p2.x / BOARD_W,
                ny2: p2.y / BOARD_H
            }
        });
    }

    function emitLiveLaser(x, y) {
        if (!isLiveBroadcasting || !wbRealtimeChannel) return;
        wbRealtimeChannel.send({ type: 'broadcast', event: 'wb_laser', payload: { nx: x / BOARD_W, ny: y / BOARD_H } });
    }

    window.broadcastFullBoardKeyframe = function() {
        if (!isLiveBroadcasting || !wbRealtimeChannel) return;
        const flat = renderFlattenedBoardToCanvas(1280, 800);
        wbRealtimeChannel.send({
            type: 'broadcast',
            event: 'wb_keyframe',
            payload: { image: flat.toDataURL('image/webp', 0.6), allow_draw: allowStudentCoDraw }
        });
    };

    // =========================================================================
    // 10. 🎯 منظومة الأسئلة الفورية الموحدة + المؤثرات الصوتية + منصة التتويج (Podium)
    // =========================================================================
    let quizQuestionsDraft = [];
    let liveQuizChannel = null;
    let activeQuizId = null;
    let liveResponsesMap = {};
    window.teacherPodiumEntries = {};

    window.SafwatSoundFX = {
        muted: false,
        ctx: null,
        init() {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) this.ctx = new AudioCtx();
            }
            if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
        },
        playTone(freq, type, duration, startTime = 0, vol = 0.18) {
            if (this.muted) return;
            try {
                this.init();
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startTime);
                gain.gain.setValueAtTime(vol, this.ctx.currentTime + startTime);
                gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + startTime + duration);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(this.ctx.currentTime + startTime);
                osc.stop(this.ctx.currentTime + startTime + duration);
            } catch (e) {}
        },
        correct() {
            this.playTone(523.25, 'sine', 0.14, 0, 0.2);
            this.playTone(659.25, 'sine', 0.14, 0.1, 0.2);
            this.playTone(783.99, 'sine', 0.16, 0.2, 0.22);
            this.playTone(1046.50, 'triangle', 0.4, 0.3, 0.25);
        },
        wrong() {
            this.playTone(300, 'sawtooth', 0.18, 0, 0.12);
            this.playTone(220, 'sawtooth', 0.32, 0.15, 0.14);
        },
        fanfare() {
            const notes = [
                { f: 523.25, d: 0.15, t: 0 },
                { f: 523.25, d: 0.15, t: 0.16 },
                { f: 523.25, d: 0.15, t: 0.32 },
                { f: 659.25, d: 0.4,  t: 0.48 },
                { f: 587.33, d: 0.2,  t: 0.92 },
                { f: 659.25, d: 0.2,  t: 1.14 },
                { f: 783.99, d: 0.65, t: 1.36 },
                { f: 1046.50, d: 0.9,  t: 1.65 }
            ];
            notes.forEach(n => this.playTone(n.f, 'triangle', n.d, n.t, 0.24));
        }
    };

    window.toggleSafwatQuizMute = function(btn) {
        window.SafwatSoundFX.muted = !window.SafwatSoundFX.muted;
        if (btn) btn.innerHTML = window.SafwatSoundFX.muted ? '🔇 صامت' : '🔊 الصوت نشط';
    };

    window.getGuaranteedTeacherStudents = async function() {
        if (typeof dbStudents !== 'undefined' && Array.isArray(dbStudents) && dbStudents.length > 0) {
            window.dbStudents = dbStudents;
            return dbStudents;
        }
        if (Array.isArray(window.dbStudents) && window.dbStudents.length > 0) {
            return window.dbStudents;
        }
        const existingSelect = document.getElementById('form-student-select') || document.getElementById('exam-student-select');
        if (existingSelect && existingSelect.options.length > 0) {
            const extracted = [];
            Array.from(existingSelect.options).forEach(opt => {
                if (opt.value) {
                    const cleanName = opt.text.replace(/\((🇬🇧|🇸🇦).*?\)/g, '').trim();
                    extracted.push({ id: opt.value, name: cleanName });
                }
            });
            if (extracted.length > 0) return extracted;
        }
        try {
            const tId = (typeof currentTeacherId !== 'undefined' && currentTeacherId) ? currentTeacherId : window.currentTeacherId;
            if (typeof supabaseClient !== 'undefined' && tId) {
                const { data } = await supabaseClient.from('students').select('*').eq('teacher_id', tId);
                if (data && data.length > 0) {
                    if (typeof dbStudents !== 'undefined') dbStudents = data;
                    window.dbStudents = data;
                    return data;
                }
            }
        } catch (e) {}
        return [];
    };

    window.populateMcqStudentsLists = async function() {
        const studentsList = await window.getGuaranteedTeacherStudents();
        if (!studentsList || studentsList.length === 0) return;

        const sorted = [...studentsList].sort((a, b) =>
            String(a.name || '').trim().localeCompare(String(b.name || '').trim(), ['ar', 'en'])
        );

        const singleSel = document.getElementById('mcq-single-student-select');
        if (singleSel) {
            const currentVal = singleSel.value;
            singleSel.innerHTML = sorted.map(s => `<option value="${s.name}" data-id="${s.id}">👤 ${s.name}</option>`).join('');
            if (currentVal && sorted.some(s => s.name === currentVal)) singleSel.value = currentVal;
        }

        const groupBox = document.getElementById('mcq-group-checkboxes');
        if (groupBox && groupBox.children.length === 0) {
            groupBox.innerHTML = sorted.map(s => `
                <label class="flex items-center gap-2 bg-slate-50 hover:bg-indigo-50/50 p-2.5 rounded-xl border border-slate-200 cursor-pointer transition">
                    <input type="checkbox" value="${s.name}" data-id="${s.id}" checked class="mcq-target-stu-cb w-4 h-4 accent-indigo-600 rounded">
                    <span class="truncate font-bold text-slate-800 text-xs">${s.name}</span>
                </label>
            `).join('');
        }

        ['wb-target-student', 'oral-exam-student'].forEach(selId => {
            const el = document.getElementById(selId);
            if (el && el.options.length === 0) {
                el.innerHTML = sorted.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
            }
        });
    };

    window.onMcqTargetModeChange = async function(mode) {
        await window.populateMcqStudentsLists();
        document.getElementById('mcq-single-student-box')?.classList.toggle('hidden', mode !== 'single');
        document.getElementById('mcq-group-students-box')?.classList.toggle('hidden', mode === 'single');
    };

    function injectLiveMCQAndPodiumStudioUI() {
        const examSec = document.getElementById('sec-exams');
        if (examSec && !document.getElementById('live-mcq-arena-card')) {
            const studioHTML = `
            <div id="live-mcq-arena-card" class="bg-white rounded-[2.2rem] border-2 border-indigo-500/40 shadow-2xl overflow-hidden mb-8">
                <div class="bg-gradient-to-r from-[#041d15] via-[#093528] to-indigo-950 p-6 sm:p-8 text-white border-b border-amber-500/30 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                    <div>
                        <span class="bg-amber-500/20 text-amber-700 border border-amber-400/40 text-[11px] font-black px-3.5 py-1 rounded-full">⚡ بث حي وتصحيح فوري تلقائي</span>
                        <h3 class="text-2xl sm:text-3xl font-black text-amber-700 font-diwani mt-2">استوديو الأسئلة الفورية والمسابقات (اختيار من متعدد)</h3>
                        <p class="text-xs text-slate-600 mt-1">أرسل سؤالاً واحداً سريعاً أو مسابقة كاملة (جماعي أو فردي)، وشاهد فوراً من أجاب صح ✅ ومن أخطأ ❌ مع منصة التتويج.</p>
                    </div>
                    <button type="button" onclick="fillReadyQuranTajweedQuestion()" class="bg-white/10 hover:bg-white/20 text-amber-700 border border-amber-400/40 text-xs font-black px-4 py-3 rounded-2xl cursor-pointer transition flex items-center gap-1.5 shrink-0">
                        <span>🪄</span> <span>توليد سؤال قرآن/تجويد تلقائي</span>
                    </button>
                </div>

                <div class="p-6 sm:p-8 grid grid-cols-1 xl:grid-cols-12 gap-8 bg-slate-50/60">
                    <div class="xl:col-span-7 space-y-5">
                        <div class="bg-white p-4 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                            <div>
                                <label class="font-black text-slate-700 block mb-1">🎯 نظام السؤال:</label>
                                <select id="mcq-mode-select" onchange="onMcqTargetModeChange(this.value)" class="w-full p-2.5 rounded-xl border-2 border-indigo-300 bg-indigo-50 text-indigo-950 font-black cursor-pointer">
                                    <option value="group">👥 جماعي (مسابقة للطلاب المحددين)</option>
                                    <option value="single">👤 فردي (لطالب واحد محدد فقط)</option>
                                </select>
                            </div>
                            <div>
                                <label class="font-black text-slate-700 block mb-1">⏱️ مؤقت الإجابة:</label>
                                <select id="mcq-timer-select" class="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-bold cursor-pointer">
                                    <option value="30">30 ثانية (سريع ⚡)</option>
                                    <option value="60" selected>60 ثانية (دقيقة واحدة)</option>
                                    <option value="120">دقيقتان (120 ثانية)</option>
                                    <option value="0">مفتوح بدون مؤقت</option>
                                </select>
                            </div>
                            <div>
                                <label class="font-black text-amber-800 block mb-1">⭐ مكافأة الإجابة الصحيحة:</label>
                                <select id="mcq-stars-reward" class="w-full p-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 font-black cursor-pointer">
                                    <option value="2" selected>+2 نجمة تلقائياً ⭐</option>
                                    <option value="1">+1 نجمة تلقائياً ⭐</option>
                                    <option value="3">+3 نجوم للمتفوقين 🌟</option>
                                    <option value="0">بدون نجوم إضافية</option>
                                </select>
                            </div>
                        </div>

                        <div id="mcq-single-student-box" class="hidden bg-amber-50 p-4 rounded-2xl border-2 border-amber-300 text-xs">
                            <label class="font-black text-amber-950 block mb-1.5">👤 اختر الطالب المستهدف بالسؤال الفردي:</label>
                            <select id="mcq-single-student-select" class="w-full p-3 rounded-xl border border-amber-400 bg-white font-black text-slate-900 cursor-pointer"></select>
                        </div>

                        <div id="mcq-group-students-box" class="bg-white p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
                            <div class="flex justify-between items-center">
                                <span class="font-black text-slate-700">👥 الطلاب المشاركون في المسابقة الجماعية:</span>
                                <div class="flex gap-1.5">
                                    <button type="button" onclick="document.querySelectorAll('.mcq-target-stu-cb').forEach(c=>c.checked=true)" class="bg-emerald-100 text-emerald-800 font-black px-2.5 py-1 rounded-lg text-[10px] cursor-pointer">تحديد الكل ✅</button>
                                    <button type="button" onclick="document.querySelectorAll('.mcq-target-stu-cb').forEach(c=>c.checked=false)" class="bg-rose-100 text-rose-800 font-black px-2.5 py-1 rounded-lg text-[10px] cursor-pointer">إلغاء الكل ❌</button>
                                </div>
                            </div>
                            <div id="mcq-group-checkboxes" class="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-32 overflow-y-auto custom-scrollbar pt-1"></div>
                        </div>

                        <div class="bg-white p-5 rounded-3xl border-2 border-emerald-500/40 shadow-sm space-y-4">
                            <div class="flex justify-between items-center border-b pb-2.5">
                                <h4 class="text-sm font-black text-emerald-950">❓ اكتب السؤال وحدد الإجابة الصحيحة (✅):</h4>
                                <span id="mcq-draft-counter-badge" class="bg-indigo-100 text-indigo-800 text-[11px] font-black px-3 py-0.5 rounded-full">سؤال مباشر</span>
                            </div>

                            <input type="text" id="mcq-question-text" placeholder="اكتب نص السؤال هنا..." class="w-full p-3.5 rounded-2xl border-2 border-slate-300 focus:border-emerald-500 bg-slate-50 font-black text-sm text-slate-900 outline-none">

                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <label class="flex items-center gap-2.5 p-3 rounded-2xl border-2 border-emerald-500 bg-emerald-50/50 cursor-pointer transition has-[:checked]:bg-emerald-100 has-[:checked]:border-emerald-600">
                                    <input type="radio" name="mcq-correct-opt" value="0" checked class="w-5 h-5 accent-emerald-600 cursor-pointer">
                                    <span class="w-6 h-6 rounded-lg bg-emerald-700 text-white font-black text-xs flex items-center justify-center shrink-0">أ</span>
                                    <input type="text" id="mcq-opt-0" placeholder="الخيار الأول (الصواب افتراضياً)" class="w-full bg-transparent font-black text-xs text-slate-900 outline-none">
                                </label>
                                <label class="flex items-center gap-2.5 p-3 rounded-2xl border-2 border-slate-200 bg-slate-50 cursor-pointer transition has-[:checked]:bg-emerald-100 has-[:checked]:border-emerald-600">
                                    <input type="radio" name="mcq-correct-opt" value="1" class="w-5 h-5 accent-emerald-600 cursor-pointer">
                                    <span class="w-6 h-6 rounded-lg bg-slate-700 text-white font-black text-xs flex items-center justify-center shrink-0">ب</span>
                                    <input type="text" id="mcq-opt-1" placeholder="الخيار الثاني" class="w-full bg-transparent font-black text-xs text-slate-900 outline-none">
                                </label>
                                <label class="flex items-center gap-2.5 p-3 rounded-2xl border-2 border-slate-200 bg-slate-50 cursor-pointer transition has-[:checked]:bg-emerald-100 has-[:checked]:border-emerald-600">
                                    <input type="radio" name="mcq-correct-opt" value="2" class="w-5 h-5 accent-emerald-600 cursor-pointer">
                                    <span class="w-6 h-6 rounded-lg bg-slate-700 text-white font-black text-xs flex items-center justify-center shrink-0">ج</span>
                                    <input type="text" id="mcq-opt-2" placeholder="الخيار الثالث" class="w-full bg-transparent font-black text-xs text-slate-900 outline-none">
                                </label>
                                <label class="flex items-center gap-2.5 p-3 rounded-2xl border-2 border-slate-200 bg-slate-50 cursor-pointer transition has-[:checked]:bg-emerald-100 has-[:checked]:border-emerald-600">
                                    <input type="radio" name="mcq-correct-opt" value="3" class="w-5 h-5 accent-emerald-600 cursor-pointer">
                                    <span class="w-6 h-6 rounded-lg bg-slate-700 text-white font-black text-xs flex items-center justify-center shrink-0">د</span>
                                    <input type="text" id="mcq-opt-3" placeholder="الخيار الرابع" class="w-full bg-transparent font-black text-xs text-slate-900 outline-none">
                                </label>
                            </div>

                            <div id="mcq-draft-questions-list" class="hidden space-y-2 pt-2 border-t border-slate-200"></div>

                            <div class="flex flex-wrap gap-2.5 pt-2">
                                <button type="button" onclick="addQuestionToMcqDraft()" class="bg-slate-800 hover:bg-slate-900 text-amber-300 font-black text-xs px-4 py-3.5 rounded-2xl cursor-pointer transition">➕ إضافة سؤال آخر للمسابقة</button>
                                <button type="button" onclick="launchLiveMcqQuizNow()" class="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm py-3.5 px-6 rounded-2xl cursor-pointer shadow-lg transition">🚀 إرسال وبث السؤال للطلاب الآن!</button>
                            </div>
                        </div>
                    </div>

                    <div class="xl:col-span-5 bg-slate-900 text-white rounded-3xl p-5 border-2 border-emerald-500/40 shadow-xl flex flex-col justify-between">
                        <div class="space-y-4">
                            <div class="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 gap-2">
                                <div class="flex items-center gap-2">
                                    <span class="w-3 h-3 rounded-full bg-emerald-400 animate-ping"></span>
                                    <div>
                                        <h4 class="font-black text-sm text-amber-700">📡 لوحة رصد الإجابات الفورية</h4>
                                        <p id="mcq-active-quiz-title-lbl" class="text-[11px] text-slate-600 font-bold">تظهر هنا إجابات الطلاب لحظة بلحظة</p>
                                    </div>
                                </div>
                                <div class="flex items-center gap-1.5">
                                    <button type="button" onclick="toggleSafwatQuizMute(this)" class="bg-white/10 hover:bg-white/20 text-amber-200 text-[10px] font-black px-2.5 py-1.5 rounded-xl cursor-pointer">🔊 الصوت نشط</button>
                                    <button type="button" onclick="openAndBroadcastWinnersPodium()" class="bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-[11px] font-black px-3 py-1.5 rounded-xl cursor-pointer shadow-md">🏆 تتويج الأوائل</button>
                                    <button type="button" onclick="refreshMcqLeaderboardFromDB()" class="bg-white/10 hover:bg-white/20 text-xs font-black px-2.5 py-1.5 rounded-xl cursor-pointer">🔄</button>
                                </div>
                            </div>

                            <div class="grid grid-cols-3 gap-2.5 text-center">
                                <div class="bg-emerald-950/80 border border-emerald-500/40 p-3 rounded-2xl"><span class="text-[10px] text-emerald-300 font-bold block">أجابوا صح ✅</span><strong id="mcq-stat-correct" class="text-2xl font-mono font-black text-emerald-700">0</strong></div>
                                <div class="bg-rose-950/80 border border-rose-500/40 p-3 rounded-2xl"><span class="text-[10px] text-rose-300 font-bold block">أجابوا خطأ ❌</span><strong id="mcq-stat-wrong" class="text-2xl font-mono font-black text-rose-400">0</strong></div>
                                <div class="bg-slate-800/90 border border-slate-700 p-3 rounded-2xl"><span class="text-[10px] text-slate-300 font-bold block">قيد الحل ⏳</span><strong id="mcq-stat-pending" class="text-2xl font-mono font-black text-amber-300">0</strong></div>
                            </div>

                            <div id="mcq-live-responses-list" class="space-y-2.5 max-h-[380px] overflow-y-auto custom-scrollbar pr-1">
                                <div class="text-center py-14 text-slate-700 font-bold text-xs">أرسل سؤالاً للطلاب لتظهر هنا نتائجهم وإجاباتهم بالتفصيل لحظة بلحظة.</div>
                            </div>
                        </div>

                        <div class="pt-3 border-t border-slate-800 mt-4 flex items-center gap-2 text-xs">
                            <span class="text-slate-600 font-bold shrink-0">📜 مسابقات سابقة:</span>
                            <select id="mcq-history-picker" onchange="loadPreviousMcqQuizResults(this.value)" class="flex-1 bg-slate-950 border border-slate-700 text-amber-200 p-2 rounded-xl font-bold outline-none cursor-pointer"></select>
                        </div>
                    </div>
                </div>
            </div>`;
            examSec.insertAdjacentHTML('afterbegin', studioHTML);
        }

        if (!document.getElementById('royal-podium-modal')) {
            const podiumModalHTML = `
            <div id="royal-podium-modal" class="hidden fixed inset-0 bg-slate-950/92 z-[950] flex items-center justify-center p-4 backdrop-blur-md" dir="rtl">
                <div class="bg-gradient-to-b from-[#041d15] via-[#07271d] to-slate-950 border-[3px] border-[#D4AF37] w-full max-w-3xl rounded-[2.5rem] shadow-[0_25px_90px_rgba(212,175,55,0.35)] p-6 sm:p-8 text-white relative overflow-hidden">
                    <div class="relative z-10 flex items-center justify-between border-b border-white/10 pb-4">
                        <div class="flex items-center gap-3">
                            <span class="text-3xl">👑</span>
                            <div>
                                <h3 class="text-xl sm:text-2xl font-black text-amber-700 font-diwani">منصة تتويج فرسان المسابقة القرآنية</h3>
                                <p id="podium-quiz-title-sub" class="text-xs text-emerald-700 font-bold">الترتيب حسب أعلى درجة ثم أسرع وقت إجابة ⚡</p>
                            </div>
                        </div>
                        <button type="button" onclick="document.getElementById('royal-podium-modal').classList.add('hidden')" class="w-9 h-9 rounded-full bg-white/10 hover:bg-rose-600 text-white font-black cursor-pointer">✕</button>
                    </div>
                    <div id="podium-stage-columns" class="relative z-10 grid grid-cols-3 gap-3 sm:gap-5 items-end pt-14 pb-4 px-2 sm:px-8 min-h-[340px] text-center"></div>
                    <div id="podium-runners-up-list" class="relative z-10 bg-black/35 border border-white/10 rounded-2xl p-3 max-h-32 overflow-y-auto custom-scrollbar space-y-1.5 text-xs mb-5"></div>
                    <div class="relative z-10 flex flex-wrap justify-center gap-3 pt-2 border-t border-white/10">
                        <button type="button" onclick="sharePodiumHonorRollToWhatsApp()" class="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs px-6 py-3.5 rounded-2xl cursor-pointer shadow-lg">📲 إرسال لوحة شرف الفائزين للواتساب</button>
                        <button type="button" onclick="openAndBroadcastWinnersPodium(true)" class="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-6 py-3.5 rounded-2xl cursor-pointer shadow-lg">📡 إعادة بث التتويج للطلاب</button>
                    </div>
                </div>
            </div>`;
            document.body.insertAdjacentHTML('beforeend', podiumModalHTML);
        }

        window.populateMcqStudentsLists();
        setupTeacherLiveQuizChannel();
        loadMcqHistoryDropdown();
    }

    const readyQuranQuestionsBank = [
        { q: 'ما حكم النون الساكنة في قوله تعالى: ﴿مَنْ آمَنَ﴾؟', opts: ['إظهار حلقي', 'إدغام بغنة', 'إخفاء حقيقي', 'إقلاب'], correct: 0 },
        { q: 'ما حكم الميم الساكنة في قوله تعالى: ﴿لَهُم مَّا يَشَاءُونَ﴾؟', opts: ['إدغام مثلين صغير بغنة', 'إخفاء شفوي', 'إظهار شفوي', 'إقلاب'], correct: 0 },
        { q: 'كم مقدار مد اللين عند الوقف على قوله تعالى: ﴿مِنْ خَوْفٍ﴾؟', opts: ['2 أو 4 أو 6 حركات', 'حركتان فقط وجوباً', '5 حركات فقط', 'لا مد فيها'], correct: 0 },
        { q: 'ما نوع المد في كلمة ﴿الْحَاقَّةُ﴾ وكم مقداره؟', opts: ['مد لازم كلمي مثقل (6 حركات)', 'مد واجب متصل (4 حركات)', 'مد جائز منفصل', 'مد بدل'], correct: 0 },
        { q: 'ما هي حروف القلقلة المجموعة في قول ابن الجزري؟', opts: ['قُطْبُ جَدٍّ', 'يَرْمَلُونَ', 'خُصَّ ضَغْطٍ قِظْ', 'حَيٌّ طَهُرَ'], correct: 0 },
        { q: 'ما حكم التنوين في قوله تعالى: ﴿سَمِيعٌ بَصِيرٌ﴾؟', opts: ['إقلاب (قلب التنوين ميماً مخفاة بغنة)', 'إظهار حلقي', 'إدغام بغير غنة', 'إخفاء حقيقي'], correct: 0 },
        { q: 'أكمل الآية الكريمة من سورة النبأ: ﴿وَجَعَلْنَا النَّهَارَ ...﴾', opts: ['مَعَاشًا', 'سُبَاتًا', 'لِبَاسًا', 'سِرَاجًا'], correct: 0 }
    ];

    window.fillReadyQuranTajweedQuestion = function() {
        const item = readyQuranQuestionsBank[Math.floor(Math.random() * readyQuranQuestionsBank.length)];
        const correctText = item.opts[item.correct];
        const shuffled = [...item.opts].sort(() => Math.random() - 0.5);
        const newCorrectIdx = shuffled.indexOf(correctText);

        document.getElementById('mcq-question-text').value = item.q;
        shuffled.forEach((optText, idx) => { document.getElementById(`mcq-opt-${idx}`).value = optText; });
        const radios = document.querySelectorAll('input[name="mcq-correct-opt"]');
        if (radios[newCorrectIdx]) radios[newCorrectIdx].checked = true;
        showToast('🪄 تم توليد سؤال تجويد/قرآن وتحديد الإجابة الصحيحة تلقائياً!', 'info');
    };

    function readCurrentInputQuestion() {
        const qText = document.getElementById('mcq-question-text')?.value.trim();
        const opts = [0, 1, 2, 3].map(i => document.getElementById(`mcq-opt-${i}`)?.value.trim());
        const checkedRadio = document.querySelector('input[name="mcq-correct-opt"]:checked');
        const correctIdx = checkedRadio ? parseInt(checkedRadio.value, 10) : 0;
        if (!qText || opts.some(o => !o)) return null;
        return { q: qText, opts, correct: correctIdx };
    }

    window.addQuestionToMcqDraft = function() {
        const qObj = readCurrentInputQuestion();
        if (!qObj) return showToast('⚠️ يرجى كتابة نص السؤال والـ 4 اختيارات أولاً!', 'warning');
        quizQuestionsDraft.push(qObj);
        document.getElementById('mcq-question-text').value = '';
        [0, 1, 2, 3].forEach(i => { document.getElementById(`mcq-opt-${i}`).value = ''; });
        renderMcqDraftList();
        showToast(`✅ تمت إضافة السؤال رقم (${quizQuestionsDraft.length}) للمسابقة!`, 'success');
    };

    function renderMcqDraftList() {
        const listEl = document.getElementById('mcq-draft-questions-list');
        const badge = document.getElementById('mcq-draft-counter-badge');
        if (!listEl) return;

        if (quizQuestionsDraft.length === 0) {
            listEl.classList.add('hidden');
            if (badge) badge.innerText = 'سؤال مباشر';
            return;
        }
        listEl.classList.remove('hidden');
        if (badge) badge.innerText = `${quizQuestionsDraft.length} أسئلة جاهزة للبث`;

        listEl.innerHTML = quizQuestionsDraft.map((item, idx) => `
            <div class="flex items-center justify-between bg-slate-50 px-3.5 py-2 rounded-xl border text-xs">
                <div class="truncate">
                    <span class="font-black text-indigo-700 ml-1">س${idx + 1}:</span>
                    <span class="font-bold text-slate-800">${escHtml(item.q)}</span>
                    <span class="text-[10px] bg-emerald-100 text-emerald-800 font-black px-2 py-0.5 rounded mr-2">✅ الصواب: ${escHtml(item.opts[item.correct])}</span>
                </div>
                <button type="button" onclick="removeMcqDraftQuestion(${idx})" class="text-rose-500 font-black px-2 cursor-pointer">✕</button>
            </div>`).join('');
    }

    window.removeMcqDraftQuestion = function(idx) {
        quizQuestionsDraft.splice(idx, 1);
        renderMcqDraftList();
    };

    window.launchLiveMcqQuizNow = async function() {
        await window.populateMcqStudentsLists();
        const currentTyped = readCurrentInputQuestion();
        if (currentTyped) quizQuestionsDraft.push(currentTyped);

        if (quizQuestionsDraft.length === 0) {
            return showToast('⚠️ يرجى كتابة السؤال والـ 4 اختيارات أولاً قبل الإرسال!', 'warning');
        }

        const mode = document.getElementById('mcq-mode-select')?.value || 'group';
        let targetNames = [];

        if (mode === 'single') {
            const singleName = document.getElementById('mcq-single-student-select')?.value;
            if (singleName) targetNames = [singleName];
        } else {
            targetNames = Array.from(document.querySelectorAll('.mcq-target-stu-cb:checked')).map(cb => cb.value);
        }

        if (targetNames.length === 0) {
            return showToast('⚠️ يرجى تحديد طالب واحد على الأقل لإرسال السؤال إليه!', 'warning');
        }

        const timerSecs = parseInt(document.getElementById('mcq-timer-select')?.value || '60', 10);
        const rewardStars = parseInt(document.getElementById('mcq-stars-reward')?.value || '2', 10);
        const quizId = 'QZ_' + Date.now();
        activeQuizId = quizId;

        const firstQPreview = quizQuestionsDraft[0].q.substring(0, 38);
        const quizTitle = `[${quizId}] ${mode === 'single' ? 'سؤال فردي' : 'مسابقة جماعية'}: ${firstQPreview}...`;

        const payloadObj = {
            quiz_id: quizId,
            title: quizTitle,
            teacher_id: currentTeacherId,
            teacher_name: currentTeacherObj?.name_ar || 'فضيلة المعلم',
            mode,
            timer_secs: timerSecs,
            reward_stars: rewardStars,
            target_students: targetNames,
            questions: [...quizQuestionsDraft],
            created_at: new Date().toISOString()
        };

        const encodedUrlPayload = `[LIVE_MCQ_QUIZ]${JSON.stringify(payloadObj)}`;

        try {
            await supabaseClient.from('exams').insert([{
                teacher_id: currentTeacherId,
                title: quizTitle,
                exam_url: encodedUrlPayload,
                expiry_date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
                target_students: targetNames
            }]);

            if (liveQuizChannel) {
                liveQuizChannel.send({ type: 'broadcast', event: 'live_mcq_launched', payload: payloadObj });
            }

            const notifs = targetNames.map(stuName => ({
                target: stuName,
                type: 'warning',
                title: `🎯 سؤال تفاعلي جديد من معلمك!`,
                body: `أجب الآن عن السؤال التفاعلي (${firstQPreview}...) واحصل على +${rewardStars} نجوم فورية!`
            }));
            await supabaseClient.from('student_notifications').insert(notifs);

            liveResponsesMap = {};
            window.teacherPodiumEntries = {};
            targetNames.forEach(name => { liveResponsesMap[name] = { status: 'pending', studentName: name }; });

            document.getElementById('mcq-active-quiz-title-lbl').innerText = `${quizTitle} (${targetNames.length} طلاب)`;
            renderLiveMcqResponsesBoard();
            loadMcqHistoryDropdown();

            quizQuestionsDraft = [];
            document.getElementById('mcq-question-text').value = '';
            [0, 1, 2, 3].forEach(i => { document.getElementById(`mcq-opt-${i}`).value = ''; });
            renderMcqDraftList();

            showToast(`🚀 تم بث السؤال بنجاح لـ (${targetNames.length}) طالب!`, 'success');
        } catch (err) { showToast('❌ ' + err.message, 'error'); }
    };

    function setupTeacherLiveQuizChannel() {
        if (liveQuizChannel) supabaseClient.removeChannel(liveQuizChannel);

        liveQuizChannel = supabaseClient.channel('safwat_live_quiz_arena', { config: { broadcast: { self: false } } });

        liveQuizChannel.on('broadcast', { event: 'live_mcq_student_answered' }, (msg) => {
            const p = msg.payload;
            if (!p || !p.student_name) return;

            if (p.all_correct) window.SafwatSoundFX.correct();
            else window.SafwatSoundFX.wrong();

            liveResponsesMap[p.student_name] = {
                status: p.all_correct ? 'correct' : (p.score > 0 ? 'partial' : 'wrong'),
                studentName: p.student_name,
                score: p.score,
                max: p.max_score,
                percentage: p.percentage,
                summaryText: p.answers_summary || '',
                answeredAt: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
            };

            window.teacherPodiumEntries[p.student_name] = {
                studentId: p.student_id,
                studentName: p.student_name,
                score: Number(p.score) || 0,
                maxScore: Number(p.max_score) || 1,
                elapsedSecs: Number(p.elapsed_secs) || 15,
                allCorrect: Boolean(p.all_correct)
            };

            renderLiveMcqResponsesBoard();
            showToast(
                p.all_correct
                    ? `🎉 أجاب الطالب (${p.student_name}) إجابة صحيحة 100%! ✅`
                    : `📩 وصلت إجابة الطالب (${p.student_name}) — الدرجة: ${p.score}/${p.max_score}`,
                p.all_correct ? 'success' : 'warning'
            );
        }).subscribe();

        if (!window.mcqGradesDbSub) {
            window.mcqGradesDbSub = supabaseClient.channel('mcq_grades_db_listener')
                .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'exam_grades' }, () => {
                    window.refreshMcqLeaderboardFromDB();
                }).subscribe();
        }
    }

    function renderLiveMcqResponsesBoard() {
        const listEl = document.getElementById('mcq-live-responses-list');
        if (!listEl) return;

        const entries = Object.values(liveResponsesMap);
        if (entries.length === 0) return;

        let correctCount = 0, wrongCount = 0, pendingCount = 0;
        entries.forEach(e => {
            if (e.status === 'correct') correctCount++;
            else if (e.status === 'wrong' || e.status === 'partial') wrongCount++;
            else pendingCount++;
        });

        if (document.getElementById('mcq-stat-correct')) document.getElementById('mcq-stat-correct').innerText = correctCount;
        if (document.getElementById('mcq-stat-wrong')) document.getElementById('mcq-stat-wrong').innerText = wrongCount;
        if (document.getElementById('mcq-stat-pending')) document.getElementById('mcq-stat-pending').innerText = pendingCount;

        const orderWeight = { correct: 1, partial: 2, wrong: 3, pending: 4 };
        entries.sort((a, b) => (orderWeight[a.status] || 4) - (orderWeight[b.status] || 4));

        listEl.innerHTML = entries.map(item => {
            if (item.status === 'pending') {
                return `
                    <div class="bg-slate-800/60 border border-slate-700 p-3.5 rounded-2xl flex items-center justify-between text-xs">
                        <div class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse"></span><strong class="font-black text-slate-700">👤 ${item.studentName}</strong></div>
                        <span class="bg-slate-700 text-amber-700 text-[10px] font-black px-2.5 py-1 rounded-full">⏳ جاري الحل...</span>
                    </div>`;
            }
            const isFullRight = item.status === 'correct';
            return `
                <div class="p-3.5 rounded-2xl border-2 ${isFullRight ? 'bg-slate-950/75 border-emerald-500/60' : 'bg-rose-950/70 border-rose-500/60'} space-y-1.5 text-xs transition">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2"><span class="text-base">${isFullRight ? '✅' : '❌'}</span><strong class="font-black text-white text-sm">${item.studentName}</strong></div>
                        <div class="flex items-center gap-2">
                            <span class="text-[10px] font-mono text-slate-600">${item.answeredAt || ''}</span>
                            <span class="px-2.5 py-0.5 rounded-full font-mono font-black text-xs ${isFullRight ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'}">${item.score} / ${item.max}</span>
                        </div>
                    </div>
                    <p class="text-[11px] font-bold ${isFullRight ? 'text-emerald-200' : 'text-rose-200'} bg-black/30 p-2 rounded-xl leading-relaxed">${item.summaryText || (isFullRight ? 'أجاب إجابة صحيحة متقنة 🌟' : 'إجابة خاطئة')}</p>
                </div>`;
        }).join('');
    }

    window.refreshMcqLeaderboardFromDB = async function() {
        const pickerVal = document.getElementById('mcq-history-picker')?.value;
        const targetTitle = pickerVal || document.getElementById('mcq-active-quiz-title-lbl')?.innerText?.split(' (')[0];
        if (targetTitle) await window.loadPreviousMcqQuizResults(targetTitle);
    };

    async function loadMcqHistoryDropdown() {
        const picker = document.getElementById('mcq-history-picker');
        if (!picker || !currentTeacherId) return;
        try {
            const { data: exams } = await supabaseClient.from('exams').select('*').eq('teacher_id', currentTeacherId).order('created_at', { ascending: false }).limit(20);
            const mcqExams = (exams || []).filter(ex => String(ex.exam_url || '').startsWith('[LIVE_MCQ_QUIZ]'));
            picker.innerHTML = `<option value="">-- اختر مسابقة لعرض إجابات الطلاب --</option>` + mcqExams.map(ex => `<option value="${ex.title}">${ex.title}</option>`).join('');
        } catch (e) {}
    }

    window.loadPreviousMcqQuizResults = async function(examTitle) {
        if (!examTitle) return;
        try {
            const [examRes, gradesRes] = await Promise.all([
                supabaseClient.from('exams').select('*').eq('title', examTitle).maybeSingle(),
                supabaseClient.from('exam_grades').select('*').eq('exam_title', examTitle)
            ]);

            liveResponsesMap = {};
            const targets = examRes.data?.target_students || (dbStudents || []).map(s => s.name);
            targets.forEach(stuName => { liveResponsesMap[stuName] = { status: 'pending', studentName: stuName }; });

            (gradesRes.data || []).forEach(g => {
                const std = (dbStudents || []).find(s => String(s.id) === String(g.student_id));
                const stuName = std ? std.name : ('طالب #' + g.student_id);
                const isFull = Number(g.score) >= Number(g.max_score);
                liveResponsesMap[stuName] = {
                    status: isFull ? 'correct' : 'wrong',
                    studentName: stuName,
                    score: g.score,
                    max: g.max_score,
                    percentage: g.percentage,
                    summaryText: g.teacher_notes || '',
                    answeredAt: g.created_at ? new Date(g.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : ''
                };
            });

            document.getElementById('mcq-active-quiz-title-lbl').innerText = examTitle;
            renderLiveMcqResponsesBoard();
        } catch (e) {}
    };

    window.openAndBroadcastWinnersPodium = async function(onlyBroadcast = false) {
        const quizTitle = document.getElementById('mcq-active-quiz-title-lbl')?.innerText?.split(' (')[0] || 'مسابقة القرآن والتجويد التفاعلية';

        try {
            const { data: dbGrades } = await supabaseClient.from('exam_grades').select('*').eq('exam_title', quizTitle).order('created_at', { ascending: true });
            (dbGrades || []).forEach((g, idx) => {
                const std = (dbStudents || []).find(s => String(s.id) === String(g.student_id));
                const sName = std ? std.name : ('طالب #' + g.student_id);
                if (!window.teacherPodiumEntries[sName]) {
                    const timeMatch = String(g.teacher_notes || '').match(/⏱️\s*([\d.]+)s/);
                    window.teacherPodiumEntries[sName] = {
                        studentId: g.student_id,
                        studentName: sName,
                        score: Number(g.score) || 0,
                        maxScore: Number(g.max_score) || 1,
                        elapsedSecs: timeMatch ? parseFloat(timeMatch[1]) : (10 + idx * 2)
                    };
                }
            });
        } catch (e) {}

        const participants = Object.values(window.teacherPodiumEntries);
        if (participants.length === 0) return showToast('⚠️ لم يقم أي طالب بالإجابة بعد لعرض منصة التتويج!', 'warning');

        participants.sort((a, b) => b.score !== a.score ? b.score - a.score : (a.elapsedSecs || 999) - (b.elapsedSecs || 999));

        window.renderPodiumColumnsDOM('podium-stage-columns', 'podium-runners-up-list', participants, quizTitle);
        document.getElementById('royal-podium-modal')?.classList.remove('hidden');

        window.SafwatSoundFX.fanfare();
        window.launchRoyalConfettiCelebration();

        if (liveQuizChannel) {
            liveQuizChannel.send({ type: 'broadcast', event: 'live_mcq_podium_reveal', payload: { quiz_title: quizTitle, rankings: participants } });
        }
        if (onlyBroadcast) showToast('📡 تم بث شاشة تتويج الأوائل لجميع الطلاب الآن!', 'success');
    };

    window.renderPodiumColumnsDOM = function(stageId, runnersId, sortedList, titleText) {
        const stageEl = document.getElementById(stageId);
        const runnersEl = document.getElementById(runnersId);
        const subEl = document.getElementById('podium-quiz-title-sub');
        if (subEl && titleText) subEl.innerText = titleText;
        if (!stageEl) return;

        const getAvatar = (name) => {
            const st = (dbStudents || []).find(s => s.name === name);
            return st?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'S')}&background=047857&color=fff`;
        };

        const buildCol = (item, rank) => {
            if (!item) return `<div class="opacity-20 text-xs pb-8">---</div>`;
            const isFirst = rank === 1;
            const medal = rank === 1 ? '🥇' : (rank === 2 ? '🥈' : '🥉');
            const barClass = rank === 1
                ? 'podium-bar-1 bg-gradient-to-t from-amber-600 via-amber-500 to-yellow-300 text-slate-950 border-2 border-yellow-200 shadow-[0_0_35px_rgba(251,191,36,0.5)]'
                : (rank === 2
                    ? 'podium-bar-2 bg-gradient-to-t from-slate-500 via-slate-300 to-white text-slate-900 border-2 border-slate-200'
                    : 'podium-bar-3 bg-gradient-to-t from-amber-900 via-amber-700 to-amber-500 text-white border-2 border-amber-400');

            return `
            <div class="flex flex-col items-center justify-end">
                <div class="relative mb-2 flex flex-col items-center">
                    ${isFirst ? `<span class="text-3xl animate-crown -mb-2 z-10">👑</span>` : `<span class="text-xl mb-1">${medal}</span>`}
                    <img src="${safeUrl(getAvatar(item.studentName), '#', true)}" class="${isFirst ? 'w-20 h-20 ring-4 ring-amber-400' : 'w-14 h-14 ring-2 ring-white/60'} rounded-2xl object-cover shadow-xl">
                    <h4 class="font-black ${isFirst ? 'text-sm sm:text-base text-amber-300' : 'text-xs sm:text-sm text-white'} mt-2 truncate max-w-[120px]">${item.studentName}</h4>
                    <span class="text-[10px] font-mono text-emerald-300 font-bold">⚡ ${item.elapsedSecs || 12}s</span>
                </div>
                <div class="w-full rounded-t-3xl ${barClass} flex flex-col items-center justify-between p-3">
                    <span class="text-2xl sm:text-3xl font-black font-mono">#${rank}</span>
                    <span class="text-xs font-mono font-black bg-black/20 px-2.5 py-1 rounded-xl">${item.score}/${item.maxScore}</span>
                </div>
            </div>`;
        };

        stageEl.innerHTML = buildCol(sortedList[1] || null, 2) + buildCol(sortedList[0] || null, 1) + buildCol(sortedList[2] || null, 3);

        if (runnersEl) {
            const rest = sortedList.slice(3);
            runnersEl.classList.toggle('hidden', rest.length === 0);
            runnersEl.innerHTML = rest.map((r, i) => `
                <div class="flex items-center justify-between px-3 py-1.5 rounded-xl bg-white/5">
                    <span class="font-bold">#${i + 4} — 👤 ${r.studentName}</span>
                    <span class="font-mono font-black text-amber-700">${r.score}/${r.maxScore} (⚡ ${r.elapsedSecs}s)</span>
                </div>`).join('');
        }
    };

    window.launchRoyalConfettiCelebration = function() {
        if (typeof confetti !== 'function') return;
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
        setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 55, origin: { x: 0 } }), 300);
        setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 55, origin: { x: 1 } }), 500);
    };

    window.sharePodiumHonorRollToWhatsApp = function() {
        const list = Object.values(window.teacherPodiumEntries).sort((a, b) => b.score - a.score || a.elapsedSecs - b.elapsedSecs);
        if (list.length === 0) return;

        const quizTitle = document.getElementById('mcq-active-quiz-title-lbl')?.innerText?.split(' (')[0] || 'المسابقة القرآنية التفاعلية';
        const medals = ['🥇 المركز الأول:', '🥈 المركز الثاني:', '🥉 المركز الثالث:'];
        let lines = [`🕌 *أكاديمية صفوة الحفاظ للقرآن الكريم*`, `🏆 *لوحة شرف الفائزين في: ${quizTitle}*`, `━━━━━━━━━━━━━━━━━━`];

        list.slice(0, 3).forEach((item, idx) => {
            lines.push(`${medals[idx]} *${item.studentName}* — (${item.score}/${item.maxScore}) ⚡ زمن الإجابة: ${item.elapsedSecs} ثانية`);
        });
        if (list.length > 3) {
            lines.push(`━━━━━━━━━━━━━━━━━━`, `🌟 *بقية الأبطال المشاركين:*`);
            list.slice(3).forEach((item, idx) => lines.push(`${idx + 4}. ${item.studentName} (${item.score}/${item.maxScore})`));
        }
        lines.push(`━━━━━━━━━━━━━━━━━━`, `✨ *مبارك لفرسان القرآن الكريم، وزادكم الله علماً وإتقاناً!*`);
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
    };

    // =========================================================================
    // 11. 🔗 روابط القائمة الجانبية الآمنة (#tab) وحقن الأزرار الذكية والاختصارات
    // =========================================================================
    function injectDynamicControlsAndLinks() {
        ['quran-final-notes', 'arabic-notes', 'sanad-rep-notes', 'placement-notes'].forEach(id => {
            const el = document.getElementById(id);
            if (el && !document.getElementById(`dictate-btn-${id}`)) {
                const wrapper = document.createElement('div');
                wrapper.className = 'flex justify-end mb-1.5';
                wrapper.innerHTML = `
                    <button type="button" id="dictate-btn-${id}" onclick="toggleVoiceDictationForField('${id}', this)" class="bg-emerald-500/20 hover:bg-emerald-500 text-emerald-700 dark:text-emerald-300 hover:text-white border border-emerald-500/40 text-[11px] font-black px-3 py-1 rounded-xl cursor-pointer transition flex items-center gap-1.5 shadow-2xs">
                        🎤 <span>${currentLang === 'ar' ? 'إملاء الملاحظات بالصوت' : 'Voice-to-Text Dictation'}</span>
                    </button>`;
                el.parentNode.insertBefore(wrapper, el);
            }
        });

        const schedHeaderBtn = document.querySelector('#sec-schedule button[onclick="fetchMySchedule()"]');
        if (schedHeaderBtn && !document.getElementById('btn-winter-dst-sync')) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.id = 'btn-winter-dst-sync';
            btn.onclick = () => window.syncScheduleWithStudentWinterTime(true);
            btn.className = 'bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs px-3.5 py-1.5 rounded-lg font-black cursor-pointer shadow-xs mr-2';
            btn.innerText = currentLang === 'ar' ? '❄️ مزامنة التوقيت الشتوي (-1 ساعة للمعلم)' : '❄️ Auto-Sync Winter Time (-1h)';
            schedHeaderBtn.parentNode.insertBefore(btn, schedHeaderBtn);
        }

        const nav = document.getElementById('sidebar-nav');
        if (nav) {
            nav.querySelectorAll('button').forEach(btn => {
                const onclickAttr = btn.getAttribute('onclick') || '';
                const match = onclickAttr.match(/switchTab\(['"]([^'"]+)['"]\)/);
                if (!match) return;

                const tabId = match[1];
                const link = document.createElement('a');
                link.id = btn.id;
                link.className = btn.className;
                link.innerHTML = btn.innerHTML;
                link.href = `#${tabId}`;
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    switchTab(tabId);
                });
                btn.replaceWith(link);
            });
        }
    }

    const _baseSwitchTab = window.switchTab;
    window.switchTab = function(tabId) {
        if (typeof _baseSwitchTab === 'function') _baseSwitchTab(tabId);

        document.querySelectorAll('#sidebar-nav a, #sidebar-nav button').forEach(el => {
            el.classList.remove('theme-bg', 'text-white', 'shadow-xs');
            if (!['nav-activity', 'nav-audiolab', 'nav-sanad', 'nav-hadith', 'nav-library', 'nav-courses', 'nav-certificates', 'nav-notifications'].includes(el.id)) {
                el.classList.add('text-slate-600');
            }
        });

        const activeEl = document.getElementById(`nav-${tabId}`);
        if (activeEl) {
            activeEl.classList.add('theme-bg', 'text-white', 'shadow-xs');
            activeEl.classList.remove('text-slate-600');
        }

        if (tabId === 'dashboard' && typeof window.updateClocks === 'function') window.updateClocks();
        if (tabId === 'exams') setTimeout(() => window.populateMcqStudentsLists(), 150);
        if (window.location.protocol !== 'file:') {
            try { window.history.replaceState({ tab: tabId }, '', `#${tabId}`); } catch (e) {}
        }
    };

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            window.openQuickCommandPalette();
            return;
        }
        if (e.key === 'Escape') {
            document.getElementById('quick-command-modal')?.classList.add('hidden');
            document.getElementById('tajweed-whiteboard-modal')?.classList.add('hidden');
            return;
        }
        const wbModal = document.getElementById('tajweed-whiteboard-modal');
        if (wbModal && !wbModal.classList.contains('hidden')) {
            if (e.code === 'Space' && !e.target.isContentEditable && e.target.tagName !== 'INPUT') {
                spacePressed = true;
                if (viewportEl) viewportEl.style.cursor = 'grab';
            } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                window.mswbUndo();
            } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
                e.preventDefault();
                window.mswbRedo();
            }
        }
    });

    document.addEventListener('keyup', (e) => {
        if (e.code === 'Space') {
            spacePressed = false;
            if (viewportEl) viewportEl.style.cursor = currentTool === 'hand' ? 'grab' : 'crosshair';
        }
    });

    // =========================================================================
    // 12. 🏛️📲 محرك هوية الفرع وواتساب المدير لبوابة المعلم (بدون استعلامات مكررة)
    // =========================================================================
    window.activeBranchConfig = {
        name: "أكاديمية صفوة الحفاظ",
        logo: "logo.png",
        greenId: "",
        greenToken: "",
        ownerEmail: ""
    };

    function applyTeacherBranchDOM(branch) {
        if (!branch) return;

        if (branch.name) {
            document.title = document.title.replace(/أكاديمية صفوة الحفاظ/g, branch.name);
            if (!document.title.includes(branch.name)) {
                document.title = `بوابة المعلم | ${branch.name}`;
            }

            document.querySelectorAll('.academy-name-text, header h1, header h2, aside h1, aside h2').forEach(el => {
                if (el.classList.contains('academy-name-text')) {
                    el.innerText = branch.name;
                } else if (el.innerText.includes('أكاديمية صفوة الحفاظ')) {
                    el.innerText = el.innerText.replace(/أكاديمية صفوة الحفاظ/g, branch.name);
                }
            });
        }

        if (branch.logo && branch.logo !== 'logo.png') {
            document.querySelectorAll('.academy-logo-img, header img[src*="logo"], aside img[src*="logo"]').forEach(img => {
                img.src = branch.logo;
                img.classList.remove('hidden');
            });
            document.querySelectorAll('.academy-logo-fallback').forEach(fb => fb.classList.add('hidden'));

            const fav = document.querySelector('link[rel*="icon"]');
            if (fav) fav.href = branch.logo;
        }
    }

    window.initTeacherBranchBranding = async function() {
        try {
            const sb = window.supabaseClient || supabaseClient;
            if (!sb) return;

            let tch = window.currentTeacherObj || (typeof currentTeacherObj !== 'undefined' ? currentTeacherObj : null);
            if (!tch) {
                const { data: { user } } = await sb.auth.getUser();
                if (user) {
                    const { data: tRow } = await sb.from('teachers').select('*').eq('id', user.id).maybeSingle();
                    tch = tRow;
                }
            }
            if (!tch) return;

            let ownerEmail = String(tch.owner_email || '').toLowerCase().trim();
            if (!ownerEmail && Array.isArray(tch.attachments)) {
                const tag = tch.attachments.find(a => a && a._owner_admin);
                if (tag) ownerEmail = String(tag._owner_admin).toLowerCase().trim();
            }
            if (!ownerEmail) return;

            const { data: cfg } = await sb.from('notifications')
                .select('body')
                .eq('title', '__SYSTEM_RBAC_CONFIG__')
                .maybeSingle();

            if (cfg && cfg.body) {
                const parsed = JSON.parse(cfg.body);
                const matchedManager = (parsed.staff || []).find(
                    st => st.email && st.email.toLowerCase().trim() === ownerEmail
                );

                if (matchedManager) {
                    // [Safwat Sec] تم منع سحب أو تخزين مفاتيح Green-API في المتصفح/localStorage
                    window.activeBranchConfig = {
                        name: matchedManager.branch_name || "أكاديمية صفوة الحفاظ",
                        logo: safeUrlRaw(matchedManager.branch_logo, "logo.png"),
                        ownerEmail: ownerEmail
                    };
                    try {
                        localStorage.removeItem('Safwat_GreenAPI_Id');
                        localStorage.removeItem('Safwat_GreenAPI_Token');
                    } catch (e) {}

                    applyTeacherBranchDOM(window.activeBranchConfig);
                }
            }
        } catch (e) {
            console.warn("Teacher Branch Branding Error:", e);
        }
    };

    // التشغيل الموحد بعد اكتمال تحميل بيانات المعلم والطلاب
    setTimeout(() => {
        if (typeof window.syncGlobalTeacherState === 'function') window.syncGlobalTeacherState();
        injectDynamicControlsAndLinks();
        buildHeaderToolsAndWhiteboardDOM();
        injectLiveMCQAndPodiumStudioUI();
        window.initTeacherBranchBranding();
        window.syncScheduleWithStudentWinterTime(false);
        if (typeof fetchTeacherNotifications === 'function') fetchTeacherNotifications();
        if (typeof fetchTeacherStudentsRewardsLog === 'function') fetchTeacherStudentsRewardsLog();

        const initialHash = window.location.hash.replace('#/teacher/', '').replace('#', '').trim();
        if (initialHash && document.getElementById(`sec-${initialHash}`)) {
            window.switchTab(initialHash);
        }
    }, 1200);

})();

/* ---- block 2 ---- */
(function fixWhiteboardBottomToolbarCompletely() {
    const BOARD_W = 1920, BOARD_H = 1200;

    // توحيد حالة السبورة في window لضمان قراءتها من جميع الأزرار بدون أخطاء Scope
    window.mswbState = {
        tool: 'pen1',
        color: '#0f172a',
        size: 4,
        bgClass: 'mswb-bg-dots',
        zoom: 1,
        panX: 0,
        panY: 0,
        isDrawing: false,
        isPanning: false,
        panStartX: 0,
        panStartY: 0,
        spacePressed: false,
        points: [],
        shapeStart: { x: 0, y: 0 },
        rulerVisible: false,
        rulerAngle: 0,
        rulerX: 280,
        rulerY: 240,
        slides: [{ inkData: null, objectsHTML: '', undoStack: [], redoStack: [] }],
        currentSlideIdx: 0,
        isLiveBroadcasting: false,
        allowStudentCoDraw: false,
        wbRealtimeChannel: null,
        lastEmitTime: 0,
        laserTrail: [],
        laserAnimFrame: null
    };

    let viewportEl = null, stageEl = null, objectsLayer = null;
    let inkCanvas = null, inkCtx = null, tempCanvas = null, tempCtx = null;
    let cachedStageRect = null;

    function rebuildWhiteboardModalDOM() {
        const oldModal = document.getElementById('tajweed-whiteboard-modal');
        if (oldModal) oldModal.remove();

        const html = `
        <div id="tajweed-whiteboard-modal" class="hidden fixed inset-0 bg-slate-950/90 z-[680] flex items-center justify-center p-0 sm:p-1.5 backdrop-blur-md" dir="rtl">
            <div id="wb-studio-container" class="bg-slate-100 w-full h-full sm:w-[99vw] sm:h-[97vh] sm:rounded-[1.75rem] border-2 border-slate-300 shadow-[0_25px_90px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden relative">

                <!-- الهيدر العلوي -->
                <div onpointerdown="event.stopPropagation()" class="min-h-14 py-2 px-4 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 z-50 shrink-0 shadow-2xs">
                    <div class="flex items-center gap-2.5">
                        <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-lg shadow-xs font-black">W</div>
                        <div class="flex items-center gap-1.5">
                            <h3 class="text-xs sm:text-sm font-black text-slate-900">سبورة صفوة الحفاظ التفاعلية</h3>
                            <span class="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-black px-2 py-0.5 rounded-md">60FPS Turbo</span>
                        </div>

                        <div class="hidden md:flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-xl border border-slate-200 mr-2">
                            <button type="button" onclick="mswbSwitchSlide(-1)" class="w-6 h-6 rounded-lg hover:bg-white text-slate-700 text-xs font-black cursor-pointer">◀</button>
                            <span id="mswb-slide-label" class="text-[11px] font-black text-slate-700 px-1.5">صفحة 1 / 1</span>
                            <button type="button" onclick="mswbSwitchSlide(1)" class="w-6 h-6 rounded-lg hover:bg-white text-slate-700 text-xs font-black cursor-pointer">▶</button>
                            <button type="button" onclick="mswbAddSlide()" class="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black px-2 py-0.5 rounded-lg cursor-pointer">+ صفحة</button>
                        </div>
                    </div>

                    <div class="flex flex-wrap items-center gap-1.5">
                        <div class="flex items-center gap-1 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-xl">
                            <span class="text-[10px] text-slate-700 font-black">👤 الطالب:</span>
                            <select id="wb-target-student" class="bg-transparent text-slate-900 text-xs font-black outline-none cursor-pointer max-w-[130px]"></select>
                        </div>
                        <div class="flex items-center gap-1 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-xl">
                            <span class="text-[10px] text-slate-700 font-black">🎓 الدورة:</span>
                            <select id="wb-target-course" class="bg-transparent text-slate-900 text-xs font-black outline-none cursor-pointer max-w-[145px]"></select>
                        </div>

                        <button type="button" id="wb-live-broadcast-btn" onclick="toggleWbLiveBroadcast()" class="bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-black px-3 py-1.5 rounded-xl cursor-pointer transition flex items-center gap-1.5 shadow-xs">
                            <span class="w-2 h-2 rounded-full bg-white"></span>
                            <span id="wb-live-btn-text">📡 بث حي للطالب</span>
                        </button>
                        <button type="button" id="wb-allow-student-draw-btn" onclick="toggleStudentCoDrawPermission()" class="hidden bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-[10px] font-black px-2.5 py-1.5 rounded-xl cursor-pointer">
                            ✋ قلم الطالب: مغلق
                        </button>
                    </div>

                    <div class="flex items-center gap-1.5">
                        <button type="button" onclick="attachWhiteboardToStudentReport()" class="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black px-3 py-1.5 rounded-xl cursor-pointer transition shadow-xs flex items-center gap-1">
                            <span>📝</span> <span>إرفاق بالتقرير</span>
                        </button>
                        <button type="button" onclick="publishWhiteboardToCourse()" class="bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black px-3 py-1.5 rounded-xl cursor-pointer transition shadow-xs flex items-center gap-1">
                            <span>🎓</span> <span>نشر بالدورة</span>
                        </button>
                        <button type="button" onclick="sendWhiteboardDirectWhatsApp()" class="bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-black px-2.5 py-1.5 rounded-xl cursor-pointer transition shadow-xs" title="إرسال لواتساب الطالب">📲</button>
                        <button type="button" onclick="downloadWhiteboardImage()" class="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-black w-8 h-8 rounded-xl cursor-pointer" title="تنزيل كصورة PNG">📥</button>
                        <button type="button" onclick="toggleWhiteboardFullscreen()" class="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-black w-8 h-8 rounded-xl cursor-pointer" title="ملء الشاشة">⛶</button>
                        <button type="button" onclick="closeRoyalWhiteboard()" class="bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 text-xs font-black w-8 h-8 rounded-xl cursor-pointer transition">✕</button>
                    </div>
                </div>

                <!-- منطقة الرسم -->
                <div id="mswb-viewport" class="flex-1 relative overflow-hidden cursor-crosshair select-none mswb-bg-dots" style="touch-action: none;">
                    <div id="mswb-stage" class="origin-top-left relative" style="width:${BOARD_W}px; height:${BOARD_H}px;">
                        <div id="mswb-objects-layer" class="absolute inset-0 pointer-events-none z-10"></div>
                        <canvas id="mswb-ink-canvas" width="${BOARD_W}" height="${BOARD_H}" class="absolute inset-0 pointer-events-none z-20"></canvas>
                        <canvas id="mswb-temp-canvas" width="${BOARD_W}" height="${BOARD_H}" class="absolute inset-0 pointer-events-none z-30"></canvas>

                        <!-- المسطرة التفاعلية -->
                        <div id="mswb-ruler-widget" onpointerdown="event.stopPropagation()" class="hidden flex items-center justify-between px-6 select-none">
                            <span class="text-[11px] font-black text-slate-600 bg-white/80 px-2 py-0.5 rounded">📏 مسطرة التجويد</span>
                            <div class="flex items-center gap-2">
                                <button type="button" onclick="rotateMswbRuler(-15)" class="bg-slate-800 text-white text-[10px] font-black px-2 py-1 rounded cursor-pointer">↺ -15°</button>
                                <span id="mswb-ruler-angle-lbl" class="text-xs font-mono font-black text-blue-700 bg-white px-2 py-0.5 rounded border">0°</span>
                                <button type="button" onclick="rotateMswbRuler(15)" class="bg-slate-800 text-white text-[10px] font-black px-2 py-1 rounded cursor-pointer">↻ +15°</button>
                                <button type="button" onclick="rotateMswbRuler(0, true)" class="bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-1 rounded cursor-pointer">0°</button>
                            </div>
                            <span class="text-[10px] text-slate-700 font-bold">ارسم بالقلم بمحاذاة الحافة</span>
                        </div>
                    </div>

                    <!-- القائمة الجانبية اليمنى -->
                    <div onpointerdown="event.stopPropagation()" class="absolute top-4 right-4 z-40 flex flex-col gap-2">
                        <div class="mswb-dock p-2 rounded-2xl flex flex-col gap-1.5 border border-slate-200/80">
                            <button type="button" onclick="toggleMswbSidePanel('notes')" class="w-11 h-11 rounded-xl hover:bg-amber-50 text-slate-700 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition"><span class="text-lg">🟨</span><span class="text-[9px] font-black">ملاحظة</span></button>
                            <button type="button" onclick="toggleMswbSidePanel('quran')" class="w-11 h-11 rounded-xl hover:bg-emerald-50 text-emerald-800 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition"><span class="text-lg">📖</span><span class="text-[9px] font-black">آية</span></button>
                            <button type="button" onclick="addFloatingTextBox()" class="w-11 h-11 rounded-xl hover:bg-blue-50 text-slate-700 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition"><span class="text-lg font-black">T</span><span class="text-[9px] font-black">نص حر</span></button>
                            <button type="button" onclick="toggleMswbSidePanel('templates')" class="w-11 h-11 rounded-xl hover:bg-purple-50 text-purple-800 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition"><span class="text-lg">🗺️</span><span class="text-[9px] font-black">قوالب</span></button>
                            <button type="button" onclick="toggleMswbSidePanel('stickers')" class="w-11 h-11 rounded-xl hover:bg-rose-50 text-rose-700 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition"><span class="text-lg">⭐</span><span class="text-[9px] font-black">ملصقات</span></button>
                            <label class="w-11 h-11 rounded-xl hover:bg-slate-100 text-slate-700 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition"><span class="text-lg">🖼️</span><span class="text-[9px] font-black">صورة</span><input type="file" accept="image/*" onchange="insertImageCardOntoBoard(event)" class="hidden"></label>
                        </div>
                    </div>

                    <div id="mswb-side-drawer" onpointerdown="event.stopPropagation()" class="hidden absolute top-4 right-20 z-40 w-72 mswb-dock rounded-3xl p-4 border border-slate-200 shadow-2xl"></div>

                    <!-- ✅ شريط الأدوات السفلي المصحح والمعزول بالكامل -->
                    <div id="mswb-bottom-toolbar" onpointerdown="event.stopPropagation()" onclick="event.stopPropagation()" class="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 mswb-dock px-3 sm:px-4 py-2 rounded-3xl flex items-center gap-1 sm:gap-2 border border-slate-300 max-w-[96vw] overflow-x-auto">
                        <button type="button" onclick="selectMswbTool('select')" id="mswb-tool-select" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer shrink-0">
                            <span class="text-base">👆</span><span class="text-[8px] font-black text-slate-600">تحديد</span>
                        </button>
                        <button type="button" onclick="selectMswbTool('hand')" id="mswb-tool-hand" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer shrink-0">
                            <span class="text-base">✋</span><span class="text-[8px] font-black text-slate-600">تحريك</span>
                        </button>

                        <div class="w-px h-8 bg-slate-200 mx-0.5 shrink-0"></div>

                        <button type="button" onclick="selectMswbTool('pen1', '#0f172a', 4)" id="mswb-tool-pen1" class="mswb-pen-item active w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer shrink-0">
                            <div class="w-3 h-7 rounded-t-full bg-slate-900 border-b-4 border-slate-400"></div>
                            <span class="text-[8px] font-black text-slate-700 mt-0.5">أسود</span>
                        </button>
                        <button type="button" onclick="selectMswbTool('pen2', '#e11d48', 4)" id="mswb-tool-pen2" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer shrink-0">
                            <div class="w-3 h-7 rounded-t-full bg-rose-600 border-b-4 border-rose-200"></div>
                            <span class="text-[8px] font-black text-rose-700 mt-0.5">أحمر</span>
                        </button>
                        <button type="button" onclick="selectMswbTool('pen3', '#2563eb', 4)" id="mswb-tool-pen3" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer shrink-0">
                            <div class="w-3 h-7 rounded-t-full bg-blue-600 border-b-4 border-blue-200"></div>
                            <span class="text-[8px] font-black text-blue-700 mt-0.5">أزرق</span>
                        </button>
                        <button type="button" onclick="selectMswbTool('pen4', '#047857', 4)" id="mswb-tool-pen4" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer shrink-0">
                            <div class="w-3 h-7 rounded-t-full bg-emerald-700 border-b-4 border-emerald-200"></div>
                            <span class="text-[8px] font-black text-emerald-800 mt-0.5">أخضر</span>
                        </button>
                        <button type="button" onclick="selectMswbTool('calligraphy', '#0B3B24', 6)" id="mswb-tool-calligraphy" class="mswb-pen-item w-11 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer shrink-0">
                            <span class="text-base">✒️</span><span class="text-[8px] font-black text-amber-800">خطاط</span>
                        </button>
                        <button type="button" onclick="selectMswbTool('highlighter', '#facc15', 22)" id="mswb-tool-highlighter" class="mswb-pen-item w-11 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer shrink-0">
                            <div class="w-4 h-7 rounded-t-md bg-yellow-400 border-b-4 border-amber-500"></div>
                            <span class="text-[8px] font-black text-amber-700 mt-0.5">تظليل</span>
                        </button>
                        <button type="button" onclick="selectMswbTool('eraser')" id="mswb-tool-eraser" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer shrink-0">
                            <span class="text-base">🧽</span><span class="text-[8px] font-black text-slate-600">ممحاة</span>
                        </button>
                        <button type="button" onclick="toggleMswbRuler()" id="mswb-tool-ruler" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer shrink-0">
                            <span class="text-base">📏</span><span class="text-[8px] font-black text-slate-600">مسطرة</span>
                        </button>
                        <button type="button" onclick="selectMswbTool('arrow')" id="mswb-tool-arrow" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer shrink-0">
                            <span class="text-sm font-black">↗️</span><span class="text-[8px] font-black text-slate-600">سهم</span>
                        </button>
                        <button type="button" onclick="selectMswbTool('laser')" id="mswb-tool-laser" class="mswb-pen-item w-10 h-12 rounded-2xl flex flex-col items-center justify-center cursor-pointer shrink-0">
                            <span class="text-base">🔴</span><span class="text-[8px] font-black text-rose-600">ليزر</span>
                        </button>

                        <div class="w-px h-8 bg-slate-200 mx-0.5 shrink-0"></div>

                        <div class="flex items-center gap-1.5 px-1 shrink-0">
                            <input type="color" id="mswb-color-picker" value="#0f172a" oninput="setMswbCustomColor(this.value)" onchange="setMswbCustomColor(this.value)" class="w-8 h-8 rounded-full cursor-pointer border-2 border-slate-300 bg-transparent">
                            <input type="range" id="mswb-size-range" min="2" max="28" value="4" oninput="setMswbCustomSize(this.value)" onchange="setMswbCustomSize(this.value)" class="w-20 accent-blue-600 cursor-pointer">
                        </div>

                        <div class="w-px h-8 bg-slate-200 mx-0.5 shrink-0"></div>

                        <button type="button" onclick="mswbUndo()" class="w-9 h-10 rounded-xl hover:bg-slate-100 text-slate-700 font-black text-sm cursor-pointer shrink-0" title="تراجع">↩️</button>
                        <button type="button" onclick="mswbRedo()" class="w-9 h-10 rounded-xl hover:bg-slate-100 text-slate-700 font-black text-sm cursor-pointer shrink-0" title="إعادة">↪️</button>
                        <button type="button" onclick="mswbClearAll()" class="w-9 h-10 rounded-xl hover:bg-rose-50 text-rose-600 font-black text-sm cursor-pointer shrink-0" title="مسح السبورة">🗑️</button>
                    </div>

                    <!-- كبسولة الزوم -->
                    <div onpointerdown="event.stopPropagation()" class="absolute bottom-4 left-4 z-40 mswb-dock px-3 py-1.5 rounded-2xl flex items-center gap-2 border border-slate-200 text-xs font-black text-slate-700">
                        <button type="button" onclick="changeMswbZoom(-0.15)" class="w-6 h-6 rounded-lg hover:bg-slate-100 cursor-pointer">−</button>
                        <span id="mswb-zoom-label" onclick="resetMswbView()" class="font-mono text-[11px] cursor-pointer px-1">100%</span>
                        <button type="button" onclick="changeMswbZoom(0.15)" class="w-6 h-6 rounded-lg hover:bg-slate-100 cursor-pointer">+</button>
                    </div>
                </div>
            </div>
        </div>`;

        document.body.insertAdjacentHTML('beforeend', html);
        bindWhiteboardCanvasEvents();
    }

    // تحديث اللون والمقاس والأداة المختارة
    window.setMswbCustomColor = function(val) {
        window.mswbState.color = val;
        if (['select', 'hand', 'eraser', 'laser'].includes(window.mswbState.tool)) {
            window.selectMswbTool('pen1', val, window.mswbState.size);
        }
    };

    window.setMswbCustomSize = function(val) {
        window.mswbState.size = parseInt(val, 10) || 4;
    };

    window.selectMswbTool = function(tool, color, size) {
        const st = window.mswbState;
        st.tool = tool;
        if (color) {
            st.color = color;
            const p = document.getElementById('mswb-color-picker');
            if (p) p.value = color;
        }
        if (size) {
            st.size = size;
            const r = document.getElementById('mswb-size-range');
            if (r) r.value = size;
        }

        document.querySelectorAll('#mswb-bottom-toolbar .mswb-pen-item').forEach(b => b.classList.remove('active'));
        document.getElementById(`mswb-tool-${tool}`)?.classList.add('active');

        if (viewportEl) {
            viewportEl.style.cursor = tool === 'hand' ? 'grab' : (tool === 'select' ? 'default' : 'crosshair');
        }
    };

    // حفظ فوري لحالة التراجع باستخدام ImageData السريع (2ms فقط بدون أي تهنيج)
    function pushUndoSnapshot() {
        const st = window.mswbState;
        const slide = st.slides[st.currentSlideIdx];
        if (!slide || !inkCtx) return;
        try {
            const snap = inkCtx.getImageData(0, 0, BOARD_W, BOARD_H);
            slide.undoStack.push(snap);
            if (slide.undoStack.length > 20) slide.undoStack.shift();
            slide.redoStack = [];
            if (st.isLiveBroadcasting && typeof window.broadcastFullBoardKeyframe === 'function') {
                window.broadcastFullBoardKeyframe();
            }
        } catch (e) {}
    }

    window.mswbUndo = function() {
        const st = window.mswbState;
        const slide = st.slides[st.currentSlideIdx];
        if (!slide || !inkCtx || slide.undoStack.length <= 1) return;
        const current = slide.undoStack.pop();
        slide.redoStack.push(current);
        const prev = slide.undoStack[slide.undoStack.length - 1];
        if (prev) inkCtx.putImageData(prev, 0, 0);
        if (st.isLiveBroadcasting && typeof window.broadcastFullBoardKeyframe === 'function') {
            window.broadcastFullBoardKeyframe();
        }
    };

    window.mswbRedo = function() {
        const st = window.mswbState;
        const slide = st.slides[st.currentSlideIdx];
        if (!slide || !inkCtx || slide.redoStack.length === 0) return;
        const next = slide.redoStack.pop();
        slide.undoStack.push(next);
        inkCtx.putImageData(next, 0, 0);
        if (st.isLiveBroadcasting && typeof window.broadcastFullBoardKeyframe === 'function') {
            window.broadcastFullBoardKeyframe();
        }
    };

    window.mswbClearAll = function() {
        if (!inkCtx) return;
        inkCtx.clearRect(0, 0, BOARD_W, BOARD_H);
        tempCtx.clearRect(0, 0, BOARD_W, BOARD_H);
        if (objectsLayer) objectsLayer.innerHTML = '';
        pushUndoSnapshot();
        showToast('🗑️ تم مسح السبورة بنجاح', 'info');
    };

    window.toggleMswbRuler = function() {
        const st = window.mswbState;
        st.rulerVisible = !st.rulerVisible;
        const r = document.getElementById('mswb-ruler-widget');
        if (r) {
            r.classList.toggle('hidden', !st.rulerVisible);
            if (st.rulerVisible) {
                st.rulerX = Math.max(80, Math.round((-st.panX + 200) / st.zoom));
                st.rulerY = Math.max(80, Math.round((-st.panY + 220) / st.zoom));
                r.style.left = `${st.rulerX}px`;
                r.style.top = `${st.rulerY}px`;
            }
        }
        document.getElementById('mswb-tool-ruler')?.classList.toggle('active', st.rulerVisible);
    };

    window.rotateMswbRuler = function(delta, reset = false) {
        const st = window.mswbState;
        st.rulerAngle = reset ? 0 : (st.rulerAngle + delta) % 360;
        const r = document.getElementById('mswb-ruler-widget');
        const lbl = document.getElementById('mswb-ruler-angle-lbl');
        if (r) r.style.transform = `rotate(${st.rulerAngle}deg)`;
        if (lbl) lbl.innerText = `${st.rulerAngle}°`;
    };

    function snapPointToRulerIfClose(px, py) {
        const st = window.mswbState;
        const cx = st.rulerX + 280, cy = st.rulerY + 37, rad = (st.rulerAngle * Math.PI) / 180;
        const dx = px - cx, dy = py - cy;
        const localX = dx * Math.cos(-rad) - dy * Math.sin(-rad);
        const localY = dx * Math.sin(-rad) + dy * Math.cos(-rad);
        if (Math.abs(localX) <= 300 && Math.abs(localY + 39) <= 28) {
            const snappedLocalY = -39;
            return {
                x: cx + localX * Math.cos(rad) - snappedLocalY * Math.sin(rad),
                y: cy + localX * Math.sin(rad) + snappedLocalY * Math.cos(rad)
            };
        }
        return null;
    }

    function drawArrowOnCtx(ctx, x1, y1, x2, y2, color, width) {
        const head = Math.max(14, width * 3.5), angle = Math.atan2(y2 - y1, x2 - x1);
        ctx.save();
        ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
        ctx.closePath(); ctx.fill(); ctx.restore();
    }

    function applyStageTransform() {
        const st = window.mswbState;
        if (stageEl) stageEl.style.transform = `translate3d(${st.panX}px, ${st.panY}px, 0) scale(${st.zoom})`;
        if (viewportEl) {
            viewportEl.className = `flex-1 relative overflow-hidden cursor-crosshair select-none ${st.bgClass}`;
            const gridSize = Math.max(12, Math.round(28 * st.zoom));
            viewportEl.style.backgroundPosition = `${st.panX}px ${st.panY}px`;
            viewportEl.style.backgroundSize = st.bgClass === 'mswb-bg-lines' ? `100% ${Math.round(48 * st.zoom)}px` : `${gridSize}px ${gridSize}px`;
        }
        cachedStageRect = stageEl ? stageEl.getBoundingClientRect() : null;
        const lbl = document.getElementById('mswb-zoom-label');
        if (lbl) lbl.innerText = `${Math.round(st.zoom * 100)}%`;
    }

    window.setMswbBackground = function(bgClass) {
        window.mswbState.bgClass = bgClass;
        applyStageTransform();
        document.getElementById('mswb-side-drawer')?.classList.add('hidden');
    };

    window.changeMswbZoom = function(delta) {
        const st = window.mswbState;
        st.zoom = Math.min(2.5, Math.max(0.4, +(st.zoom + delta).toFixed(2)));
        applyStageTransform();
    };

    window.resetMswbView = function() {
        const st = window.mswbState;
        st.zoom = 1; st.panX = 0; st.panY = 0;
        applyStageTransform();
    };

    function addLaserPoint(x, y) {
        const st = window.mswbState;
        st.laserTrail.push({ x, y, time: Date.now() });
        if (!st.laserAnimFrame) renderLaserLoop();
    }

    function renderLaserLoop() {
        const st = window.mswbState;
        if (!tempCtx) return;
        tempCtx.clearRect(0, 0, BOARD_W, BOARD_H);
        const now = Date.now();
        st.laserTrail = st.laserTrail.filter(p => now - p.time < 700);
        if (st.laserTrail.length > 1) {
            for (let i = 1; i < st.laserTrail.length; i++) {
                const p1 = st.laserTrail[i - 1], p2 = st.laserTrail[i];
                const alpha = 1 - (now - p2.time) / 700;
                tempCtx.save();
                tempCtx.beginPath();
                tempCtx.moveTo(p1.x, p1.y);
                tempCtx.lineTo(p2.x, p2.y);
                tempCtx.strokeStyle = `rgba(225, 29, 72, ${alpha})`;
                tempCtx.lineWidth = 5 * alpha + 2;
                tempCtx.lineCap = 'round';
                tempCtx.stroke();
                tempCtx.restore();
            }
            st.laserAnimFrame = requestAnimationFrame(renderLaserLoop);
        } else {
            st.laserAnimFrame = null;
        }
    }

    function bindWhiteboardCanvasEvents() {
        const st = window.mswbState;
        viewportEl = document.getElementById('mswb-viewport');
        stageEl = document.getElementById('mswb-stage');
        objectsLayer = document.getElementById('mswb-objects-layer');
        inkCanvas = document.getElementById('mswb-ink-canvas');
        tempCanvas = document.getElementById('mswb-temp-canvas');
        if (!inkCanvas || !tempCanvas) return;

        // استخدام getContext('2d') القياسي لضمان ظهور الرسم دائماً فوق الطبقات المحولة
        inkCtx = inkCanvas.getContext('2d', { willReadFrequently: true });
        tempCtx = tempCanvas.getContext('2d');

        st.slides[0].undoStack = [inkCtx.getImageData(0, 0, BOARD_W, BOARD_H)];

        // تحريك المسطرة
        const ruler = document.getElementById('mswb-ruler-widget');
        if (ruler) {
            let draggingRuler = false, rx = 0, ry = 0;
            ruler.addEventListener('pointerdown', (e) => {
                if (e.target.tagName === 'BUTTON') return;
                e.stopPropagation();
                draggingRuler = true;
                rx = e.clientX / st.zoom - st.rulerX;
                ry = e.clientY / st.zoom - st.rulerY;
                try { ruler.setPointerCapture(e.pointerId); } catch (err) {}
            });
            ruler.addEventListener('pointermove', (e) => {
                if (!draggingRuler) return;
                st.rulerX = e.clientX / st.zoom - rx;
                st.rulerY = e.clientY / st.zoom - ry;
                ruler.style.left = `${st.rulerX}px`;
                ruler.style.top = `${st.rulerY}px`;
            });
            ruler.addEventListener('pointerup', () => { draggingRuler = false; });
        }

        const getCoords = (clientX, clientY) => {
            if (!cachedStageRect) cachedStageRect = stageEl.getBoundingClientRect();
            let x = (clientX - cachedStageRect.left) / st.zoom;
            let y = (clientY - cachedStageRect.top) / st.zoom;
            if (st.rulerVisible && ['pen1', 'pen2', 'pen3', 'pen4', 'calligraphy', 'highlighter'].includes(st.tool)) {
                const snapped = snapPointToRulerIfClose(x, y);
                if (snapped) { x = snapped.x; y = snapped.y; }
            }
            return { x, y };
        };

        viewportEl.addEventListener('pointerdown', (e) => {
            if (
                e.target.closest('#mswb-bottom-toolbar') ||
                e.target.closest('.mswb-dock') ||
                e.target.closest('#mswb-side-drawer') ||
                e.target.closest('#mswb-ruler-widget') ||
                e.target.closest('.mswb-floating-card')
            ) {
                return;
            }

            if (st.tool === 'select') {
                document.querySelectorAll('.mswb-floating-card').forEach(c => c.classList.remove('selected'));
                return;
            }

            cachedStageRect = stageEl.getBoundingClientRect();

            if (st.tool === 'hand' || st.spacePressed || e.button === 1) {
                st.isPanning = true;
                st.panStartX = e.clientX - st.panX;
                st.panStartY = e.clientY - st.panY;
                viewportEl.style.cursor = 'grabbing';
                return;
            }

            if (e.button !== 0) return;
            try { viewportEl.setPointerCapture(e.pointerId); } catch (err) {}

            const pt = getCoords(e.clientX, e.clientY);
            if (st.tool === 'laser') {
                st.isDrawing = true;
                addLaserPoint(pt.x, pt.y);
                return;
            }

            st.isDrawing = true;
            st.points = [pt];
            st.shapeStart = pt;

            // رسم نقطة فورية عند النقر المفرد
            if (['pen1', 'pen2', 'pen3', 'pen4'].includes(st.tool)) {
                inkCtx.save();
                inkCtx.fillStyle = st.color;
                inkCtx.beginPath();
                inkCtx.arc(pt.x, pt.y, st.size / 2, 0, Math.PI * 2);
                inkCtx.fill();
                inkCtx.restore();
            }
        });

        viewportEl.addEventListener('pointermove', (e) => {
            if (st.isPanning) {
                st.panX = e.clientX - st.panStartX;
                st.panY = e.clientY - st.panStartY;
                applyStageTransform();
                return;
            }
            if (!st.isDrawing) return;

            const pt = getCoords(e.clientX, e.clientY);

            if (st.tool === 'laser') {
                addLaserPoint(pt.x, pt.y);
                return;
            }

            if (st.tool === 'arrow') {
                st.points[1] = pt;
                tempCtx.clearRect(0, 0, BOARD_W, BOARD_H);
                drawArrowOnCtx(tempCtx, st.shapeStart.x, st.shapeStart.y, pt.x, pt.y, st.color, st.size);
                return;
            }

            st.points.push(pt);
            const len = st.points.length;

            if (st.tool === 'highlighter') {
                // رسم التظليل بشكل متجانس على اللوحة المؤقتة ثم دمجه عند رفع القلم
                tempCtx.clearRect(0, 0, BOARD_W, BOARD_H);
                tempCtx.save();
                tempCtx.globalAlpha = 0.38;
                tempCtx.strokeStyle = st.color;
                tempCtx.lineWidth = st.size * 1.4;
                tempCtx.lineCap = 'round';
                tempCtx.lineJoin = 'round';
                tempCtx.beginPath();
                tempCtx.moveTo(st.points[0].x, st.points[0].y);
                for (let i = 1; i < len; i++) tempCtx.lineTo(st.points[i].x, st.points[i].y);
                tempCtx.stroke();
                tempCtx.restore();
                return;
            }

            inkCtx.save();
            if (st.tool === 'eraser') {
                inkCtx.globalCompositeOperation = 'destination-out';
                inkCtx.lineWidth = st.size * 7;
                inkCtx.lineCap = 'round';
                inkCtx.lineJoin = 'round';
                if (len >= 2) {
                    inkCtx.beginPath();
                    inkCtx.moveTo(st.points[len - 2].x, st.points[len - 2].y);
                    inkCtx.lineTo(pt.x, pt.y);
                    inkCtx.stroke();
                }
            } else if (st.tool === 'calligraphy') {
                inkCtx.strokeStyle = st.color;
                const prev = st.points[len - 2] || pt;
                const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
                const steps = Math.min(12, Math.max(1, Math.ceil(dist / 3)));
                const nib = st.size * 2.4, angle = -Math.PI / 5;
                const dx = Math.cos(angle) * nib, dy = Math.sin(angle) * nib;
                inkCtx.beginPath();
                for (let i = 0; i <= steps; i++) {
                    const t = i / steps;
                    const cx = prev.x + (pt.x - prev.x) * t, cy = prev.y + (pt.y - prev.y) * t;
                    inkCtx.moveTo(cx - dx / 2, cy - dy / 2);
                    inkCtx.lineTo(cx + dx / 2, cy + dy / 2);
                }
                inkCtx.lineWidth = 3.2;
                inkCtx.stroke();
            } else {
                inkCtx.strokeStyle = st.color;
                inkCtx.lineWidth = st.size;
                inkCtx.lineCap = 'round';
                inkCtx.lineJoin = 'round';
                inkCtx.beginPath();
                if (len < 3) {
                    inkCtx.moveTo(st.points[0].x, st.points[0].y);
                    inkCtx.lineTo(pt.x, pt.y);
                } else {
                    const p1 = st.points[len - 3], p2 = st.points[len - 2];
                    const mid1 = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
                    const mid2 = { x: (p2.x + pt.x) / 2, y: (p2.y + pt.y) / 2 };
                    inkCtx.moveTo(mid1.x, mid1.y);
                    inkCtx.quadraticCurveTo(p2.x, p2.y, mid2.x, mid2.y);
                }
                inkCtx.stroke();
            }
            inkCtx.restore();
        });

        const endPointer = () => {
            if (st.isPanning) {
                st.isPanning = false;
                cachedStageRect = stageEl.getBoundingClientRect();
                viewportEl.style.cursor = st.tool === 'hand' ? 'grab' : 'crosshair';
                return;
            }
            if (!st.isDrawing) return;
            st.isDrawing = false;

            if (st.tool === 'arrow' && st.points.length > 0) {
                tempCtx.clearRect(0, 0, BOARD_W, BOARD_H);
                const lastPt = st.points[st.points.length - 1] || st.shapeStart;
                drawArrowOnCtx(inkCtx, st.shapeStart.x, st.shapeStart.y, lastPt.x, lastPt.y, st.color, st.size);
            } else if (st.tool === 'highlighter' && st.points.length > 1) {
                tempCtx.clearRect(0, 0, BOARD_W, BOARD_H);
                inkCtx.save();
                inkCtx.globalAlpha = 0.35;
                inkCtx.strokeStyle = st.color;
                inkCtx.lineWidth = st.size * 1.4;
                inkCtx.lineCap = 'round';
                inkCtx.lineJoin = 'round';
                inkCtx.beginPath();
                inkCtx.moveTo(st.points[0].x, st.points[0].y);
                for (let i = 1; i < st.points.length; i++) inkCtx.lineTo(st.points[i].x, st.points[i].y);
                inkCtx.stroke();
                inkCtx.restore();
            }

            st.points = [];
            if (st.tool !== 'laser') pushUndoSnapshot();
        };

        viewportEl.addEventListener('pointerup', endPointer);
        viewportEl.addEventListener('pointercancel', endPointer);

        viewportEl.addEventListener('wheel', (e) => {
            e.preventDefault();
            if (e.ctrlKey || e.metaKey) window.changeMswbZoom(e.deltaY < 0 ? 0.1 : -0.1);
            else { st.panX -= e.deltaX; st.panY -= e.deltaY; applyStageTransform(); }
        }, { passive: false });
    }

    const _origOpenWb = window.openTajweedWhiteboard;
    window.openTajweedWhiteboard = async function(options = {}) {
        if (!document.getElementById('mswb-bottom-toolbar')) {
            rebuildWhiteboardModalDOM();
        }
        document.getElementById('tajweed-whiteboard-modal').classList.remove('hidden');
        setTimeout(() => {
            cachedStageRect = stageEl ? stageEl.getBoundingClientRect() : null;
            applyStageTransform();
        }, 40);

        if (typeof _origOpenWb === 'function') {
            try { await _origOpenWb(options); } catch (e) {}
        }
    };

    setTimeout(rebuildWhiteboardModalDOM, 1350);
})();

/* ---- block 3 ---- */
(function upgradeTeacherExamsAndLiveQuizSystem() {
    let teacherQuizTimerInterval = null;

    // 1. تنظيف اسم الامتحان من الأكواد الداخلية للعرض الأنيق مع الاحتفاظ بالاسم الأصلي للربط
    window.formatCleanExamTitle = function(rawTitle) {
        if (!rawTitle) return '';
        return String(rawTitle).replace(/^\[QZ_\d+\]\s*/i, '').trim();
    };

    // 2. عند تغيير الطالب: جلب امتحانات هذا الطالب فقط + سحب درجته الفعلية تلقائياً
    window.onExamStudentChange = async function(studentId) {
        await window.loadTeacherExamsDropdown(studentId);
    };

    window.loadTeacherExamsDropdown = async function(forcedStudentId = null) {
        const dropdown = document.getElementById('teacher-exams-dropdown');
        const stuSelect = document.getElementById('exam-student-select');
        const studentId = forcedStudentId || stuSelect?.value;
        if (!dropdown || !currentTeacherId) return;

        const isAr = (currentLang === 'ar');
        const stdObj = (dbStudents || []).find(s => String(s.id) === String(studentId));

        dropdown.innerHTML = `<option value="">${isAr ? '⏳ جاري فحص امتحانات الطالب...' : '⏳ Loading student exams...'}</option>`;

        try {
            const [examsRes, gradesRes] = await Promise.all([
                supabaseClient.from('exams').select('*').eq('teacher_id', currentTeacherId).order('created_at', { ascending: false }),
                studentId
                    ? supabaseClient.from('exam_grades').select('*').eq('student_id', studentId).order('created_at', { ascending: false })
                    : Promise.resolve({ data: [] })
            ]);

            const allExams = examsRes.data || [];
            const studentGrades = gradesRes.data || [];

            // خريطة بدرجات هذا الطالب الفعلية
            const gradesMap = {};
            studentGrades.forEach(g => {
                if (g.exam_title && !gradesMap[g.exam_title]) {
                    gradesMap[g.exam_title] = g;
                }
            });

            // فلترة الامتحانات لتظهر فقط الامتحانات التي امتحنها الطالب أو الموجهة له
            let studentExams = allExams.filter(ex => {
                if (!stdObj) return true;
                const hasGrade = Boolean(gradesMap[ex.title]);
                let targets = ex.target_students;
                if (typeof targets === 'string') {
                    try { targets = JSON.parse(targets); } catch (e) { targets = [targets]; }
                }
                const isTargeted = !Array.isArray(targets) || targets.length === 0 ||
                    targets.some(t => String(t).trim().toLowerCase() === String(stdObj.name).trim().toLowerCase() || String(t) === String(stdObj.id));
                return hasGrade || isTargeted;
            });

            // إضافة أي امتحان امتحنه الطالب وموجود في exam_grades حتى لو لم يكن في قائمة exams
            studentGrades.forEach(g => {
                if (!studentExams.some(ex => ex.title === g.exam_title)) {
                    studentExams.unshift({
                        title: g.exam_title,
                        expiry_date: g.created_at ? g.created_at.slice(0, 10) : '',
                        exam_url: ''
                    });
                }
            });

            // ترتيب الامتحانات بحيث يظهر الامتحان الذي حلّه الطالب أولاً
            studentExams.sort((a, b) => {
                const aSolved = Boolean(gradesMap[a.title]);
                const bSolved = Boolean(gradesMap[b.title]);
                if (aSolved !== bSolved) return bSolved ? 1 : -1;
                return 0;
            });

            if (studentExams.length === 0) {
                dropdown.innerHTML = `<option value="">${isAr ? '📭 لا توجد اختبارات مسجلة لهذا الطالب' : '📭 No exams found for this student'}</option>`;
                document.getElementById('exam-title-input').value = '';
                await window.renderStudentActualGradeBox(studentId, '');
                return;
            }

            dropdown.innerHTML = `<option value="">${isAr ? '-- اختر امتحان الطالب --' : '-- Select Student Exam --'}</option>` +
                studentExams.map(ex => {
                    const g = gradesMap[ex.title];
                    const cleanName = window.formatCleanExamTitle(ex.title);
                    const statusTag = g
                        ? (isAr ? `✅ [تم الحل: ${g.score}/${g.max_score}] ` : `✅ [Graded: ${g.score}/${g.max_score}] `)
                        : (isAr ? `⏳ [لم يُحل بعد] ` : `⏳ [Pending] `);
                    return `<option value="${ex.title.replace(/"/g, '&quot;')}" data-expiry="${ex.expiry_date || ''}">${statusTag}${escHtml(cleanName)}</option>`;
                }).join('');

            // اختيار أول امتحان محلول للطالب تلقائياً وإظهار درجته الفعلية فوراً
            const firstSolved = studentExams.find(ex => Boolean(gradesMap[ex.title])) || studentExams[0];
            if (firstSolved) {
                dropdown.value = firstSolved.title;
                document.getElementById('exam-title-input').value = firstSolved.title;
                await window.renderStudentActualGradeBox(studentId, firstSolved.title);
            }
        } catch (e) {
            console.warn(e);
        }
    };

    window.onTeacherExamSelected = async function(selectEl) {
        const examTitle = selectEl.value;
        const studentId = document.getElementById('exam-student-select')?.value;
        const titleInput = document.getElementById('exam-title-input');
        if (titleInput) titleInput.value = examTitle;
        await window.renderStudentActualGradeBox(studentId, examTitle);
    };

    // 3. عرض الدرجة الفعلية الحقيقية للطالب من قاعدة البيانات (بدون أرقام 95/100 الوهمية)
    window.renderStudentActualGradeBox = async function(studentId, examTitle) {
        const scoreBoxContainer = document.getElementById('exam-grading-action-area');
        if (!scoreBoxContainer) return;
        const isAr = (currentLang === 'ar');

        let actualScore = '';
        let actualMax = 100;
        let actualNotes = '';
        let hasRecordedGrade = false;
        let gradeTimestamp = '';

        try {
            if (studentId && examTitle) {
                const { data: gradeRows } = await supabaseClient
                    .from('exam_grades')
                    .select('*')
                    .eq('student_id', studentId)
                    .eq('exam_title', examTitle)
                    .order('created_at', { ascending: false })
                    .limit(1);

                if (gradeRows && gradeRows.length > 0) {
                    const g = gradeRows[0];
                    hasRecordedGrade = true;
                    actualScore = g.score;
                    actualMax = g.max_score || 100;
                    actualNotes = g.teacher_notes || '';
                    gradeTimestamp = g.created_at ? new Date(g.created_at).toLocaleString(isAr ? 'ar-EG' : 'en-US') : '';
                } else {
                    // إذا كان اختباراً تفاعلياً ولم يحله الطالب بعد، نضبط الدرجة العظمى على عدد أسئلة الاختبار الفعلية
                    const { data: exRow } = await supabaseClient
                        .from('exams')
                        .select('exam_url')
                        .eq('title', examTitle)
                        .maybeSingle();

                    if (exRow && String(exRow.exam_url || '').startsWith('[LIVE_MCQ_QUIZ]')) {
                        try {
                            const parsedQuiz = JSON.parse(exRow.exam_url.replace('[LIVE_MCQ_QUIZ]', ''));
                            if (Array.isArray(parsedQuiz.questions) && parsedQuiz.questions.length > 0) {
                                actualMax = parsedQuiz.questions.length;
                            }
                        } catch (e) {}
                    }
                }
            }
        } catch (e) {}

        const statusBanner = hasRecordedGrade
            ? `<div class="mb-4 p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-950 text-xs font-black flex flex-wrap items-center justify-between gap-2">
                    <span>✅ ${isAr ? `تم استدعاء الدرجة الفعلية للطالب من قاعدة البيانات (${actualScore} من ${actualMax})` : `Actual Student Score Loaded from Database (${actualScore} / ${actualMax})`}</span>
                    <span class="text-[11px] font-mono bg-white px-2.5 py-1 rounded-lg border border-emerald-200">${gradeTimestamp}</span>
               </div>`
            : `<div class="mb-4 p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 text-xs font-black flex items-center justify-between">
                    <span>⏳ ${isAr ? 'لم يقم الطالب بتسليم هذا الاختبار بعد — يمكنك انتظار حله التلقائي أو رصد الدرجة يدوياً بالأسفل' : 'Student has not submitted this exam yet — Awaiting auto-grade or enter score manually below'}</span>
               </div>`;

        scoreBoxContainer.innerHTML = `
            ${statusBanner}
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center">
                    <label class="block text-xs font-black text-slate-600 mb-1.5">${isAr ? 'الدرجة العظمى للاختبار' : 'Maximum Score'}</label>
                    <input type="number" id="exam-max-score-input" value="${actualMax}" min="1" oninput="calcExamSimpleTotal()" class="w-full p-2.5 border border-slate-300 rounded-xl text-center font-mono font-black text-xl bg-white outline-none">
                </div>
                <div class="${hasRecordedGrade ? 'bg-emerald-50 border-emerald-400' : 'bg-amber-50/60 border-amber-300'} p-4 rounded-2xl border-2 text-center">
                    <label class="block text-xs font-black text-slate-800 mb-1.5">${isAr ? 'الدرجة الفعلية للطالب' : 'Student Actual Score'}</label>
                    <input type="number" id="exam-student-score-input" value="${actualScore}" step="0.5" min="0" placeholder="${isAr ? 'ادخل الدرجة...' : 'Enter score...'}" oninput="calcExamSimpleTotal()" class="w-full p-2.5 border-2 ${hasRecordedGrade ? 'border-emerald-500 text-emerald-900' : 'border-amber-400 text-slate-900'} bg-white rounded-xl text-center font-mono font-black text-xl outline-none">
                </div>
                <div class="bg-blue-50 p-4 rounded-2xl border border-blue-200 text-center flex flex-col justify-center">
                    <span class="text-xs font-black text-blue-900 mb-1">${isAr ? 'النسبة المئوية الفعلية' : 'Actual Percentage'}</span>
                    <span id="exam-perc-badge" class="text-2xl font-black text-blue-700 font-mono">--%</span>
                </div>
            </div>
            <textarea id="exam-final-notes" class="w-full p-3.5 border border-slate-300 rounded-2xl text-xs font-bold h-20 mb-4 bg-slate-50 outline-none" placeholder="${isAr ? 'تفاصيل إجابات الطالب أو ملاحظات المعلم...' : 'Student answers summary or teacher feedback...'}">${escHtml(actualNotes)}</textarea>
            <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <button type="button" onclick="submitExamGradeToStudent()" class="bg-blue-600 hover:bg-blue-700 text-white font-black py-3.5 rounded-xl text-xs cursor-pointer shadow-sm transition">${isAr ? '💾 حفظ / تحديث الدرجة وإشعار الطالب' : '💾 Save / Update Score & Notify'}</button>
                <button type="button" onclick="sendExamResultToParent(false)" class="bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3.5 rounded-xl text-xs cursor-pointer shadow-sm transition">${isAr ? '📲 واتساب ولي الأمر (بلغة الطالب)' : '📲 Parent WhatsApp'}</button>
                <button type="button" onclick="sendExamResultToParent(true)" class="bg-teal-700 hover:bg-teal-800 text-white font-black py-3.5 rounded-xl text-xs cursor-pointer shadow-sm transition">${isAr ? '👥 إرسال لجروب واتساب' : '👥 WhatsApp Group'}</button>
                <button type="button" onclick="printExamReport(event)" class="bg-slate-800 hover:bg-slate-900 text-white font-black py-3.5 rounded-xl text-xs cursor-pointer shadow-sm transition">${isAr ? '🖨️ طباعة شهادة النتيجة' : '🖨️ Print Result Certificate'}</button>
            </div>`;

        window.calcExamSimpleTotal();
    };

    window.calcExamSimpleTotal = function() {
        const max = parseFloat(document.getElementById('exam-max-score-input')?.value || 100);
        const rawScore = document.getElementById('exam-student-score-input')?.value;
        const badge = document.getElementById('exam-perc-badge');
        if (!badge) return;
        if (rawScore === '' || rawScore === undefined || isNaN(parseFloat(rawScore))) {
            badge.innerText = '--%';
            return;
        }
        const score = parseFloat(rawScore);
        const perc = max > 0 ? ((score / max) * 100).toFixed(1).replace(/\.0$/, '') : 0;
        badge.innerText = `${perc}%`;
    };

    // 4. حفظ أو تحديث الدرجة الفعلية بدون تكرار السجلات
    window.submitExamGradeToStudent = async function() {
        const stdId = document.getElementById('exam-student-select')?.value;
        const std = (dbStudents || []).find(s => String(s.id) === String(stdId));
        const title = document.getElementById('exam-title-input')?.value.trim();
        const maxScore = parseFloat(document.getElementById('exam-max-score-input')?.value) || 100;
        const rawScore = document.getElementById('exam-student-score-input')?.value;

        if (!std || !title) {
            return showToast(currentLang === 'ar' ? '⚠️ يرجى اختيار الطالب والامتحان أولاً!' : '⚠️ Please select student and exam!', 'warning');
        }
        if (rawScore === '' || isNaN(parseFloat(rawScore))) {
            return showToast(currentLang === 'ar' ? '⚠️ يرجى إدخال الدرجة الفعلية للطالب أولاً!' : '⚠️ Please enter the student\'s actual score!', 'warning');
        }

        const studentScore = parseFloat(rawScore);
        const perc = document.getElementById('exam-perc-badge')?.innerText || '100%';
        const notes = document.getElementById('exam-final-notes')?.value.trim() || '';
        const isStuEn = (getStudentPreferredLang(std) === 'en');
        const cleanTitle = window.formatCleanExamTitle(title);

        try {
            const { data: existing } = await supabaseClient
                .from('exam_grades')
                .select('id')
                .eq('student_id', stdId)
                .eq('exam_title', title);

            if (existing && existing.length > 0) {
                await supabaseClient.from('exam_grades').update({
                    score: studentScore,
                    max_score: maxScore,
                    percentage: perc,
                    teacher_notes: notes
                }).eq('id', existing[0].id);
            } else {
                await supabaseClient.from('exam_grades').insert([{
                    exam_title: title,
                    student_id: stdId,
                    score: studentScore,
                    max_score: maxScore,
                    percentage: perc,
                    teacher_notes: notes
                }]);
            }

            await supabaseClient.from('student_notifications').insert([{
                student_id: stdId,
                target: std.name,
                type: 'success',
                title: isStuEn ? `🏆 Exam Result: ${cleanTitle}` : `🏆 نتيجة اختبار: ${cleanTitle}`,
                body: isStuEn
                    ? `Score: (${studentScore} / ${maxScore}) [${perc}]. ${notes}`
                    : `الدرجة المرصودة: (${studentScore} من ${maxScore}) بنسبة [${perc}]. ${notes}`
            }]);

            if (document.getElementById('autopilot-on-report-cb')?.checked !== false && typeof sendSilentCloudWhatsApp === 'function') {
                const waText = isStuEn
                    ? `🕌 *Safwat Al-Huffaz Academy*\n🏆 *Official Exam Result: ${cleanTitle}*\n👤 *Student:* ${std.name}\n🎯 *Score:* ${studentScore} / ${maxScore} (${perc})\n💬 *Teacher Notes:* ${notes || 'Excellent effort!'}`
                    : `🕌 *أكاديمية صفوة الحفاظ*\n🏆 *نتيجة اختبار: ${cleanTitle}*\n👤 *الطالب:* ${std.name}\n🎯 *الدرجة:* ${studentScore} / ${maxScore} (${perc})\n💬 *ملاحظات المعلم:* ${notes || 'بارك الله فيك!'}`;
                sendSilentCloudWhatsApp(std, waText);
            }

            showToast(currentLang === 'ar' ? `✅ تم اعتماد الدرجة الفعلية (${studentScore}/${maxScore}) للطالب ${std.name}!` : `✅ Score (${studentScore}/${maxScore}) saved for ${std.name}!`, 'success');
            await window.loadTeacherExamsDropdown(stdId);
            await window.renderSentExamsArchive();
        } catch (e) {
            showToast('❌ ' + e.message, 'error');
        }
    };

    // 5. تحديث الأرشيف ليعرض الدرجات الفعلية بدقة وعند الضغط على Grade يفتح درجة الطالب الحقيقية
    window.renderSentExamsArchive = async function() {
        const container = document.getElementById('sent-exams-archive-container');
        if (!container || !currentTeacherId) return;
        const isAr = (currentLang === 'ar');

        try {
            const [examsRes, gradesRes] = await Promise.all([
                supabaseClient.from('exams').select('*').eq('teacher_id', currentTeacherId).order('created_at', { ascending: false }),
                supabaseClient.from('exam_grades').select('*').order('created_at', { ascending: false })
            ]);
            const exams = examsRes.data || [];
            const allGrades = gradesRes.data || [];

            container.innerHTML = exams.map(ex => {
                let targets = ex.target_students;
                if (typeof targets === 'string') {
                    try { targets = JSON.parse(targets); } catch (e) { targets = [targets]; }
                }
                if (!Array.isArray(targets) || targets.length === 0) {
                    targets = (dbStudents || []).map(s => s.name);
                }

                const isInteractive = String(ex.exam_url || '').startsWith('[LIVE_MCQ_QUIZ]');
                const cleanTitle = window.formatCleanExamTitle(ex.title);

                const badges = targets.map(stuName => {
                    const stdObj = (dbStudents || []).find(s => String(s.name).trim().toLowerCase() === String(stuName).trim().toLowerCase());
                    const foundRow = stdObj
                        ? allGrades.find(g => String(g.student_id) === String(stdObj.id) && (g.exam_title === ex.title || window.formatCleanExamTitle(g.exam_title) === cleanTitle))
                        : null;

                    const safeTitle = ex.title.replace(/'/g, "\\'");
                    if (foundRow) {
                        return `
                            <div onclick="quickSelectExamForGrading('${stdObj?.id || ''}', '${safeTitle}', '${ex.expiry_date || ''}')" class="flex items-center justify-between bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 px-3.5 py-2.5 rounded-xl text-xs cursor-pointer transition">
                                <span class="font-black text-emerald-950 truncate">✅ ${stuName}</span>
                                <span class="font-mono font-black bg-emerald-600 text-white px-2.5 py-0.5 rounded-lg">${foundRow.score} / ${foundRow.max_score} (${foundRow.percentage || ''})</span>
                            </div>`;
                    } else {
                        return `
                            <div class="flex items-center justify-between bg-amber-50 border border-amber-200 px-3.5 py-2.5 rounded-xl text-xs">
                                <span class="font-bold text-amber-950 truncate">⏳ ${stuName}</span>
                                <button type="button" onclick="quickSelectExamForGrading('${stdObj?.id || ''}', '${safeTitle}', '${ex.expiry_date || ''}')" class="bg-slate-800 hover:bg-slate-900 text-white text-[10px] font-black px-3 py-1 rounded-lg cursor-pointer">${isAr ? 'رصد الدرجة' : 'Grade'}</button>
                            </div>`;
                    }
                }).join('');

                return `
                    <div class="p-4 rounded-2xl border ${isInteractive ? 'border-indigo-200 bg-indigo-50/20' : 'border-slate-200 bg-slate-50/50'} space-y-3">
                        <div class="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
                            <div class="flex items-center gap-2">
                                <span class="text-xs px-2.5 py-0.5 rounded-full font-black ${isInteractive ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-800'}">${isInteractive ? (isAr ? '⚡ اختبار تفاعلي بالثواني' : '⚡ Interactive Timed Quiz') : (isAr ? '🔗 رابط اختبار' : '🔗 Link Exam')}</span>
                                <h4 class="font-black text-sm text-slate-900">${cleanTitle}</h4>
                            </div>
                            <span class="text-xs text-rose-600 font-mono font-bold">⏰ ${ex.expiry_date || ''}</span>
                        </div>
                        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">${badges}</div>
                    </div>`;
            }).join('') || `<p class="text-center text-xs text-slate-400 py-6">${isAr ? 'لا توجد اختبارات مرسلة بعد.' : 'No sent exams yet.'}</p>`;
        } catch (e) {}
    };

    window.quickSelectExamForGrading = async function(studentId, examTitle, expiryDate) {
        const stuSelect = document.getElementById('exam-student-select');
        if (stuSelect && studentId) {
            stuSelect.value = studentId;
            await window.loadTeacherExamsDropdown(studentId);
        }
        const exDropdown = document.getElementById('teacher-exams-dropdown');
        if (exDropdown) exDropdown.value = examTitle;
        const titleInput = document.getElementById('exam-title-input');
        if (titleInput) titleInput.value = examTitle;

        await window.renderStudentActualGradeBox(studentId, examTitle);
        document.getElementById('exam-grading-card-section')?.scrollIntoView({ behavior: 'smooth' });
    };

    // 6. ضبط اتجاه وترجمة استوديو الأسئلة التفاعلية + إضافة عداد ثوانٍ حي أمام المعلم
    const arenaCard = document.getElementById('live-mcq-arena-card');
    if (arenaCard) {
        arenaCard.setAttribute('dir', 'rtl');
    }

    const _origLaunchMcq = window.launchLiveMcqQuizNow;
    window.launchLiveMcqQuizNow = async function() {
        const timerSecs = parseInt(document.getElementById('mcq-timer-select')?.value || '60', 10);
        if (typeof _origLaunchMcq === 'function') {
            await _origLaunchMcq();
        }
        // تشغيل عداد ثوانٍ مرئي أمام المعلم لمتابعة الوقت المتبقي للطلاب
        if (timerSecs > 0) {
            clearInterval(teacherQuizTimerInterval);
            let rem = timerSecs;
            const titleLbl = document.getElementById('mcq-active-quiz-title-lbl');
            const baseText = titleLbl ? titleLbl.innerText : '';
            teacherQuizTimerInterval = setInterval(() => {
                rem--;
                if (titleLbl) {
                    if (rem > 0) {
                        titleLbl.innerHTML = `<span class="text-amber-300 font-mono font-black">⏱️ باقي ${rem} ثانية</span> — ${baseText}`;
                    } else {
                        titleLbl.innerHTML = `<span class="text-emerald-400 font-black">✔️ انتهى وقت السؤال</span> — ${baseText}`;
                        clearInterval(teacherQuizTimerInterval);
                    }
                }
            }, 1000);
        }
    };

    setTimeout(() => {
        const stuId = document.getElementById('exam-student-select')?.value;
        if (stuId) window.loadTeacherExamsDropdown(stuId);
        window.renderSentExamsArchive();
    }, 1600);
})();

/* ---- block 4 ---- */
// مزامنة الطالب المختار في قسم الاختبارات مع قائمة السؤال الفردي تلقائياً
document.getElementById('exam-student-select')?.addEventListener('change', function() {
    const std = (window.dbStudents || []).find(s => String(s.id) === String(this.value));
    const singleMcqSel = document.getElementById('mcq-single-student-select');
    if (std && singleMcqSel) {
        singleMcqSel.value = std.name;
    }
});

/* ---- block 5 ---- */
(function fixTeacherReportSyncWithStudentPlayer() {

    // 1. منع زر التحضير السريع من مسح التقرير التفصيلي [JSON_REPORT] إذا كان مكتوباً في نفس اليوم
    window.quickMarkPresentAndOpenReport = async function(studentId) {
        const attDate = document.getElementById('attendance-date')?.value || new Date().toISOString().split('T')[0];
        const std = (window.dbStudents || []).find(s => String(s.id) === String(studentId));
        if (!std) return;

        showToast(currentLang === 'ar' ? '⏳ جاري فحص الحضور وفتح التقرير...' : '⏳ Checking attendance & opening report...', 'info');

        try {
            // فحص هل يوجد تقرير مفصل محفوظ اليوم بالفعل لهذا الطالب؟
            const { data: existingRows } = await supabaseClient
                .from('attendance')
                .select('*')
                .eq('student_id', studentId)
                .eq('date', attDate);

            const hasDetailedReport = (existingRows || []).some(r => String(r.notes || '').includes('[JSON_REPORT]'));

            if (!hasDetailedReport) {
                if (typeof window.deductStudentSessionOncePerDate === 'function') {
                    await window.deductStudentSessionOncePerDate(studentId, attDate);
                }
                await window.saveAttendanceRowSafely({
                    teacher_id: currentTeacherId,
                    tName: currentTeacherObj?.name_ar || 'المعلم',
                    student_id: studentId,
                    sName: std.name,
                    date: attDate,
                    status: 'present',
                    notes: 'حضور الحصة المباشرة'
                });
            }

            const dateObj = new Date(attDate);
            const dayIndex = (dateObj.getDay() + 1) % 7;
            await supabaseClient
                .from('teacher_slots')
                .update({ status: 'available', student_id: null, notes: null })
                .match({ teacher_id: currentTeacherId, student_id: studentId, day_index: dayIndex, notes: 'makeup_temp' });

            if (typeof fetchMySchedule === 'function') fetchMySchedule();
            if (typeof renderBookingGrid === 'function') renderBookingGrid();

            switchTab('reports');
            const formSelect = document.getElementById('form-student-select');
            if (formSelect) {
                formSelect.value = studentId;
                await onStudentChange(studentId);
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (e) {
            showToast('❌ ' + e.message, 'error');
        }
    };

    // 2. دالة مساعدة لحفظ التقرير بصمت في قاعدة البيانات عند ضغط المعلم على "واتساب" أو "طباعة"
    async function autoSaveDailyReportToDatabaseSilently() {
        const stdId = document.getElementById('form-student-select')?.value;
        const std = (window.dbStudents || []).find(s => String(s.id).trim() === String(stdId).trim());
        const dateStr = document.getElementById('form-date-input')?.value || new Date().toISOString().split('T')[0];
        if (!std || !currentTeacherObj || typeof collectCurrentFormReportData !== 'function') return;

        let reportData = collectCurrentFormReportData();

        // ضمان وجود قيم افتراضية صالحة للسور والآيات إذا كان مسار القرآن مفعلاً
        if (reportData.track === 'quran' && reportData.quran) {
            const q = reportData.quran;
            if (!q.new && !q.next_new) {
                q.new = {
                    sF: document.getElementById('quran-new-s-from')?.value || 1,
                    aF: document.getElementById('quran-new-a-from')?.value || 1,
                    sT: document.getElementById('quran-new-s-to')?.value || 1,
                    aT: document.getElementById('quran-new-a-to')?.value || 7,
                    rt: document.getElementById('quran-new-rating')?.value || 'ممتاز / Excellent'
                };
            }
        }

        const jsonPayload = `[JSON_REPORT] ${JSON.stringify(reportData)}`;
        try {
            if (typeof window.deductStudentSessionOncePerDate === 'function') {
                await window.deductStudentSessionOncePerDate(stdId, dateStr);
            }
            await window.saveAttendanceRowSafely({
                teacher_id: currentTeacherObj.id,
                tName: currentTeacherObj.name_ar,
                student_id: stdId,
                sName: std.name,
                date: dateStr,
                status: 'present',
                notes: jsonPayload
            });
        } catch (e) {
            console.warn('Auto-save report warning:', e);
        }
    }

    // ربط أزرار الواتساب والطباعة بالحفظ التلقائي في قاعدة البيانات أولاً
    const origSendDailyWa = window.sendDailyReportToParent;
    window.sendDailyReportToParent = async function(forceGroup = false) {
        await autoSaveDailyReportToDatabaseSilently();
        if (typeof origSendDailyWa === 'function') origSendDailyWa(forceGroup);
    };

    const origPrintDaily = window.printDailyReport;
    window.printDailyReport = async function() {
        await autoSaveDailyReportToDatabaseSilently();
        if (typeof origPrintDaily === 'function') origPrintDaily();
    };

    // 3. تحديث حفظ تقرير السند (submitSanadReport) ليحتوي أيضاً على كائن quran متوافق مع مشغل الطالب
    window.submitSanadReport = async function(e) {
        if (e) e.preventDefault();
        const stdId = document.getElementById('sanad-form-student')?.value;
        const std = (window.dbStudents || []).find(s => String(s.id).trim() === String(stdId).trim());
        if (!std || !currentTeacherObj) return;

        const isStuEn = (typeof getStudentPreferredLang === 'function' && getStudentPreferredLang(std) === 'en');
        const khatmaName = document.getElementById('sanad-form-khatma')?.value || 'Sanad Khatma';
        const generalEval = document.getElementById('sanad-general-rating')?.value || 'ممتاز / Excellent';
        const notes = document.getElementById('sanad-rep-notes')?.value.trim() || '';
        const dateStr = document.getElementById('form-date-input')?.value || new Date().toISOString().split('T')[0];

        const sF = parseInt(document.getElementById('sanad-rep-s-from')?.value || 1, 10);
        const aF = parseInt(document.getElementById('sanad-rep-a-from')?.value || 1, 10);
        const sT = parseInt(document.getElementById('sanad-rep-s-to')?.value || sF, 10);
        const aT = parseInt(document.getElementById('sanad-rep-a-to')?.value || 10, 10);

        const sFromObj = (window.quranSurahs || []).find(s => s.id == sF);
        const sToObj = (window.quranSurahs || []).find(s => s.id == sT);

        // إضافة كائن quran بداخل تقرير السند ليعمل المشغل التفاعلي والمسمع الذكي لدى طالب السند أيضاً
        const reportData = {
            track: 'sanad',
            khatma: khatmaName,
            read_from: { surah: sF, ayah: aF },
            read_to: { surah: sT, ayah: aT },
            general_evaluation: generalEval,
            notes: notes,
            quran: {
                new: { sF: sF, aF: aF, sT: sT, aT: aT, rt: generalEval },
                next_new: { sF: sT, aF: aT + 1, sT: sT, aT: aT + 10, rt: generalEval },
                notes: notes
            }
        };

        const jsonPayload = `[JSON_REPORT] ${JSON.stringify(reportData)}`;

        try {
            if (typeof window.deductStudentSessionOncePerDate === 'function') {
                await window.deductStudentSessionOncePerDate(stdId, dateStr);
            }
            await window.saveAttendanceRowSafely({
                teacher_id: currentTeacherObj.id,
                tName: currentTeacherObj.name_ar,
                student_id: stdId,
                sName: std.name,
                date: dateStr,
                status: 'present',
                notes: jsonPayload
            });

            await supabaseClient.from('student_notifications').insert([{
                target: std.name,
                type: 'success',
                title: isStuEn ? '🎓 New Sanad Session Report' : '🎓 تقرير إقراء السند الجديد',
                body: isStuEn
                    ? `Sanad session (${khatmaName}) logged from Surah ${sFromObj?.en || sF} (${aF}) to Surah ${sToObj?.en || sT} (${aT}).`
                    : `تم توثيق مجلس إقراء السند (${khatmaName}) من سورة ${sFromObj?.ar || sF} (${aF}) إلى سورة ${sToObj?.ar || sT} (${aT}).`
            }]);

            showToast(currentLang === 'ar' ? '✅ تم حفظ وإرسال تقرير السند وربطه بمشغل الطالب!' : '✅ Sanad report saved & synced with student player!', 'success');
            if (typeof renderFinancials === 'function') renderFinancials();
        } catch (err) {
            showToast('❌ ' + err.message, 'error');
        }
    };

})();

/* ---- block 6 ---- */
(function ensureTeacherReportReachesStudentAlways() {
    // مراقبة أي عملية إدخال في student_notifications الخاصة بالتقارير لإرفاق كود التقرير الكامل معها
    const origFrom = supabaseClient.from.bind(supabaseClient);
    supabaseClient.from = function(tableName) {
        const builder = origFrom(tableName);
        if (tableName === 'student_notifications') {
            const origInsert = builder.insert.bind(builder);
            builder.insert = function(rows) {
                try {
                    if (Array.isArray(rows) && typeof collectCurrentFormReportData === 'function') {
                        rows.forEach(r => {
                            if (r && String(r.title || '').match(/تقرير الحصة|Progress Report/)) {
                                // لا تُرفق بيانات التقرير إلا إذا كان الإشعار موجّهاً للطالب المحدد حالياً في نموذج التقرير —
                                // منع تسريب تقرير طالب داخل إشعار طالب آخر
                                const selStdId = document.getElementById('form-student-select')?.value;
                                const selStd = (window.dbStudents || []).find(s => String(s.id).trim() === String(selStdId || '').trim());
                                if (!selStd || String(r.target || '').trim() !== String(selStd.name || '').trim()) return;
                                const repData = collectCurrentFormReportData();
                                r.body = `${r.body} || [JSON_REPORT] ${JSON.stringify(repData)}`;
                            }
                        });
                    }
                } catch (e) {}
                return origInsert(rows);
            };
        }
        return builder;
    };
})();

/* ---- block 7 ---- */
// =========================================================================
// ⚔️ إدارة مبارزات الأسئلة — المعلم (إضافة جديدة - بلوك منفصل آمن الحذف)
// المعلم يختار الطالبين والأسئلة. صف المبارزة يخزن الأسئلة بدون الإجابات
// الصحيحة، والتصحيح يتم على السيرفر عبر RPC (submit_duel_answers).
// أكواد SQL الكاملة في ملف safwat-supabase-setup.sql
// =========================================================================
(function () {
    const tIsAr = () => (typeof currentLang !== 'undefined' ? currentLang : 'ar') === 'ar';
    const tT = (ar, en) => tIsAr() ? ar : en;
    const tEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const tToast = (m, k) => { if (typeof showToast === 'function') showToast(m, k || 'info'); };
    let admStudents = null, admBank = null, admDuels = null, admBroken = false;

    let admStudentsErr = null;
    // [Safwat Duel Students Fix v3] مصادر متعددة + إعادة محاولات متدرجة + تعبئة تلقائية عند توفر البيانات + مراقبة فتح القسم + تشخيص في الكونسول
    function admScrapeVisibleStudentWidgets() {
        const out = []; const seen = new Set();
        const push = (id, name) => {
            name = String(name == null ? '' : name).trim();
            id = String(id == null ? '' : id).trim() || name;
            if (!name || seen.has(name)) return;
            seen.add(name); out.push({ id: id, name: name });
        };
        document.querySelectorAll('#mcq-group-checkboxes input.mcq-target-stu-cb').forEach(cb => push(cb.getAttribute('data-id'), cb.value));
        const single = document.getElementById('mcq-single-student-select');
        if (single) Array.from(single.options).forEach(o => { if (o.value) push(o.getAttribute('data-id'), (o.text || '').replace(/^👤\s*/, '').trim()); });
        ['wb-target-student', 'oral-exam-student', 'form-student-select', 'exam-student-select'].forEach(selId => {
            const el = document.getElementById(selId);
            if (el) Array.from(el.options).forEach(o => { if (o.value) push(o.value, (o.text || '').replace(/\((🇬🇧|🇸🇦).*?\)/g, '').replace(/^👤\s*/, '').trim()); });
        });
        return out;
    }

    function admDiag(stage) {
        try {
            console.log('[Safwat DuelDiag]', stage,
                '| dbStudents:', (typeof dbStudents !== 'undefined' && dbStudents ? dbStudents.length : 'n/a'),
                '| checkboxes:', document.querySelectorAll('#mcq-group-checkboxes input.mcq-target-stu-cb').length,
                '| formSelect:', (document.getElementById('form-student-select') || { options: [] }).options.length,
                '| examSelect:', (document.getElementById('exam-student-select') || { options: [] }).options.length,
                '| teacherId:', (typeof currentTeacherId !== 'undefined' ? currentTeacherId : 'n/a'),
                '| final:', (admStudents ? admStudents.length : 0));
        } catch (e) {}
    }

    async function admCollectStudentsOnce() {
        try {
            if (typeof window.getGuaranteedTeacherStudents === 'function') {
                const glist = await window.getGuaranteedTeacherStudents();
                if (glist && glist.length) return glist.map(s => ({ id: s.id, name: s.name }));
            }
        } catch (e) {}
        try { if (typeof window.populateMcqStudentsLists === 'function') await window.populateMcqStudentsLists(); } catch (e) {}
        const scraped = admScrapeVisibleStudentWidgets();
        if (scraped.length) return scraped;
        if (typeof dbStudents !== 'undefined' && dbStudents && dbStudents.length) return dbStudents.map(s => ({ id: s.id, name: s.name }));
        const tid = (typeof currentTeacherObj !== 'undefined' && currentTeacherObj && currentTeacherObj.id) ||
                    (typeof currentTeacherId !== 'undefined' && currentTeacherId) || window.currentTeacherId || null;
        let rows = null;
        admStudentsErr = null;
        if (tid) {
            try {
                const r = await supabaseClient.from('students').select('*').eq('teacher_id', tid).limit(500);
                if (r.error) { admStudentsErr = r.error; } else { rows = r.data || []; }
            } catch (e) { admStudentsErr = e; }
        }
        if (!rows || !rows.length) {
            try {
                const r2 = await supabaseClient.from('students').select('*').limit(500);
                if (r2.error) { admStudentsErr = admStudentsErr || r2.error; }
                else if (r2.data && r2.data.length) { rows = r2.data; }
            } catch (e) { admStudentsErr = admStudentsErr || e; }
        }
        return (rows || []).map(s => ({ id: s.id, name: s.name }));
    }

    async function admEnsureStudents() {
        admStudents = await admCollectStudentsOnce();
        for (const waitMs of [1000, 2500, 6000]) {
            if (admStudents.length) break;
            await new Promise(r => setTimeout(r, waitMs));
            admStudents = await admCollectStudentsOnce();
        }
        if (admStudents.length) admStudentsErr = null;
        admDiag('ensure-done');
    }

    function admFillSelects() {
        const ph = '<option value="">' + tT('— اختر الطالب —', '— pick a student —') + '</option>';
        const opts = (admStudents || []).map(s => '<option value="' + s.id + '">' + tEsc(s.name || s.id) + '</option>').join('');
        const a = document.getElementById('duel-st-a'), b = document.getElementById('duel-st-b');
        if (a) a.innerHTML = ph + opts;
        if (b) b.innerHTML = ph + opts;
    }

    function admRenderBank() {
        const box = document.getElementById('duel-bank-list'); if (!box) return;
        if (admBroken) { box.innerHTML = ''; return; }
        if (!admBank || !admBank.length) {
            box.innerHTML = '<p class="text-center text-slate-600 text-xs font-bold py-6">' + tT('البنك فاضي — أضف أول سؤال من الأسفل 👇', 'The bank is empty — add your first question below 👇') + '</p>';
            duelAdminCount(); return;
        }
        box.innerHTML = admBank.map(q =>
            '<label class="flex items-start gap-3 p-3 rounded-2xl border border-slate-200 hover:border-emerald-300 cursor-pointer transition">' +
                '<input type="checkbox" class="duel-q-check mt-1 accent-emerald-600 w-4 h-4 shrink-0" value="' + q.id + '" onchange="duelAdminCount()">' +
                '<span class="flex-1 text-xs font-bold text-slate-700">' + tEsc(q.q) +
                    '<span class="block text-[10px] text-slate-600 font-bold mt-0.5">' + (q.opts || []).map(tEsc).join(' • ') + '</span></span>' +
                '<button type="button" onclick="event.preventDefault(); duelAdminDelQ(' + q.id + ')" class="text-rose-400 hover:text-rose-600 text-xs font-black px-2 cursor-pointer" title="' + tT('حذف', 'Delete') + '">✕</button>' +
            '</label>').join('');
        duelAdminCount();
    }

    window.duelAdminCount = function () {
        const n = document.querySelectorAll('.duel-q-check:checked').length;
        const el = document.getElementById('duel-picked-count');
        if (el) el.innerText = tT('المحدد: ', 'Selected: ') + n;
    };

    window.duelAdminRandom = function () {
        const boxes = Array.from(document.querySelectorAll('.duel-q-check'));
        boxes.forEach(b => { b.checked = false; });
        for (let i = boxes.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = boxes[i]; boxes[i] = boxes[j]; boxes[j] = t; }
        boxes.slice(0, 5).forEach(b => { b.checked = true; });
        duelAdminCount();
    };

    window.duelAdminAddQ = async function () {
        const q = (document.getElementById('duel-newq-q').value || '').trim();
        const opts = [1, 2, 3, 4].map(i => (document.getElementById('duel-newq-o' + i).value || '').trim()).filter(Boolean);
        const correct = parseInt(document.getElementById('duel-newq-c').value, 10) - 1;
        if (!q || opts.length < 2 || !(correct >= 0 && correct < opts.length)) {
            return tToast(tT('⚠️ أكمل السؤال واختيارين على الأقل ورقم الإجابة الصحيحة', '⚠️ Complete the question, at least 2 options and the correct answer number'), 'warning');
        }
        try {
            const { error } = await supabaseClient.from('duel_questions').insert([{ q: q, opts: opts, correct: correct }]);
            if (error) throw error;
        } catch (e) { return tToast(tT('تعذر حفظ السؤال — تأكد من تنفيذ ملف SQL أولًا', 'Could not save the question — run the SQL file first'), 'error'); }
        ['duel-newq-q', 'duel-newq-o1', 'duel-newq-o2', 'duel-newq-o3', 'duel-newq-o4'].forEach(id => { document.getElementById(id).value = ''; });
        tToast(tT('✅ اتضاف السؤال للبنك', '✅ Question added to the bank'), 'success');
        window.renderDuelAdmin();
    };

    window.duelAdminDelQ = async function (id) {
        try { await supabaseClient.from('duel_questions').delete().eq('id', id); } catch (e) {}
        window.renderDuelAdmin();
    };

    window.duelAdminCreate = async function () {
        const a = document.getElementById('duel-st-a').value, b = document.getElementById('duel-st-b').value;
        if (!a || !b) return tToast(tT('⚠️ اختر الطالبين', '⚠️ Pick both students'), 'warning');
        if (a === b) return tToast(tT('⚠️ لازم طالبين مختلفين', '⚠️ Pick two different students'), 'warning');
        const ids = Array.from(document.querySelectorAll('.duel-q-check:checked')).map(x => parseInt(x.value, 10));
        if (ids.length < 2) return tToast(tT('⚠️ اختر سؤالين على الأقل من البنك', '⚠️ Pick at least 2 questions'), 'warning');
        // مهم: النسخة المحفوظة في المبارزة بدون correct — الإجابة الصحيحة لا تغادر جدول البنك
        const picked = (admBank || []).filter(q => ids.includes(q.id)).map(q => ({ id: q.id, q: q.q, opts: q.opts }));
        try {
            const { error } = await supabaseClient.from('quiz_duels').insert([{ challenger_id: a, opponent_id: b, questions: picked, status: 'active' }]);
            if (error) throw error;
        } catch (e) { return tToast(tT('تعذر إنشاء المبارزة — تأكد من تنفيذ ملف SQL أولًا', 'Could not create the duel — run the SQL file first'), 'error'); }
        tToast(tT('⚔️ المبارزة اتعملت بنجاح! هتظهر للطالبين في بوابتهم', '⚔️ Duel created! Both students will see it in their portals'), 'success');
        window.renderDuelAdmin();
    };

    function admRenderDuels() {
        const box = document.getElementById('duel-admin-list'); if (!box) return;
        if (!admDuels) { box.innerHTML = ''; return; }
        if (!admDuels.length) {
            box.innerHTML = '<p class="text-center text-slate-600 text-xs font-bold py-4">' + tT('لسه مفيش مبارزات', 'No duels yet') + '</p>';
            return;
        }
        const nm = id => { const s = (admStudents || []).find(x => String(x.id) === String(id)); return s ? tEsc(s.name) : ('…' + String(id).slice(0, 6)); };
        box.innerHTML = '<h4 class="text-sm font-black text-slate-700 pt-2">' + tT('المبارزات الحالية', 'Current duels') + '</h4>' + admDuels.map(d => {
            const done = d.status === 'completed';
            const chip = done
                ? '<span class="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black px-3 py-1 rounded-full">' + tT('مكتملة', 'Done') + '</span>'
                : '<span class="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-black px-3 py-1 rounded-full animate-pulse">' + tT('جارية', 'Live') + '</span>';
            const score = done ? '<span class="font-mono font-black text-sm text-slate-700" dir="ltr">' + (d.challenger_score ?? 0) + ' : ' + (d.opponent_score ?? 0) + '</span>' : '';
            return '<div class="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50">' +
                '<div class="flex items-center gap-2 text-xs font-black text-slate-700"><span>' + nm(d.challenger_id) + '</span><span class="text-amber-500">⚔️</span><span>' + nm(d.opponent_id) + '</span></div>' +
                '<div class="flex items-center gap-2">' + score + chip +
                '<button type="button" onclick="duelAdminDelete(' + d.id + ')" class="bg-rose-50 hover:bg-rose-100 text-rose-500 border border-rose-200 text-[10px] font-black px-3 py-1.5 rounded-xl cursor-pointer transition">' + tT('حذف', 'Delete') + '</button></div></div>';
        }).join('');
    }

    window.duelAdminDelete = async function (id) {
        if (!confirm(tT('حذف المبارزة نهائيًا؟', 'Delete this duel permanently?'))) return;
        try { await supabaseClient.from('quiz_duels').delete().eq('id', id); } catch (e) {}
        window.renderDuelAdmin();
    };

    window.renderDuelAdmin = async function () {
        const notice = document.getElementById('duel-admin-notice');
        try { await admEnsureStudents(); } catch (e) { admStudents = []; }
        admFillSelects();
        try {
            const { data, error } = await supabaseClient.from('duel_questions').select('id, q, opts, correct').order('id', { ascending: false }).limit(300);
            if (error) throw error;
            admBank = data || [];
            const { data: ds, error: e2 } = await supabaseClient.from('quiz_duels').select('*').order('created_at', { ascending: false }).limit(30);
            if (e2) throw e2;
            admDuels = ds || [];
            admBroken = false;
            if (notice) notice.innerHTML = '';
        } catch (e) {
            admBroken = true; admBank = []; admDuels = [];
            if (notice) notice.innerHTML = '<div class="bg-amber-50 border border-amber-300 text-amber-800 rounded-2xl p-4 text-xs font-bold leading-relaxed">' +
                tT('⚠️ جداول المبارزة مش متعملة في قاعدة البيانات لسه. نفّذ ملف ', '⚠️ Duel tables are not created yet. Run ') +
                '<b dir="ltr">safwat-supabase-setup-V7.sql</b>' +
                tT(' في Supabase SQL Editor وهتشتغل كل حاجة هنا فورًا.', ' in the Supabase SQL Editor and everything here works instantly.') + '</div>';
        }
        if (!admBroken && (!admStudents || !admStudents.length) && notice) {
            notice.innerHTML = '<div class="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 text-xs font-bold leading-relaxed">' +
                tT('⚠️ مفيش طلاب ظاهرين في القايمتين. غالبًا واحد من سببين: ', '⚠️ No students visible in the pickers. Usually one of two reasons: ') +
                tT('(١) الطلاب مش متسندين لحسابك كمعلم — من بوابة الأدمن اسند كل طالب لمعلمه. ', '(1) students are not assigned to your teacher account — assign each student to their teacher in the admin portal. ') +
                tT('(٢) سياسة قراءة الطلاب للمعلم مش مفعّلة — شغّل ملف ', '(2) the teacher read policy is missing — run ') +
                '<b dir="ltr">safwat-supabase-setup-V7.sql</b>.' +
                (admStudentsErr && admStudentsErr.message ? '<br><span dir="ltr" class="text-[10px] text-rose-400 font-mono">' + tEsc(admStudentsErr.message) + '</span>' : '') +
                '</div>';
        }
        admRenderBank(); admRenderDuels();
    };

    // دخول معاينة بدون قاعدة بيانات (للتطوير فقط)
    window.duelAdminRender = function (fake) {
        fake = fake || {};
        admBroken = false;
        admStudents = fake.students || [];
        admBank = fake.bank || [];
        admDuels = fake.duels || [];
        const notice = document.getElementById('duel-admin-notice'); if (notice) notice.innerHTML = '';
        admFillSelects(); admRenderBank(); admRenderDuels();
    };

    document.getElementById('lang-switcher')?.addEventListener('change', () => setTimeout(() => {
        if (!document.getElementById('sec-quizduels')?.classList.contains('active')) return;
        if (admBroken) { window.renderDuelAdmin(); return; }
        admFillSelects(); admRenderBank(); admRenderDuels();
    }, 80));

    // [Safwat Duel Students Fix v3] تعبئة تلقائية مضمونة: مرآة من قائمة المسابقة + مرآة من التعبئة العامة + مراقبة فتح القسم
    try {
        if (typeof window.populateMcqStudentsLists === 'function' && !window.populateMcqStudentsLists.__safwatDuelMirror) {
            const origPop = window.populateMcqStudentsLists;
            const wrappedPop = async function () {
                let r;
                try { r = await origPop.apply(this, arguments); }
                finally {
                    try {
                        if (!admStudents || !admStudents.length) {
                            const list = admScrapeVisibleStudentWidgets();
                            if (list.length) { admStudents = list; admStudentsErr = null; admFillSelects(); admDiag('mirror-mcq'); }
                        }
                    } catch (e) {}
                }
                return r;
            };
            wrappedPop.__safwatDuelMirror = true;
            window.populateMcqStudentsLists = wrappedPop;
        }
        if (typeof window.renderAllDataDynamic === 'function' && !window.renderAllDataDynamic.__safwatDuelMirror) {
            const origRAD = window.renderAllDataDynamic;
            const wrappedRAD = async function () {
                let r;
                try { r = await origRAD.apply(this, arguments); }
                finally {
                    try {
                        if (!admStudents || !admStudents.length) {
                            const list = await admCollectStudentsOnce();
                            if (list.length) { admStudents = list; admStudentsErr = null; admFillSelects(); admDiag('mirror-rad'); }
                        }
                    } catch (e) {}
                }
                return r;
            };
            wrappedRAD.__safwatDuelMirror = true;
            window.renderAllDataDynamic = wrappedRAD;
        }
        const secQD = document.getElementById('sec-quizduels');
        if (secQD && typeof MutationObserver !== 'undefined') {
            new MutationObserver(function () {
                if (!secQD.classList.contains('hidden')) {
                    admEnsureStudents().then(function () { admFillSelects(); }).catch(function () {});
                }
            }).observe(secQD, { attributes: true, attributeFilter: ['class'] });
        }
    } catch (e) {}
})();

/* ---- block 8 ---- */
(function(){
'use strict';
const smIsAr = () => (document.documentElement.lang || 'ar').startsWith('ar');
const smEsc = (s) => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const smCairoDateStr = (d) => new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(d || new Date());
const smCairoNow = () => new Date(new Date().toLocaleString('en-US',{timeZone:'Africa/Cairo'}));
const SM_WK_STARS = { pray_fajr:2, pray_dhuhr:2, pray_asr:2, pray_maghrib:2, pray_isha:2, q_read:10, q_listen:5, q_audio:15, q_attend:5, q_tasbeeh_33:5 };
let smStudents = null;

/* ---------- مجموعات القايمة الجانبية ---------- */
function smInitSidebarGroups(){
    const heads = document.querySelectorAll('#sidebar-nav .sg-head');
    if(!heads.length) return;
    heads.forEach(hd => {
        hd.addEventListener('click', () => { hd.parentElement.classList.toggle('sg-open'); smSaveSg(); });
        hd.addEventListener('keydown', (e) => { if(e.key==='Enter'||e.key===' '){ e.preventDefault(); hd.parentElement.classList.toggle('sg-open'); smSaveSg(); } });
    });
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('safwat_teacher_sg') || 'null'); } catch(e) {}
    document.querySelectorAll('#sidebar-nav .sg-group').forEach((g, i) => {
        g.classList.toggle('sg-open', saved ? !!saved[i] : i === 0);
    });
}
function smSaveSg(){
    try {
        const st = [...document.querySelectorAll('#sidebar-nav .sg-group')].map(g => g.classList.contains('sg-open'));
        localStorage.setItem('safwat_teacher_sg', JSON.stringify(st));
    } catch(e) {}
}

/* ---------- بيانات الطلاب ---------- */
async function smLoadStudents(){
    if(smStudents) return smStudents;
    const tid = window.currentTeacherId;
    if(!tid) return [];
    try {
        const { data } = await supabaseClient.from('students').select('*').eq('teacher_id', tid);
        smStudents = (data || []).slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'ar'));
    } catch(e) { smStudents = []; }
    return smStudents;
}
async function smFillStudentSelect(){
    const sel = document.getElementById('sm-student');
    if(!sel || sel.options.length > 1) return;
    const students = await smLoadStudents();
    students.forEach(s => {
        const o = document.createElement('option');
        o.value = s.id; o.textContent = s.name || s.id;
        sel.appendChild(o);
    });
}
const smStudentById = (id) => (smStudents || []).find(s => s.id === id) || null;
const smDuration = (s) => (s && s.session_duration) || 60;
const smFmtTime = (hi) => {
    const hh = Math.floor(hi/2), mm = (hi%2)*30;
    const h12 = ((hh+11)%12)+1, ap = hh < 12 ? (smIsAr()?'ص':'AM') : (smIsAr()?'م':'PM');
    return h12 + ':' + String(mm).padStart(2,'0') + ' ' + ap;
};

/* ---------- إدارة الجلسات ---------- */
window.smRenderSessions = async function(){
    const tbody = document.getElementById('sm-tbody');
    const dateEl = document.getElementById('sm-date');
    if(!tbody || !dateEl) return;
    const tid = window.currentTeacherId;
    if(!tid){ tbody.innerHTML = '<tr><td colspan="7" class="p-8 text-center text-slate-600 font-bold">...</td></tr>'; return; }
    if(!dateEl.value) dateEl.value = smCairoDateStr();
    await smFillStudentSelect();
    const dateVal = dateEl.value;
    const selSid = document.getElementById('sm-student').value;
    const jsDay = new Date(dateVal + 'T12:00:00').getDay();
    const dayIndex = (jsDay + 1) % 7; // السبت=0 في جدول المواعيد
    let slots = [], att = [];
    try {
        const r1 = await supabaseClient.from('teacher_slots').select('*').eq('teacher_id', tid).eq('status', 'booked');
        slots = r1.data || [];
        const r2 = await supabaseClient.from('attendance').select('*').eq('teacher_id', tid).eq('date', dateVal);
        att = r2.data || [];
    } catch(e) {}
    const attByStudent = {};
    att.forEach(a => { attByStudent[a.student_id] = a; });
    const now = smCairoNow();
    const todayStr = smCairoDateStr();
    const rows = slots.filter(sl => sl.day_index === dayIndex && (!selSid || sl.student_id === selSid))
        .sort((a,b) => a.hour_index - b.hour_index);
    if(!rows.length){
        tbody.innerHTML = `<tr><td colspan="7" class="p-8 text-center text-slate-600 font-bold">${smIsAr()?'لا توجد حصص محجوزة في هذا اليوم 🌿':'No booked sessions on this day 🌿'}</td></tr>`;
        return;
    }
    tbody.innerHTML = rows.map((sl, idx) => {
        const s = smStudentById(sl.student_id);
        const name = s ? (s.name || '—') : (sl.notes || '—');
        const dur = smDuration(s);
        const a = attByStudent[sl.student_id];
        const startMins = sl.hour_index * 30, endMins = startMins + dur;
        const nowMins = now.getHours()*60 + now.getMinutes();
        let stKey, stLabel;
        if(a && (a.status === 'present' || a.status === 'حضور منتظم')){ stKey='done'; stLabel = smIsAr()?'منعقدة':'Held'; }
        else if(a && String(a.status||'').startsWith('absent')){ stKey='absent'; stLabel = smIsAr()?'غياب':'Absent'; }
        else if(dateVal < todayStr || (dateVal === todayStr && nowMins > endMins)){ stKey='pending'; stLabel = smIsAr()?'معلّقة':'Pending'; }
        else if(dateVal === todayStr && nowMins >= startMins && nowMins <= endMins){ stKey='running'; stLabel = smIsAr()?'جارية الآن':'Running'; }
        else { stKey='waiting'; stLabel = smIsAr()?'بانتظار':'Waiting'; }
        const enterBtn = (dateVal === todayStr) ? `<button class="sm-act sm-act-enter" onclick="startActualSessionFromPortal('${sl.student_id}')" title="${smIsAr()?'فتح الزوم وبدء الحلقة':'Open Zoom & start'}">🚀 ${smIsAr()?'دخول':'Enter'}</button>` : '';
        const endBtn = (stKey === 'running' && window.endActualSessionAndRecordDuration) ? `<button class="sm-act sm-act-end" onclick="endActualSessionAndRecordDuration()">⏹️ ${smIsAr()?'إنهاء':'End'}</button>` : '';
        const docBtn = (stKey === 'pending' && window.quickMarkPresentAndOpenReport) ? `<button class="sm-act sm-act-doc" onclick="quickMarkPresentAndOpenReport('${sl.student_id}')">✅ ${smIsAr()?'توثيق':'Log'}</button>` : '';
        const absBtn = (stKey === 'pending' && window.quickMarkAbsentExcused) ? `<button class="sm-act sm-act-ghost" onclick="quickMarkAbsentExcused('${sl.student_id}')">❌ ${smIsAr()?'غياب':'Absent'}</button>` : '';
        const gearBtn = `<button class="sm-act sm-act-ghost" onclick="switchTab('schedule')" title="${smIsAr()?'إعدادات المواعيد':'Schedule settings'}">⚙️</button>`;
        const histBtn = `<button class="sm-act sm-act-doc" onclick="window.smShowHistory('${sl.student_id}')" title="${smIsAr()?'سجل تقارير الطالب':'Student reports'}">👁️</button>`;
        return `<tr class="sm-row-${stKey}">
            <td class="font-mono font-bold text-slate-600">${idx+1}</td>
            <td class="font-black text-slate-700" dir="ltr">${smFmtTime(sl.hour_index)}</td>
            <td class="font-black text-slate-800">${smEsc(name)}</td>
            <td><span class="font-bold text-slate-600">${smIsAr()?'قرآن وتجويد':'Quran & Tajweed'}</span> <span class="sm-dur" dir="ltr">${dur} ${smIsAr()?'د':'min'}</span></td>
            <td><span class="sm-badge sm-badge-${stKey}">${stLabel}</span></td>
            <td>${histBtn}</td>
            <td><div class="flex flex-wrap items-center justify-center gap-1.5">${enterBtn}${endBtn}${docBtn}${absBtn}${gearBtn}</div></td>
        </tr>`;
    }).join('');
};

window.smShowHistory = function(studentId){
    const sel = document.getElementById('form-student-select');
    if(sel){ sel.value = studentId; }
    if(window.openTeacherReportsHistory) window.openTeacherReportsHistory();
};

/* ---------- بطاقة الساعات والراتب ---------- */
let smSalaryData = null;
function smFmtHours(mins){
    const h2 = Math.floor(mins/60), m2 = Math.round(mins%60);
    return h2 + ':' + String(m2).padStart(2,'0');
}
function smFmtMoney(v){
    return v.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
}
function smPaintSalary(){
    if(!smSalaryData) return;
    const d = smSalaryData;
    document.getElementById('sm-taken-hours').textContent = smFmtHours(d.takenMins);
    document.getElementById('sm-remaining-hours').textContent = smFmtHours(d.remainingMins);
    const hasRate = d.rate != null && d.rate > 0;
    document.getElementById('sm-salary-today').textContent = hasRate ? smFmtMoney(d.takenMins/60*d.rate) : '—';
    document.getElementById('sm-salary-est').textContent = hasRate ? smFmtMoney((d.takenMins+d.remainingMins)/60*d.rate) : '—';
}
window.smSaveHourlyRate = async function(){
    const inp = document.getElementById('sm-hourly-rate');
    const v = parseFloat(inp && inp.value);
    if(!(v > 0)){ if(typeof showToast==='function') showToast('اكتب سعر ساعة صحيح الأول','warning'); return; }
    try { localStorage.setItem('safwat_teacher_hourly_rate', String(v)); } catch(e) {}
    if(smSalaryData){ smSalaryData.rate = v; smPaintSalary(); }
    try {
        if(window.currentTeacherId) await supabaseClient.from('teachers').update({ hourly_rate: v }).eq('id', String(window.currentTeacherId));
    } catch(e) { /* العمود قد لا يكون موجودًا قبل SQL V6 — محفوظ محليًا */ }
    if(typeof showToast==='function') showToast('✅ اتسجل سعر الساعة','success');
};
window.smRenderSalary = async function(){
    const tid = window.currentTeacherId;
    if(!tid || !document.getElementById('sm-salary-card')) return;
    const hdrName = document.getElementById('header-teacher-name');
    if(hdrName && hdrName.textContent.trim()) document.getElementById('sm-name').textContent = hdrName.textContent.replace(/^مرحباً بك،\s*/, '').replace(/^Welcome,\s*/, '').trim();
    const hdrAv = document.getElementById('teacher-avatar');
    if(hdrAv && hdrAv.src && !hdrAv.src.includes('ui-avatars')) document.getElementById('sm-avatar').src = hdrAv.src;
    // سعر الساعة: من سجل المعلم، وإلا محلي
    let rate = null;
    try {
        const r = await supabaseClient.from('teachers').select('hourly_rate').eq('id', String(tid)).maybeSingle();
        if(r.data && r.data.hourly_rate != null) rate = parseFloat(r.data.hourly_rate);
    } catch(e) {}
    if(!(rate > 0)){
        const lr = parseFloat(localStorage.getItem('safwat_teacher_hourly_rate') || '');
        if(lr > 0) rate = lr;
    }
    const rateInp = document.getElementById('sm-hourly-rate');
    if(rateInp && rate) rateInp.value = rate;
    const students = await smLoadStudents();
    const nowC = smCairoNow();
    const y = nowC.getFullYear(), mo = nowC.getMonth();
    const mStart = smCairoDateStr(new Date(y, mo, 1)), mEnd = smCairoDateStr(new Date(y, mo+1, 0));
    const todayStr = smCairoDateStr();
    let slots = [], att = [];
    try {
        const r1 = await supabaseClient.from('teacher_slots').select('*').eq('teacher_id', tid).eq('status', 'booked');
        slots = r1.data || [];
        const r2 = await supabaseClient.from('attendance').select('*').eq('teacher_id', tid).gte('date', mStart).lte('date', mEnd);
        att = r2.data || [];
    } catch(e) {}
    const daysInMonth = new Date(y, mo+1, 0).getDate();
    const todayNum = Number(todayStr.slice(8,10));
    let remainingMins = 0;
    slots.forEach(sl => {
        const s = smStudentById(sl.student_id);
        const dur = smDuration(s);
        for(let d = 1; d <= daysInMonth; d++){
            const jsDay = new Date(y, mo, d).getDay();
            if((jsDay + 1) % 7 !== sl.day_index) continue;
            if(d > todayNum) remainingMins += dur;
        }
    });
    let takenMins = 0;
    att.forEach(a => {
        const s = smStudentById(a.student_id);
        const dur = smDuration(s);
        if(a.status === 'present' || a.status === 'حضور منتظم') takenMins += dur;
    });
    smSalaryData = { takenMins, remainingMins, rate };
    smPaintSalary();
};

/* ---------- نبض الطلاب ---------- */
window.smRenderPulse = async function(){
    const body = document.getElementById('sm-pulse-body');
    if(!body) return;
    const tid = window.currentTeacherId;
    if(!tid) return;
    const students = await smLoadStudents();
    if(!students.length){ body.innerHTML = `<p class="text-center text-slate-600 font-bold py-4 text-sm">${smIsAr()?'لا يوجد طلاب بعد.':'No students yet.'}</p>`; return; }
    const ids = students.map(s => s.id);
    const todayStr = smCairoDateStr();
    const weekStart = smCairoDateStr(new Date(Date.now() - 6*86400000));
    let logs = [], duels = [], audios = [];
    try { const r = await supabaseClient.from('daily_quests_log').select('student_id,quest_id,date').in('student_id', ids).gte('date', weekStart); logs = r.data || []; } catch(e) {}
    try { const r = await supabaseClient.from('quiz_duels').select('*').eq('status','completed').or(`challenger_id.in.(${ids.map(safePostgrestId).filter(Boolean).join(',')}),opponent_id.in.(${ids.map(safePostgrestId).filter(Boolean).join(',')})`).order('created_at', { ascending: false }).limit(100); duels = r.data || []; } catch(e) {}
    try { const r = await supabaseClient.from('audio_assignments').select('student_id,status').in('student_id', ids).eq('status', 'pending'); audios = r.data || []; } catch(e) {}
    const per = {};
    ids.forEach(id => per[id] = { today:0, stars:0, audio:0, duel:null });
    logs.forEach(l => {
        const p = per[l.student_id]; if(!p) return;
        p.stars += SM_WK_STARS[l.quest_id] || 1;
        if(l.date === todayStr) p.today++;
    });
    audios.forEach(a => { if(per[a.student_id]) per[a.student_id].audio++; });
    duels.forEach(d => {
        [ ['challenger','opponent'], ['opponent','challenger'] ].forEach(([me, ot]) => {
            const mid = d[me+'_id'];
            if(per[mid] && !per[mid].duel){
                const my = d[me+'_score'], their = d[ot+'_score'];
                if(my == null || their == null) return;
                per[mid].duel = { my, their, win: my > their, tie: my === their };
            }
        });
    });
    body.innerHTML = students.map(s => {
        const p = per[s.id];
        const duelTxt = p.duel ? `⚔️ <b dir="ltr">${p.duel.my} - ${p.duel.their}</b> ${p.duel.tie ? (smIsAr()?'تعادل':'Tie') : (p.duel.win ? (smIsAr()?'فاز 🏆':'Won 🏆') : (smIsAr()?'خسر':'Lost'))}` : `<span class="text-slate-600">${smIsAr()?'لا مبارزات':'No duels'}</span>`;
        const audioTxt = p.audio > 0 ? `<span class="text-rose-500 font-black">🎙️ ${p.audio} ${smIsAr()?'بانتظار مراجعتك':'awaiting review'}</span>` : `<span class="text-slate-600">🎙️ 0</span>`;
        return `<div class="flex flex-wrap items-center gap-3 p-3 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition">
            <div class="flex-1 min-w-[130px] font-black text-slate-800 text-sm">${smEsc(s.name || '—')}</div>
            <div class="text-[11px] font-bold text-emerald-700">✅ ${smIsAr()?'مهام اليوم':'Today'}: ${p.today}</div>
            <div class="text-[11px] font-bold text-amber-600">⭐ ${smIsAr()?'٧ أيام':'7d'}: ${p.stars}</div>
            <div class="text-[11px] font-bold text-indigo-600">${duelTxt}</div>
            <div class="text-[11px] font-bold">${audioTxt}</div>
            <button class="sm-act sm-act-ghost" onclick="window.smShowHistory('${s.id}')">👁️ ${smIsAr()?'التقارير':'Reports'}</button>
        </div>`;
    }).join('');
};


/* ---------- [Safwat Teacher Pro] منظومة التصويب: حفظ الأخطاء منظمًا ---------- */
async function smSaveMistakesToDb(){
    try {
        const ms = (window.__smGetMistakes && window.__smGetMistakes()) || [];
        const st = window.__smGetAssessedStudent && window.__smGetAssessedStudent();
        if(!ms.length || !st || !window.currentTeacherId) return;
        const today = smCairoDateStr();
        const rows = ms.map(m => ({
            student_id: String(st.id),
            teacher_id: String(window.currentTeacherId),
            surah: m.surahNum || null,
            ayah: m.ayahNum || null,
            word_text: m.wordText || '',
            category: m.type || m.catKey || '',
            student_mistake: m.studentMistake || '',
            note: m.note || '',
            riwayah: m.riwayah || 'hafs',
            session_date: today
        }));
        await supabaseClient.from('recitation_mistakes').insert(rows);
    } catch(e) { /* الجدول قد لا يكون منشأً بعد — التقرير النصي يعمل كالمعتاد */ }
}
function smInstallMistakeSavers(){
    ['applyMistakesToDailyReport', 'applyMistakesToSanadReport', 'sendMushafMistakesWhatsApp'].forEach(fn => {
        const orig = window[fn];
        if(typeof orig !== 'function' || orig.__smWrapped) return;
        const wrapped = function(){ smSaveMistakesToDb(); return orig.apply(this, arguments); };
        wrapped.__smWrapped = true;
        window[fn] = wrapped;
    });
}

/* ---------- [Safwat Teacher Pro] سجل التصويبات المنظمة ---------- */
window.smOpenMistakesLog = async function(){
    const st = window.__smGetAssessedStudent && window.__smGetAssessedStudent();
    const isEn = (typeof currentMushafLangMode !== 'undefined' ? currentMushafLangMode : 'ar') === 'en';
    if(!st){ if(typeof showToast==='function') showToast(isEn?'Open the assessment for a student first':'افتح تقييم طالب الأول','warning'); return; }
    const modal = document.getElementById('sm-mistakes-log-modal');
    const list = document.getElementById('sm-mistakes-log-list');
    const nm = document.getElementById('sm-log-student-name');
    if(!modal || !list) return;
    if(nm) nm.innerText = (isEn ? 'Student: ' : 'الطالب: ') + (st.name || st.student_name || st.id);
    list.innerHTML = '<p class="text-center text-slate-600 text-sm font-bold py-10">' + (isEn?'Loading...':'جاري التحميل...') + '</p>';
    modal.classList.remove('hidden');
    try {
        const { data, error } = await supabaseClient.from('recitation_mistakes')
            .select('*').eq('student_id', String(st.id)).eq('teacher_id', String(window.currentTeacherId))
            .order('created_at', { ascending: false }).limit(150);
        if(error) throw error;
        const rows = data || [];
        if(!rows.length){
            list.innerHTML = '<div class="text-center py-12"><div class="text-4xl mb-3">🌿</div><p class="text-sm font-black text-emerald-700 dark:text-emerald-300">' + (isEn?'No saved corrections for this student yet':'لا توجد تصويبات محفوظة لهذا الطالب بعد') + '</p></div>';
            return;
        }
        const ST = {
            open:     { t: isEn?'Waiting for student':'بانتظار مراجعة الطالب', cls: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700' },
            reviewed: { t: isEn?'Student reviewed ✅':'راجعها الطالب ✅',        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700' },
            mastered: { t: isEn?'Mastered 🌟':'أتقنها 🌟',                       cls: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-700' }
        };
        const RW = { hafs:'حفص', shubah:'شعبة', shouba:'شعبة', warsh:'ورش', qalun:'قالون', qaloon:'قالون', duri:'الدوري', doori:'الدوري', susi:'السوسي', bazzi:'البزي', qunbul:'قنبل', ibn_amir:'ابن عامر', hamza:'حمزة والكسائي', abu_jaafar:'أبو جعفر ويعقوب', indopak:'المصحف الهندي' };
        const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
        list.innerHTML = rows.map(r => {
            const stx = ST[r.status] || ST.open;
            return '<div class="border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 bg-white dark:bg-slate-900 space-y-1.5">' +
                '<div class="flex flex-wrap items-center justify-between gap-2">' +
                    '<span class="text-base font-black text-slate-800 dark:text-slate-100" style="font-family:\'Amiri Quran\',serif">' + esc(r.word_text||'') + '</span>' +
                    '<span class="text-[10px] font-black px-2.5 py-1 rounded-lg border ' + stx.cls + '">' + stx.t + '</span>' +
                '</div>' +
                '<div class="flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-bold text-slate-700 dark:text-slate-400">' +
                    (r.surah ? '<span>📖 ' + (isEn?'Surah ':'سورة ') + r.surah + (r.ayah ? ' : ' + r.ayah : '') + '</span>' : '') +
                    (r.category ? '<span>🏷️ ' + esc(r.category) + '</span>' : '') +
                    (r.riwayah && r.riwayah !== 'hafs' ? '<span>📜 ' + (RW[r.riwayah]||r.riwayah) + '</span>' : '') +
                    (r.session_date ? '<span>🗓️ ' + esc(r.session_date) + '</span>' : '') +
                '</div>' +
                (r.student_mistake ? '<p class="text-[11px] font-bold text-rose-600 dark:text-rose-400">' + (isEn?'Read: ':'قرأها: ') + esc(r.student_mistake) + '</p>' : '') +
                (r.note ? '<p class="text-[11px] font-bold text-slate-600 dark:text-slate-300">💡 ' + esc(r.note) + '</p>' : '') +
                (r.status !== 'mastered' ? '<button type="button" onclick="smMistakeMastered(' + r.id + ')" class="mt-1 text-[10px] font-black bg-teal-600 hover:bg-teal-700 text-white px-3.5 py-1.5 rounded-xl transition cursor-pointer">' + (isEn?'Mark mastered 🌟':'تم الإتقان 🌟') + '</button>' : '') +
            '</div>';
        }).join('');
    } catch(e) {
        list.innerHTML = '<p class="text-center text-rose-400 text-sm font-bold py-10">' + (isEn?'Could not load the log — make sure SQL V5 ran':'تعذر تحميل السجل — تأكد من تنفيذ SQL V5') + '</p>';
    }
};
window.smMistakeMastered = async function(id){
    try {
        const { error } = await supabaseClient.from('recitation_mistakes').update({ status: 'mastered' }).eq('id', id);
        if(error) throw error;
        window.smOpenMistakesLog();
    } catch(e) { if(typeof showToast==='function') showToast('خطأ — حاول تاني','error'); }
};

/* ---------- الإقلاع ---------- */
async function smBoot(){
    smInitSidebarGroups();
    const dateEl = document.getElementById('sm-date');
    if(dateEl && !dateEl.value) dateEl.value = smCairoDateStr();
    if(dateEl) dateEl.addEventListener('change', () => window.smRenderSessions());
    const selEl = document.getElementById('sm-student');
    if(selEl) selEl.addEventListener('change', () => window.smRenderSessions());
    await smLoadStudents();
    smFillStudentSelect();
    smRenderSalary();
    smRenderPulse();
    // تحديث الأرقام الحقيقية كل ما يرجع للرئيسية (بعد توثيق حضور مثلًا)
    const dashNav = document.getElementById('nav-dashboard');
    if(dashNav) dashNav.addEventListener('click', () => { smRenderSalary(); smRenderPulse(); });
    smInstallMistakeSavers();
    /* [Safwat Cleanup] تعطيل نظام فواتير الطلاب — بطلب المالك: لا فلوس طلاب في بوابة المعلم */
    window.renderFinancials = function(){};
    window.exportMonthlyFinancialsCSV = function(){};
    window.printStudentMonthlyInvoice = function(){};
}
let smTries = 0;
const smTimer = setInterval(() => {
    if(window.currentTeacherId){ clearInterval(smTimer); smBoot(); }
    else if(++smTries > 90) clearInterval(smTimer);
}, 1000);
})();

/* ---- block 9 ---- */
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
            if (!idxs.length) { list.innerHTML = '<p class="text-center text-slate-600 text-sm font-bold py-10">' + T('لا توجد متشابهات مسجلة هنا', 'No mutashabihat recorded here') + '</p>'; return; }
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
                        '<button type="button" onclick="mtOpenAssign(' + i + ')" class="text-[11px] font-black bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-xl transition cursor-pointer">🎯 ' + T('تعيين لطالب', 'Assign') + '</button>' +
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
            box.innerHTML = '<p class="text-center text-slate-600 text-sm font-bold py-6">' + T('⏳ جاري تحميل المقارنة...', '⏳ loading compare...') + '</p>';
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
                        '<button type="button" onclick="document.getElementById(\'mt-compare\').classList.add(\'hidden\')" class="text-slate-600 hover:text-slate-600 font-black cursor-pointer">✕</button>' +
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
            mtLoadAssignments();
        };
        
        // ===== [معلم] تعيين متشابه لطالب + إدارة المهام =====
        async function mtLoadStudents() {
            const sel = document.getElementById('mt-assign-student'); if (!sel) return;
            const tid = window.currentTeacherId || null;
            let rows = [];
            try {
                if (tid) { const r = await supabaseClient.from('students').select('id,name').eq('teacher_id', tid).limit(500); if (!r.error) rows = r.data || []; }
                if (!rows.length) { const r2 = await supabaseClient.from('students').select('id,name').limit(500); if (!r2.error) rows = r2.data || []; }
            } catch (e) {}
            sel.innerHTML = '<option value="">' + T('— اختر الطالب —', '— pick a student —') + '</option>' + rows.map(s => '<option value="' + s.id + '">' + esc(s.name || s.id) + '</option>').join('');
        }
        window.mtOpenAssign = function (idx) {
            MT.assignIdx = idx;
            const p = document.getElementById('mt-assign-panel'); if (!p) return;
            const lbl = mtRefLabel(MT.entries[idx].srcAbs);
            document.getElementById('mt-assign-ref').innerText = '🎯 ' + T('تعيين: ', 'Assigning: ') + lbl.text;
            p.classList.remove('hidden');
            mtLoadStudents();
            p.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
        window.mtSaveAssign = async function () {
            const sel = document.getElementById('mt-assign-student');
            const sid = sel && sel.value;
            if (!sid || MT.assignIdx == null) return toast(T('اختر الطالب الأول', 'Pick a student first'), 'warning');
            const lbl = mtRefLabel(MT.entries[MT.assignIdx].srcAbs);
            const note = (document.getElementById('mt-assign-note') || {}).value || '';
            try {
                const { error } = await supabaseClient.from('mutashabihat_assignments').insert({
                    teacher_id: String(window.currentTeacherId), student_id: String(sid),
                    surah: lbl.surah, ayah: parseInt(lbl.ref.split(':')[1], 10), note: note.trim() || null
                });
                if (error) throw error;
                toast(T('✅ اتعيّنت للطالب — هيشوفها مثبتة عنده', '✅ Assigned — the student will see it pinned'), 'success');
                document.getElementById('mt-assign-panel').classList.add('hidden');
                mtLoadAssignments();
            } catch (e) { toast(T('حصل خطأ — تأكد من تنفيذ SQL V6', 'Error — make sure SQL V6 ran'), 'error'); }
        };
        async function mtLoadAssignments() {
            const box = document.getElementById('mt-assignments-list'); if (!box || !window.currentTeacherId) return;
            try {
                const { data, error } = await supabaseClient.from('mutashabihat_assignments')
                    .select('id,student_id,surah,ayah,card_id,note,created_at,students(name),mutashabihat_cards(title_ar,title_en,image_url)')
                    .eq('teacher_id', String(window.currentTeacherId))
                    .order('created_at', { ascending: false }).limit(100);
                if (error) throw error;
                const rows = data || [];
                if (!rows.length) { box.innerHTML = '<p class="text-center mt-muted text-xs font-bold py-4">' + T('مفيش مهام معيّنة حاليًا', 'No assignments yet') + '</p>'; return; }
                box.innerHTML = rows.map(r =>
                    '<div class="flex flex-wrap items-center justify-between gap-2 border border-amber-200/70 rounded-xl px-3.5 py-2.5 mt-cream shadow-xs">' +
                        '<span class="text-xs font-black text-emerald-950">👤 ' + esc((r.students && r.students.name) || r.student_id) + ' ← ' + (r.card_id
                            ? ('🗂️ ' + esc((r.mutashabihat_cards && ((currentLang === 'ar' ? (r.mutashabihat_cards.title_ar || r.mutashabihat_cards.title_en) : (r.mutashabihat_cards.title_en || r.mutashabihat_cards.title_ar)))) || T('بطاقة متشابهات', 'Mutashabihat card')))
                            : ('📖 ' + esc(mtSurahName(r.surah)) + ' ' + digits(r.surah) + ':' + digits(r.ayah))) + '</span>' +
                        '<span class="flex items-center gap-2">' +
                            (r.note ? '<span class="text-[10px] font-bold text-slate-600">' + esc(r.note) + '</span>' : '') +
                            (r.card_id ? '' : '<button type="button" onclick="mtOpenRef(' + r.surah + ',' + r.ayah + ')" class="text-[10px] font-black text-teal-700 dark:text-teal-300 hover:underline cursor-pointer">⚖️</button>') +
                            '<button type="button" onclick="mtDelAssign(' + r.id + ')" class="text-[10px] font-black text-rose-500 hover:text-rose-600 cursor-pointer">🗑️</button>' +
                        '</span>' +
                    '</div>').join('');
            } catch (e) {
                box.innerHTML = '<p class="text-center text-slate-600 text-xs font-bold py-4">' + T('تعذر التحميل — نفّذ SQL V6', 'Could not load — run SQL V6') + '</p>';
            }
        }
        window.mtRefreshAssignments = function () { try { mtLoadAssignments(); } catch (e) {} };
        window.mtDelAssign = async function (id) {
            try {
                await supabaseClient.from('mutashabihat_assignments').delete().eq('id', id);
                mtLoadAssignments();
            } catch (e) { toast(T('حصل خطأ', 'Error'), 'error'); }
        };

    })();

/* ---- block 10 ---- */
(function () {
    'use strict';
    var escAB = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
    var isEnAB = function () { return (typeof currentLang !== 'undefined' ? currentLang : 'ar') === 'en'; };
    var T = function (a, e) { return isEnAB() ? e : a; };
    var studentsAB = function () { return window.dbStudents || []; };
    var sklRow = '<div class="skl" style="height:64px;border-radius:16px;"></div>';

    /* ---------- أ) متابعة التصويبات ---------- */
    window.renderCorrTrack = async function () {
        var list = document.getElementById('ct-list'); if (!list) return;
        list.innerHTML = sklRow + sklRow + sklRow;
        try {
            if (!window.currentTeacherId) throw new Error('no-auth');
            var r = await supabaseClient.from('recitation_mistakes').select('student_id,status')
                .eq('teacher_id', String(window.currentTeacherId)).limit(2000);
            if (r.error) throw r.error;
            var rows = r.data || [];
            if (!rows.length) {
                list.innerHTML = '<div class="text-center py-14"><div class="text-4xl mb-3">🌿</div><p class="text-sm font-black text-teal-700 dark:text-teal-300">' + T('لسه مفيش تصويبات متسجلة - أول ما توثّق تصويب من شاشة التقييم هيظهر هنا', 'No corrections logged yet - they appear here once you log one from the assessment screen') + '</p></div>';
                return;
            }
            var byStudent = {};
            rows.forEach(function (m) {
                var k = String(m.student_id);
                if (!byStudent[k]) byStudent[k] = { total: 0, open: 0, reviewed: 0, mastered: 0 };
                byStudent[k].total++;
                if (m.status === 'mastered') byStudent[k].mastered++;
                else if (m.status === 'reviewed') byStudent[k].reviewed++;
                else byStudent[k].open++;
            });
            var nameOf = function (id) {
                var s = studentsAB().find(function (x) { return String(x.id) === String(id); });
                return s ? (s.name || id) : id;
            };
            var keys = Object.keys(byStudent).sort(function (a, b) { return byStudent[b].open - byStudent[a].open; });
            list.innerHTML = keys.map(function (k) {
                var g = byStudent[k];
                var pct = g.total ? Math.round(g.mastered / g.total * 100) : 0;
                return '<div class="border border-slate-200 dark:border-slate-700 rounded-2xl p-4 bg-gradient-to-l from-white to-slate-50/80 dark:from-slate-900 dark:to-slate-950/60 flex flex-wrap items-center gap-4">'
                    + '<div class="min-w-[140px] flex-1"><p class="font-black text-slate-800 dark:text-slate-100 text-sm">' + escAB(nameOf(k)) + '</p>'
                    + '<div class="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold mt-1.5">'
                    + '<span class="text-amber-600 dark:text-amber-400">⏳ ' + g.open + ' ' + T('مفتوحة', 'open') + '</span>'
                    + '<span class="text-emerald-600 dark:text-emerald-400">👀 ' + g.reviewed + ' ' + T('راجعها', 'reviewed') + '</span>'
                    + '<span class="text-teal-600 dark:text-teal-400">🌟 ' + g.mastered + ' ' + T('أتقنها', 'mastered') + '</span>'
                    + '</div></div>'
                    + '<div class="w-36"><div class="flex items-center justify-between text-[10px] font-black text-slate-700 dark:text-slate-400 mb-1"><span>' + T('نسبة الإتقان', 'Mastery') + '</span><span>' + pct + '%</span></div>'
                    + '<div class="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"><div class="h-full rounded-full bg-gradient-to-l from-teal-600 to-emerald-500" style="width:' + pct + '%"></div></div></div>'
                    + '<button type="button" onclick="window.ctViewStudent(\'' + escAB(k) + '\')" class="bg-teal-700 hover:bg-teal-800 text-white text-[11px] font-black px-4 py-2 rounded-xl transition cursor-pointer shadow-sm">' + T('📋 السجل الكامل', '📋 Full log') + '</button>'
                    + '</div>';
            }).join('');
        } catch (e) {
            list.innerHTML = '<p class="text-center text-rose-400 text-sm font-bold py-10">' + T('تعذّر التحميل - تأكد من تنفيذ SQL V5', 'Could not load - make sure SQL V5 ran') + '</p>';
        }
    };

    window.ctViewStudent = function (studentId) {
        var _orig = window.__smGetAssessedStudent;
        window.__smGetAssessedStudent = function () {
            var s = studentsAB().find(function (x) { return String(x.id) === String(studentId); });
            return s || { id: studentId, name: studentId };
        };
        try { window.smOpenMistakesLog(); } catch (e) {}
        window.__smGetAssessedStudent = _orig;
    };

    /* ---------- ب) تقرير ولي الأمر الأسبوعي ---------- */
    var prCache = {};
    window.renderParentReport = async function () {
        var list = document.getElementById('pr-list'); if (!list) return;
        list.innerHTML = sklRow + sklRow;
        try {
            if (!window.currentTeacherId) throw new Error('no-auth');
            // [Safwat Monthly] نافذة التقرير بقت الشهر الحالي بدل آخر 7 أيام (بنفس حساب الشهر المحلي المستخدم في باقي أرقام المنصة)
            var nowPR = new Date();
            var monthStartPR = new Date(nowPR.getFullYear(), nowPR.getMonth(), 1);
            var since = nowPR.getFullYear() + '-' + String(nowPR.getMonth() + 1).padStart(2, '0') + '-01';
            var att = await supabaseClient.from('attendance').select('student_id,status,notes,date')
                .eq('teacher_id', String(window.currentTeacherId)).gte('date', since).order('date', { ascending: false }).limit(1000);
            var mis = await supabaseClient.from('recitation_mistakes').select('student_id,status,created_at')
                .eq('teacher_id', String(window.currentTeacherId)).gte('created_at', monthStartPR.toISOString()).limit(1000);
            if (att.error) throw att.error;
            var attRows = att.data || [], misRows = (mis && !mis.error && mis.data) ? mis.data : [];
            prCache = {};
            studentsAB().forEach(function (st) {
                var id = String(st.id);
                var mine = attRows.filter(function (a) { return String(a.student_id) === id && a.status === 'present'; });
                var myMis = misRows.filter(function (m) { return String(m.student_id) === id; });
                prCache[id] = {
                    sessions: mine.length,
                    achievement: mine.length && mine[0].notes ? summarizeSessionReportNote(mine[0].notes, !isEnAB()) : '',
                    misNew: myMis.filter(function (m) { return m.status === 'open'; }).length,
                    misReviewed: myMis.filter(function (m) { return m.status === 'reviewed'; }).length,
                    misMastered: myMis.filter(function (m) { return m.status === 'mastered'; }).length
                };
            });
            var studs = studentsAB();
            if (!studs.length) { list.innerHTML = '<p class="text-center text-slate-600 text-sm font-bold py-10">' + T('مفيش طلاب متسجلين', 'No students yet') + '</p>'; return; }
            list.innerHTML = studs.map(function (st) {
                var id = String(st.id), d = prCache[id] || { sessions: 0, achievement: '', misNew: 0, misReviewed: 0, misMastered: 0 };
                return '<div class="border border-amber-200/70 dark:border-amber-800/40 rounded-2xl p-4 bg-gradient-to-br from-amber-50/70 to-white dark:from-amber-950/20 dark:to-slate-900 space-y-2.5 shadow-sm">'
                    + '<p class="font-black text-slate-800 dark:text-slate-100 text-sm">👤 ' + escAB(st.name || id) + '</p>'
                    + '<div class="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">'
                    + '<span>✅ ' + d.sessions + ' ' + T('حلقات الشهر', 'sessions this month') + '</span>'
                    + '<span>✍️ ' + d.misNew + ' ' + T('تصويب جديد', 'new corrections') + '</span>'
                    + '<span>🌟 ' + d.misMastered + ' ' + T('أتقنها', 'mastered') + '</span>'
                    + '<span>⭐ ' + (st.stars_balance || 0) + ' ' + T('نجمة', 'stars') + '</span>'
                    + '</div>'
                    + (d.achievement ? '<p class="text-[11px] font-bold text-teal-700 dark:text-teal-300">📖 ' + escAB(d.achievement) + '</p>' : '')
                    + '<button type="button" onclick="window.sendParentWeeklyReport(\'' + escAB(id) + '\')" class="w-full bg-gradient-to-l from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-[11px] font-black py-2.5 rounded-xl transition cursor-pointer shadow-sm">' + T('📨 إرسال التقرير لولي الأمر', '📨 Send to parent') + '</button>'
                    + '</div>';
            }).join('');
        } catch (e) {
            list.innerHTML = '<p class="text-center text-rose-400 text-sm font-bold py-10">' + T('تعذّر التحميل - تأكد من تنفيذ SQL V5', 'Could not load - make sure SQL V5 ran') + '</p>';
        }
    };

    window.sendParentWeeklyReport = async function (target) {
        var studs = target === 'all' ? studentsAB() : studentsAB().filter(function (s) { return String(s.id) === String(target); });
        if (!studs.length) { if (typeof showToast === 'function') showToast(T('مفيش طلاب', 'No students'), 'warning'); return; }
        if (!Object.keys(prCache).length && window.renderParentReport) await window.renderParentReport();
        if (typeof showToast === 'function') showToast(T('⏳ جاري إرسال التقارير...', '⏳ Sending reports...'), 'info');
        for (var i = 0; i < studs.length; i++) {
            var st = studs[i], d = prCache[String(st.id)] || { sessions: 0, achievement: '', misNew: 0, misReviewed: 0, misMastered: 0 };
            var isEn = (typeof getStudentPreferredLang === 'function') && getStudentPreferredLang(st) === 'en';
            var msg = isEn
                ? '🕌 *Safwat Al-Huffaz Academy*\n📊 *Monthly Parent Report*\n━━━━━━━━━━━━━━━━━━\n👤 *Student:* ' + st.name + '\n✅ *Sessions this month:* ' + d.sessions + '\n📖 *Latest achievement:* ' + (d.achievement || 'Active revision') + '\n✍️ *Recitation corrections:* ' + d.misNew + ' new, ' + d.misReviewed + ' reviewed, ' + d.misMastered + ' mastered 🌟\n⭐ *Merit stars:* ' + (st.stars_balance || 0) + '\n━━━━━━━━━━━━━━━━━━\n✨ *Jazakum Allahu Khairan for your follow-up!*'
                : '🕌 *أكاديمية صفوة الحفاظ للقرآن الكريم*\n📊 *تقرير الشهر لولي الأمر*\n━━━━━━━━━━━━━━━━━━\n👤 *الطالب البطل:* ' + st.name + '\n✅ *حلقات الشهر:* ' + d.sessions + ' حلقة\n📖 *آخر إنجاز:* ' + (d.achievement || 'مراجعة وتثبيت') + '\n✍️ *تصويبات التلاوة:* ' + d.misNew + ' جديدة، ' + d.misReviewed + ' راجعها، ' + d.misMastered + ' أتقنها 🌟\n⭐ *نجوم الشرف:* ' + (st.stars_balance || 0) + ' نجمة\n━━━━━━━━━━━━━━━━━━\n✨ *شكر الله حرصكم ومتابعتكم الطيبة لبطل القرآن!*';
            try { await dispatchMessageViaFreeWhatsAppGatewayOrDirect(st, msg); } catch (e) {}
        }
        if (typeof showToast === 'function') showToast(T('✅ التقارير اتبعتت', '✅ Reports sent'), 'success');
    };
})();

/* ---- block 11 ---- */
(function () {
    'use strict';
    function luxInject() {
        var w = document.getElementById('cert-live-preview-wrapper');
        if (!w || w.dataset.luxDone) return;
        w.dataset.luxDone = '1';

        var pat = document.createElement('div');
        pat.className = 'lux-pattern';
        pat.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><defs><pattern id="luxp" width="72" height="72" patternUnits="userSpaceOnUse"><g fill="none" stroke="#B8860B" stroke-width="1"><path d="M36 8 L44 28 L64 36 L44 44 L36 64 L28 44 L8 36 L28 28 Z"/><circle cx="36" cy="36" r="5"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#luxp)"/></svg>';
        w.insertBefore(pat, w.firstChild);

        ['tl', 'tr', 'bl', 'br'].forEach(function (pos) {
            var c = document.createElement('div');
            c.className = 'lux-corner ' + pos;
            c.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%"><g fill="none" stroke="#B8860B" stroke-width="2.2"><path d="M2,60 Q2,2 60,2"/><path d="M10,60 Q10,10 60,10" stroke-width="1.1" opacity=".6"/><path d="M50,18 L56,32 L70,32 L59,41 L63,55 L50,46 L37,55 L41,41 L30,32 L44,32 Z" fill="#C59B27" stroke="none" opacity=".85"/></g></svg>';
            w.appendChild(c);
        });

        var acad = document.getElementById('prev-cert-academy');
        if (acad) {
            var dv = document.createElement('div');
            dv.className = 'lux-divider';
            dv.innerHTML = '<svg width="60" height="14" viewBox="0 0 60 14"><path d="M30 1 L36 7 L30 13 L24 7 Z" fill="#B8860B"/><path d="M12 3.5 L15.5 7 L12 10.5 L8.5 7 Z" fill="#C59B27" opacity=".7"/><path d="M48 3.5 L51.5 7 L48 10.5 L44.5 7 Z" fill="#C59B27" opacity=".7"/></svg>';
            acad.parentNode.insertBefore(dv, acad.nextSibling);
        }

        var sealsGrid = w.querySelector('.grid.grid-cols-3');
        if (sealsGrid) {
            var sig = document.createElement('div');
            sig.className = 'flex flex-wrap items-end justify-between gap-4 mt-5 px-2';
            sig.innerHTML =
                '<div class="lux-sig"><div class="lux-sig-name" id="lux-teacher-sig">فضيلة المعلم</div><div class="lux-sig-line"></div><div class="lux-sig-lbl" data-ar="توقيع المعلم المشرف" data-en="Instructor Signature">توقيع المعلم المشرف</div></div>'
                + '<div class="lux-sig"><div class="lux-sig-name">أكاديمية صفوة الحفاظ</div><div class="lux-sig-line"></div><div class="lux-sig-lbl" data-ar="توقيع الإدارة" data-en="Academy Management">توقيع الإدارة</div></div>';
            sealsGrid.parentNode.insertBefore(sig, sealsGrid.nextSibling);
        }

        var _origUCP = window.updateCertificateLivePreview;
        window.updateCertificateLivePreview = function () {
            if (_origUCP) _origUCP.apply(this, arguments);
            var s = document.getElementById('lux-teacher-sig');
            var t = document.getElementById('prev-cert-teacher-name');
            if (s && t) s.textContent = t.textContent;
        };
        if (window.updateCertificateLivePreview) { try { window.updateCertificateLivePreview(); } catch (e) {} }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', luxInject);
    else luxInject();
})();

/* ---- block 12 ---- */
/* [Safwat AutoNotify] teacher side */
(function(){
    if (window.__anLoaded) return;
    window.__anLoaded = true;
    var CFG_KEY = 'Safwat_AutoNotify_Cfg';
    var cfg = { absence: true, juz: true };
    try { Object.assign(cfg, JSON.parse(localStorage.getItem(CFG_KEY) || '{}')); } catch(e) {}
    function saveCfg(){ try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch(e){} }
    var isAr = function(){ return (document.documentElement.lang || 'ar').startsWith('ar'); };

    /* نهايات الأجزاء الثلاثين (سورة:آية) */
    var JUZ_ENDS = [[2,141],[2,252],[3,92],[4,23],[4,147],[5,81],[6,110],[7,87],[8,40],[9,92],[11,5],[12,52],[14,52],[16,128],[18,74],[20,135],[22,78],[25,20],[27,55],[29,45],[33,30],[36,27],[39,31],[41,46],[45,37],[51,30],[57,29],[66,12],[77,50],[114,6]];

    /* تخزين آخر تقرير لاستخدامه في فحص إتمام الجزء */
    if (typeof collectCurrentFormReportData === 'function') {
        var _origCollect = collectCurrentFormReportData;
        collectCurrentFormReportData = function(){
            var d = _origCollect.apply(this, arguments);
            try { window.__anLastReport = { data: d, ts: Date.now() }; } catch(e){}
            return d;
        };
    }

    /* التفاف مرسل الواتساب: بوابة الغياب + تهنئة إتمام الجزء */
    var _origSend = window.sendSilentCloudWhatsApp;
    if (typeof _origSend === 'function') {
        window.sendSilentCloudWhatsApp = async function(studentObj, messageText){
            if (window.__anMute) return false;
            var r = await _origSend.apply(this, arguments);
            try {
                var snap = window.__anLastReport;
                if (cfg.juz && snap && (Date.now() - snap.ts < 10000) && studentObj) {
                    var nw = snap.data && snap.data.quran && snap.data.quran.new;
                    if (nw && nw.sT && nw.aT) {
                        var sT = parseInt(nw.sT, 10), aT = parseInt(nw.aT, 10);
                        for (var j = 1; j <= 30; j++) {
                            if (JUZ_ENDS[j-1][0] === sT && JUZ_ENDS[j-1][1] === aT) {
                                window.__anLastReport = null;
                                var sName = '';
                                try { var so = (typeof quranSurahs !== 'undefined' ? quranSurahs : []).find(function(s){ return s.id == sT; }); sName = so ? (isAr() ? so.ar : so.en) : sT; } catch(e){ sName = sT; }
                                var msg = isAr()
                                    ? '🕌 *أكاديمية صفوة الحفاظ*\n🌟 *مبارك إتمام الجزء ' + j + '!*\n👤 الطالب: ' + studentObj.name + '\n📖 أتمّ بحمد الله حفظ الجزء ' + j + ' حتى نهاية سورة ' + sName + '.\nنسأل الله أن يجعل القرآن ربيع قلبه وشفيعه يوم القيامة 🤲'
                                    : '🕌 *Safwat Al-Huffaz Academy*\n🌟 *Juz ' + j + ' Completed!*\n👤 Student: ' + studentObj.name + '\n📖 Alhamdulillah, completed memorizing Juz ' + j + ' through the end of Surah ' + sName + '.\nMay Allah make the Quran an intercessor for them 🤲';
                                setTimeout(function(){ _origSend(studentObj, msg); }, 1800);
                                break;
                            }
                        }
                    }
                }
            } catch(e){ console.warn('[Safwat AutoNotify]', e); }
            return r;
        };
    }

    /* بوابة الغياب: كتم إرسال الواتساب فقط (إشعار البوابة الداخلي يفضل شغال) */
    ['quickMarkAbsentExcused', 'quickMarkAbsentUnexcused'].forEach(function(fn){
        var prev = window[fn];
        if (typeof prev === 'function') {
            window[fn] = async function(){
                if (!cfg.absence) window.__anMute = true;
                try { return await prev.apply(this, arguments); }
                finally { window.__anMute = false; }
            };
        }
    });

    /* زرارين التحكم في مركز الإشعارات تحت مفاتيح الأوتوبايلوت */
    function buildUI(){
        var cb = document.getElementById('autopilot-on-report-cb');
        if (!cb || document.getElementById('an-absence-cb')) return;
        var host = cb.closest('label');
        if (!host || !host.parentNode) return;
        function mk(id, key, ar, en){
            var l = document.createElement('label');
            l.className = 'flex items-center justify-between cursor-pointer py-1';
            var span = document.createElement('span');
            span.setAttribute('data-ar', ar); span.setAttribute('data-en', en);
            span.textContent = isAr() ? ar : en;
            var inp = document.createElement('input');
            inp.type = 'checkbox'; inp.id = id;
            inp.checked = !!cfg[key];
            inp.className = 'w-4 h-4 accent-amber-500 rounded';
            inp.addEventListener('change', function(){
                cfg[key] = this.checked; saveCfg();
                if (typeof showToast === 'function') showToast(isAr() ? '✅ تم حفظ إعداد الإشعارات التلقائية' : '✅ Auto-notification setting saved', 'success');
            });
            l.appendChild(span); l.appendChild(inp);
            return l;
        }
        var l1 = mk('an-absence-cb', 'absence', '🚨 تنبيه واتساب تلقائي لولي الأمر عند تسجيل غياب الطالب', '🚨 Auto WhatsApp alert to parent when student is marked absent');
        var l2 = mk('an-juz-cb', 'juz', '🌟 تهنئة واتساب تلقائية لولي الأمر عند إتمام الطالب حفظ جزء كامل', '🌟 Auto WhatsApp congrats to parent when a full Juz is completed');
        host.parentNode.insertBefore(l2, host.nextSibling);
        host.parentNode.insertBefore(l1, host.nextSibling);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(buildUI, 800); });
    else setTimeout(buildUI, 800);
})();

/* ---- block 13 ---- */
(function(){
    if (window.__lcLoaded) return;
    window.__lcLoaded = true;
    var REC = ['— لم يسمع', '🌟 ممتاز', '✅ جيد', '🔁 يحتاج مراجعة'];
    var REC_CLS = ['bg-slate-100 text-slate-500 border-slate-200', 'bg-amber-100 text-amber-800 border-amber-300', 'bg-emerald-100 text-emerald-800 border-emerald-300', 'bg-orange-100 text-orange-800 border-orange-300'];
    var st = null;
    function todayStr(){ var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }
    function bufKey(){ return 'Safwat_LiveCircle_' + (st ? st.date : todayStr()); }
    function persist(){ try { localStorage.setItem(bufKey(), JSON.stringify(st)); } catch(e){} var h = document.getElementById('lc-save-hint'); if (h) { h.textContent = '💾 اتحفظ ' + new Date().toLocaleTimeString('ar-EG', {hour:'2-digit', minute:'2-digit'}); } dbSync(); }
    var dbTimer = null, dbWarned = false;
    function dbSync(){
        clearTimeout(dbTimer);
        dbTimer = setTimeout(async function(){
            if (!st || !window.supabaseClient) return;
            try {
                var tid = (typeof currentTeacherObj !== 'undefined' && currentTeacherObj && currentTeacherObj.id) ? String(currentTeacherObj.id) : null;
                if (!tid) return;
                await supabaseClient.from('live_circle_sessions').upsert({ teacher_id: tid, session_date: st.date, payload: st, updated_at: new Date().toISOString() }, { onConflict: 'teacher_id,session_date' });
            } catch(e){ if (!dbWarned) { dbWarned = true; var n = document.getElementById('lc-db-notice'); if (n) n.classList.remove('hidden'); } }
        }, 1200);
    }
    function students(){ return (typeof dbStudents !== 'undefined' && Array.isArray(dbStudents)) ? dbStudents : []; }

    window.liveOpen = function(){
        document.querySelectorAll('.tab-content').forEach(function(e){ e.classList.add('hidden'); e.classList.remove('active'); });
        var s = document.getElementById('sec-live');
        s.classList.remove('hidden'); s.classList.add('active');
        document.getElementById('lc-date-lbl').textContent = '🗓️ ' + new Date().toLocaleDateString('ar-EG', { weekday:'long', day:'numeric', month:'long' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (!st) lcTryResume();
    };
    /* إخفاء القسم لما المعلم يفتح أي تبويب تاني */
    var _sw = window.switchTab;
    if (typeof _sw === 'function') {
        window.switchTab = function(tab){
            var s = document.getElementById('sec-live');
            if (s && tab !== 'live') { s.classList.add('hidden'); s.classList.remove('active'); }
            return _sw.apply(this, arguments);
        };
    }
    function lcTryResume(){
        try {
            var raw = localStorage.getItem('Safwat_LiveCircle_' + todayStr());
            if (raw) {
                var saved = JSON.parse(raw);
                if (saved && saved.rows && Object.keys(saved.rows).length && !saved.ended) {
                    st = saved;
                    renderBoard();
                    return;
                }
            }
        } catch(e){}
    }
    window.lcStart = function(){
        var arr = students();
        st = { date: todayStr(), ended: false, rows: {} };
        arr.forEach(function(s){ st.rows[String(s.id)] = { name: s.name, present: true, rec: 0, mistakes: 0 }; });
        persist();
        renderBoard();
    };
    function renderBoard(){
        document.getElementById('lc-start-box').classList.add('hidden');
        document.getElementById('lc-review').classList.add('hidden');
        var b = document.getElementById('lc-board');
        b.classList.remove('hidden');
        document.getElementById('lc-live-dot').classList.remove('hidden');
        var g = document.getElementById('lc-grid');
        g.innerHTML = '';
        Object.keys(st.rows).forEach(function(id){
            var r = st.rows[id];
            var card = document.createElement('div');
            card.className = 'bg-white/95 backdrop-blur p-4 rounded-3xl border shadow-md space-y-3 transition ' + (r.present ? 'border-emerald-200' : 'border-rose-200 opacity-80');
            card.id = 'lc-card-' + id;
            card.innerHTML =
                '<div class="flex items-center justify-between gap-2">' +
                    '<span class="font-black text-slate-800 text-sm truncate">' + r.name + '</span>' +
                    '<button type="button" data-lc-pres="' + id + '" class="lc-pres text-[11px] font-black px-3 py-1.5 rounded-full border transition cursor-pointer ' + (r.present ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-rose-100 text-rose-700 border-rose-300') + '">' + (r.present ? '✅ حاضر' : '❌ غائب') + '</button>' +
                '</div>' +
                '<div class="flex items-center justify-between gap-2">' +
                    '<span class="text-[10px] font-black text-slate-600">التسميع:</span>' +
                    '<button type="button" data-lc-rec="' + id + '" class="lc-rec text-[11px] font-black px-3 py-1.5 rounded-full border transition cursor-pointer ' + REC_CLS[r.rec] + '">' + REC[r.rec] + '</button>' +
                '</div>' +
                '<div class="flex items-center justify-between gap-2">' +
                    '<span class="text-[10px] font-black text-slate-600">الأخطاء:</span>' +
                    '<span class="flex items-center gap-2">' +
                        '<button type="button" data-lc-m="' + id + '" data-d="-1" class="lc-mist w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-slate-600 border border-slate-200 transition cursor-pointer">−</button>' +
                        '<span id="lc-mc-' + id + '" class="font-black text-lg min-w-[2ch] text-center ' + (r.mistakes > 0 ? 'text-rose-600' : 'text-emerald-700') + '">' + r.mistakes + '</span>' +
                        '<button type="button" data-lc-m="' + id + '" data-d="1" class="lc-mist w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 font-black text-slate-600 border border-slate-200 transition cursor-pointer">+</button>' +
                    '</span>' +
                '</div>';
            g.appendChild(card);
        });
        if (!g.children.length) g.innerHTML = '<div class="col-span-full text-center font-black text-slate-600 text-sm py-8">مفيش طلاب ظاهرين — اتأكد إن الطلاب اتحملوا في تبويب الطلاب الأول</div>';
    }
    document.addEventListener('click', function(e){
        var t = e.target.closest('[data-lc-pres],[data-lc-rec],[data-lc-m]');
        if (!t || !st || st.ended) return;
        var id;
        if (t.hasAttribute('data-lc-pres')) {
            id = t.getAttribute('data-lc-pres');
            st.rows[id].present = !st.rows[id].present;
        } else if (t.hasAttribute('data-lc-rec')) {
            id = t.getAttribute('data-lc-rec');
            st.rows[id].rec = (st.rows[id].rec + 1) % REC.length;
        } else {
            id = t.getAttribute('data-lc-m');
            var d = parseInt(t.getAttribute('data-d'), 10) || 0;
            st.rows[id].mistakes = Math.max(0, st.rows[id].mistakes + d);
        }
        persist();
        renderBoard();
    });
    window.lcEnd = function(){
        if (!st) return;
        st.ended = true;
        persist();
        document.getElementById('lc-board').classList.add('hidden');
        document.getElementById('lc-live-dot').classList.add('hidden');
        var rv = document.getElementById('lc-review');
        rv.classList.remove('hidden');
        var ids = Object.keys(st.rows);
        var pres = ids.filter(function(i){ return st.rows[i].present; });
        var heard = ids.filter(function(i){ return st.rows[i].rec > 0; });
        var misk = ids.reduce(function(a, i){ return a + st.rows[i].mistakes; }, 0);
        document.getElementById('lc-summary').innerHTML =
            '<div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-3"><div class="text-2xl font-black text-emerald-700">' + pres.length + '</div><div class="text-[10px] font-black text-emerald-600">حاضر ✅</div></div>' +
            '<div class="bg-rose-50 border border-rose-200 rounded-2xl p-3"><div class="text-2xl font-black text-rose-600">' + (ids.length - pres.length) + '</div><div class="text-[10px] font-black text-rose-500">غائب ❌</div></div>' +
            '<div class="bg-amber-50 border border-amber-200 rounded-2xl p-3"><div class="text-2xl font-black text-amber-700">' + heard.length + '</div><div class="text-[10px] font-black text-amber-600">سمع ليهم 🎧</div></div>';
        var list = document.getElementById('lc-review-list');
        list.innerHTML = '';
        ids.forEach(function(id){
            var r = st.rows[id];
            var row = document.createElement('div');
            row.className = 'flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-[11px] font-black';
            row.innerHTML = '<span class="text-slate-800 truncate">' + r.name + '</span>' +
                '<span class="flex items-center gap-2 shrink-0">' +
                '<span class="' + (r.present ? 'text-emerald-700' : 'text-rose-600') + '">' + (r.present ? '✅' : '❌') + '</span>' +
                '<span class="px-2 py-0.5 rounded-full border ' + REC_CLS[r.rec] + '">' + REC[r.rec] + '</span>' +
                '<span class="' + (r.mistakes ? 'text-rose-600' : 'text-slate-400') + '">أخطاء: ' + r.mistakes + '</span>' +
                '</span>';
            list.appendChild(row);
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.lcSaveAttendance = async function(){
        if (!st) return;
        var btn = document.getElementById('lc-save-btn');
        btn.disabled = true; btn.textContent = '⏳ جاري الحفظ...';
        try {
            var tid = (typeof currentTeacherObj !== 'undefined' && currentTeacherObj && currentTeacherObj.id) ? currentTeacherObj.id : null;
            var tname = (typeof currentTeacherObj !== 'undefined' && currentTeacherObj && (currentTeacherObj.name_ar || currentTeacherObj.name)) || '';
            var done = 0;
            for (var id in st.rows) {
                var r = st.rows[id];
                if (!r.present) continue;
                var payload = JSON.stringify({ liveCircle: true, rec: REC[r.rec], mistakes: r.mistakes });
                try {
                    await supabaseClient.from('attendance').delete().eq('student_id', id).eq('date', st.date);
                    await supabaseClient.from('attendance').insert([{ teacher_id: tid, tName: tname, student_id: id, sName: r.name, date: st.date, status: 'present', notes: payload }]);
                    done++;
                } catch(e){ console.warn('[Safwat LiveCircle] attendance save failed', e); }
            }
            if (typeof showToast === 'function') showToast('✅ تم حفظ حضور ' + done + ' طالب في سجل اليوم', 'success');
            btn.textContent = '✅ تم الحفظ';
        } catch(e){
            btn.disabled = false; btn.textContent = '💾 حفظ حضور اليوم في السجل';
            if (typeof showToast === 'function') showToast('تعذر الحفظ — حاول مرة أخرى', 'error');
        }
    };
    window.lcReset = function(){
        try { localStorage.removeItem(bufKey()); } catch(e){}
        st = null;
        document.getElementById('lc-review').classList.add('hidden');
        document.getElementById('lc-start-box').classList.remove('hidden');
    };
})();

/* ---- block 14 ---- */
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
    function thisMonthStart(){ return mStr(new Date()) + '-01'; }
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
        var list = document.getElementById('comp-t-rank');
        var champs = document.getElementById('comp-t-champions');
        if (cdTimer) clearInterval(cdTimer);
        tickCountdown(); cdTimer = setInterval(tickCountdown, 30000);
        list.innerHTML = '<p class="text-center text-slate-600 text-xs font-bold py-4">⏳ جاري حساب النقاط...</p>';
        var scores = [];
        try { scores = monthScores(await fetchMonthRows(thisMonthStart(), null)); } catch(e){}
        if (!scores.length) {
            list.innerHTML = '<p class="text-center text-slate-600 text-xs font-bold py-4">مفيش نقاط لطلابك الشهر ده لسه — أول تقرير أو حضور هيظهر هنا فوراً 💪</p>';
        } else {
            list.innerHTML = scores.map(function(s, i){
                var medal = i === 0 ? '🥇' : (i === 1 ? '🥈' : (i === 2 ? '🥉' : '#' + (i+1)));
                return '<div class="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">' +
                    '<div class="flex items-center justify-between gap-2">' +
                        '<span class="flex items-center gap-2 min-w-0"><span class="font-black text-sm shrink-0">' + medal + '</span><span class="font-black text-xs text-slate-800 truncate">' + s.name + '</span></span>' +
                        '<span class="font-mono font-black text-base text-amber-600 shrink-0">' + s.score + ' ⭐</span>' +
                    '</div>' +
                    '<div class="grid grid-cols-3 gap-2 text-center">' +
                        '<div class="bg-emerald-50 border border-emerald-200 rounded-xl py-1.5"><span class="font-mono font-black text-emerald-700 text-xs">' + s.hifz + '</span> <span class="text-[9px] font-black text-emerald-600">📖 حفظ</span></div>' +
                        '<div class="bg-teal-50 border border-teal-200 rounded-xl py-1.5"><span class="font-mono font-black text-teal-700 text-xs">' + s.rev + '</span> <span class="text-[9px] font-black text-teal-600">🔁 مراجعة</span></div>' +
                        '<div class="bg-amber-50 border border-amber-200 rounded-xl py-1.5"><span class="font-mono font-black text-amber-700 text-xs">' + s.att + '</span> <span class="text-[9px] font-black text-amber-600">✅ حضور</span></div>' +
                    '</div></div>';
            }).join('');
        }
        champs.innerHTML = '<p class="text-center text-slate-700 text-xs font-bold py-3">⏳ ...</p>';
        try {
            await crownIfNeeded();
            var lm = mStr(new Date(new Date().getFullYear(), new Date().getMonth()-1, 1));
            var w = await supabaseClient.from('monthly_competition_winners').select('*').eq('month', lm).order('rank', { ascending: true }).limit(3);
            if (w.error) throw w.error;
            if (w.data && w.data.length) {
                var medals = ['🥇', '🥈', '🥉'];
                champs.innerHTML = w.data.map(function(c){
                    return '<div class="flex items-center justify-between gap-2 bg-white/5 border border-amber-400/20 rounded-2xl px-4 py-2.5">' +
                        '<span class="flex items-center gap-2 min-w-0"><span class="text-lg">' + (medals[c.rank-1] || '🏅') + '</span><span class="font-black text-xs text-amber-100 truncate">' + (c.student_name || 'بطل') + '</span></span>' +
                        '<span class="font-mono font-black text-sm text-amber-700 shrink-0">' + c.score + ' ⭐</span></div>';
                }).join('');
            } else {
                champs.innerHTML = '<p class="text-center text-slate-700 text-xs font-bold py-3">التتويج الأول هيحصل آخر الشهر ده 👑</p>';
            }
        } catch(e){
            champs.innerHTML = '<p class="text-center text-amber-200/80 text-[11px] font-bold py-3 bg-amber-500/10 border border-amber-400/30 rounded-xl">⚠️ عرض الأبطال محتاج تشغيل سكريبت V9 (آخر نسخة) في Supabase</p>';
        }
    }
})();

/* ---- block 15 ---- */
// =========================================================================
// ✉️ [Safwat WaMe] نظام واتساب المجاني بالزرار — بلوك منفصل آمن الحذف
// بيستبدل الإرسال الصامت عبر Green-API: كل الإشعارات بتتجمع في "صندوق إرسال"
// وكل رسالة ليها زر فتح واتساب (wa.me) وزر نسخ تلصقها في أي جروب — مجاني 100%
// =========================================================================
(function () {
    const wIsAr = () => (document.documentElement.lang || 'ar').startsWith('ar');
    const wT = (ar, en) => wIsAr() ? ar : en;
    const wEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const wToast = (m, k) => { if (typeof showToast === 'function') showToast(m, k || 'info'); };
    function wCleanPhone(raw) {
        let p = String(raw || '').replace(/[^0-9]/g, '');
        if (p.startsWith('00')) p = p.substring(2);
        if (p.length === 11 && p.startsWith('01')) p = '2' + p;
        return p;
    }
    function wPhoneOf(o) {
        return wCleanPhone(o ? (o.parent_phone || o.guardian_phone || o.whatsapp || o.phone || '') : '');
    }

    /* ---------------- صندوق الإرسال ---------------- */
    const WQ = [];
    let lastToastAt = 0;
    function wToastQueued() {
        const now = Date.now();
        if (now - lastToastAt < 1500) return;
        lastToastAt = now;
        wToast(wT('📤 الرسالة جاهزة في صندوق الواتساب — دوس ✉️ تبعتها أو 📋 تنسخها للجروب', '📤 Message ready in the WhatsApp outbox — tap ✉️ to send or 📋 to copy for a group'), 'success');
    }
    function wUpdateBadge() {
        const b = document.getElementById('wame-fab-count');
        if (b) { b.textContent = WQ.length; b.classList.toggle('hidden', WQ.length === 0); }
        const fab = document.getElementById('wame-fab');
        if (fab) fab.style.animation = WQ.length ? 'wamePulse 2s ease-in-out infinite' : 'none';
    }
    function wEnqueue(name, phone, msg) {
        WQ.push({ id: 'w' + Date.now() + '_' + Math.floor(Math.random() * 1e6), name: name || '', phone: phone || '', msg: msg || '' });
        wUpdateBadge(); wRenderList(); wToastQueued();
    }
    function wOpenChat(phone, msg) {
        const enc = encodeURIComponent(msg || '');
        if (phone && phone.length >= 10) window.open('https://wa.me/' + phone + '?text=' + enc, '_blank', 'noopener,noreferrer');
        else window.open('https://api.whatsapp.com/send?text=' + enc, '_blank', 'noopener,noreferrer');
    }
    window.waMeSend = function (id) { const it = WQ.find(x => x.id === id); if (it) wOpenChat(it.phone, it.msg); };
    window.waMeCopy = async function (id) {
        const it = WQ.find(x => x.id === id); if (!it) return;
        try { await navigator.clipboard.writeText(it.msg); wToast(wT('📋 اتنسخت — الصقها في أي جروب واتساب', '📋 Copied — paste it into any WhatsApp group'), 'success'); }
        catch (e) { wToast(wT('تعذر النسخ التلقائي — افتح الرسالة وانسخها يدوي', 'Auto-copy failed — copy the text manually'), 'error'); }
    };
    window.waMeDone = function (id) {
        const i = WQ.findIndex(x => x.id === id); if (i >= 0) WQ.splice(i, 1);
        wUpdateBadge(); wRenderList();
    };
    window.waMeCopyAll = async function () {
        if (!WQ.length) return;
        try { await navigator.clipboard.writeText(WQ.map(x => x.msg).join('\n\n━━━━━━━━━━━━━━\n\n')); wToast(wT('📋 كل الرسايل اتنسخت', '📋 All messages copied'), 'success'); } catch (e) {}
    };
    window.waMeClearAll = function () { WQ.length = 0; wUpdateBadge(); wRenderList(); };
    window.waMeToggle = function () {
        const m = document.getElementById('wame-modal');
        if (!m) return;
        m.classList.toggle('hidden');
        m.style.display = m.classList.contains('hidden') ? 'none' : 'flex'; // [Safwat WaMe fix] inline display overrides .hidden, keep them in sync
        if (!m.classList.contains('hidden')) wRenderList();
    };
    function wRenderList() {
        const list = document.getElementById('wame-list');
        if (!list) return;
        if (!WQ.length) {
            list.innerHTML = '<p class="text-center text-slate-600 text-xs font-bold py-10">' + wT('📭 مفيش رسايل مستنية — أي إشعار جديد هيظهر هنا جاهز للإرسال', '📭 No pending messages — every new notification lands here ready to send') + '</p>';
            return;
        }
        list.innerHTML = WQ.map(it =>
            '<div class="border border-amber-200 dark:border-amber-800/60 bg-amber-50/60 dark:bg-slate-900/60 rounded-2xl p-3.5 space-y-2">' +
                '<div class="flex items-center justify-between gap-2">' +
                    '<span class="text-xs font-black text-slate-700 dark:text-slate-200 min-w-0 truncate">👤 ' + wEsc(it.name || wT('ولي أمر', 'Guardian')) + (it.phone ? ' <span class="text-slate-600 font-bold" dir="ltr">+' + wEsc(it.phone) + '</span>' : '') + '</span>' +
                    '<button type="button" onclick="waMeDone(\'' + it.id + '\')" class="shrink-0 text-[10px] font-black text-slate-600 hover:text-rose-500 cursor-pointer">✕ ' + wT('اتبعتت', 'Sent') + '</button>' +
                '</div>' +
                '<p class="text-[11px] font-bold text-slate-700 dark:text-slate-400 whitespace-pre-line max-h-24 overflow-y-auto">' + wEsc(it.msg) + '</p>' +
                '<div class="flex gap-2">' +
                    '<button type="button" onclick="waMeSend(\'' + it.id + '\')" class="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-[11px] font-black py-2 rounded-xl cursor-pointer transition">✉️ ' + wT('فتح واتساب', 'Open WhatsApp') + '</button>' +
                    '<button type="button" onclick="waMeCopy(\'' + it.id + '\')" class="flex-1 bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-black py-2 rounded-xl cursor-pointer transition">📋 ' + wT('نسخ للجروب', 'Copy for group') + '</button>' +
                '</div>' +
            '</div>').join('');
    }

    /* ---------------- واجهة الزر العائم والمودال ---------------- */
    function wInjectUI() {
        if (document.getElementById('wame-fab') || !document.body) return;
        const style = document.createElement('style');
        style.textContent = '@keyframes wamePulse{0%,100%{box-shadow:0 8px 26px -8px rgba(212,175,55,.55)}50%{box-shadow:0 8px 34px -4px rgba(212,175,55,.95)}}';
        document.head.appendChild(style);

        const fab = document.createElement('button');
        fab.type = 'button';
        fab.id = 'wame-fab';
        fab.setAttribute('onclick', 'waMeToggle()');
        fab.style.cssText = 'position:fixed;bottom:92px;inset-inline-end:14px;z-index:99998;display:flex;align-items:center;gap:7px;background:linear-gradient(120deg,#8a6a1f,#d4af37 55%,#b8912f);color:#08131d;border-radius:9999px;padding:11px 16px;font-family:Tajawal,sans-serif;font-size:12px;font-weight:900;box-shadow:0 8px 26px -8px rgba(212,175,55,.55);cursor:pointer;border:none;';
        fab.innerHTML = '<span style="font-size:15px;">📤</span><span>' + wT('صندوق الواتساب', 'WhatsApp outbox') + '</span><span id="wame-fab-count" class="hidden" style="background:#0e6b57;color:#fff;border-radius:9999px;min-width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;padding:0 5px;">0</span>';
        document.body.appendChild(fab);

        const modal = document.createElement('div');
        modal.id = 'wame-modal';
        modal.className = 'hidden';
        modal.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(2,6,23,.75);backdrop-filter:blur(6px);display:none;align-items:flex-end;justify-content:center;padding:0;';
        modal.innerHTML =
            '<div style="background:#fff;width:100%;max-width:520px;max-height:82vh;border-radius:26px 26px 0 0;display:flex;flex-direction:column;overflow:hidden;border-top:3px solid #d4af37;" class="dark:!bg-slate-900">' +
                '<div style="background:linear-gradient(120deg,#064e3b,#0e6b57);padding:16px 18px;display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
                    '<div style="color:#f3e5ab;font-weight:900;font-size:14px;">📤 ' + wT('صندوق إرسال الواتساب', 'WhatsApp outbox') + '</div>' +
                    '<div style="display:flex;gap:6px;">' +
                        '<button type="button" onclick="waMeCopyAll()" style="background:rgba(212,175,55,.25);color:#f3e5ab;border:1px solid rgba(212,175,55,.5);border-radius:12px;padding:6px 10px;font-size:10px;font-weight:900;cursor:pointer;">📋 ' + wT('نسخ الكل', 'Copy all') + '</button>' +
                        '<button type="button" onclick="waMeClearAll()" style="background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:6px 10px;font-size:10px;font-weight:900;cursor:pointer;">🗑️ ' + wT('مسح الكل', 'Clear all') + '</button>' +
                        '<button type="button" onclick="waMeToggle()" style="background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:6px 10px;font-size:10px;font-weight:900;cursor:pointer;">✕</button>' +
                    '</div>' +
                '</div>' +
                '<p style="padding:10px 18px 0;font-size:10px;font-weight:800;color:#94a3b8;">' + wT('💡 ✉️ بيفتح واتساب بالرسالة جاهزة (دوس إرسال جواه) — 📋 بتنسخها تلصقها في أي جروب', '💡 ✉️ opens WhatsApp with the message ready (tap send inside) — 📋 copies it to paste into any group') + '</p>' +
                '<div id="wame-list" class="space-y-3" style="padding:14px 18px;overflow-y:auto;flex:1;"></div>' +
            '</div>';
        modal.addEventListener('click', function (e) { if (e.target === modal) waMeToggle(); });
        document.body.appendChild(modal);
        wUpdateBadge();

        /* ملاحظة داخل كارت إعدادات Green-API: مش مطلوب دلوقتي */
        const instInput = document.getElementById('green-api-instance-id');
        if (instInput) {
            const card = instInput.closest('div[class*="rounded"]');
            if (card && !document.getElementById('wame-green-note')) {
                const note = document.createElement('div');
                note.id = 'wame-green-note';
                note.style.cssText = 'margin-top:10px;background:rgba(16,185,129,.12);border:1.5px solid rgba(16,185,129,.45);border-radius:14px;padding:10px 12px;font-size:11px;font-weight:800;color:#6ee7b7;';
                note.setAttribute('data-ar', '✅ مش محتاج الربط ده دلوقتي — الإشعارات بتتبعت مجاناً بزرار ✉️ من صندوق الواتساب العائم، والحقول دي اختيارية ومش بتتستخدم.');
                note.setAttribute('data-en', '✅ You no longer need this gateway — notifications now go out free via the ✉️ button in the floating WhatsApp outbox; these fields are optional and unused.');
                note.innerText = note.getAttribute('data-ar');
                card.appendChild(note);
            }
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wInjectUI);
    else wInjectUI();

    /* ---------------- الاستبدالات (آخر تعريف هو اللي بيكسب) ---------------- */
    /* الإرسال "الصامت" بقى تجميع في الصندوق بدل Green-API — من غير نوافذ منبثقة متكررة */
    window.sendSilentCloudWhatsApp = async function (studentObj, messageText) {
        try { if (window.appendCredentialsIfMissing && studentObj) messageText = window.appendCredentialsIfMissing(studentObj, messageText); } catch (e) {}
        wEnqueue(studentObj ? (studentObj.name || '') : '', wPhoneOf(studentObj), messageText);
        return true;
    };

    /* الفتح المباشر (تقرير يومي مثلاً): يفتح wa.me زي الأول + يضيف نسخة للصندوق عشان الجروبات */
    const wOrigOpenChat = window.openParentWhatsAppChat;
    window.openParentWhatsAppChat = function (studentObj, messageText, forceGroup) {
        let enriched = messageText;
        try { if (window.appendCredentialsIfMissing && studentObj) enriched = window.appendCredentialsIfMissing(studentObj, messageText); } catch (e) {}
        wEnqueue(studentObj ? (studentObj.name || '') : '', wPhoneOf(studentObj), enriched);
        if (typeof wOrigOpenChat === 'function') {
            try { return wOrigOpenChat(studentObj, messageText, forceGroup); } catch (e) {}
        }
        wOpenChat(wPhoneOf(studentObj), enriched);
    };
})();

/* ---- block 16 ---- */
// ================= [Safwat Hadith Cache Guard] تنقية كاش الأحاديث المحلي من أي بيانات تالفة الترميز (�) — يمنع تسرّبها للتقارير =================
(function () {
    console.log('%c[Safwat Teacher Build] 2026-11-24g — نسخة: v24f + إشعار نتيجة المبارزة في صندوق الواتساب لحظيًا (DuelNotify)', 'color:#0e6b57;font-weight:bold;');
    function corruptText(v) { return typeof v === 'string' && v.indexOf('\uFFFD') !== -1; }
    function bankLooksCorrupt(list) {
        if (!Array.isArray(list) || !list.length) return false;
        return list.slice(0, 50).some(h => h && (corruptText(h.text_ar) || corruptText(h.text_en) || corruptText(h.title)));
    }
    function purgePoisonedCache() {
        try {
            const raw = localStorage.getItem('Safwat_Academy_Hadith_Bank');
            if (raw && bankLooksCorrupt(JSON.parse(raw))) localStorage.removeItem('Safwat_Academy_Hadith_Bank');
        } catch (e) {}
    }
    purgePoisonedCache();
    if (typeof window.loadHadithBankData === 'function') {
        const origLoad = window.loadHadithBankData;
        window.loadHadithBankData = async function () { purgePoisonedCache(); return origLoad.apply(this, arguments); };
    }
    if (typeof window.getHadithObjectByCatAndNum === 'function') {
        const origGet = window.getHadithObjectByCatAndNum;
        window.getHadithObjectByCatAndNum = function (cat, num) {
            const h = origGet.apply(this, arguments);
            if (h && (corruptText(h.text_ar) || corruptText(h.text_en) || corruptText(h.title))) return null;
            return h;
        };
    }
    try {
        if (typeof cachedHadithBank !== 'undefined' && bankLooksCorrupt(cachedHadithBank) && typeof defaultHadithBank !== 'undefined' && Array.isArray(defaultHadithBank)) {
            cachedHadithBank = [...defaultHadithBank];
            try { localStorage.setItem('Safwat_Academy_Hadith_Bank', JSON.stringify(cachedHadithBank)); } catch (e) {}
            if (typeof populateHadithReportDropdowns === 'function') populateHadithReportDropdowns();
            if (typeof renderHadithBankGrid === 'function') renderHadithBankGrid();
        }
    } catch (e) {}
})();

/* ---- block 17 ---- */
(function () {
    const nIsAr = () => (document.documentElement.lang || 'ar').startsWith('ar');
    const nT = (ar, en) => nIsAr() ? ar : en;
    const nToast = (m, k) => { if (typeof showToast === 'function') showToast(m, k || 'info'); };
    let doneSet;
    try { doneSet = new Set(JSON.parse(localStorage.getItem('Safwat_DuelNotified') || '[]')); } catch (e) { doneSet = new Set(); }
    const partialSet = new Set();
    function rememberDone(id) {
        doneSet.add(String(id));
        try { localStorage.setItem('Safwat_DuelNotified', JSON.stringify([...doneSet].slice(-100))); } catch (e) {}
    }

    async function duelNames(ids) {
        const map = {};
        try {
            const { data } = await supabaseClient.from('students').select('id, name').in('id', ids);
            (data || []).forEach(s => map[String(s.id)] = s.name);
        } catch (e) {}
        return map;
    }
    const duelMark = f => (f === true ? '✅' : f === false ? '❌' : '—');

    async function notifyDuelCompleted(d) {
        const key = String(d.id);
        if (!d.challenger_done_at || !d.opponent_done_at) return;
        if (doneSet.has(key)) return;
        rememberDone(key);
        const names = await duelNames([d.challenger_id, d.opponent_id]);
        const cName = names[String(d.challenger_id)] || nT('الطالب الأول', 'Student A');
        const oName = names[String(d.opponent_id)] || nT('الطالب الثاني', 'Student B');
        const cs = (d.challenger_score == null ? 0 : d.challenger_score);
        const os = (d.opponent_score == null ? 0 : d.opponent_score);
        const qs = Array.isArray(d.questions) ? d.questions : [];
        const total = qs.length || Math.max(cs, os);
        const winner = cs === os
            ? nT('🤝 تعادل شريف بينهم', '🤝 An honorable tie')
            : (cs > os ? '🏆 ' + nT('الفائز: ', 'Winner: ') + cName : '🏆 ' + nT('الفائز: ', 'Winner: ') + oName);
        let msg = '*⚔️ ' + nT('نتيجة المبارزة', 'Duel Result') + '*\n';
        msg += cName + ' ⚔️ ' + oName + '\n';
        msg += '━━━━━━━━━━\n' + winner + '\n';
        msg += '📊 ' + cName + ': ' + cs + '/' + total + ' — ' + oName + ': ' + os + '/' + total + '\n';
        msg += '━━━━━━━━━━\n*' + nT('الأسئلة وإجابات الطالبين:', 'Questions & both answers:') + '*\n';
        qs.forEach((q, i) => {
            const cf = Array.isArray(d.challenger_flags) ? d.challenger_flags[i] : null;
            const of = Array.isArray(d.opponent_flags) ? d.opponent_flags[i] : null;
            msg += (i + 1) + ') ' + (q.q || '') + '\n   ' + cName + ': ' + duelMark(cf) + ' | ' + oName + ': ' + duelMark(of) + '\n';
        });
        msg += '━━━━━━━━━━\n✅ = ' + nT('صح', 'correct') + ' | ❌ = ' + nT('غلط', 'wrong');
        try { if (window.sendSilentCloudWhatsApp) await window.sendSilentCloudWhatsApp(null, msg); } catch (e) {}
        nToast(nT('⚔️ مبارزة خلصت — النتيجة الكاملة وإجابات الطالبين في صندوق الواتساب 📤', '⚔️ Duel finished — full result & answers in the WhatsApp outbox 📤'), 'success');
        try { if (window.renderDuelAdmin) window.renderDuelAdmin(); } catch (e) {}
    }

    async function toastPartial(d) {
        const doneCount = (d.challenger_done_at ? 1 : 0) + (d.opponent_done_at ? 1 : 0);
        if (doneCount !== 1) return;
        const key = String(d.id) + (d.challenger_done_at ? '_c' : '_o');
        if (partialSet.has(key)) return;
        partialSet.add(key);
        const names = await duelNames([d.challenger_id, d.opponent_id]);
        const doneName = d.challenger_done_at
            ? (names[String(d.challenger_id)] || nT('الطالب الأول', 'Student A'))
            : (names[String(d.opponent_id)] || nT('الطالب الثاني', 'Student B'));
        nToast('⚔️ ' + doneName + ' ' + nT('سلّم إجاباته — مستنيين الطرف التاني', 'submitted — waiting for the other side'), 'info');
        try { if (window.renderDuelAdmin) window.renderDuelAdmin(); } catch (e) {}
    }

    function subscribeDuelResults() {
        if (window.__safwatDuelNotifyChan) return true;
        if (typeof supabaseClient === 'undefined' || typeof supabaseClient.channel !== 'function') return false;
        try {
            window.__safwatDuelNotifyChan = supabaseClient
                .channel('safwat-duel-results')
                .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'quiz_duels' }, payload => {
                    const d = payload && payload.new;
                    if (!d) return;
                    notifyDuelCompleted(d).catch(() => {});
                    toastPartial(d).catch(() => {});
                })
                .subscribe();
            console.log('[Safwat DuelNotify] realtime subscribed on quiz_duels');
        } catch (e) { return false; }
        return true;
    }
    let subTries = 0;
    const subTimer = setInterval(() => {
        subTries++;
        if (subscribeDuelResults() || subTries > 40) clearInterval(subTimer);
    }, 3000);
})();

/* ---- block 18 ---- */
/* ================= [Safwat ReportAccuracy] دقة جلب التقارير + الملء التلقائي للمراجعة + إصلاح معمل التلاوات ================= */
(function () {
    window.safwatSurahMeta = function (id) {
        return (typeof quranSurahs !== 'undefined' ? quranSurahs : []).find(s => parseInt(s.id) === parseInt(id)) || null;
    };

    window.safwatClampAyah = function (surahId, ayahVal) {
        const meta = window.safwatSurahMeta(surahId);
        const max = meta ? meta.ayahs : 9999;
        let a = parseInt(ayahVal) || 1;
        if (a < 1) a = 1;
        if (a > max) a = max;
        return a;
    };

    window.safwatAdvanceAyah = function (surahId, ayahVal, steps) {
        let s = parseInt(surahId) || 1;
        let a = parseInt(ayahVal) || 0;
        let left = Math.max(0, parseInt(steps) || 0);
        while (left > 0) {
            const meta = window.safwatSurahMeta(s);
            const max = meta ? meta.ayahs : 1;
            if (a < max) { a++; left--; }
            else if (s < 114) { s++; a = 1; left--; }
            else break;
        }
        if (a < 1) a = 1;
        return { s: s, a: a };
    };

    window.safwatAyahDistance = function (s1, a1, s2, a2) {
        s1 = parseInt(s1) || 1; a1 = parseInt(a1) || 1;
        s2 = parseInt(s2) || s1; a2 = parseInt(a2) || a1;
        if (s2 === s1) return Math.max(1, a2 - a1 + 1);
        let total = 0;
        for (let s = s1; s <= s2; s++) {
            const m = window.safwatSurahMeta(s);
            if (!m) continue;
            if (s === s1) total += m.ayahs - Math.min(a1, m.ayahs) + 1;
            else if (s === s2) total += Math.min(a2, m.ayahs);
            else total += m.ayahs;
        }
        return Math.max(1, total);
    };

    window.safwatSetRating = function (sel, raw) {
        if (!sel || !raw) return;
        const opts = Array.prototype.map.call(sel.options, o => o.value);
        if (opts.indexOf(raw) !== -1) { sel.value = raw; return; }
        const parts = String(raw).split('/').map(p => p.trim());
        const ar = parts[0] || '', en = parts[1] || '';
        const hit = opts.find(v => {
            const p = String(v).split('/').map(x => x.trim());
            return (ar && p[0] === ar) || (en && p[1] === en);
        });
        if (hit) sel.value = hit;
    };

    window.safwatApplyRange = function (prefix, sec) {
        const cb = document.getElementById('enable-' + prefix);
        const body = document.getElementById(prefix + '-body');
        const has = !!(sec && (sec.sF || sec.sT));
        if (!has) {
            if (cb) cb.checked = false;
            if (body) body.classList.add('opacity-30', 'pointer-events-none');
            /* الخانات الفاضية بتتفضى فعلاً بدل ما تفضل شايلة أرقام قديمة */
            ['s-from', 'a-from', 's-to', 'a-to'].forEach(k => {
                const el = document.getElementById(prefix + '-' + k);
                if (el) el.innerHTML = '<option value="">—</option>';
            });
            return;
        }
        if (cb) cb.checked = true;
        if (body) body.classList.remove('opacity-30', 'pointer-events-none');
        const sFrom = document.getElementById(prefix + '-s-from');
        const sTo = document.getElementById(prefix + '-s-to');
        const sf = parseInt(sec.sF) || 1;
        const st = parseInt(sec.sT || sec.sF) || sf;
        if (sFrom) {
            sFrom.innerHTML = (typeof quranSurahs !== 'undefined' ? quranSurahs : []).map(x => '<option value="' + x.id + '">' + x.id + '. ' + (currentLang === 'en' ? x.en : x.ar) + '</option>').join('');
            sFrom.value = String(sf);
        }
        if (sTo) {
            sTo.innerHTML = (typeof quranSurahs !== 'undefined' ? quranSurahs : []).map(x => '<option value="' + x.id + '">' + x.id + '. ' + (currentLang === 'en' ? x.en : x.ar) + '</option>').join('');
            sTo.value = String(st);
        }
        const aFrom = document.getElementById(prefix + '-a-from');
        const aTo = document.getElementById(prefix + '-a-to');
        if (aFrom) { window.loadAyahs(sFrom, prefix + '-a-from'); aFrom.value = String(window.safwatClampAyah(sf, sec.aF || 1)); }
        if (aTo) { window.loadAyahs(sTo, prefix + '-a-to'); aTo.value = String(window.safwatClampAyah(st, sec.aT || 1)); }
        window.safwatSetRating(document.getElementById(prefix + '-rating'), sec.rt);
    };

    window.safwatApplyQuranReport = function (q) {
        if (!q) return;
        window.safwatApplyRange('quran-new', q.new);
        window.safwatApplyRange('quran-rec', q.rec);
        window.safwatApplyRange('quran-dis', q.dis);
        window.safwatApplyRange('quran-next', q.next_new);
        window.safwatApplyRange('quran-next-rec', q.next_rec);
        window.safwatApplyRange('quran-next-dis', q.next_dis);
        const n = document.getElementById('quran-final-notes');
        if (n && typeof q.notes === 'string') n.value = q.notes;
    };

    /* الآيات بتتحفظ عند التغيير بدل ما ترجع لـ 1 */
    window.loadAyahs = function (surahSelectEl, targetAyahSelectId) {
        if (typeof surahSelectEl === 'string') surahSelectEl = document.getElementById(surahSelectEl);
        if (!surahSelectEl) return;
        const surahObj = window.safwatSurahMeta(parseInt(surahSelectEl.value));
        const ayahSelect = document.getElementById(targetAyahSelectId);
        if (!ayahSelect || !surahObj) return;
        const prev = parseInt(ayahSelect.value);
        let html = '';
        for (let i = 1; i <= surahObj.ayahs; i++) html += '<option value="' + i + '">' + i + '</option>';
        ayahSelect.innerHTML = html;
        if (prev && prev <= surahObj.ayahs) ayahSelect.value = String(prev);
    };

    window.updateSurahToOptions = function (fromSelectEl, toSurahId, toAyahId) {
        const fromId = parseInt(fromSelectEl.value) || 1;
        const toSelect = document.getElementById(toSurahId);
        if (!toSelect) return;
        const prevTo = parseInt(toSelect.value) || fromId;
        toSelect.innerHTML = (typeof quranSurahs !== 'undefined' ? quranSurahs : []).filter(s => s.id >= fromId)
            .map(s => '<option value="' + s.id + '">' + s.id + '. ' + (currentLang === 'en' ? s.en : s.ar) + '</option>').join('');
        const keep = prevTo >= fromId ? prevTo : fromId;
        toSelect.value = String(keep);
        window.loadAyahs(toSelect, toAyahId);
    };

    /* الملء التلقائي بقى بيغطي الجديد + المراجعة القريبة + المراجعة البعيدة */
    window.autoFillNextHomework = function (isManual = false) {
        const el = id => document.getElementById(id);
        const val = id => el(id) ? el(id).value : null;
        const on = id => !!(el(id) && el(id).checked);

        const sF = parseInt(val('quran-new-s-from')) || 1;
        const aF = parseInt(val('quran-new-a-from')) || 1;
        const sT = parseInt(val('quran-new-s-to')) || sF;
        const aT = parseInt(val('quran-new-a-to')) || aF;

        if (on('enable-quran-new')) {
            const startNew = window.safwatAdvanceAyah(sT, aT, 1);
            const endNew = window.safwatAdvanceAyah(startNew.s, startNew.a, 4);
            window.safwatApplyRange('quran-next', { sF: startNew.s, aF: startNew.a, sT: endNew.s, aT: endNew.a });
        } else {
            window.safwatApplyRange('quran-next', null);
        }

        if (on('enable-quran-new')) {
            window.safwatApplyRange('quran-next-rec', { sF: sF, aF: window.safwatClampAyah(sF, aF), sT: sT, aT: window.safwatClampAyah(sT, aT) });
        } else {
            window.safwatApplyRange('quran-next-rec', null);
        }

        if (on('enable-quran-dis')) {
            const dS = parseInt(val('quran-dis-s-from')) || 1;
            const dA = parseInt(val('quran-dis-a-from')) || 1;
            const dST = parseInt(val('quran-dis-s-to')) || dS;
            const dAT = parseInt(val('quran-dis-a-to')) || dA;
            const span = window.safwatAyahDistance(dS, dA, dST, dAT);
            const st2 = window.safwatAdvanceAyah(dST, dAT, 1);
            const en2 = window.safwatAdvanceAyah(st2.s, st2.a, Math.max(0, span - 1));
            window.safwatApplyRange('quran-next-dis', { sF: st2.s, aF: st2.a, sT: en2.s, aT: en2.a });
        } else {
            window.safwatApplyRange('quran-next-dis', null);
        }

        if (isManual && typeof showToast === 'function') {
            showToast(currentLang === 'ar' ? '⚡ تم حساب وتعبئة الجديد + المراجعة القريبة + البعيدة تلقائياً!' : '⚡ Next homework calculated for new + both revisions!', 'success');
        }
    };

    document.addEventListener('change', function (e) {
        const t = e.target;
        if (!t || !t.id || t.id.indexOf('enable-') !== 0 || !t.checked) return;
        const prefix = t.id.slice('enable-'.length);
        const sFrom = document.getElementById(prefix + '-s-from');
        if (sFrom && sFrom.options.length <= 1) {
            window.safwatApplyRange(prefix, { sF: 1, aF: 1, sT: 1, aT: 1 });
        }
    });

    /* اسم الملف جوه بكت التسجيلات من أي رابط */
    window.safwatAudioFileName = function (url) {
        const t = String(url || '').split('?')[0];
        const i = t.indexOf('/audio_assignments/');
        let nm = '';
        if (i >= 0) nm = t.slice(i + '/audio_assignments/'.length);
        else if (t.indexOf('/') === -1) nm = t;
        try { return nm ? decodeURIComponent(nm) : ''; } catch (e) { return nm; }
    };

    /* تاريخ ووقت التسجيل بتوقيت القاهرة */
    window.safwatRecordingTimestamp = function (a) {
        const raw = a && a.created_at;
        if (raw) {
            const t = Date.parse(raw);
            if (!isNaN(t)) return t;
        }
        const name = String(((a && a.audio_url) || '') + ' ' + ((a && a.id) || ''));
        const m = name.match(/_(\d{10,13})\./) || name.match(/_(\d{10,13})\b/);
        if (m) {
            let n = parseInt(m[1], 10);
            if (n < 1e12) n = n * 1000;
            return n;
        }
        return null;
    };

    window.safwatFormatRecordingDate = function (a) {
        const t = window.safwatRecordingTimestamp(a);
        const isAr = (typeof currentLang !== 'undefined' && currentLang === 'ar');
        if (!t) return isAr ? 'التاريخ غير محدد' : 'Date unknown';
        const loc = isAr ? 'ar-EG-u-nu-latn' : 'en-GB';
        try {
            const d = new Intl.DateTimeFormat(loc, { timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(t));
            const tm = new Intl.DateTimeFormat(loc, { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' }).format(new Date(t));
            return String(d).replace(/[،,]/g, ' ').replace(/\s+/g, ' ').trim() + ' • ' + tm;
        } catch (e) {
            return new Date(t).toLocaleString();
        }
    };

    /* معمل التلاوات: نجيب التسجيلات بكل الطرق الممكنة بدل فلتر teacher_id لوحده */
    window.safwatLoadAudioRows = async function () {
        const rows = [];
        const seen = new Set();
        const push = r => {
            if (!r) return;
            const k = String(r.id || r.audio_url || '');
            if (!k || seen.has(k)) return;
            seen.add(k);
            rows.push(r);
        };

        try {
            const { data, error } = await supabaseClient.from('audio_assignments').select('*')
                .eq('teacher_id', currentTeacherId).order('created_at', { ascending: false });
            if (!error && data) data.forEach(push);
        } catch (e) {}

        const ids = (window.dbStudents || dbStudents || []).map(s => s.id).filter(Boolean);
        for (let i = 0; i < ids.length; i += 80) {
            try {
                const chunk = ids.slice(i, i + 80);
                const { data, error } = await supabaseClient.from('audio_assignments').select('*')
                    .in('student_id', chunk).order('created_at', { ascending: false });
                if (!error && data) data.forEach(push);
            } catch (e) {}
        }

        try {
            const { data: files, error } = await supabaseClient.storage.from('audio_assignments')
                .list('', { limit: 1000, sortBy: { column: 'created_at', order: 'desc' } });
            if (!error && files && files.length) {
                const byId = new Map((window.dbStudents || dbStudents || []).map(s => [String(s.id), s]));
                files.forEach(f => {
                    const nm = String(f.name || '');
                    if (!nm || nm.indexOf('.emptyFolderPlaceholder') === 0) return;
                    const isHadith = nm.indexOf('hadith_') === 0;
                    const base = isHadith ? nm.slice('hadith_'.length) : nm;
                    const sid = base.split('_')[0];
                    if (!byId.has(sid)) return;
                    const url = supabaseClient.storage.from('audio_assignments').getPublicUrl(nm).data.publicUrl;
                    if (rows.some(r => String(r.audio_url || '') === String(url))) return;
                    rows.push({
                        id: 'storage:' + nm,
                        student_id: sid,
                        teacher_id: currentTeacherId,
                        title: isHadith
                            ? (currentLang === 'ar' ? 'تسميع حديث شريف' : 'Hadith recitation')
                            : (currentLang === 'ar' ? 'تلاوة صوتية مرسلة' : 'Audio recitation'),
                        audio_url: url,
                        status: 'stored',
                        created_at: f.created_at || f.updated_at || null
                    });
                });
            }
        } catch (e) {}

        /* [Safwat AudioSigned] لو البكت بقى خاص بنجيب روابط موقعة مؤقتة بدل العامة */
        for (let k = 0; k < rows.length; k++) {
            const nm = window.safwatAudioFileName(rows[k].audio_url || '');
            if (!nm) continue;
            try {
                const { data: sg } = await supabaseClient.storage.from('audio_assignments').createSignedUrl(nm, 21600);
                if (sg && sg.signedUrl) rows[k].audio_url = sg.signedUrl;
            } catch (e) {}
        }

        rows.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
        return rows;
    };
})();

/* ---- block 19 ---- */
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
})();/* ============================================================================
   [Safwat Tajweed] لوحة نتائج اختبار التجويد (اللامات الساكنة) للمعلم
   بلوك مستقل: يقرأ من exam_grades ويعرض نتائج طلاب المعلم فقط،
   مع إجابات الأسئلة المقالية ونموذج الإجابة بجانبها.
   22 سؤالاً — الموضوعي 18 درجة، المقالي 12 درجة، الكلي 30.
   ============================================================================ */
(function () {
    if (window.__safwatTajweedLamTeacher) return;
    window.__safwatTajweedLamTeacher = true;

    var PREFIX = 'اختبار التجويد — أحكام اللامات';
    var TOTAL_MARKS = 30;
    var ESSAY_MARKS = 12;
    var OBJ_MARKS = 18;
    var TOPIC_AR = { lam_def: 'لام التعريف', lam_fil: 'لام الفعل', lam_ism: 'لام الاسم', lam_harf: 'لام الحرف', lam_amr: 'لام الأمر', shamsi: 'اللام الشمسية', qamari: 'اللام القمرية' };
    var ESSAYS = [{"q": "اذكر أنواع اللامات الساكنة الخمسة، وعرّف كل نوع، وأعطِ مثالاً واحداً لكل نوع.", "en": "Name the five types of the silent lām (lām sākinah), define each type, and give one example of each.", "model": "خمسة أنواع: (1) لام التعريف — لام «ال» الداخلة على الأسماء، ونوعاها: القمرية تُظهر نحو «الْحَمْدُ»، والشمسية تُدغم نحو «الصِّرَاطَ». (2) لام الفعل — اللام الساكنة الأصلية في بنية الفعل، نحو «قُلْ». (3) لام الاسم — اللام الساكنة الأصلية في بنية الاسم، نحو «سُلْطَانًا». (4) لام الحرف — اللام الساكنة في أداة، نحو «بَلْ» و«هَلْ». (5) لام الأمر — اللام الداخلة على الفعل المضارع للطلب والجزم، نحو «فَلْيَضْحَكُوا» و«لِيُنفِقْ».", "marks": 4}, {"q": "ما لام الفعل؟ وما أحكامها مع مثال؟", "en": "What is the lam of the verb (lām al-fiʿl)? State its rules and give an example.", "model": "هي اللام الساكنة الأصلية في بنية الفعل، ليست لام تعريف ولا لام أمر. وحكمها: الإظهار في جميع الحروف، وتُدغم في اللام والراء فقط. مثال الإظهار: «قُلْ هُوَ اللَّهُ أَحَدٌ» (الإخلاص 1). ومثال الإدغام: «قُل رَّبِّ زِدْنِي عِلْمًا» (طه 114)، و«قُل لَّهُمَا» — تُدغم بغير غنة. والإدغام ثابت لرواية حفص عن عاصم، ومن القراء من يُظهر في بعض المواضع، فالحكم مبني على الرواية.", "marks": 3}, {"q": "بيّن ما لام الأمر، وما علامتها، وما حكمها؟ (مع مثال)", "en": "Explain the lam of command (lām al-amr): what it is, its sign (sukun or kasra), and its tajweed rule. Give an example.", "model": "لام الأمر حرف زائد يدخل على الفعل المضارع فيجزمه ويفيد الطلب. علامتها: تُسكَّن إذا سبقها حرف متحرك — الواو أو الفاء أو ثم — نحو «وَلْيَكْتُبْ» (البقرة 282)، و«فَلْيَضْحَكُوا» (التوبة 82)، و«ثُمَّ لْيَقْضُوا» (الحج 29). وتُكسر إذا ابتُئد بها أو سبقها ساكن، نحو «لِيُنفِقْ» (الطلاق 7) و«لِيَسْتَأْذِنكُمُ» (النور 58). حكمها في التجويد: الإظهار دائماً إذا سكنت؛ لأنها لا تقع إلا قبل حرف من حروف المضارعة (الهمزة والنون والتاء والياء)، فلا تُدغم في لام ولا راء لعدم وقوعهما بعدها.", "marks": 3}, {"q": "ما الفرق بين اللام الشمسية واللام القمرية؟ وكيف تعرف نوع اللام في كلمة مبدوءة بـ«ال» بالنظر إلى الحرف الذي بعدها؟", "en": "What is the difference between the solar lam and the lunar lam? How do you identify the type of lam in a word beginning with \"al-\" by looking at the letter that follows it?", "model": "القمرية تُنطق ساكنة ظاهرة ولا تشديد فيما بعدها، وعلامتها السكون على اللام في المصحف (الْقَمَر). والشمسية لا تُنطق ويُشدَّد الحرف الذي بعدها، وعلامتها خلوّ اللام من السكون ووضع الشدة على الحرف التالي (الشَّمْس). وطريقة المعرفة: إن كان الحرف الذي بعد «ال» من الحروف الشمسية — وعليه شدّة في الرسم — فاللام شمسية مُدغمة، وإن كان من الحروف القمرية — ولا شدّة عليه — فاللام قمرية مُظهرة. والحروف الشمسية أربعة عشر، والقمرية أربعة عشر، ومجموعهما ثمانية وعشرون.", "marks": 2}];
    var isAr = function () { return (typeof currentLang === 'undefined' ? 'ar' : currentLang) === 'ar'; };
    var rows = [];

    function sb() {
        try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
        return window.supabaseClient || null;
    }
    function myStudents() { try { return Array.isArray(window.dbStudents) ? window.dbStudents : []; } catch (e) { return []; } }
    function label(g) {
        var hit = myStudents().filter(function (s) { return String(s.id) === String(g.student_id); })[0];
        if (hit) return hit.name_ar || hit.name || hit.name_en || ('#' + String(g.student_id).slice(0, 6));
        return null;
    }
    function parse(n) {
        var o = { obj: '', weak: '', attempt: '', essays: ['', '', '', ''] };
        String(n || '').split('|').forEach(function (p) {
            var i = p.indexOf('='); if (i < 0) return;
            var k = p.slice(0, i).trim(), v = p.slice(i + 1).trim();
            if (k === 'obj') o.obj = v;
            if (k === 'weak') o.weak = v;
            if (k === 'attempt') o.attempt = v;
            if (k === 'E1') o.essays[0] = v;
            if (k === 'E2') o.essays[1] = v;
            if (k === 'E3') o.essays[2] = v;
            if (k === 'E4') o.essays[3] = v;
        });
        return o;
    }

    function load() {
        var c = sb(); if (!c) return Promise.resolve();
        return c.from('exam_grades').select('*').like('exam_title', PREFIX + '%').order('created_at', { ascending: false })
            .then(function (r) { rows = (r && !r.error && Array.isArray(r.data)) ? r.data : []; render(); })
            .catch(function () { rows = []; render(); });
    }

    window.toggleTajweedEssay = function (id) {
        var box = document.getElementById('tj-essay-' + id);
        if (box) box.classList.toggle('hidden');
    };

    function render() {
        var host = document.getElementById('sec-exams'); if (!host) return;
        var mine = (rows || []).filter(function (g) { return !!label(g); });
        var byStudent = {};
        mine.forEach(function (g) {
            var nm = label(g);
            var rec = byStudent[g.student_id] || (byStudent[g.student_id] = { name: nm, list: [] });
            rec.list.push(g);
        });
        var ids = Object.keys(byStudent);

        var rowsHtml = ids.map(function (sid) {
            var rec = byStudent[sid];
            var best = 0, weak = '', bestTotal = 0;
            rec.list.forEach(function (g) {
                var p = parse(g.teacher_notes);
                var pct = 0;
                if (p.obj && p.obj.indexOf('/') > 0) {
                    var parts = p.obj.split('/');
                    pct = Math.round((Number(parts[0]) / Number(parts[1])) * 1000) / 10;
                }
                if (pct > best) { best = pct; weak = p.weak; bestTotal = Math.round((Number(g.score) || 0) * 10) / 10; }
            });
            var color = best >= 90 ? 'text-emerald-700' : best >= 70 ? 'text-amber-700' : 'text-rose-700';
            return '<tr class="border-b border-slate-200">'
                + '<td class="py-2 px-2 font-bold text-slate-800">' + rec.name + '</td>'
                + '<td class="py-2 px-2 text-center font-black text-slate-600">' + rec.list.length + '</td>'
                + '<td class="py-2 px-2 text-center font-black ' + color + '">' + bestTotal + ' / ' + TOTAL_MARKS + '</td>'
                + '<td class="py-2 px-2 text-center font-black ' + color + '">' + best + '%</td>'
                + '<td class="py-2 px-2 text-center text-[11px] font-bold text-rose-700">' + (TOPIC_AR[weak] || '—') + '</td>'
                + '</tr>';
        }).join('');

        var detailHtml = ids.map(function (sid) {
            var rec = byStudent[sid];
            var attempts = rec.list.map(function (g, i) {
                var p = parse(g.teacher_notes);
                var uid = String(g.id || (sid + '-' + i));
                var answers = ESSAYS.map(function (e, k) {
                    return '<div class="border border-slate-200 rounded-xl p-2 mb-1.5 bg-white">'
                        + '<p class="text-[10px] font-black text-slate-700 mb-1">سؤال ' + (k + 1) + ' (' + e.marks + ' درجات): ' + e.q + '</p>'
                        + '<p class="text-[11px] font-bold text-slate-800 mb-1 whitespace-pre-wrap">' + (p.essays[k] || '<span class="text-slate-600">لم يجب</span>') + '</p>'
                        + '<p class="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-1.5">نموذج الإجابة: ' + e.model + '</p>'
                        + '<p dir="ltr" class="text-[9px] text-slate-600 mt-1 text-left">' + (e.en || '') + '</p>'
                        + '</div>';
                }).join('');
                var d = g.created_at ? new Date(g.created_at).toLocaleString('ar-EG') : '';
                return '<div class="mb-2">'
                    + '<button type="button" onclick="window.toggleTajweedEssay(\'' + uid + '\')" class="w-full text-right bg-white border border-slate-200 hover:bg-slate-50 rounded-xl px-3 py-2">'
                    + '<span class="text-[11px] font-black text-slate-700">محاولة ' + (i + 1) + ' — ' + (p.obj || '—') + ' موضوعي • الدرجة المحفوظة ' + (g.score != null ? g.score : '—') + ' / ' + (g.max_score != null ? g.max_score : TOTAL_MARKS) + '</span>'
                    + '<span dir="ltr" class="text-[10px] font-bold text-slate-600 block mt-0.5">' + d + '</span>'
                    + '<span class="text-[10px] font-black text-amber-700 block mt-0.5">اضغط لعرض إجابات المقالي ونموذج الإجابة</span></button>'
                    + '<div id="tj-essay-' + uid + '" class="hidden mt-1.5">' + answers + '</div>'
                    + '</div>';
            }).join('');
            return '<div class="mt-3"><p class="text-[11px] font-black text-emerald-900 mb-1">' + rec.name + '</p>' + attempts + '</div>';
        }).join('');

        var card = document.getElementById('safwat-tajweed-teacher-card');
        if (!card) {
            card = document.createElement('div');
            card.id = 'safwat-tajweed-teacher-card';
            card.className = 'glass-card rounded-3xl border border-amber-300 bg-gradient-to-l from-amber-50 via-white to-emerald-50 shadow-sm p-5';
            host.insertBefore(card, host.firstChild);
        }
        card.innerHTML = '<div class="flex items-center justify-between gap-3 flex-wrap mb-3">'
            + '<div><h3 class="font-black text-emerald-900 text-base flex items-center gap-2"><span>🕌</span>نتائج اختبار التجويد — اللامات الساكنة</h3>'
            + '<p class="text-[11px] text-slate-700 font-bold mt-0.5">طلابك فقط • الموضوعي ' + OBJ_MARKS + ' سؤالاً (' + OBJ_MARKS + ' درجة) • المقالي ' + ESSAY_MARKS + ' درجة بجانب نموذج الإجابة • الدرجة الكلية ' + TOTAL_MARKS + '</p></div>'
            + '<button type="button" onclick="window.refreshTajweedLamTeacher()" class="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-black text-[11px] px-3 py-2 rounded-xl">تحديث</button></div>'
            + (ids.length
                ? '<div class="overflow-x-auto"><table class="w-full text-xs"><thead><tr class="text-[10px] text-slate-700 font-black border-b border-slate-200">'
                  + '<th class="text-right py-2 px-2">الطالب</th><th class="py-2 px-2">المحاولات</th><th class="py-2 px-2">الدرجة المحفوظة</th><th class="py-2 px-2">الموضوعي %</th><th class="py-2 px-2">أضعف موضوع</th>'
                  + '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div>'
                  + '<div class="mt-2 border-t border-slate-200 pt-2">' + detailHtml + '</div>'
                : '<p class="text-xs font-bold text-slate-700 bg-white/70 border border-slate-200 rounded-xl p-3">لا توجد محاولات من طلابك بعد.</p>');
    }

    window.refreshTajweedLamTeacher = function () { load(); };

    var lastSig = '';
    function sig() { return (rows || []).length + ':' + myStudents().length; }

    function tick() {
        if (!document.getElementById('sec-exams')) return;
        var s2 = sig();
        if (!document.getElementById('safwat-tajweed-teacher-card') || s2 !== lastSig) {
            lastSig = s2;
            render();
        }
    }

    function boot() {
        load().then(function () { lastSig = sig(); render(); });
        new MutationObserver(tick).observe(document.body, { childList: true, subtree: true });
        setInterval(tick, 4000);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
/* ============================================================================
   [Safwat CourseCode] قراءة كود الدورة عبر الدالة الآمنة بدل العمود المحجوب
   ----------------------------------------------------------------------------
   بعد تشغيل ملف 06 يصبح عمود access_code غير مقروء للمستخدم المسجّل (حمايةً للكود)،
   وهذه الإضافة تعيد الكود إلى صفحات المعلم والأدمن عن طريق الدالة
   get_course_access_code دون أي تغيير في بقية الكود.
   بلوك مستقل تماماً: لو حُذف، تعود الصفحات للسلوك القديم ولا شيء ينكسر.
   ============================================================================ */
(function () {
    if (window.__safwatCourseCodeShim) return;
    window.__safwatCourseCodeShim = true;

    var cache = {};
    var pending = {};

    // العميل مُعرَّف بـ const في سكربت الصفحة، لذلك نقرأه كمعرّف مباشر أولاً
    function client() {
        try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
        return window.supabaseClient || null;
    }

    function getCode(id) {
        if (cache[id] !== undefined) return Promise.resolve(cache[id]);
        if (pending[id]) return pending[id];
        var c = client();
        if (!c || typeof c.rpc !== 'function') return Promise.resolve('');
        pending[id] = c.rpc('get_course_access_code', { p_course_id: String(id) })
            .then(function (r) {
                var v = (r && !r.error && r.data != null) ? String(r.data) : '';
                cache[id] = v;
                delete pending[id];
                return v;
            })
            .catch(function () { cache[id] = ''; delete pending[id]; return ''; });
        return pending[id];
    }

    function enrich(res) {
        var rows = res && res.data;
        if (!rows || !rows.length || typeof rows[0] !== 'object') return Promise.resolve(res);
        var need = rows.filter(function (r) { return r && r.id != null && r.access_code == null; });
        if (!need.length) return Promise.resolve(res);
        return Promise.all(need.map(function (r) {
            return getCode(r.id).then(function (code) { r.access_code = code || ''; });
        })).then(function () { return res; });
    }

    function patch() {
        var c = client();
        if (!c || typeof c.from !== 'function') return false;
        if (c.__safwatCodeShim) return true;
        var origFrom = c.from.bind(c);
        c.from = function (t) {
            var b = origFrom(t);
            if (String(t) !== 'academy_courses' || !b || typeof b.select !== 'function') return b;
            var origSelect = b.select.bind(b);
            b.select = function () {
                var q = origSelect.apply(null, arguments);
                if (q && typeof q.then === 'function') {
                    var origThen = q.then.bind(q);
                    q.then = function (ok, fail) {
                        return origThen(function (res) {
                            return enrich(res).then(function () { return res; });
                        }, fail).then(ok, fail);
                    };
                }
                return q;
            };
            return b;
        };
        c.__safwatCodeShim = true;
        return true;
    }

    var tries = 0;
    var timer = setInterval(function () {
        tries++;
        if (patch() || tries > 120) clearInterval(timer);
    }, 500);
    patch();
})();

/* ===== [Safwat] 🗂️ بطاقات المتشابهات التي يرفعها المعلم — V7 ===== */
(function () {
    'use strict';
    var TABLE = 'mutashabihat_cards';
    var ACADEMY = 'safwat-alhuffaz';
    var cache = [];

    function isEn() { return (typeof currentLang !== 'undefined' ? currentLang : 'ar') === 'en'; }
    function T(a, e) { return isEn() ? e : a; }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
    function val(id) { var el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; }
    function setVal(id, v) { var el = document.getElementById(id); if (el) el.value = (v == null ? '' : v); }
    function say(msg, kind) { try { if (typeof window.showToast === 'function') window.showToast(msg, kind || 'info'); } catch (e) {} }
    function tid() { return window.currentTeacherId ? String(window.currentTeacherId) : ''; }
    window.mtcRender = async function () {
        var list = document.getElementById('mtc-list');
        if (!list) return;
        var me = tid();
        if (!me) {
            list.innerHTML = '<p class="col-span-full text-center mt-muted text-xs font-bold py-6">' + T('سجّل الدخول أولًا.', 'Please sign in first.') + '</p>';
            return;
        }
        try {
            var r = await supabaseClient.from(TABLE).select('*').eq('teacher_id', me).order('created_at', { ascending: false });
            if (r.error) throw r.error;
            cache = r.data || [];
            var cnt = document.getElementById('mtc-count');
            if (cnt) cnt.textContent = String(cache.length);
            if (!cache.length) {
                list.innerHTML = '<p class="col-span-full text-center mt-muted text-xs font-bold py-6">' + T('لا بطاقات بعد — اضغط «بطاقة متشابهات جديدة» وابنِ أول بطاقة.', 'No cards yet — hit "New Mutashabihat Card" to build your first one.') + '</p>';
                return;
            }
            list.innerHTML = cache.map(function (c) {
                var tAr = c.title_ar || '', tEn = c.title_en || '';
                var title = isEn() ? (tEn || tAr) : (tAr || tEn);
                if (!title) title = T('بطاقة بدون عنوان', 'Untitled card');
                var fAr = c.front_ar || '', fEn = c.front_en || '', bAr = c.back_ar || '', bEn = c.back_en || '';
                var front = isEn() ? (fEn || fAr) : (fAr || fEn);
                var back = isEn() ? (bEn || bAr) : (bAr || bEn);
                var note = isEn() ? (c.note_en || c.note_ar || '') : (c.note_ar || c.note_en || '');
                var refF = c.ref_front || '', refB = c.ref_back || '';
                var img = c.image_url ? '<img src="' + esc(c.image_url) + '" alt="" class="w-full h-32 object-cover rounded-xl border border-amber-200">' : '';
                return '<div class="bg-white rounded-3xl border-2 border-amber-200/70 hover:border-amber-400 shadow-sm overflow-hidden flex flex-col">' +
                    (img ? '<div class="p-3 pb-0">' + img + '</div>' : '') +
                    '<div class="p-4 space-y-2.5 flex-1">' +
                        '<div class="flex items-start justify-between gap-2">' +
                            '<h4 class="font-black text-emerald-950 text-sm leading-6">' + esc(title) + '</h4>' +
                            '<span class="text-[10px] font-black bg-emerald-900 text-amber-100 px-2 py-0.5 rounded-lg shrink-0" dir="ltr">' + esc(refF || '•') + '</span>' +
                        '</div>' +
                        (front ? '<div class="mt-cream border border-amber-200 rounded-xl p-3"><span class="text-[9px] font-black text-amber-700 block mb-1">' + T('الوجه', 'FRONT') + '</span><p class="text-sm text-emerald-950 font-bold leading-7" style="font-family:\'Amiri Quran\',serif" dir="auto">' + esc(front) + '</p></div>' : '') +
                        (back ? '<div class="bg-emerald-50 border border-emerald-200 rounded-xl p-3"><span class="text-[9px] font-black text-emerald-700 block mb-1">' + T('الظهر', 'BACK') + (refB ? ' • ' + esc(refB) : '') + '</span><p class="text-sm text-emerald-950 font-bold leading-7" style="font-family:\'Amiri Quran\',serif" dir="auto">' + esc(back) + '</p></div>' : '') +
                        (note ? '<p class="text-[11px] font-bold text-amber-800">📝 ' + esc(note) + '</p>' : '') +
                    '</div>' +
                    '<div class="p-3 pt-0 flex gap-2">' +
                        '<button type="button" onclick="mtcAssignOpen(\'' + esc(c.id) + '\')" class="flex-1 bg-gradient-to-r from-amber-400 to-yellow-500  text-emerald-950 font-black text-[11px] py-2.5 rounded-xl cursor-pointer">🎯 ' + T('تعيين', 'Assign') + '</button>' +
                        '<button type="button" onclick="mtcOpenForm(\'' + esc(c.id) + '\')" class="px-3 bg-emerald-50 text-emerald-800 font-black text-[11px] py-2.5 rounded-xl cursor-pointer border border-emerald-200" title="' + T('تعديل', 'Edit') + '">✏️</button>' +
                        '<button type="button" onclick="mtcDelete(\'' + esc(c.id) + '\')" class="px-3 bg-rose-50 text-rose-600 font-black text-[11px] py-2.5 rounded-xl cursor-pointer border border-rose-200" title="' + T('حذف', 'Delete') + '">🗑️</button>' +
                    '</div>' +
                '</div>';
            }).join('');
        } catch (e) {
            list.innerHTML = '<p class="col-span-full text-center text-rose-600 text-xs font-bold py-6">' + T('تعذر تحميل البطاقات — نفّذ ملف SQL V7 أولًا.', 'Could not load cards — run the SQL V7 file first.') + '</p>';
        }
    };

    window.mtcOpenForm = function (id) {
        var form = document.getElementById('mtc-form');
        if (!form) return;
        var row = id ? cache.filter(function (c) { return String(c.id) === String(id); })[0] : null;
        setVal('mtc-id', row ? row.id : '');
        setVal('mtc-title-ar', row ? row.title_ar : '');
        setVal('mtc-title-en', row ? row.title_en : '');
        setVal('mtc-front-ar', row ? row.front_ar : '');
        setVal('mtc-front-en', row ? row.front_en : '');
        setVal('mtc-back-ar', row ? row.back_ar : '');
        setVal('mtc-back-en', row ? row.back_en : '');
        setVal('mtc-note-ar', row ? row.note_ar : '');
        setVal('mtc-ref-front', row ? row.ref_front : '');
        setVal('mtc-ref-back', row ? row.ref_back : '');
        setVal('mtc-image-url', row ? row.image_url : '');
        var fi = document.getElementById('mtc-image'); if (fi) fi.value = '';
        var nm = document.getElementById('mtc-image-name'); if (nm) nm.textContent = '';
        var pv = document.getElementById('mtc-image-preview');
        if (pv) {
            if (row && row.image_url) { pv.src = row.image_url; pv.classList.remove('hidden'); }
            else { pv.removeAttribute('src'); pv.classList.add('hidden'); }
        }
        var h = document.getElementById('mtc-form-title');
        if (h) h.textContent = row ? T('✏️ تعديل البطاقة', '✏️ Edit card') : T('➕ بطاقة جديدة', '➕ New Card');
        form.classList.remove('hidden');
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    window.mtcCloseForm = function () {
        var form = document.getElementById('mtc-form');
        if (form) form.classList.add('hidden');
    };

    window.mtcPickImage = function (input) {
        var f = input && input.files && input.files[0];
        var pv = document.getElementById('mtc-image-preview');
        var nm = document.getElementById('mtc-image-name');
        if (!f) { if (pv) pv.classList.add('hidden'); if (nm) nm.textContent = ''; return; }
        if (nm) nm.textContent = f.name;
        if (pv) { pv.src = URL.createObjectURL(f); pv.classList.remove('hidden'); }
    };

    window.mtcSave = async function () {
        var me = tid();
        if (!me) return say(T('سجّل الدخول أولًا.', 'Please sign in first.'), 'warning');
        var titleAr = val('mtc-title-ar'), titleEn = val('mtc-title-en');
        var frontAr = val('mtc-front-ar'), frontEn = val('mtc-front-en');
        var backAr = val('mtc-back-ar'), backEn = val('mtc-back-en');
        if (!titleAr && !titleEn) return say(T('اكتب عنوان البطاقة أولًا.', 'Give the card a title first.'), 'warning');
        if (!frontAr && !frontEn && !backAr && !backEn) return say(T('البطاقة فاضية — اكتب الوجه أو الظهر أو ارفع صورة.', 'The card is empty — write a front, a back, or attach an image.'), 'warning');

        var id = val('mtc-id');
        var imageUrl = val('mtc-image-url');
        var fileEl = document.getElementById('mtc-image');
        var file = fileEl && fileEl.files && fileEl.files[0];
        try {
            if (file) {
                var safe = (file.name || 'card.jpg').replace(/[^\w.\-]+/g, '_');
                var path = 'mutashabihat/' + me + '/' + Date.now() + '-' + safe;
                var up = await supabaseClient.storage.from('documents').upload(path, file, { contentType: file.type || 'image/jpeg' });
                if (up && up.error) throw up.error;
                imageUrl = supabaseClient.storage.from('documents').getPublicUrl(path).data.publicUrl;
            }
        } catch (e) {
            return say(T('تعذر رفع الصورة — جرّب صورة أصغر.', 'Image upload failed — try a smaller image.'), 'error');
        }

        var payload = {
            teacher_id: me,
            academy_id: ACADEMY,
            title_ar: titleAr || null,
            title_en: titleEn || null,
            front_ar: frontAr || null,
            front_en: frontEn || null,
            back_ar: backAr || null,
            back_en: backEn || null,
            note_ar: val('mtc-note-ar') || null,
            ref_front: val('mtc-ref-front') || null,
            ref_back: val('mtc-ref-back') || null,
            image_url: imageUrl || null,
            updated_at: new Date().toISOString()
        };
        try {
            var res;
            if (id) res = await supabaseClient.from(TABLE).update(payload).eq('id', id).eq('teacher_id', me);
            else res = await supabaseClient.from(TABLE).insert([Object.assign({ id: 'mtc_' + Date.now() }, payload)]);
            if (res && res.error) throw res.error;
            say(id ? T('✅ تم تعديل البطاقة.', '✅ Card updated.') : T('✅ تم حفظ البطاقة.', '✅ Card saved.'), 'success');
            window.mtcCloseForm();
            await window.mtcRender();
        } catch (e) {
            say(T('تعذر الحفظ — تأكد من تنفيذ SQL V7.', 'Could not save — make sure SQL V7 ran.'), 'error');
        }
    };

    window.mtcDelete = async function (id) {
        if (!id) return;
        if (!confirm(T('حذف البطاقة نهائيًا؟', 'Delete this card permanently?'))) return;
        try {
            var r = await supabaseClient.from(TABLE).delete().eq('id', id).eq('teacher_id', tid());
            if (r && r.error) throw r.error;
            say(T('🗑️ تم حذف البطاقة.', '🗑️ Card deleted.'), 'info');
            await window.mtcRender();
        } catch (e) {
            say(T('تعذر الحذف.', 'Could not delete.'), 'error');
        }
    };

    window.mtcAssignOpen = function (id) {
        var row = cache.filter(function (c) { return String(c.id) === String(id); })[0];
        var modal = document.getElementById('mtc-assign-modal');
        if (!modal || !row) return;
        setVal('mtc-assign-card-id', row.id);
        setVal('mtc-assign-note', '');
        var lbl = document.getElementById('mtc-assign-card-name');
        if (lbl) lbl.textContent = '🗂️ ' + (isEn() ? (row.title_en || row.title_ar || '') : (row.title_ar || row.title_en || ''));
        var sel = document.getElementById('mtc-assign-student');
        if (sel) {
            var list = (window.dbStudents || []).slice();
            sel.innerHTML = '<option value="">' + T('— اختر الطالب —', '— pick a student —') + '</option>' +
                list.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.name || s.name_ar || s.id) + '</option>'; }).join('');
        }
        modal.classList.remove('hidden');
    };

    window.mtcSaveAssign = async function () {
        var cardId = val('mtc-assign-card-id');
        var sel = document.getElementById('mtc-assign-student');
        var sid = sel ? sel.value : '';
        if (!cardId) return;
        if (!sid) return say(T('اختر الطالب الأول.', 'Pick a student first.'), 'warning');
        try {
            var r = await supabaseClient.from('mutashabihat_assignments').insert([{
                teacher_id: tid(),
                student_id: String(sid),
                card_id: String(cardId),
                surah: null,
                ayah: null,
                note: val('mtc-assign-note') || null
            }]);
            if (r && r.error) throw r.error;
            say(T('✅ البطاقة اتعيّنت — الطالب هيشوفها.', '✅ Card assigned — the student will see it.'), 'success');
            var modal = document.getElementById('mtc-assign-modal');
            if (modal) modal.classList.add('hidden');
            if (typeof window.mtRefreshAssignments === 'function') window.mtRefreshAssignments();
            else if (typeof window.renderMutashabihat === 'function') window.renderMutashabihat();
        } catch (e) {
            say(T('تعذر التعيين — تأكد من تنفيذ SQL V7.', 'Could not assign — make sure SQL V7 ran.'), 'error');
        }
    };

    // اربط لوحة البطاقات بتبويب المتشابهات بدون لمس منطق الآيات
    var _origRenderMut = window.renderMutashabihat;
    window.renderMutashabihat = function () {
        try { if (typeof _origRenderMut === 'function') _origRenderMut.apply(null, arguments); } catch (e) {}
        try { window.mtcRender(); } catch (e) {}
    };
})();
