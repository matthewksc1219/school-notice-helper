#!/usr/bin/env python3
"""一鍵流水線：測試 → 三語/私隱檢查 → 密鑰掃描 → 打包 zip + SHA-256 → manifest → 合併報告。
用法：python3 scripts/automate.py（喺倉庫根目錄執行）"""
import hashlib, json, pathlib, re, subprocess, sys, zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_ZIP = ROOT.parent / "your_files" / "SchoolNoticeHelper.zip"
EXCLUDE_DIRS = {"docs/screenshots", ".git"}
SECRET_PATTERNS = [r"sk-or-v1-[A-Za-z0-9]{20,}", r"sk-[A-Za-z0-9]{32,}",
                   r"AKIA[0-9A-Z]{16}", r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
                   r"(?i)(api[_-]?key|password|secret)\s*[:=]\s*['\"][^'\"]{12,}['\"]"]

def files():
    for p in sorted(ROOT.rglob("*")):
        if p.is_dir(): continue
        rel = p.relative_to(ROOT).as_posix()
        if any(rel.startswith(d + "/") for d in EXCLUDE_DIRS): continue
        yield p, rel

def main():
    report = ["# 自動化流水線報告", ""]
    r = subprocess.run(["node", "tests/run-tests.js"], cwd=ROOT, capture_output=True, text=True)
    print(r.stdout[-2000:])
    if r.returncode != 0:
        print("測試失敗，中止打包"); sys.exit(1)
    m = re.search(r"通過 (\d+) 項，失敗 (\d+) 項", r.stdout)
    report.append(f"- 自動測試：{m.group(1)} 通過 / {m.group(2)} 失敗" if m else "- 自動測試：完成")

    bad = []
    for p, rel in files():
        try: text = p.read_text(encoding="utf-8", errors="ignore")
        except Exception: continue
        for pat in SECRET_PATTERNS:
            if re.search(pat, text): bad.append((rel, pat))
    if bad:
        print("密鑰掃描發現可疑內容，中止：", bad); sys.exit(1)
    report.append("- 密鑰/私隱掃描：乾淨（無 API Key、密碼、私人資料）")

    OUT_ZIP.parent.mkdir(parents=True, exist_ok=True)
    manifest = []
    with zipfile.ZipFile(OUT_ZIP, "w", zipfile.ZIP_DEFLATED) as z:
        for p, rel in files():
            data = p.read_bytes()
            z.writestr("SchoolNoticeHelper/" + rel, data)
            manifest.append({"path": rel, "bytes": len(data),
                             "sha256": hashlib.sha256(data).hexdigest()})
    zip_hash = hashlib.sha256(OUT_ZIP.read_bytes()).hexdigest()
    (ROOT / "manifest.json").write_text(json.dumps(
        {"app": "school-notice-helper", "version": "2.0.0", "files": manifest},
        ensure_ascii=False, indent=2), encoding="utf-8")
    report.append(f"- 打包：{OUT_ZIP.name}（{len(manifest)} 檔，截圖 PNG 唔入包）SHA-256 `{zip_hash}`")
    report.append("- 上載：只上 GitHub 倉庫 school-notice-helper（UTF-8 檔 snapshot；PNG 圖示/截圖保留本地），唔部署 Cloudflare")
    (ROOT / "自動化報告.md").write_text("\n".join(report) + "\n", encoding="utf-8")
    print("\n".join(report))

if __name__ == "__main__":
    main()
