from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width":1280,"height":900})

    # Navigate to welcome page
    page.goto("http://localhost:8000/", timeout=15000, wait_until="domcontentloaded")
    page.wait_for_timeout(3000)
    print("=== WELCOME PAGE LAYOUT ===")
    print(f"URL: {page.url} | Title: {page.title()}")
    # Print page structure
    main_children = page.locator("body > *").all()
    for el in main_children[:30]:
        tag = el.evaluate("el => el.tagName").lower()
        cl = el.get_attribute("class") or ""
        tid = el.get_attribute("id") or ""
        txt = (el.text_content() or "").strip()[:100]
        print(f"  <{tag}> class='{cl[:80]}' id='{tid}' text='{txt}'")

    print("\n=== ALL CLICKABLE ELEMENTS ON WELCOME ===")
    for b in page.locator("button, a, [role='button'], [onclick]").all()[:30]:
        try:
            tag = b.evaluate("el => el.tagName").lower()
            txt = (b.text_content() or "").strip()[:80]
            href = b.get_attribute("href") or ""
            cl = (b.get_attribute("class") or "")[:60]
            print(f"  <{tag}> text='{txt}' href='{href}' class='{cl}'")
        except:
            pass

    # Click the main start button and see what happens
    print("\n=== CLICKING '开始使用' ===")
    try:
        btn = page.locator("button:has-text('开始使用')").first
        if btn.is_visible():
            btn.click()
            page.wait_for_timeout(3000)
            print(f"After click - URL: {page.url} | Title: {page.title()}")
            # Check for sidebar nav links
            nav_links = page.locator("nav a, aside a, .sidebar a, [class*='sidebar'] a, [class*='nav'] a").all()[:30]
            for l in nav_links:
                try:
                    txt = (l.text_content() or "").strip()[:80]
                    href = l.get_attribute("href") or ""
                    print(f"  nav link: '{txt}' href='{href}'")
                except:
                    pass
            # Also check all links
            all_links = page.locator("a").all()[:50]
            for l in all_links:
                try:
                    txt = (l.text_content() or "").strip()[:80]
                    href = l.get_attribute("href") or ""
                    cl = (l.get_attribute("class") or "")[:60]
                    if txt:
                        print(f"  all link: '{txt}' href='{href}' class='{cl}'")
                except:
                    pass
    except Exception as e:
        print(f"Error: {e}")

    # Go back, try "进入工作台"
    page.goto("http://localhost:8000/", timeout=15000, wait_until="domcontentloaded")
    page.wait_for_timeout(3000)
    print("\n=== CLICKING '进入工作台' ===")
    try:
        btn = page.locator("text=进入工作台").first
        if btn.is_visible():
            btn.click()
            page.wait_for_timeout(3000)
            print(f"After click - URL: {page.url} | Title: {page.title()}")
            all_links = page.locator("a").all()[:50]
            for l in all_links:
                try:
                    txt = (l.text_content() or "").strip()[:80]
                    href = l.get_attribute("href") or ""
                    if txt:
                        print(f"  link: '{txt}' href='{href}'")
                except:
                    pass
            # Look for sidebar/menu
            buttons = page.locator("button").all()[:30]
            for b in buttons:
                try:
                    txt = (b.text_content() or "").strip()[:80]
                    print(f"  button: '{txt}'")
                except:
                    pass
    except Exception as e:
        print(f"Error: {e}")

    browser.close()
