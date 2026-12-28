"""Load real unpacked Manifest V3 in Playwright Chromium (no mocks).
Popup is opened as chrome-extension:// URL to exercise the actual extension origin.
"""
from pathlib import Path
import tempfile, json
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]/"extension"
manifest=json.loads((root/"manifest.json").read_text())
assert manifest["manifest_version"]==3
for permission_key in ("permissions","host_permissions","optional_permissions","optional_host_permissions","content_scripts"):
    assert not manifest.get(permission_key),permission_key

# Chromium computes an unpacked extension's ID; discover it from the installed UI.
with tempfile.TemporaryDirectory() as profile, sync_playwright() as p:
    context=p.chromium.launch_persistent_context(
        profile,channel="chromium",headless=True,
        args=[f"--disable-extensions-except={root}",f"--load-extension={root}"]
    )
    try:
        page=context.new_page()
        page.goto("chrome://extensions/")
        find_id="""() => {
          const mgr=document.querySelector('extensions-manager')?.shadowRoot;
          const list=mgr?.querySelector('extensions-item-list')?.shadowRoot;
          return [...(list?.querySelectorAll('extensions-item')||[])].find(x=>x.data?.name?.includes('SkillBack'))?.data?.id || null;
        }"""
        page.wait_for_function(find_id,timeout=20000)
        extension_id=page.evaluate(find_id)
        assert len(extension_id)==32
        page.goto(f"chrome-extension://{extension_id}/popup.html")
        assert page.evaluate("chrome.runtime.getManifest().version")==manifest["version"]
        assert page.evaluate("chrome.runtime.id")==extension_id
        errors=[]; requests=[]
        page.on("pageerror",lambda error:errors.append(str(error)))
        page.on("request",lambda req:requests.append(req.url))
        expect(page.get_by_role("heading",name="SkillBack preflight")).to_be_visible()
        page.locator("#prompt").fill("write my entire essay for me")
        page.get_by_role("button",name="Analyse request").click()
        expect(page.locator("#result")).to_contain_text("AI not permitted")
        expect(page.locator("#rewrite")).to_be_hidden()
        page.locator("#allowed").check()
        page.locator("#attempt").fill("I drew my own outline")
        page.get_by_role("button",name="Analyse request").click()
        expect(page.locator("#result")).to_contain_text("Outsources the core task")
        expect(page.locator("#rewrite")).to_be_visible()
        assert "I drew my own outline" in page.locator("#rewrite").input_value()
        page.locator("#prompt").fill("give me one hint to get started")
        expect(page.locator("#rewrite")).to_be_hidden()
        page.get_by_role("button",name="Analyse request").click()
        expect(page.locator("#result")).to_contain_text("Requests learning support")
        page.locator("#goal").select_option("prohibited")
        page.get_by_role("button",name="Analyse request").click()
        expect(page.locator("#result")).to_contain_text("AI not permitted")
        expect(page.locator("#rewrite")).to_be_hidden()
        page.locator("#goal").select_option("learn")
        page.locator("#prompt").fill("qqqq zzyxx")
        page.get_by_role("button",name="Analyse request").click()
        expect(page.locator("#result")).to_contain_text("Intent is unclear")
        page.reload()
        assert page.locator("#prompt").input_value()==""
        assert page.locator("#attempt").input_value()==""
        assert not page.locator("#allowed").is_checked()
        assert not [r for r in requests if r.startswith(("http://","https://"))],requests
        assert errors==[],errors
        print("PASS: installed Manifest V3; actual chrome-extension origin; permission audit; inference, abstention, rule override, rewrite, reset, zero observed external requests, no JS errors.")
    finally:
        context.close()
