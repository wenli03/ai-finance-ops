from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width":1280,"height":900})

    # Enter app
    page.goto("http://localhost:8000/", timeout=15000, wait_until="domcontentloaded")
    page.wait_for_timeout(2000)
    page.locator("button:has-text('开始使用')").first.click()
    page.wait_for_timeout(3000)

    print(f"URL: {page.url} | Title: {page.title()}")

    # Close tour by clicking close button
    tour_closed = page.evaluate("""
        () => {
            const closeBtn = document.querySelector('.ant-tour-close');
            if (closeBtn) {
                closeBtn.click();
                return true;
            }
            return false;
        }
    """)
    print(f"Tour closed: {tour_closed}")
    page.wait_for_timeout(2000)

    # Check page content after tour closed
    content = page.evaluate("() => document.querySelector('main, .ant-pro-page-container, .ant-pro-layout-content')?.textContent?.trim()?.substring(0, 300) || 'no main content'")
    print(f"After tour close content: {content[:200]}")

    buttons = page.evaluate("""
        () => {
            const btns = document.querySelectorAll('button');
            return Array.from(btns).slice(0, 15).map(b => ({
                text: b.textContent.trim(),
                visible: b.offsetParent !== null
            }));
        }
    """)
    print(f"Buttons: {buttons}")

    # Try force-clicking the menu item
    print("\n=== Force-clicking '发票' menu item ===")
    try:
        menu_item = page.locator(".ant-menu-item", has_text="发票").first
        menu_item.click(force=True, timeout=5000)
        print("  Clicked with force=True")
    except Exception as e:
        print(f"  Error: {e}")

    page.wait_for_timeout(2000)
    print(f"  URL: {page.url}")
    content2 = page.evaluate("() => document.querySelector('main, .ant-pro-page-container, .ant-pro-layout-content')?.textContent?.trim()?.substring(0, 300) || 'no main'")
    print(f"  Content: {content2[:200]}")

    browser.close()
