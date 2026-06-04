from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width":1280,"height":900})

    # Enter app
    page.goto("http://localhost:8000/", timeout=15000, wait_until="domcontentloaded")
    page.wait_for_timeout(2000)
    page.locator("button:has-text('开始使用')").first.click()
    page.wait_for_timeout(3000)

    # Aggressively remove ALL tour/mask elements
    removed = page.evaluate("""
        () => {
            // Close tour popup
            const closeBtn = document.querySelector('.ant-tour-close');
            if (closeBtn) closeBtn.click();
            
            // Remove ALL tour-related overlays
            const selectors = [
                '.ant-tour-mask',
                '.ant-tour',
                '.ant-tour-placeholder-animated',
                '.ant-tour-target-placeholder',
                'rect[fill="transparent"]',
                '[class*="tour-overlay"]',
                '[class*="mask"]'
            ];
            let count = 0;
            for (const sel of selectors) {
                const els = document.querySelectorAll(sel);
                els.forEach(el => {
                    el.remove();
                    count++;
                });
            }
            return count;
        }
    """)
    print(f"Removed {removed} tour/mask elements")
    page.wait_for_timeout(1000)

    # Now try clicking the menu items via Playwright
    print("\n=== Trying Playwright click on '发票' ===")
    try:
        # Use span text match
        invoice_link = page.locator("span.ant-pro-base-menu-inline-item-text:has-text('发票')")
        if invoice_link.is_visible(timeout=3000):
            invoice_link.click(timeout=5000)
            print("  Clicked via span.ant-pro-base-menu-inline-item-text")
        else:
            print("  Not visible")
    except Exception as e:
        print(f"  Error: {e}")

    page.wait_for_timeout(2000)
    print(f"  URL: {page.url}")

    # Check if content changed
    content = page.evaluate("() => document.querySelector('main, .ant-pro-page-container, .ant-layout-content')?.textContent?.trim()?.substring(0, 200) || 'no content'")
    print(f"  Content: {content[:200]}")

    # Check all buttons on the page
    buttons = page.evaluate("""
        () => {
            const btns = document.querySelectorAll('button');
            return Array.from(btns).slice(0, 15).map(b => ({
                text: b.textContent.trim(),
                class: b.className.substring(0, 60),
                visible: b.offsetParent !== null
            }));
        }
    """)
    print(f"  Buttons: {buttons}")

    # Try using the parent LI element
    print("\n=== Trying clicking LI element via JS with React event ===")
    clicked = page.evaluate("""
        () => {
            const items = document.querySelectorAll('.ant-menu-item');
            for (const item of items) {
                if (item.textContent.includes('合同')) {
                    // Try to trigger a proper click with MouseEvent
                    const event = new MouseEvent('click', {
                        bubbles: true,
                        cancelable: true,
                        view: window
                    });
                    item.dispatchEvent(event);
                    
                    // Also try mousedown + mouseup
                    item.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
                    item.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
                    
                    return 'dispatched events on 合同';
                }
            }
            return 'not found';
        }
    """)
    print(f"  JS click result: {clicked}")
    page.wait_for_timeout(2000)
    print(f"  URL: {page.url}")
    content2 = page.evaluate("() => document.querySelector('main, .ant-pro-page-container, .ant-layout-content')?.textContent?.trim()?.substring(0, 200) || 'no content'")
    print(f"  Content: {content2[:200]}")

    browser.close()
