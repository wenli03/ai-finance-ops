from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width":1280,"height":900})

    page.goto("http://localhost:8000/", timeout=15000, wait_until="domcontentloaded")
    page.wait_for_timeout(2000)
    page.locator("button:has-text('开始使用')").first.click()
    page.wait_for_timeout(3000)

    # Close tour
    page.evaluate("() => { const c = document.querySelector('.ant-tour-close'); if (c) c.click(); }")
    page.wait_for_timeout(2000)

    # Dump sidebar nav HTML
    html = page.evaluate("""
        () => {
            const sidebar = document.querySelector('.ant-pro-sider, .ant-layout-sider, aside, [class*="sidebar"], [class*="menu"]');
            if (sidebar) return sidebar.outerHTML.substring(0, 5000);
            return 'no sidebar found';
        }
    """)
    print("=== SIDEBAR HTML ===")
    print(html)

    # Also check all <a> tags in the page
    links_html = page.evaluate("""
        () => {
            const links = document.querySelectorAll('a, [class*="menu-item"]');
            const result = [];
            links.forEach((l, i) => {
                if (i >= 15) return;
                result.push({
                    tag: l.tagName,
                    class: l.className.substring(0, 100),
                    href: l.getAttribute('href') || '',
                    text: l.textContent.trim().substring(0, 50),
                    outer: l.outerHTML.substring(0, 300)
                });
            });
            return JSON.stringify(result, null, 2);
        }
    """)
    print("\n=== NAV LINKS ===")
    print(links_html)

    # Try force-navigating via React Router history
    page.evaluate("""
        () => {
            // Try to find React Router's navigate
            // Click the menu item directly
            const items = document.querySelectorAll('.ant-menu-item, [class*="menu-item"]');
            for (const item of items) {
                const text = item.textContent.trim();
                console.log('Menu item:', text);
                if (text.includes('发票')) {
                    item.click();
                    return 'clicked 发票 menu item';
                }
            }
            return 'no menu item found';
        }
    """)
    page.wait_for_timeout(3000)
    print(f"\nAfter click 发票 - URL: {page.url} | Title: {page.title()}")

    # Check page content
    content = page.evaluate("() => document.querySelector('main, .ant-pro-page-container, .ant-layout-content').textContent.substring(0, 500)")
    print(f"Page content: {content}")

    browser.close()
