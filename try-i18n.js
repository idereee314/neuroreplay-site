/* Translations for try.html — languages that are not written inline in the markup.
   Key = the English copy of an element (its [data-en] text, tags stripped, whitespace collapsed).
   App labels match the desktop app's own wording in each language (see assets/help/<lang>/).
   Runtime strings (errors, toasts, tooltips) live in the COPY table inside try.html.
   Loaded after i18n.js (see the language registry there). */
NRI18n.addTranslations({
  // ── Page metadata
  "Try NeuroReplay in your browser — instant replay demo": {
    ru: "Попробуйте NeuroReplay в браузере — демо instant replay",
    uz: "NeuroReplay-ni brauzerda sinab ko‘ring — instant replay demo",
    kk: "NeuroReplay-ді браузерде сынап көріңіз — instant replay демо",
    th: "ลองใช้ NeuroReplay ในเบราว์เซอร์ — เดโม instant replay"
  },
  "Try NeuroReplay's instant replay in your browser with your own camera: rewind, slow down, step frame by frame and draw on the video. Nothing is uploaded.": {
    ru: "Попробуйте instant replay NeuroReplay в браузере со своей камерой: перематывайте, замедляйте, смотрите покадрово и рисуйте на видео. Ничего не загружается.",
    uz: "NeuroReplay instant replay-ni o‘z kamerangiz bilan brauzerda sinab ko‘ring: orqaga qayting, sekinlashtiring, kadrma-kadr ko‘ring va video ustida chizing. Hech narsa yuklanmaydi.",
    kk: "NeuroReplay-дің instant replay мүмкіндігін өз камераңызбен браузерде сынап көріңіз: артқа айналдырыңыз, баяулатыңыз, кадрлап қараңыз және бейненің үстіне сызыңыз. Ештеңе жүктелмейді.",
    th: "ลองใช้ instant replay ของ NeuroReplay ในเบราว์เซอร์ด้วยกล้องของคุณเอง: ย้อนกลับ เล่นช้า ดูทีละเฟรม และวาดบนวิดีโอ ไม่มีการอัปโหลดใดๆ"
  },
  // ── Navigation
  "Features": { ru: "Возможности", uz: "Imkoniyatlar", kk: "Мүмкіндіктер", th: "ฟีเจอร์" },
  "Pricing": { ru: "Цены", uz: "Narxlar", kk: "Бағалар", th: "ราคา" },
  "Download": { ru: "Скачать", uz: "Yuklab olish", kk: "Жүктеп алу", th: "ดาวน์โหลด" },
  "Buy a license": { ru: "Купить лицензию", uz: "Litsenziya sotib olish", kk: "Лицензия сатып алу", th: "ซื้อไลเซนส์" },
  // ── Header
  "Try it in your browser": { ru: "Попробуйте в браузере", uz: "Brauzerda sinab ko‘ring", kk: "Браузерде сынап көріңіз", th: "ลองใช้ในเบราว์เซอร์" },
  "Try NeuroReplay with your own camera": { ru: "Попробуйте NeuroReplay со своей камерой", uz: "NeuroReplay-ni o‘z kamerangiz bilan sinab ko‘ring", kk: "NeuroReplay-ді өз камераңызбен сынап көріңіз", th: "ลองใช้ NeuroReplay กับกล้องของคุณเอง" },
  "This is the app's Live and Replay screen. Turn on your camera, move, press REPLAY, then rewind, slow down, step frame by frame and draw on it.": {
    ru: "Это экраны «Прямой эфир» и «Повтор» из программы. Включите камеру, подвигайтесь, нажмите ПОВТОР — перематывайте, замедляйте, смотрите покадрово и рисуйте поверх.",
    uz: "Bu dasturning jonli efir va takrorlash ekrani. Kamerani yoqing, harakat qiling, REPLAY tugmasini bosing — orqaga qayting, sekinlashtiring, kadrma-kadr ko‘ring va ustiga chizing.",
    kk: "Бұл — бағдарламаның тікелей эфир және қайталау экраны. Камераны қосып, қозғалыңыз, ҚАЙТАЛАУ басыңыз — артқа айналдырыңыз, баяулатыңыз, кадрлап қараңыз және үстіне сызыңыз.",
    th: "นี่คือหน้าจอภาพสดและรีเพลย์ของแอป เปิดกล้อง ขยับตัว กด รีเพลย์ จากนั้นย้อนกลับ เล่นช้า ดูทีละเฟรม และวาดลงบนภาพ"
  },
  "frame": { ru: "кадр", uz: "kadr", kk: "кадр", th: "เฟรม" },
  // ── App chrome (wording as in the desktop app)
  "LIVE": { ru: "ПРЯМОЙ ЭФИР", uz: "JONLI EFIR", kk: "ТІКЕЛЕЙ ЭФИР", th: "ภาพสด" },
  "Cameras": { ru: "Камеры", uz: "Kameralar", kk: "Камералар", th: "กล้อง" },
  "Recordings": { ru: "Записи", uz: "Yozuvlar", kk: "Жазбалар", th: "ไฟล์บันทึก" },
  "STOP": { ru: "СТОП", uz: "TO‘XTATISH", kk: "ТОҚТАТУ", th: "หยุด" },
  "RECORD": { ru: "ЗАПИСЬ", uz: "YOZISH", kk: "ЖАЗУ", th: "บันทึก" },
  "REPLAY": { ru: "ПОВТОР", uz: "QAYTA KO‘RISH", kk: "ҚАЙТАЛАУ", th: "รีเพลย์" },
  "TAG": { ru: "МЕТКА", uz: "TEG", kk: "БЕЛГІ", th: "แท็ก" },
  "BACK TO LIVE": { ru: "НАЗАД В ЭФИР", uz: "JONLI EFIRGA QAYTISH", kk: "ЭФИРГЕ ОРАЛУ", th: "กลับสู่ภาพสด" },
  // ── Start screen
  "A 20-second test drive": { ru: "Тест за 20 секунд", uz: "20 soniyalik sinov", kk: "20 секундтық сынақ", th: "ทดลองใช้ใน 20 วินาที" },
  "Turn on your own camera, move, then press REPLAY": { ru: "Включите свою камеру, подвигайтесь и нажмите ПОВТОР", uz: "O‘z kamerangizni yoqing, harakat qiling, so‘ng REPLAY tugmasini bosing", kk: "Өз камераңызды қосып, қозғалыңыз, содан кейін ҚАЙТАЛАУ басыңыз", th: "เปิดกล้องของคุณ ขยับตัว แล้วกด รีเพลย์" },
  "Wave, jump, toss a ball — any movement works. This is exactly how a disputed score gets checked at an event.": {
    ru: "Помашите рукой, подпрыгните, бросьте мяч — подойдёт любое движение. Именно так на соревнованиях проверяют спорную оценку.",
    uz: "Qo‘l silkiting, sakrang, to‘p tashlang — har qanday harakat mos. Musobaqada bahsli ochko aynan shunday tekshiriladi.",
    kk: "Қол бұлғаңыз, секіріңіз, доп лақтырыңыз — кез келген қимыл жарайды. Жарыстарда даулы ұпай дәл осылай тексеріледі.",
    th: "โบกมือ กระโดด โยนลูกบอล — การเคลื่อนไหวใดก็ได้ นี่คือวิธีตรวจสอบคะแนนที่เป็นข้อโต้แย้งในการแข่งขันจริง"
  },
  "Turn on your camera": { ru: "Включите камеру", uz: "Kamerani yoqing", kk: "Камераңызды қосыңыз", th: "เปิดกล้องของคุณ" },
  "Move in front of it": { ru: "Подвигайтесь перед ней", uz: "Uning oldida harakat qiling", kk: "Оның алдында қозғалыңыз", th: "ขยับตัวหน้ากล้อง" },
  "Press REPLAY": { ru: "Нажмите ПОВТОР", uz: "REPLAY tugmasini bosing", kk: "ҚАЙТАЛАУ басыңыз", th: "กด รีเพลย์" },
  "Turn on my camera": { ru: "Включить мою камеру", uz: "Kameramni yoqish", kk: "Камерамды қосу", th: "เปิดกล้องของฉัน" },
  "Your browser is asking for camera permission. Click \"Allow\".": { ru: "Браузер запрашивает доступ к камере. Нажмите «Разрешить».", uz: "Brauzer kameraga ruxsat so‘ramoqda. «Ruxsat berish»ni bosing.", kk: "Браузер камераға рұқсат сұрап жатыр. «Рұқсат ету» батырмасын басыңыз.", th: "เบราว์เซอร์กำลังขอสิทธิ์เข้าถึงกล้อง คลิก \"อนุญาต\"" },
  "Watch with a demo feed instead": { ru: "Посмотреть с демо-видео вместо камеры", uz: "Kamera o‘rniga demo video bilan ko‘rish", kk: "Оның орнына демо-бейнемен көру", th: "ดูด้วยวิดีโอเดโมแทน" },
  "Video never leaves your device and is not uploaded anywhere. It's gone when you close the page.": {
    ru: "Видео не покидает ваше устройство и никуда не загружается. Оно удаляется, когда вы закрываете страницу.",
    uz: "Video qurilmangizdan chiqmaydi va hech qayerga yuklanmaydi. Sahifani yopganingizda o‘chib ketadi.",
    kk: "Бейне құрылғыңыздан шықпайды және ешқайда жүктелмейді. Бетті жапқанда ол жойылады.",
    th: "วิดีโอไม่ออกจากอุปกรณ์ของคุณและไม่ถูกอัปโหลดไปที่ใด และจะหายไปเมื่อคุณปิดหน้านี้"
  },
  // ── Closing call to action
  "The full version, at your event": { ru: "Полная версия — на ваших соревнованиях", uz: "To‘liq versiya — musobaqangizda", kk: "Толық нұсқа — сіздің жарыстарыңызда", th: "เวอร์ชันเต็ม สำหรับงานแข่งขันของคุณ" },
  "Full NeuroReplay adds up to 4 USB and RTSP/IP cameras, tags, the Library, MP4 export and the Analyze module, on Windows and Mac.": {
    ru: "В полной версии NeuroReplay — до 4 USB и RTSP/IP-камер, метки, библиотека, экспорт в MP4 и модуль Analyze, на Windows и Mac.",
    uz: "To‘liq NeuroReplay-da 4 tagacha USB va RTSP/IP kamera, teglar, kutubxona, MP4 eksport va Analyze moduli bor, Windows va Mac uchun.",
    kk: "NeuroReplay толық нұсқасында — 4-ке дейін USB және RTSP/IP камера, белгілер, кітапхана, MP4 экспорты және Analyze модулі, Windows және Mac үшін.",
    th: "NeuroReplay เวอร์ชันเต็มรองรับกล้อง USB และ RTSP/IP สูงสุด 4 ตัว แท็ก ไลบรารี ส่งออก MP4 และโมดูล Analyze บน Windows และ Mac"
  }
});
