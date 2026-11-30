"use strict";
/* بوت سؤال اليوم — discord.js v14
   كل يوم بالوقت اللي تحدده ينشر البوت سؤال بالروم ويفتح تحته ثريد للإجابات، وما يكرر سؤال قبل ما تخلص كل الأسئلة.
   فيه 40 سؤال جاهز، وتقدر تضيف أسئلتك. /qotd setup · add · list · remove · now · off */
const fs = require("fs"), path = require("path");
try { for (const l of fs.readFileSync(path.join(__dirname, ".env"), "utf8").split(/\r?\n/)) { const m = l.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ""); } } catch {}
const { Client, GatewayIntentBits, Events, SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ChannelType, MessageFlags } = require("discord.js");

const TOKEN = process.env.DISCORD_TOKEN;
if (!TOKEN) { console.error("ضع DISCORD_TOKEN في ملف .env (انسخ .env.example إلى .env)"); process.exit(1); }
const OFF = Number.isFinite(Number(process.env.TZ_OFFSET)) && process.env.TZ_OFFSET !== "" ? Number(process.env.TZ_OFFSET) : 3; /* وقت النشر يُفهم حسب هذا التوقيت */
const MAX_CUSTOM = 50, MAX_LEN = 200, LATE_MIN = 180; /* لو البوت كان طافي وقت النشر ورجع بعد أكثر من 3 ساعات يتخطى سؤال اليوم */

const BUILTIN = [
  "لو تقدر تسافر لأي بلد غداً، وين تروح؟ ولماذا؟",
  "ما هي أفضل نصيحة سمعتها بحياتك؟",
  "كتاب أو فيلم أو مسلسل غيّر نظرتك لشي ما؟",
  "شو الأكلة اللي ما تملّ منها أبداً؟",
  "لو عندك يوم إجازة زيادة بالأسبوع، شو رح تسوي فيه؟",
  "شو أول شي تسويه لما تصحى الصبح؟",
  "ما هي المهارة اللي تتمنى تتعلمها هالسنة؟",
  "لو تقدر تتعشى مع أي شخص (حيّ أو ميّت)، مين تختار؟",
  "شو أجمل مكان زرته بحياتك؟",
  "لعبة أو برنامج ضيّعت فيه ساعات وما ندمت؟",
  "قهوة ولا شاي؟ ودافع عن اختيارك!",
  "ما هو أغرب شي أكلته؟",
  "لو تقدر تغيّر شي واحد بالعالم، شو يكون؟",
  "شو الهواية اللي تحب تجربها ولسا ما بدأت؟",
  "أغنية أو مقطع صوتي تسمعه لما تحتاج تركيز؟",
  "شو أكثر شي يضحّكك بسرعة؟",
  "لو كنت تقدر تتكلم لغة جديدة فجأة، أي لغة تختار؟",
  "ما هو أسوأ قرار أخذته وطلع حلو بالنهاية؟",
  "صيف ولا شتاء؟ وليش؟",
  "شو الشي الصغير اللي يحسّن يومك؟",
  "لو تصير شخصية كرتونية ليوم واحد، مين تكون؟",
  "ما هي أول وظيفة اشتغلتها؟ وشو تعلمت منها؟",
  "شو اللي تتمنى لو عرفته وأنت أصغر بعشر سنين؟",
  "أحسن هدية جاءتك بحياتك؟",
  "لو عندك ميزانية مفتوحة لغرفتك أو مكتبك، شو أول شي تشتريه؟",
  "ما هي العادة اللي غيّرت حياتك للأحسن؟",
  "ما هو التطبيق اللي ما تقدر تستغني عنه؟",
  "بحر ولا جبل؟",
  "شو أول شي تتذكره من طفولتك؟",
  "لو تقدر تتقن أي آلة موسيقية فجأة، أيها تختار؟",
  "أحلى ذكرى مع أصحابك؟",
  "شو الشي اللي تتمنى كل الناس تعرفه عن هوايتك؟",
  "لو تفتح مشروع صغير، شو نوعه؟",
  "ما هو أفضل مكان تدرس أو تشتغل منه؟",
  "ليل ولا نهار؟ وليش؟",
  "شو أصعب شي تعلمته وفخور فيه؟",
  "لو عندك آلة زمن، تروح للماضي ولا المستقبل؟",
  "ما هي الكلمة أو الجملة اللي تكررها كثير؟",
  "شو الشي اللي تحس إنه يستاهل تصرف عليه ولو كان غالي؟",
  "قول لنا شي ما يعرفه عنك أحد هنا (بشرط يكون لطيف)!",
];

