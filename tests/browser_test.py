"""Playwright browser test for React SPA at http://localhost:8000"""
import os
import sys
import time
import functools
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeout

print = functools.partial(print, flush=True)

BASE_URL = "http://localhost:8000"
SCREENSHOT_DIR = r"C:\workspace\pro3\browser_screenshots"
SCREENSHOTS = {}
RESULTS = []

os.makedirs(SCREENSHOT_DIR, exist_ok=True)

def report(test_name, passed, detail=""):
    status = "PASS" if passed else "FAIL"
    line = f"[{status}] {test_name}"
    if detail:
        line += f" — {detail}"
    RESULTS.append(line)
    print(line)

def screenshot(page, name):
    path = os.path.join(SCREENSHOT_DIR, name)
    page.screenshot(path=path, full_page=False)
    SCREENSHOTS[name] = path
    print(f"  Screenshot: {path}")

def safe_click(page, selector, timeout=5000):
    try:
        el = page.wait_for_selector(selector, timeout=timeout)
        el.click()
        return True
    except PlaywrightTimeout:
        return False

def has_element(page, selector, timeout=3000):
    try:
        page.wait_for_selector(selector, timeout=timeout)
        return True
    except PlaywrightTimeout:
        return False

def get_text(page, selector, timeout=3000):
    try:
        el = page.wait_for_selector(selector, timeout=timeout)
        return el.inner_text().strip()
    except PlaywrightTimeout:
        return ""

def click_menu_item(page, text):
    """Click a ProLayout sidebar menu item by its visible text."""
    # ProLayout menu items are rendered as <span> inside <li> with the text
    selectors = [
        f".ant-menu-item:has-text('{text}')",
        f".ant-pro-base-menu-item:has-text('{text}')",
        f"li:has-text('{text}')",
    ]
    for sel in selectors:
        try:
            el = page.wait_for_selector(sel, timeout=2000)
            el.click()
            page.wait_for_timeout(800)
            return True
        except PlaywrightTimeout:
            continue
    return False

# ──────────────────────────────────────────────────────────────────────
print("=" * 60)
print("Browser Test — React SPA @ http://localhost:8000")
print("=" * 60)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    page = context.new_page()

    # 1. Visit dashboard
    print("\n--- Navigate to Dashboard ---")
    try:
        page.goto(f"{BASE_URL}/dashboard", wait_until="networkidle", timeout=15000)
        report("Page loads (network idle)", True)
    except Exception as e:
        report("Page loads (network idle)", False, str(e)[:80])

    page.wait_for_timeout(2000)

    # 2. Check Ant Design / ProLayout elements
    print("\n--- Layout Elements ---")
    checks = [
        ("ProLayout visible", ".ant-pro-layout"),
        ("Sidebar / menu visible", ".ant-layout-sider, .ant-pro-sider"),
        ("Menu items visible", ".ant-menu-item, .ant-pro-base-menu-item"),
    ]
    for name, sel in checks:
        ok = has_element(page, sel)
        report(f"  {name}", ok)

    # 3. Dashboard content
    print("\n--- Dashboard Page ---")
    dash_checks = [
        ("Page title is 'AI Finance Ops'", lambda: get_text(page, ".ant-pro-global-header h1, .ant-pro-logo"))
        or "AI Finance Ops" in page.title(),  # fallback: page title
    ]
    has_cards = has_element(page, ".ant-card")
    report("  Cards visible on Dashboard", has_cards)

    screenshot(page, "react_01_dashboard.png")

    # 4. Sidebar menu items
    menu_items = [
        ("仪表盘",   "/dashboard",  "Dashboard"),
        ("发票",     "/invoice",    "Invoice Management"),
        ("财务",     "/finance",    "Finance Management"),
        ("合同",     "/contracts",  "Contract Management"),
        ("AI 助手",  "/bot",        "AI Assistant"),
    ]

    print("\n--- Sidebar Navigation ---")
    for idx, (label, path, name) in enumerate(menu_items):
        print(f"\n  Navigating to: {name} ({label})")

        # Click menu item (skip first since already on dashboard)
        if idx == 0:
            # Already on dashboard; click it anyway to re-verify
            click_menu_item(page, label)
            page.wait_for_timeout(2000)
        else:
            ok = click_menu_item(page, label)
            if not ok:
                report(f"  {name}: click menu item", False, "Could not find menu item")
                screenshot(page, f"react_0{idx+2}_{name.lower().replace(' ', '_')}.png")
                continue
            report(f"  {name}: click menu item", True)
            page.wait_for_timeout(2000)

        # Take screenshot
        scr_name = f"react_0{idx+2}_{name.lower().replace(' ', '_')}.png"
        screenshot(page, scr_name)

        # Verify page loaded (has content - any elements from the page)
        page_content = page.content()
        content_ok = len(page_content) > 200 and "ant" in page_content.lower()
        report(f"  {name}: page has content", content_ok)

        # Page-specific checks
        if name == "Dashboard":
            has_stats = has_element(page, ".ant-statistic")
            report(f"  {name}: statistics visible", has_stats)

        elif name == "Invoice Management":
            has_table = has_element(page, ".ant-table")
            report(f"  {name}: table visible", has_table)

            # Find and click upload button
            upload_btn_found = has_element(page, "button:has-text('上传发票')")
            report(f"  {name}: upload button exists", upload_btn_found)

            if upload_btn_found:
                page.click("button:has-text('上传发票')")
                page.wait_for_timeout(1500)

                modal_visible = has_element(page, ".ant-modal")
                report(f"  {name}: upload modal opened", modal_visible)

                if modal_visible:
                    modal_title = get_text(page, ".ant-modal-title")
                    report(f"  {name}: modal title matches", "上传发票" in modal_title)

                screenshot(page, f"react_0{idx+2}_invoice_upload_modal.png")

                # Close modal before navigating away
                page.keyboard.press("Escape")
                page.wait_for_timeout(800)
                # Fallback: click cancel button
                if has_element(page, ".ant-modal", timeout=1000):
                    safe_click(page, ".ant-modal-footer button:not(.ant-btn-primary)")
                    page.wait_for_timeout(500)

        elif name == "Finance Management":
            has_card = has_element(page, ".ant-card")
            has_form = has_element(page, ".ant-form")
            has_upload = has_element(page, ".ant-upload")
            report(f"  {name}: card visible", has_card)
            report(f"  {name}: form visible", has_form)
            report(f"  {name}: upload area visible", has_upload)

        elif name == "Contract Management":
            has_card = has_element(page, ".ant-card")
            report(f"  {name}: card visible", has_card)
            has_upload = has_element(page, ".ant-upload")
            report(f"  {name}: upload visible", has_upload)

        elif name == "AI Assistant":
            has_input = has_element(page, ".ant-input, textarea, input[type='text']")
            has_button = has_element(page, "button:has-text('发送')")
            report(f"  {name}: chat input visible", has_input)
            report(f"  {name}: send button visible", has_button)

    # Close
    browser.close()

# ──────────────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("RESULTS SUMMARY")
print("=" * 60)
pass_count = sum(1 for r in RESULTS if r.startswith("[PASS]"))
fail_count = sum(1 for r in RESULTS if r.startswith("[FAIL]"))
for r in RESULTS:
    print(r)

print("\n" + "-" * 40)
print(f"Total: {pass_count + fail_count} checks — {pass_count} PASS, {fail_count} FAIL")

print("\n--- Screenshots ---")
for name, path in SCREENSHOTS.items():
    print(f"  {name}: {path}")

print("\nDone.")