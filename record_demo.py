"""Record an automated real-browser product walkthrough, not a human study."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

root=Path(__file__).resolve().parent
out=root/"demo_output"
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    executable=os.getenv("PLAYWRIGHT_CHROMIUM_EXECUTABLE")
    browser=p.chromium.launch(headless=True,**({"executable_path":executable} if executable else {}))
    context=browser.new_context(viewport={"width":1100,"height":850},record_video_dir=str(out),
                               record_video_size={"width":1100,"height":850})
    page=context.new_page()
    page.goto((root/"index.html").as_uri())
    page.wait_for_timeout(2500)
    page.locator(".primary").click()
    page.wait_for_timeout(2500)
    page.locator("#choices button").nth(0).click()
    page.wait_for_timeout(3500)
    page.locator("#lang").click()
    page.wait_for_timeout(3000)
    page.locator("#next").click()
    page.locator("#choices button").nth(1).click()
    page.wait_for_timeout(2200)
    page.locator("#next").click()
    page.locator("#choices button").nth(2).click()
    page.wait_for_timeout(2200)
    page.locator("#next").click()
    assert "2/3" in page.locator("#question").inner_text()
    page.wait_for_timeout(3000)
    page.locator("#lang").click()
    page.wait_for_timeout(3000)
    video=page.video
    context.close()
    video.save_as(str(out/"ConstructEd_demo.webm"))
    browser.close()
print("Recorded actual automated browser walkthrough; no human-study data.")
