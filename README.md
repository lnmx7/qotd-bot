# Question of the Day Bot — Daily Discussion Starters

> A Discord bot that posts a discussion question every day at the time you choose, in the channel you pick, and opens a thread under it for members' answers. It ships with 40 ready questions and never repeats one until all of them have been used, and you can add your own from inside Discord. Set it up with /qotd setup and post one instantly with /qotd now. Data is saved in data.json and survives restarts.

[🌐 Live page / صفحة المشروع](https://ahmadds.qzz.io/w/qotd-bot) · [⬇️ Download / تحميل](https://ahmadds.qzz.io/files/qotd_bot.zip)

**Version:** 1.0.0  
**Language:** JavaScript  
`Discord` `Bot` `JavaScript` `Node.js` `discord.js` `Slash Commands` `Daily Question` `Threads` `Engagement` `Scheduler` `Community`

## 🚀 Setup
1. Download the project and extract it, then install Node.js (18 or newer) on your PC, or make sure it's on your hosting
2. Create a bot in the Discord Developer Portal and copy its token (no special intents needed)
3. Invite it to your server with the `bot` and `applications.commands` scopes plus View Channel, Send Messages and Embed Links in the questions channel. For answer threads also add Create Public Threads and Send Messages in Threads
4. Copy `.env.example` to `.env` and put the token in `DISCORD_TOKEN`
5. Open a terminal in the project folder, then install the packages with the {{Install packages command}}
6. Start it with the {{Run command}}
7. Set your offset from UTC in `TZ_OFFSET` (default 3): the posting time is read by it
8. Staff (Manage Server): `/qotd setup` picks the channel and time like `20:00` — without it the bot posts nothing. `/qotd add` adds your own question, `/qotd list` and `/qotd remove` manage yours, `/qotd now` posts one instantly and `/qotd off` stops it

```bash
# Install packages command
npm install
# Run command
node index.js
```

## 🚀 طريقة التشغيل
1. نزّل المشروع وفك الضغط عنه، وثبّت Node.js (الإصدار 18 أو أحدث) على جهازك أو تأكد إنه مثبت على الاستضافة
2. أنشئ بوتًا من Discord Developer Portal وانسخ التوكن (ما يحتاج Intents خاصة)
3. ادعُ البوت للسيرفر بصلاحيتي `bot` و`applications.commands` مع صلاحيات View Channel وSend Messages وEmbed Links في روم الأسئلة. ولو تبي ثريد للإجابات أضف Create Public Threads وSend Messages in Threads
4. انسخ ملف `.env.example` إلى `.env` وضع التوكن في `DISCORD_TOKEN`
5. افتح الـ cmd داخل مجلد المشروع، ثم نزّل الحزم عن طريق {{أمر تثبيت الحزم}}
6. شغّل المشروع عن طريق {{أمر التشغيل}}
7. اضبط فرق توقيتك عن UTC في `TZ_OFFSET` (الافتراضي 3): وقت نشر السؤال يُفهم حسبه
8. للإدارة (صلاحية Manage Server): `/qotd setup` لتحديد الروم والوقت مثل `20:00` — بدونه البوت ما ينشر شي. و`/qotd add` لإضافة سؤالك، و`/qotd list` و`/qotd remove` لإدارة أسئلتك، و`/qotd now` لنشر سؤال فوراً، و`/qotd off` للإيقاف

## 📝 بالعربي

**بوت سؤال اليوم**

بوت ديسكورد ينشر كل يوم بالوقت اللي تحدده سؤال نقاش في روم تختاره، ويفتح تحته ثريد لإجابات الأعضاء. فيه 40 سؤال جاهز لا يتكرر منها سؤال قبل ما تنتهي كلها، وتقدر تضيف أسئلتك من داخل ديسكورد. تضبطه بأمر /qotd setup، وتنشر سؤال فوراً بأمر /qotd now. البيانات في data.json وتكمل بعد إعادة التشغيل.

---
Made with ❤️ — more projects at https://ahmadds.qzz.io

📦 [All versions / كل الإصدارات](https://github.com/lnmx7/qotd-bot/releases)
