from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width":1280,"height":900})

    # Enter the app
    page.goto("http://localhost:8000/", timeout=15000, wait_until="domcontentloaded")
    page.wait_for_timeout(2000)
    page.locator("button:has-text('开始使用')").first.click()
    page.wait_for_timeout(3000)

    # Skip tour by clicking Next until gone, or skip if present
    for _ in range(10):
        try:
            skip = page.locator("text=跳过, text=Skip").first
            if skip.is_visible(timeout=1000):
                skip.click()
                break
        except:
            pass
        try:
            nxt = page.locator("text=Next").first
            if nxt.is_visible(timeout=1000):
                nxt.click()
                page.wait_for_timeout(500)
                continue
        except:
            pass
        try:
            done = page.locator("text=Done, text=完成, text=知道了").first
            if done.is_visible(timeout=1000):
                done.click()
                break
        except:
            pass
        break
    page.keyboard.press("Escape")
    page.wait_for_timeout(1500)

    # Navigate to Invoice
    print("=== Clicking 发票 (Invoice) ===")
    page.locator("text=发票").first.click()
    page.wait_for_timeout(3000)
    print(f"URL: {page.url} | Title: {page.title()}")
    # Check buttons on invoice page
    for b in page.locator("button").all()[:20]:
        try:
            t = (b.text_content() or "").strip()
            cl = (b.get_attribute("class") or "")[:80]
            if t:
                print(f"  button: '{t}' class='{cl}'")
        except:
            pass
    for inp in page.locator("input").all()[:10]:
        try:
            ty = inp.get_attribute("type")
            ph = inp.get_attribute("placeholder")
            print(f"  input type={ty} placeholder='{ph}'")
        except:
            pass

    # Navigate to Contracts
    print("\n=== Clicking 合同 (Contracts) ===")
    page.locator("text=合同").first.click()
    page.wait_for_timeout(3000)
    print(f"URL: {page.url} | Title: {page.title()}")
    for b in page.locator("button").all()[:20]:
        try:
            t = (b.text_content() or "").strip()
            cl = (b.get_attribute("class") or "")[:80]
            if t:
                print(f"  button: '{t}' class='{cl}'")
        except:
            pass

    # Navigate to Bot
    print("\n=== Clicking AI 助手 (Bot) ===")
    page.locator("text=AI 助手").first.click()
    page.wait_for_timeout(3000)
    print(f"URL: {page.url} | Title: {page.title()}")
    for b in page.locator("button").all()[:20]:
        try:
            t = (b.text_content() or "").strip()
            cl = (b.get_attribute("class") or "")[:80]
            if t:
                print(f"  button: '{t}' class='{cl}'")
        except:
            pass
    for inp in page.locator("input").all()[:10]:
        try:
            ty = inp.get_attribute("type")
            ph = inp.get_attribute("placeholder")
            print(f"  input type={ty} placeholder='{ph}'")
        except:
            pass
    for ta in page.locator("textarea").all()[:5]:
        try:
            ph = ta.get_attribute("placeholder")
            print(f"  textarea placeholder='{ph}'")
        except:
            pass

    browser.close()
