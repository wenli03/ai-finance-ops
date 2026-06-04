from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width":1280,"height":900})

    # Start at root
    page.goto("http://localhost:8000/", timeout=15000, wait_until="domcontentloaded")
    page.wait_for_timeout(2000)
    print("=== ROOT PAGE ===")
    print(f"URL: {page.url}")
    print(f"Title: {page.title()}")

    # Try clicking "进入工作台"
    try:
        btn = page.locator("text=进入工作台").first
        if btn.is_visible(timeout=3000):
            btn.click()
            print("Clicked '进入工作台'")
            page.wait_for_timeout(3000)
            print(f"New URL: {page.url}")
            print(f"New Title: {page.title()}")
    except Exception as e:
        print(f"No 进入工作台: {e}")

    # Try clicking "开始使用"
    try:
        btn = page.locator("text=开始使用").first
        if btn.is_visible(timeout=3000):
            btn.click()
            print("Clicked '开始使用'")
            page.wait_for_timeout(3000)
            print(f"New URL: {page.url}")
            print(f"New Title: {page.title()}")
    except Exception as e:
        print(f"No 开始使用: {e}")

    # Check what happens when navigating to /dashboard
    page.goto("http://localhost:8000/dashboard", timeout=15000, wait_until="domcontentloaded")
    page.wait_for_timeout(2000)
    print(f"\n=== /dashboard ===")
    print(f"URL: {page.url}")
    print(f"Title: {page.title()}")

    # Check for router/view content
    links = page.locator("a").all()
    for l in links[:20]:
        try:
            href = l.get_attribute("href")
            txt = l.text_content().strip()
            if txt:
                print(f"  link: '{txt}' -> {href}")
        except:
            pass

    browser.close()
