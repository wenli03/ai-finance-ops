from playwright.sync_api import sync_playwright
import time

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width":1280,"height":900})

    # Enter the app
    page.goto("http://localhost:8000/", timeout=15000, wait_until="domcontentloaded")
    page.wait_for_timeout(2000)
    page.locator("button:has-text('开始使用')").first.click()
    page.wait_for_timeout(3000)

    print(f"URL: {page.url} | Title: {page.title()}")
    
    # Check what overlays are present
    overlays = page.locator("[class*='tour'], [class*='overlay'], [class*='mask'], [class*='shepherd']").all()
    print(f"Tour/overlay elements: {len(overlays)}")
    for o in overlays[:10]:
        try:
            cl = o.get_attribute("class") or ""
            txt = (o.text_content() or "").strip()[:80]
            print(f"  class='{cl[:100]}' text='{txt}'")
        except:
            pass

    # Check all buttons on page
    all_buttons = page.locator("button").all()[:20]
    print(f"\nAll buttons: {len(all_buttons)}")
    for b in all_buttons:
        try:
            txt = (b.text_content() or "").strip()
            cl = (b.get_attribute("class") or "")[:100]
            vis = b.is_visible()
            print(f"  text='{txt}' class='{cl}' visible={vis}")
        except:
            pass

    # Try using Evaluate to check for tour/modal state
    tour_state = page.evaluate("""
        () => {
            const result = {};
            // Check for Ant Design Tour
            const tour = document.querySelector('.ant-tour');
            result.antTour = tour ? true : false;
            // Check for Shepherd
            const shepherd = document.querySelector('.shepherd-active, .shepherd-element');
            result.shepherd = shepherd ? true : false;
            // Check for any modal/drawer
            const modal = document.querySelector('.ant-modal-wrap, .ant-drawer-open');
            result.modal = modal ? true : false;
            // Check for rect overlays (tour masks)
            const rects = document.querySelectorAll('rect[fill="transparent"]');
            result.maskRects = rects.length;
            return JSON.stringify(result);
        }
    """)
    print(f"\nTour state: {tour_state}")

    # Try to force-close tour via JS
    result = page.evaluate("""
        () => {
            // Try closing Ant Design Tour
            const tourClose = document.querySelector('.ant-tour-close');
            if (tourClose) { tourClose.click(); return 'closed ant-tour'; }
            // Try closing steps
            const tourNext = document.querySelector('.ant-tour-next-btn');
            if (tourNext) { tourNext.click(); return 'clicked next'; }
            // Remove overlay rects (tour mask elements)
            const rects = document.querySelectorAll('rect[fill="transparent"]');
            rects.forEach(r => r.remove());
            return `removed ${rects.length} rects`;
        }
    """)
    print(f"JS tour action: {result}")

    page.wait_for_timeout(2000)

    # Now try clicking nav links
    print("\n=== Tying to click 发票 ===")
    try:
        # Force click with JS
        page.evaluate("""
            () => {
                const links = document.querySelectorAll('span');
                for (const l of links) {
                    if (l.textContent.trim() === '发票') {
                        l.click();
                        return true;
                    }
                }
                return false;
            }
        """)
        page.wait_for_timeout(3000)
        print(f"After click - URL: {page.url} | Title: {page.title()}")
    except Exception as e:
        print(f"Error: {e}")

    browser.close()
