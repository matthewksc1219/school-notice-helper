#!/usr/bin/env python3
"""三尺寸截圖 + 互動冒煙測試（Playwright Chromium headless）。
用法：python3 tests/screenshots.py
輸出：docs/screenshots/{mobile,tablet,desktop}.png，並檢查橫向溢出與三步流程。"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)
URL = (ROOT / "index.html").as_uri()

SIZES = [("mobile", 390, 844), ("tablet", 820, 1180), ("desktop", 1280, 900)]
results = []

with sync_playwright() as p:
    import os
    exe = os.environ.get("CHROMIUM_PATH") or ("/opt/meta-chromium/chrome" if os.path.exists("/opt/meta-chromium/chrome") else None)
    browser = p.chromium.launch(executable_path=exe, args=["--no-sandbox"]) if exe else p.chromium.launch()
    for name, w, h in SIZES:
        page = browser.new_page(viewport={"width": w, "height": h})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        page.goto(URL)
        page.wait_for_timeout(400)
        overflow = page.evaluate(
            "() => document.documentElement.scrollWidth - document.documentElement.clientWidth"
        )
        page.screenshot(path=str(OUT / f"{name}.png"), full_page=False)
        results.append((name, overflow, errors))
        print(f"{name}: viewport={w}x{h} horizontal_overflow={overflow}px js_errors={errors}")
        page.close()

    # 互動冒煙：範例 → 解析 → 核對 → 清單 → 切換語言/進階模式
    page = browser.new_page(viewport={"width": 390, "height": 844})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL)
    page.click("#sampleBtn")
    page.click("#parseBtn")
    page.wait_for_timeout(300)
    assert page.is_visible("#panel2"), "panel2 should show after parse"
    title = page.input_value("#fld_title")
    date = page.input_value("#fld_date")
    deadline = page.input_value("#fld_deadline")
    print(f"parsed: title={title} date={date} deadline={deadline}")
    assert date == "2026-11-14" and deadline == "2026-11-06"
    page.screenshot(path=str(OUT / "mobile-step2.png"))
    page.click("#confirmBtn")
    page.wait_for_timeout(300)
    assert page.is_visible("#panel3"), "panel3 should show after confirm"
    tasks = page.eval_on_selector_all("#checkList li", "els => els.length")
    print(f"checklist tasks={tasks}")
    assert tasks == 3
    page.screenshot(path=str(OUT / "mobile-step3.png"))
    # 語言切換 + 進階模式
    page.click('[data-lang="en"]')
    page.wait_for_timeout(200)
    h1 = page.inner_text("header.hero h1")
    print(f"en h1={h1}")
    assert h1 == "Notice Calendar Hub"
    page.click("#newBtn")
    page.wait_for_timeout(200)
    page.click("#modeAdvanced")
    page.wait_for_timeout(200)
    assert page.is_visible("#batchText"), "batch textarea should show in advanced mode"
    # 家長日曆：格仔 + 總覽 + 全部 ICS 掣存在，勾狀態後逾期/歷史同步
    page.click("#newBtn") if False else None
    cal_days = page.eval_on_selector_all("#calGrid .cal-day", "els => els.length")
    print(f"calendar days={cal_days}")
    assert cal_days == 42
    assert page.is_visible("#icsAllBtn")
    assert page.is_visible("#calOverview")
    overflow2 = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
    print(f"calendar horizontal_overflow={overflow2}px")
    assert overflow2 <= 1
    page.eval_on_selector('#calGrid', 'el => el.scrollIntoView({block:"center"})')
    page.wait_for_timeout(600)
    page.screenshot(path=str(OUT / "mobile-calendar.png"))
    # 歷史紀錄應有 1 項
    hist = page.eval_on_selector_all("#histList .hist-item", "els => els.length")
    print(f"history items={hist} js_errors={errors}")
    assert hist == 1 and not errors
    browser.close()

bad = [r for r in results if r[1] > 1 or r[2]]
if bad:
    print("FAIL:", bad)
    sys.exit(1)
print("截圖與互動冒煙測試全部通過 ✅")
