import os, sys
from playwright.sync_api import sync_playwright

BASE = "http://localhost:8000"
OUT = os.path.abspath(r"C:\workspace\pro3\browser_screenshots\user_journey")
os.makedirs(OUT, exist_ok=True)

screenshots = []
errors = []

def log(msg):
    print(msg, flush=True)

def shot(page, name):
    path = os.path.join(OUT, name)
    page.screenshot(path=path, full_page=True)
    screenshots.append(path)
    log(f"  >> Screenshot: {path}")

def force_click_menu(page, text):
    """Force-click a sidebar menu item by its text"""
    loc = page.locator(".ant-menu-item", has_text=text).first
    loc.click(force=True, timeout=5000)
    log(f"  Clicked menu: {text}")

def nav_to(page, text):
    """Navigate to a page by clicking the sidebar menu item"""
    force_click_menu(page, text)
    page.wait_for_timeout(3000)

def click_button(page, texts):
    """Find and click a button containing any of the given texts"""
    found = page.evaluate("""
        (texts) => {
            const buttons = document.querySelectorAll('button');
            for (const btn of buttons) {
                const txt = btn.textContent.trim();
                for (const t of texts) {
                    if (txt.includes(t)) {
                        btn.click();
                        return txt;
                    }
                }
            }
            return null;
        }
    """, texts)
    return found

def find_file_input(page):
    """Check if there's a file input and return its count"""
    return page.evaluate("""
        () => {
            const inputs = document.querySelectorAll('input[type="file"]');
            return inputs.length;
        }
    """)

def upload_file(page, filepath):
    """Try to upload a file via file input"""
    try:
        fi = page.locator("input[type='file']").first
        fi.set_input_files(filepath)
        return True
    except Exception as e:
        errors.append(f"Upload error: {e}")
        return False