const DB = path.join(__dirname, "data.json");
let db = { guilds: {} };
try { db = JSON.parse(fs.readFileSync(DB, "utf8")); } catch {}
if (!db.guilds) db.guilds = {};
const save = () => { const t = DB + ".tmp"; fs.writeFileSync(t, JSON.stringify(db)); fs.renameSync(t, DB); };
const G = id => db.guilds[id] || (db.guilds[id] = { ch: "", time: "20:00", on: false, custom: [], nid: 1, used: [], last: "", count: 0 });

const nowL = () => new Date(Date.now() + OFF * 36e5);
const minsOf = d => d.getUTCHours() * 60 + d.getUTCMinutes();
const tMin = g => { const [h, m] = g.time.split(":"); return +h * 60 + +m; };
const dayKey = d => `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`;
const pool = g => [...BUILTIN.map((q, i) => ({ k: "b" + i, q })), ...g.custom.map(c => ({ k: "c" + c.id, q: c.q }))];
function pick(g) {
  const all = pool(g), valid = new Set(all.map(x => x.k));
  g.used = g.used.filter(k => valid.has(k)); /* ننظّف الأسئلة المحذوفة */
  let left = all.filter(x => !g.used.includes(x.k));
  if (!left.length) { g.used = []; left = all; } /* خلصت كلها: نبدأ دورة جديدة */
  const x = left[Math.floor(Math.random() * left.length)];
  g.used.push(x.k); return x.q;
}

const cmd = new SlashCommandBuilder().setName("qotd").setDescription("سؤال اليوم")
  .addSubcommand(s => s.setName("setup").setDescription("فعّل سؤال اليوم: الروم والوقت (للإدارة)")
    .addChannelOption(o => o.setName("room").setDescription("الروم اللي ينزل فيه السؤال").addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement).setRequired(true))
    .addStringOption(o => o.setName("time").setDescription("وقت النشر بصيغة 20:00 (الافتراضي 20:00)")))
  .addSubcommand(s => s.setName("add").setDescription("أضف سؤال من عندك (للإدارة)")
    .addStringOption(o => o.setName("question").setDescription("السؤال").setMaxLength(MAX_LEN).setRequired(true)))
  .addSubcommand(s => s.setName("list").setDescription("الأسئلة المضافة والإعدادات الحالية (للإدارة)"))
  .addSubcommand(s => s.setName("remove").setDescription("احذف سؤال أضفته (للإدارة)")
    .addIntegerOption(o => o.setName("id").setDescription("رقم السؤال من /qotd list").setMinValue(1).setRequired(true)))
  .addSubcommand(s => s.setName("now").setDescription("انشر سؤال الآن (للإدارة)"))
  .addSubcommand(s => s.setName("off").setDescription("أوقف سؤال اليوم (للإدارة)"));

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const eph = content => ({ content, flags: MessageFlags.Ephemeral });
const NEED = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks];

/* ينشر السؤال ويفتح ثريد تحته. يرجّع true لو نزل السؤال */
async function post(guild, g) {
  const ch = await guild.channels.fetch(g.ch).catch(() => null);
  if (!ch || !ch.isTextBased() || !ch.permissionsFor(guild.members.me)?.has(NEED)) return false;
  const q = pick(g); g.count++;
  const msg = await ch.send({ embeds: [new EmbedBuilder().setColor(0x6366f1).setTitle(`❓ سؤال اليوم #${g.count}`).setDescription(q).setFooter({ text: "جاوب داخل الثريد تحت 👇" })], allowedMentions: { parse: [] } }).catch(() => null);
  if (!msg) { g.count--; g.used.pop(); return false; }
  save();
  await msg.startThread({ name: `إجابات سؤال اليوم #${g.count}`, autoArchiveDuration: 1440 }).catch(() => {}); /* لو ما عند البوت صلاحية الثريدات يكمل بدون ثريد */
  return true;
}

