from playwright.sync_api import sync_playwright

def inspect(url, label):
    page.goto(url, timeout=15000, wait_until="domcontentloaded")
    page.wait_for_timeout(3000)
    print(f"\n=== {label} (URL: {page.url}) ===")
    for b in page.locator("button").all():
        try:
            t = b.text_content().strip()
            if t:
                print(f"  button: '{t}'")
        except:
            pass
    for i in page.locator("input").all():
        try:
            ty = i.get_attribute("type")
            ph = i.get_attribute("placeholder")
            cl = i.get_attribute("class")
            print(f"  input type={ty} placeholder='{ph}' class='{cl}'")
        except:
            pass
    for ta in page.locator("textarea").all():
        try:
            ph = ta.get_attribute("placeholder")
            cl = ta.get_attribute("class")
            print(f"  textarea placeholder='{ph}' class='{cl}'")
        except:
            pass

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width":1280,"height":900})

    inspect("http://localhost:8000/invoice", "INVOICE PAGE")
    inspect("http://localhost:8000/contracts", "CONTRACTS PAGE")
    inspect("http://localhost:8000/bot", "BOT PAGE")

    browser.close()
