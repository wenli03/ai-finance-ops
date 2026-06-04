from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width":1280,"height":900})

    # Enter app
    page.goto("http://localhost:8000/", timeout=15000, wait_until="domcontentloaded")
    page.wait_for_timeout(2000)
    page.locator("button:has-text('开始使用')").first.click()
    page.wait_for_timeout(3000)
    # Close tour
    page.evaluate("() => { const c = document.querySelector('.ant-tour-close'); if (c) c.click(); }")
    page.wait_for_timeout(1500)

    print("=== CHECKING ROUTING ===")
    
    # Try hash-based routing
    for route in ["/#/invoice", "/#/contracts", "/#/bot", "/invoice", "/contracts", "/bot"]:
        page.goto(f"http://localhost:8000{route}", timeout=15000, wait_until="domcontentloaded")
        page.wait_for_timeout(2000)
        # Check if tour is back, close it
        tour = page.evaluate("() => !!document.querySelector('.ant-tour-close')")
        if tour:
            page.evaluate("() => { const c = document.querySelector('.ant-tour-close'); if (c) c.click(); }")
            page.wait_for_timeout(1000)
        content = page.evaluate("() => document.querySelector('main, .ant-pro-page-container, .ant-layout-content')?.textContent?.trim()?.substring(0, 300) || 'no content'")
        title = page.title()
        url = page.url
        print(f"Route {route} -> URL: {url} | Title: {title}")
        print(f"  Content: {content[:150]}")

    browser.close()