client.on(Events.InteractionCreate, async i => {
  if (!i.isChatInputCommand() || i.commandName !== "qotd" || !i.guildId) return;
  try {
    if (!i.memberPermissions.has(PermissionFlagsBits.ManageGuild)) return i.reply(eph("❌ تحتاج صلاحية Manage Server"));
    const sub = i.options.getSubcommand(), g = G(i.guildId);
    if (sub === "setup") {
      const time = (i.options.getString("time") || "20:00").trim(), m = /^(\d{1,2}):(\d{2})$/.exec(time);
      if (!m || +m[1] > 23 || +m[2] > 59) return i.reply(eph("❌ صيغة الوقت غلط. مثال: `20:00`"));
      const ch = i.guild.channels.cache.get(i.options.getChannel("room").id);
      if (!ch || !ch.permissionsFor(i.guild.members.me)?.has(NEED)) return i.reply(eph("❌ البوت يحتاج بهذا الروم: View Channel وSend Messages وEmbed Links"));
      g.ch = ch.id; g.time = String(+m[1]).padStart(2, "0") + ":" + m[2]; g.on = true;
      if (minsOf(nowL()) >= tMin(g)) g.last = dayKey(nowL()); /* الوقت مرّ اليوم: أول سؤال بكرة (أو الآن بـ /qotd now) */
      save();
      const th = ch.permissionsFor(i.guild.members.me)?.has([PermissionFlagsBits.CreatePublicThreads, PermissionFlagsBits.SendMessagesInThreads]) ? "" : "\n⚠️ ما عند البوت صلاحيتي Create Public Threads وSend Messages in Threads، فرح ينزل السؤال بدون ثريد.";
      return i.reply(eph(`✅ رح ينزل سؤال اليوم في ${ch} كل يوم الساعة ${g.time} (UTC${OFF >= 0 ? "+" : ""}${OFF}).${th}`));
    }
    if (sub === "add") {
      const q = i.options.getString("question").trim();
      if (!q) return i.reply(eph("❌ اكتب السؤال"));
      if (g.custom.length >= MAX_CUSTOM) return i.reply(eph(`❌ الحد الأقصى ${MAX_CUSTOM} سؤال مضاف`));
      const c = { id: g.nid++, q }; g.custom.push(c); save();
      return i.reply(eph(`✅ تمت إضافة السؤال رقم ${c.id}`));
    }
    if (sub === "remove") {
      const id = i.options.getInteger("id"), k = g.custom.findIndex(c => c.id === id);
      if (k < 0) return i.reply(eph("❌ ما لقيت سؤال بهالرقم، شوف `/qotd list`"));
      g.custom.splice(k, 1); save();
      return i.reply(eph(`🗑️ تم حذف السؤال ${id}`));
    }
    if (sub === "list") {
      const head = g.on ? `✅ مفعّل: <#${g.ch}> الساعة ${g.time}` : "⛔ متوقف (فعّله بـ `/qotd setup`)";
      const body = g.custom.length ? g.custom.map(c => `**${c.id}.** ${c.q}`).join("\n") : "ما أضفت أسئلة من عندك، البوت يستخدم 40 سؤال جاهز.";
      return i.reply({ ...eph(`${head}\nأسئلة جاهزة: ${BUILTIN.length} · أسئلتك: ${g.custom.length}\n\n${body}`.slice(0, 2000)), allowedMentions: { parse: [] } });
    }
    if (sub === "off") { g.on = false; save(); return i.reply(eph("⛔ تم إيقاف سؤال اليوم. فعّله من جديد بـ `/qotd setup`")); }
    /* now */
    if (!g.ch) return i.reply(eph("❌ حدد الروم أول بـ `/qotd setup`"));
    await i.deferReply({ flags: MessageFlags.Ephemeral });
    const ok = await post(i.guild, g);
    return i.editReply(ok ? "✅ تم نشر السؤال" : "❌ ما قدرت أنشر. تأكد إن الروم موجود والبوت عنده View Channel وSend Messages وEmbed Links");
  } catch (e) {
    console.error(e);
    const m = eph("❌ صار خطأ، جرّب مرة ثانية");
    (i.deferred || i.replied ? i.followUp(m) : i.reply(m)).catch(() => {});
  }
});

/* ---------- النشر اليومي (فحص كل دقيقة) ---------- */
let busy = false;
async function tick() {
  if (busy) return; busy = true;
  try {
    const n = nowL(), key = dayKey(n), cur = minsOf(n);
    for (const [gid, g] of Object.entries(db.guilds)) {
      if (!g.on || !g.ch || g.last === key || cur < tMin(g)) continue;
      const guild = client.guilds.cache.get(gid); if (!guild) continue;
      const late = cur - tMin(g);
      if (late > LATE_MIN) { g.last = key; save(); continue; }
      if (await post(guild, g) || late >= 60) { g.last = key; save(); } /* لو فشل النشر يعيد المحاولة كل دقيقة لمدة ساعة */
    }
  } catch (e) { console.error("tick:", e.message); } finally { busy = false; }
}

client.once(Events.ClientReady, async c => {
  await c.application.commands.set([cmd.toJSON()]);
  console.log(`✅ ${c.user.tag} شغّال — التوقيت UTC${OFF >= 0 ? "+" : ""}${OFF}`);
  tick(); setInterval(tick, 60 * 1000);
});
process.on("unhandledRejection", e => console.error("unhandled:", e && e.message));
client.login(TOKEN);
