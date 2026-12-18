#!/usr/bin/env node
/* 學校通告家長助手 自動測試：解析器 / ICS / CSV / 三語字典 / 真離線檢查
   用法：node tests/run-tests.js   （在倉庫根目錄或任何位置執行均可） */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const htmlPath = path.join(__dirname, "..", "index.html");
const html = fs.readFileSync(htmlPath, "utf8");

let pass = 0, fail = 0;
const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log("  ✓ " + name); }
  else { fail++; failures.push(name + (detail ? " — " + detail : "")); console.log("  ✗ " + name + (detail ? " — " + detail : "")); }
}
function eq(name, got, want) {
  check(name, got === want, "got=" + JSON.stringify(got) + " want=" + JSON.stringify(want));
}

/* 抽出純函數段落執行 */
const m = html.match(/\/\*PURE-START\*\/([\s\S]*?)\/\*PURE-END\*\//);
check("index.html 含有 PURE 段落標記", !!m);
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(m[1] + "\n;this.__api={I18N,parseNotice,buildICS,buildCSV,splitBatch,buildChecklist,findDates,AI_MAX_KEYS,AI_PROVIDERS,isLocalProvider,guessProvider,maskKey,stripSecrets,parseAIExtract};", sandbox);
const { I18N, parseNotice, buildICS, buildCSV, splitBatch, buildChecklist, AI_MAX_KEYS, AI_PROVIDERS, isLocalProvider, guessProvider, maskKey, stripSecrets, parseAIExtract } = sandbox.__api;
const TODAY = "2026-12-01";

console.log("\n[1] 解析器：10 個樣本通告");

/* 1 旅行（完整格式） */
let r = parseNotice(
  "通告：秋季旅行\n敬啟者：\n本校將於2026年11月14日（星期六）上午9時至下午3時舉行秋季旅行，地點為大埔海濱公園。\n" +
  "請學生攜帶水壺、午餐、防曬帽及雨衣。\n費用為港幣80元，請於2026年11月6日或之前交回回條及費用。\n" +
  "如有查詢，請聯絡陳老師，電話：2345 6789。\n備註：如天氣惡劣，活動將會延期。", TODAY);
eq("1 旅行-標題", r.title, "秋季旅行");
eq("1 旅行-日期", r.date, "2026-11-14");
eq("1 旅行-開始時間", r.time, "09:00");
eq("1 旅行-結束時間", r.endTime, "15:00");
eq("1 旅行-回條期限", r.deadline, "2026-11-06");
eq("1 旅行-費用", r.fee, "HK$80");
check("1 旅行-物品4件", r.items.length === 4 && r.items.includes("水壺") && r.items.includes("雨衣"), JSON.stringify(r.items));
check("1 旅行-地點", r.location.includes("大埔海濱公園"), r.location);
check("1 旅行-聯絡含老師+電話", r.contact.includes("陳老師") && r.contact.includes("2345 6789"), r.contact);
check("1 旅行-備註", r.notes.includes("延期"), r.notes);
eq("1 旅行-日期信心高", r.confidence.date, "high");

/* 2 考試（無年份日期 + 帶備） */
r = parseNotice(
  "期終考試安排\n考試日期：12月15日，上午9時開始。\n請學生帶備文具、學生證及手冊。\n請家長於12月8日或之前簽回回條。", TODAY);
eq("2 考試-日期補年份", r.date, "2026-12-15");
eq("2 考試-期限", r.deadline, "2026-12-08");
check("2 考試-物品", r.items.includes("文具") && r.items.includes("學生證"), JSON.stringify(r.items));
eq("2 考試-無年份信心中", r.confidence.date, "med");

/* 3 繳費（只有期限、無活動日） */
r = parseNotice(
  "通告：繳交雜費\n請家長繳交本學期雜費港幣350元。\n繳交期限：2026年12月20日。\n查詢請聯絡校務處，電話：2123 4567。", TODAY);
eq("3 繳費-費用", r.fee, "HK$350");
eq("3 繳費-期限", r.deadline, "2026-12-20");
check("3 繳費-聯絡校務處", r.contact.includes("校務處"), r.contact);

/* 4 回條活動（免費 + 下午時間範圍） */
r = parseNotice(
  "通告：親子活動日\n活動將於2026年12月19日下午2時至4時喺學校禮堂舉行。\n請攜帶邀請卡。費用全免。\n請於2026年12月12日或之前交回回條確認出席。", TODAY);
eq("4 活動-免費", r.fee, "免費");
eq("4 活動-開始", r.time, "14:00");
eq("4 活動-結束自動下午", r.endTime, "16:00");
check("4 活動-地點禮堂", r.location.includes("禮堂"), r.location);
eq("4 活動-期限", r.deadline, "2026-12-12");

/* 5 帶物品（bullet 清單 + 斜線日期 D/M/YYYY） */
r = parseNotice(
  "游泳課安排\n日期：18/12/2026 上午10:30\n請準備以下物品：\n- 泳衣\n- 泳帽\n- 毛巾\n地點：學校泳池", TODAY);
eq("5 游泳-D/M/YYYY日期", r.date, "2026-12-18");
eq("5 游泳-時間", r.time, "10:30");
check("5 游泳-物品", r.items.length >= 2 && r.items.includes("泳衣"), JSON.stringify(r.items));

/* 6 中文數字日期 */
r = parseNotice("通告：聖誕聯歡會\n聯歡會將於十二月二十三日上午十時舉行，地點為學校操場。\n請於十二月十六日或之前交回回條。", TODAY);
eq("6 中文數字-日期", r.date, "2026-12-23");
eq("6 中文數字-期限", r.deadline, "2026-12-16");

/* 7 英文通告 */
r = parseNotice(
  "Notice: Autumn Picnic\nDear Parents,\nOur school will hold the Autumn Picnic on 14 November 2026 (Saturday), 9:00 am to 3:00 pm, at Tai Po Waterfront Park.\n" +
  "Please bring a water bottle, lunch, sun hat and raincoat.\nThe fee is HK$80. Please return the reply slip and fee on or before 6 November 2026.\n" +
  "For enquiries, please contact Ms Chan, tel: 2345 6789.", TODAY);
eq("7 英文-標題", r.title, "Autumn Picnic");
eq("7 英文-日期", r.date, "2026-11-14");
eq("7 英文-期限", r.deadline, "2026-11-06");
eq("7 英文-費用", r.fee, "HK$80");
check("7 英文-物品", r.items.length === 4, JSON.stringify(r.items));
check("7 英文-地點", r.location.includes("Tai Po Waterfront Park"), r.location);
check("7 英文-時間", r.time === "09:00" && r.endTime === "15:00", r.time + "-" + r.endTime);

/* 8 ISO 日期 + 時半 */
r = parseNotice("家長會\n日期：2026-12-21 下午6時半，地點：課室301。\n請於2026-12-14前交回回條。", TODAY);
eq("8 ISO-日期", r.date, "2026-12-21");
eq("8 時半-時間", r.time, "18:30");
eq("8 ISO-期限", r.deadline, "2026-12-14");

/* 9 跨年無年份日期（12月收到1月活動） */
r = parseNotice("通告：新春活動\n活動將於1月15日上午9時舉行。請攜帶賀年食品。", TODAY);
eq("9 跨年-自動下一年", r.date, "2027-01-15");

/* 10 資料不足（信心低、唔亂填） */
r = parseNotice("提提你，記得聽日帶手冊返學。", TODAY);
eq("10 不足-日期留空", r.date, "");
eq("10 不足-費用留空", r.fee, "");
eq("10 不足-日期信心低", r.confidence.date, "low");

console.log("\n[2] ICS 日曆生成");
const ics = buildICS({ title: "秋季旅行, 大埔", childName: "小明", date: "2026-11-14", time: "09:00", endTime: "15:00",
  location: "大埔海濱公園", items: ["水壺", "午餐"], fee: "HK$80", deadline: "2026-11-06", contact: "陳老師 2345 6789", notes: "" },
  "20261201T000000Z");
check("ICS 含 VCALENDAR", ics.includes("BEGIN:VCALENDAR") && ics.includes("END:VCALENDAR"));
check("ICS DTSTART 正確", ics.includes("DTSTART:20261114T090000"));
check("ICS DTEND 正確", ics.includes("DTEND:20261114T150000"));
check("ICS 逗號已跳脫", ics.includes("秋季旅行\\, 大埔"));
check("ICS 含提醒 VALARM", ics.includes("BEGIN:VALARM") && ics.includes("TRIGGER:-P1D"));
check("ICS 含子女名", ics.includes("[小明]"));
const icsAllDay = buildICS({ title: "假期", date: "2026-12-25", time: "", items: [] }, "20261201T000000Z");
check("ICS 全日事件", icsAllDay.includes("DTSTART;VALUE=DATE:20261225") && icsAllDay.includes("DTEND;VALUE=DATE:20261226"));
eq("ICS 無日期回空", buildICS({ title: "x", date: "" }), "");

console.log("\n[3] CSV / 批量 / 清單");
const csv = buildCSV([{ childName: "小明", title: '旅行 "A", 上', date: "2026-11-14", time: "09:00", endTime: "",
  items: ["水壺", "午餐"], fee: "HK$80", deadline: "2026-11-06", contact: "", location: "大埔", notes: "第一行\n第二行" }]);
check("CSV 有 BOM（Excel 中文正常）", csv.charCodeAt(0) === 0xFEFF);
check("CSV 引號跳脫", csv.includes('"旅行 ""A"", 上"'));
check("CSV 物品合併", csv.includes("水壺; 午餐"));
eq("批量分隔 3 張", splitBatch("甲\n---\n乙\n---\n丙").length, 3);
eq("批量空輸入", splitBatch("").length, 0);
const tasks = buildChecklist({ deadline: "2026-11-06", fee: "HK$80", items: ["水壺"] }, I18N["zh-Hant"]);
check("清單 3 項（回條+費用+物品）", tasks.length === 3, JSON.stringify(tasks));
const tasksFree = buildChecklist({ deadline: "", fee: "免費", items: [] }, I18N["zh-Hant"]);
eq("清單免費唔出繳費項", tasksFree.length, 0);

console.log("\n[4] 三語字典完整性");
const langs = Object.keys(I18N);
eq("有三種語言", langs.length, 3);
const baseKeys = Object.keys(I18N["zh-Hant"]).sort();
check("繁體字典 >= 80 條", baseKeys.length >= 80, "count=" + baseKeys.length);
langs.forEach(function (l) {
  const keys = Object.keys(I18N[l]).sort();
  eq(l + " key 與繁體完全一致", JSON.stringify(keys), JSON.stringify(baseKeys));
  const empty = keys.filter(function (k) { return !String(I18N[l][k]).trim(); });
  eq(l + " 無空字串", empty.length, 0);
});
/* HTML data-i18n 引用嘅 key 全部存在 */
const usedKeys = [...html.matchAll(/data-i18n(?:-ph)?="([^"]+)"/g)].map(x => x[1]);
const missing = [...new Set(usedKeys)].filter(k => !(k in I18N["zh-Hant"]));
eq("HTML 引用的 i18n key 全部存在", missing.length, 0);

console.log("\n[5] 可選 AI Key（最多 5 個）");
eq("Key 槽位上限 5", AI_MAX_KEYS, 5);
check("推薦供應商 10 個 + 自訂（本地7+雲端3）", AI_PROVIDERS.length === 11);
check("本地 Agent 齊全", ["ollama","lmstudio","jan","gpt4all","llamacpp","localai","koboldcpp"].every(id=>isLocalProvider(id)));
check("本地排最前（私隱優先）", AI_PROVIDERS[0].local === true && AI_PROVIDERS[6].local === true);
check("本地全部 localhost 唔上傳", AI_PROVIDERS.filter(p=>p.local).every(p=>/^http:\/\/localhost:/.test(p.base)));
check("廣告示範位存在", html.includes('id="adSlot"') && html.includes("adLabel"));
check("廣告可關閉+付費去廣告開關", html.includes("adCloseBtn") && html.includes("noAdsToggle"));
check("長者SEN專注隱藏廣告", html.includes("body.fs-l .ad-slot") && html.includes("body.contrast .ad-slot") && html.includes("body.reduce-motion .ad-slot"));
check("無假AdSense編號", !/ca-pub-\d/.test(html) && !html.includes("adsbygoogle"));
check("雲端免費排付費前", AI_PROVIDERS.findIndex(p=>p.id==="openrouter") < AI_PROVIDERS.findIndex(p=>p.id==="deepseek"));
check("香港不推薦 Gemini", !AI_PROVIDERS.some(p => /gemini|google/i.test(p.name + p.base)));
eq("sk-or- 估計 OpenRouter", guessProvider("sk-or-v1-abcdefghij"), "openrouter");
eq("sk- 長 Key 估計 DeepSeek", guessProvider("sk-1234567890abcdefghij1234"), "deepseek");
eq("不明格式不亂估", guessProvider("hello"), "");
check("Key 遮罩顯示", maskKey("sk-or-v1-1234567890abcd").includes("••••") && !maskKey("sk-or-v1-1234567890abcd").includes("1234567890"));
const stripped = stripSecrets({records:[{title:"x",apiKey:"sk-secret",nested:{token:"t",keep:1}}],password:"p"});
check("匯出剔除 Key/密碼/token", !JSON.stringify(stripped).includes("sk-secret") && stripped.records[0].nested.keep === 1);
const aiRec = parseAIExtract('前言 {"title":"旅行","date":"2026-11-14","deadline":"bad","fee":"HK$80","items":["水壺","午餐"]} 後語');
check("AI JSON 抽取可解析", !!aiRec && aiRec.title === "旅行" && aiRec.items.length === 2);
eq("AI 壞日期清走不亂填", aiRec.deadline, "");
eq("AI 非 JSON 回 null", parseAIExtract("沒有 JSON"), null);
check("AI 傳送前要確認", html.includes("aiSendConfirm"));
check("Key 預設 session 儲存", html.includes("sessionStorage") && html.includes("aiRemember"));
check("假 Key 測試有誠實報錯路徑", html.includes("aiTestFail"));

console.log("\n[6] 本機優先 / 可選網絡誠實標示");
check("初始 HTML 無外部 script src（引擎按需下載）", !/<script[^>]+src=/.test(html));
check("無外部字體 @import", !/@import/.test(html));
check("OCR 引擎按需 CDN + 事前確認", html.includes("tesseract.js@5") && html.includes("ocrLibConfirm"));
check("PDF 引擎按需 CDN + 事前確認", html.includes("pdfjs-dist@3.11.174") && html.includes("pdfConfirm"));
check("PWA manifest 連結", html.includes("manifest.webmanifest"));
check("service worker 只限 http(s) 註冊", html.includes("serviceWorker") && html.includes("location.protocol"));
check("有 localStorage 本機儲存", html.includes("localStorage"));
check("有 zh-HK 朗讀", html.includes('"zh-HK"'));
check("有 TextDetector 可選辨識", html.includes("TextDetector"));
check("有列印樣式", html.includes("@media print"));
check("有 aria 標籤", (html.match(/aria-/g) || []).length >= 8);
check("單檔大小合理 (<300KB)", Buffer.byteLength(html) < 300 * 1024, Buffer.byteLength(html) + " bytes");


console.log("\n[7] WebApp / PWA");
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "manifest.webmanifest"), "utf8"));
eq("manifest display standalone", manifest.display, "standalone");
check("manifest 有圖示", Array.isArray(manifest.icons) && manifest.icons.length >= 1);
check("icon.svg 存在", fs.existsSync(path.join(__dirname, "..", "icon.svg")));
const sw = fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8");
check("service worker 快取 index", sw.includes("index.html") && sw.includes("caches.open"));
check("service worker 唔快取跨源/AI", sw.includes("url.origin !== self.location.origin"));
check("有加入主畫面引導 i18n", html.includes("installIos") && html.includes("installAnd"));

console.log("\n==============================");
console.log("通過 " + pass + " 項，失敗 " + fail + " 項");
if (failures.length) { console.log("失敗清單：\n- " + failures.join("\n- ")); process.exit(1); }
console.log("全部測試通過 ✅");