# ---- MAIN ----
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1280, "height": 900})

    try:
        # === 1. WELCOME PAGE ===
        log("=== 1. WELCOME PAGE ===")
        page.goto(f"{BASE}/", timeout=15000, wait_until="domcontentloaded")
        page.wait_for_timeout(3000)
        shot(page, "01_welcome_page.png")

        # === 2. CLICK START USING ===
        log("=== 2. ENTER DASHBOARD ===")
        page.locator("button:has-text('开始使用')").first.click()
        page.wait_for_timeout(4000)

        # === 3. DASHBOARD - DISMISS TOUR ===
        log("=== 3. DASHBOARD ===")
        page.evaluate("""
            () => {
                const closeBtn = document.querySelector('.ant-tour-close');
                if (closeBtn) closeBtn.click();
            }
        """)
        page.wait_for_timeout(2000)
        shot(page, "02_dashboard.png")

        # === 4. INVOICE UPLOAD ===
        log("=== 4. INVOICE PAGE ===")
        nav_to(page, "发票")

        invoice_path = os.path.join(OUT, "test_invoice.txt")
        log(f"  Invoice file: {invoice_path}")

        # Find and click upload button
        btn = page.evaluate("""
            () => {
                const buttons = document.querySelectorAll('button, .ant-btn, [role="button"], span.ant-upload, .ant-upload-btn');
                for (const el of buttons) {
                    const txt = (el.textContent || '').trim();
                    if (txt.includes('上传') || txt.includes('Upload') ||
                        txt.includes('导入') || txt.includes('新增') ||
                        txt.includes('新建') || txt.includes('添加') ||
                        txt.includes('Add') || txt.includes('Import') ||
                        txt.includes('New') || txt.includes('Create')) {
                        el.click();
                        return 'clicked: ' + txt;
                    }
                }
                // Look for upload areas
                const uploadAreas = document.querySelectorAll('.ant-upload, [class*="upload"]');
                for (const el of uploadAreas) {
                    el.click();
                    return 'clicked upload area';
                }
                return 'nothing found';
            }
        """)
        log(f"  Button click result: {btn}")
        page.wait_for_timeout(1000)

        fi_count = find_file_input(page)
        log(f"  File inputs: {fi_count}")

        if fi_count > 0:
            upload_file(page, invoice_path)
            page.wait_for_timeout(3000)
            shot(page, "03_invoice_upload_result.png")
        else:
            # Check for drag-upload area and try to use it
            dropped = page.evaluate("""
                () => {
                    // Look for file input anywhere
                    const fi = document.querySelector('input[type="file"]');
                    if (fi) return 'found';
                    // Try clicking upload text links
                    const links = document.querySelectorAll('a, span');
                    for (const l of links) {
                        if ((l.textContent || '').includes('上传')) {
                            l.click();
                            return 'clicked upload text';
                        }
                    }
                    return 'no file input';
                }
            """)
            log(f"  Upload attempt: {dropped}")
            page.wait_for_timeout(1000)
            fi_count2 = find_file_input(page)
            if fi_count2 > 0:
                upload_file(page, invoice_path)
                page.wait_for_timeout(3000)
            shot(page, "03_invoice_upload_result.png")

        # Reload invoice list
        nav_to(page, "发票")
        shot(page, "04_invoice_list.png")

        # === 5. CONTRACT UPLOAD ===
        log("=== 5. CONTRACT PAGE ===")
        nav_to(page, "合同")

        contract_path = os.path.join(OUT, "test_contract.txt")
        log(f"  Contract file: {contract_path}")

        btn2 = page.evaluate("""
            () => {
                const buttons = document.querySelectorAll('button, .ant-btn, [role="button"], span.ant-upload, .ant-upload-btn');
                for (const el of buttons) {
                    const txt = (el.textContent || '').trim();
                    if (txt.includes('上传') || txt.includes('Upload') ||
                        txt.includes('导入') || txt.includes('新增') ||
                        txt.includes('新建') || txt.includes('添加') ||
                        txt.includes('Add') || txt.includes('Import') ||
                        txt.includes('New') || txt.includes('Create')) {
                        el.click();
                        return 'clicked: ' + txt;
                    }
                }
                const uploadAreas = document.querySelectorAll('.ant-upload, [class*="upload"]');
                for (const el of uploadAreas) {
                    el.click();
                    return 'clicked upload area';
                }
                return 'nothing found';
            }
        """)
        log(f"  Button click result: {btn2}")
        page.wait_for_timeout(1000)

        fi2 = find_file_input(page)
        if fi2 > 0:
            upload_file(page, contract_path)
        else:
            page.evaluate("""
                () => {
                    const links = document.querySelectorAll('a, span');
                    for (const l of links) {
                        if ((l.textContent || '').includes('上传')) {
                            l.click();
                            return;
                        }
                    }
                }
            """)
            page.wait_for_timeout(1000)
            if find_file_input(page) > 0:
                upload_file(page, contract_path)

        log("  Waiting for AI analysis (5s)...")
        page.wait_for_timeout(5000)

        # Click analyze button if present
        click_button(page, ["分析", "Analyze", "解析", "开始分析"])
        page.wait_for_timeout(4000)

        nav_to(page, "合同")
        shot(page, "05_contract_risk_results.png")

        # === 6. AI BOT ===
        log("=== 6. AI BOT ===")
        nav_to(page, "AI 助手")

        # Type in the chat input
        typed = page.evaluate("""
            (text) => {
                const textarea = document.querySelector('textarea');
                if (textarea) {
                    textarea.focus();
                    textarea.value = text;
                    textarea.dispatchEvent(new Event('input', { bubbles: true }));
                    textarea.dispatchEvent(new Event('change', { bubbles: true }));
                    return 'textarea';
                }
                const inputs = document.querySelectorAll('input[type="text"], input:not([type="hidden"]):not([type="file"])');
                for (const inp of inputs) {
                    if (inp.offsetParent !== null) {
                        inp.focus();
                        inp.value = text;
                        inp.dispatchEvent(new Event('input', { bubbles: true }));
                        inp.dispatchEvent(new Event('change', { bubbles: true }));
                        return 'input: ' + (inp.placeholder || '');
                    }
                }
                return 'no input found';
            }
        """, "查询发票状态")
        log(f"  Type result: {typed}")
        page.wait_for_timeout(500)

        # Send message
        sent = page.evaluate("""
            () => {
                const buttons = document.querySelectorAll('button');
                for (const btn of buttons) {
                    const txt = btn.textContent.trim();
                    if (txt.includes('发送') || txt.includes('Send') ||
                        txt.includes('提交') || txt.includes('Submit') ||
                        txt === '' || txt === '➤' || txt === '→') {
                        if (btn.offsetParent !== null) {
                            btn.click();
                            return txt || '(icon)';
                        }
                    }
                }
                // Press Enter on active element
                const ae = document.activeElement;
                if (ae && (ae.tagName === 'TEXTAREA' || ae.tagName === 'INPUT')) {
                    ae.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true, cancelable: true }));
                    return 'pressed Enter';
                }
                return 'no send button';
            }
        """)
        log(f"  Send result: {sent}")

        page.wait_for_timeout(4000)
        shot(page, "06_ai_bot_response.png")

        log("\n=== ALL STEPS COMPLETED ===")

    except Exception as e:
        errors.append(f"FATAL: {e}")
        log(f"FATAL ERROR: {e}")
        import traceback
        traceback.print_exc()
        try:
            shot(page, "99_error_state.png")
        except:
            pass
    finally:
        browser.close()

    # Report
    log("\n=== REPORT ===")
    log(f"Screenshots captured: {len(screenshots)}")
    for f in sorted(os.listdir(OUT)):
        if f.endswith(".png"):
            log(f"  {os.path.join(OUT, f)}")
    if errors:
        log(f"\nErrors ({len(errors)}):")
        for e in errors:
            log(f"  - {e}")
    else:
        log("No errors.")
