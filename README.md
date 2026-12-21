# 通告日程一站通 Notice Calendar Hub v2.0.1

前稱「通告小管家 School Notice Helper」。GitHub 倉庫名保留 `school-notice-helper`。

冇廣告版、免費、任何人都可以用。

> 影相或貼上學校通告，自動抽日期、回條、收費同要帶物品，入家長日曆。全部喺你部裝置處理，唔上傳、唔使登入；基本功能離線可用（首次開頁、首次 OCR/PDF 引擎下載需要網絡）。

## 繁體中文（香港）

### 點用
1. 呢個係 WebApp：用瀏覽器開啟 `index.html` 或本地伺服器連結即用（手機、平板、電腦都得，免安裝免登入）；頁底有 iPhone/Android「加入主畫面」大字引導。首次開啟需要網絡，之後離線可用基本功能。公開連結未部署，等批准。
2. 揀小朋友（可加多位，各有顏色），將學校通告文字貼入去，撳「幫我整理呢張通告」。
3. 核對自動整理嘅資料（活動、日期時間、物品、費用、回條期限、聯絡、地點、備註），逐欄可改；標「要核對」嘅欄位請對返原文。
4. 確認後得到提醒清單：勾選回條已交／費用已繳／物品備好、加入日曆（ICS）、複製摘要畀家人、列印大字版、廣東話朗讀。
5. 家長日曆面板：月曆一眼睇活動日、回條截止同其他重要日期；未來 7 日＋逾期未辦總覽、本月費用合計；「全部入日曆」一次匯出所有事項 ICS。

### 相片／PDF
相片唔會上傳：第一步撳大掣「📷 影相」直接開相機影通告（或「🖼 揀相／PDF」），影完自動本機 OCR（首次需確認下載引擎，有進度顯示）並整理去核對頁，唔使再撳第二掣；相片會先縮圖前處理，HEIC 解唔到會明確提示改用 Live Text 或轉 JPEG。亦可分步辨識、試瀏覽器內置 TextDetector、抽 PDF 文字，或貼文字。辨識未必百分百準確，核對係主流程。

### 功能
- 家長日曆：月曆（活／截／要標記＋子女顏色）、未來 7 日＋逾期未辦、本月費用、狀態勾選同步、全部事項 ICS 匯出
- 一張通告多個日期自動抽取（連上下文，核對頁可刪）；重複通告溫和提示；摘要複製畀家人
- 一般模式：大字大掣三步＋日曆；進階模式：批量解析多張通告、範本（旅行／考試／活動／繳費）、CSV／JSON 匯出、歷史搜尋
- 多子女檔案（顏色區分，本機儲存）
- 繁體／简体／English 即時切換，記住選擇
- 無障礙：字體三檔、高對比、減少動畫、鍵盤操作、aria 標籤、焦點可見
- 私隱：本機處理、唔收集、唔登入、一鍵清除全部資料。請勿貼入學生敏感資料（如身份證號碼、詳細醫療資料）。

### 測試
```
node tests/run-tests.js
```
驗證解析器（10 個樣本通告）、多日期抽取、日曆事件、逾期/未來 7 日、費用合計、全部 ICS、狀態兼容、重複偵測、CSV、三語字典、AI Key 同本機優先私隱設計。

---

## 简体中文

### 怎么用
1. 用浏览器打开 `index.html`（手机、平板、电脑都可以，不用上网，不用安装）。
2. 选小朋友（可加多位，各有颜色），把学校通告文字贴进去，按「帮我整理这张通告」。
3. 核对自动整理的资料（活动、日期时间、物品、费用、回条期限、联络、地点、备注），逐栏可改；标「要核对」的栏位请对照原文。
4. 确认后得到提醒清单：勾选回条已交／费用已缴／物品备好、加入日历（ICS）、复制摘要给家人、列印大字版、粤语朗读。家长日历面板有月历、未来 7 日＋逾期未办、本月费用和全部事项 ICS 汇出。

### 照片／PDF
为真离线和私隐，照片不会上传辨识。请用手机相机「文字辨识／复制文字」拍下通告，再贴文字进来核对；如浏览器有内置 TextDetector，可按按钮试用。PDF 请打开复制文字贴上。辨识未必百分百准确，手动核对是主流程。

### 功能
- 一般模式：大字大按钮三步；进阶模式：批量解析多张通告、范本（旅行／考试／活动／缴费）、CSV／JSON 汇出、历史搜寻
- 多子女档案（颜色区分，本机储存）
- 繁体／简体／English 即时切换，记住选择
- 无障碍：字体三档、高对比、减少动画、键盘操作、aria 标签、焦点可见
- 私隐：本机处理、不收集、不登入、一键清除全部资料。请勿贴入学生敏感资料（如身份证号码、详细医疗资料）。

---

## English

### How to use
1. Open `index.html` in any browser (phone, tablet or computer — no internet, no installation).
2. Pick a child (add several, each colour-tagged), paste the school notice text, and tap "Organise this notice".
3. Check the automatically organised details (activity, date/time, items, fee, reply deadline, contact, location, notes). Every field is editable; fields marked "Please check" should be compared with the original.
4. Confirm to get a reminder checklist: tick reply returned / fee paid / items packed, add to calendar (ICS), copy a summary for family, print large-print, or listen in Cantonese. The parent calendar panel shows a month view, next-7-days and overdue overview, this month's fees, and export-all ICS.

### Photos / PDFs
For true offline use and privacy, photos are never uploaded for recognition. Use your phone camera's text recognition / copy-text feature, then paste the text in and check it. If your browser supports the built-in TextDetector, you can try it with one tap. For PDFs, open the file and copy the text. Recognition is never 100% accurate — manual checking is the main flow.

### Features
- Simple mode: large text, large buttons, three steps. Advanced mode: batch parsing, templates (trip / exam / event / fee), CSV / JSON export, history search
- Multiple child profiles (colour-tagged, stored on-device)
- Traditional Chinese / Simplified Chinese / English, instant switching, remembered choice
- Accessibility: three font sizes, high contrast, reduced motion, keyboard support, aria labels, visible focus
- Privacy: on-device only, no collection, no sign-in, one-tap clear-all. Never paste sensitive student information (e.g. ID numbers, detailed medical details).

### Tests
```
node tests/run-tests.js
```
Verifies the parser (10 sample notices), ICS, CSV, trilingual dictionary completeness, and true offline behaviour (no external requests).

---

*Notice Calendar Hub v2.0.1 (formerly School Notice Helper) · On-device · Optional AI with your own key · Always trust the original school notice.*

## 授權

MIT License 開源，冇廣告版、免費、任何人都可以用。見 [LICENSE](LICENSE)。
