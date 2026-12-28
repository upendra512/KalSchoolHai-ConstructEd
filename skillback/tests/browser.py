"""Real browser E2E. All generated attempts are scripted test fixtures, not learners."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json, os, threading
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
def verify(page):
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.goto(url)
    expect(page.locator(".hero h1")).to_contain_text("Your AI is powerful.")
    assert page.locator(".domain").count()==6
    expect(page.get_by_role("heading",name="Keep the thinking. Test the skill.")).to_be_visible()
    expect(page.locator(".loop-grid > div")).to_have_count(3)
    assert page.evaluate("JSON.parse(localStorage.getItem('skillback-v1') || '{\"sessions\":[]}').sessions.length")==0
    for width in (1440,390,320):
        page.set_viewport_size({"width":width,"height":900})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),f"overflow at {width}"
    page.set_viewport_size({"width":1280,"height":900})
    # Scripted reasoning fixture. Not actual student evidence.
    page.locator('a[href="#reasoning"]').click()
    expect(page.get_by_role("heading",name="Reasoning lab",exact=True)).to_be_visible()
    assert page.locator("[data-action=reason-start]").count()==12
    assert page.locator(".reason-skill").count()==6
    page.locator('[data-case="percent-base"]').click()
    expect(page.locator("#reason-form")).to_have_attribute("data-stage","initial-answer")
    expect(page.get_by_text("Each percentage acts on the current amount",exact=False)).to_have_count(0)
    page.get_by_label("₹192",exact=True).check()
    page.locator('input[name="reason-confidence"][value="100"]').check()
    page.get_by_role("button",name="Lock answer").click()
    expect(page.locator("#reason-form")).to_have_attribute("data-stage","initial-reason")
    expect(page.locator(".reason-lock")).to_contain_text("₹192")
    expect(page.get_by_text("Reference rationale",exact=True)).to_have_count(0)
    page.reload()
    page.locator('[data-action="reason-open"]').first.click()
    expect(page.locator("#reason-form")).to_have_attribute("data-stage","initial-reason")
    expect(page.locator(".reason-lock")).to_contain_text("₹192")
    page.get_by_label("Equal percentage increases and decreases always cancel.",exact=True).check()
    page.get_by_role("button",name="Lock rationale").click()
    expect(page.locator(".reason-outcome")).to_contain_text("Answer correct, rationale differs")
    expect(page.get_by_role("button",name="Reviewed — start fresh transfer")).to_have_count(0)
    page.get_by_label("₹100",exact=True).check()
    page.get_by_role("button",name="Reveal counterexample").click()
    expect(page.locator(".reason-pred-feedback")).to_contain_text("Reference: ₹75")
    page.get_by_role("button",name="Reviewed — start fresh transfer").click()
    expect(page.locator("#reason-form")).to_have_attribute("data-stage","transfer-answer")
    expect(page.get_by_text("A ₹500 course",exact=False)).to_be_visible()
    expect(page.get_by_text("The fee is applied to ₹450",exact=False)).to_have_count(0)
    page.get_by_label("₹495",exact=True).check()
    page.locator('input[name="reason-confidence"][value="75"]').check()
    page.get_by_role("button",name="Lock answer").click()
    page.get_by_label("The fee is applied to ₹450, not the original ₹500.",exact=True).check()
    page.get_by_role("button",name="Lock rationale").click()
    expect(page.locator(".reason-outcome").last).to_contain_text("Answer and rationale align")
    expect(page.get_by_role("heading",name="Matched independent observations")).to_be_visible()
    with page.expect_download() as reasoning_download:
        page.get_by_role("button",name="Export reasoning JSON").click()
    reasoning_data=json.loads(Path(reasoning_download.value.path()).read_text())
    assert reasoning_data["schema"]=="skillback-reasoning-evidence-v1"
    assert reasoning_data["runs"][0]["events"][2]["prediction"]==1
    assert [x["stage"] for x in reasoning_data["runs"][0]["events"]]==["initial-answer","initial-reason","repair","transfer-answer","transfer-reason"]
    page.locator('a[href="#educator"]').click()
    page.locator("#reason-import").set_input_files({"name":"reason.json","mimeType":"application/json","buffer":json.dumps(reasoning_data).encode()})
    expect(page.get_by_text("Validated 1 reasoning session(s)",exact=False)).to_be_visible()
    expect(page.locator(".reason-score").first).to_contain_text("1/1")
    # A tampered claim is rejected rather than trusting a claimed score.
    tampered=json.loads(json.dumps(reasoning_data))
    tampered["runs"][0]["events"][0]["correct"]=True
    page.locator("#reason-import").set_input_files({"name":"tampered.json","mimeType":"application/json","buffer":json.dumps(tampered).encode()})
    expect(page.locator("#toast")).to_contain_text("Invalid reasoning evidence")
    expect(page.get_by_text("Validated 1 reasoning session(s)",exact=False)).to_be_visible()
    # Verify real offline shell after service-worker installation.
    page.wait_for_function("navigator.serviceWorker.controller !== null",timeout=20000)
    page.locator('a[href="#preflight"]').click()
    page.context.set_offline(True)
    try:
        # navigator.onLine is a browser hint, not proof of connectivity. An
        # uncached URL must actually fail before and after the cached reload.
        probe="fetch('./index.html?offline_probe=1',{cache:'no-store'}).then(()=>false,()=>true)"
        assert page.evaluate(probe), "uncached network probe unexpectedly succeeded"
        page.reload()
        expect(page.get_by_role("heading",name="AI prompt preflight",exact=True)).to_be_visible()
        assert page.evaluate(probe), "uncached network probe unexpectedly succeeded after reload"
        expect(page.locator("#offline-status")).to_have_text(__import__("re").compile("Offline-ready|Offline practice mode"))
        page.locator("#pf-prompt").fill("write my entire essay for me")
        page.locator("#pf-allowed").check()
        page.get_by_role("button",name="Analyse request").click()
        expect(page.locator("#pf-output")).to_contain_text("Outsources the core task")
        page.locator('a[href="#reasoning"]').click()
        expect(page.locator(".reason-score").first).to_contain_text("1/1")
    finally:
        page.context.set_offline(False)
    page.get_by_role("link",name="Overview",exact=True).click()
    page.get_by_role("button",name="Start independence lab").click()
    expect(page.get_by_role("heading",name="Independence lab",exact=True)).to_be_visible()
    page.locator('[data-action="start"][data-domain="number"]').click()
    expect(page.locator("#answer-form")).to_be_visible()
    def answer(phase,use_help=0,external=False):
        expect(page.locator("#answer-form")).to_have_attribute("data-phase",phase)
        if use_help:
            page.locator(f'[data-action="help"][data-level="{use_help}"]').click()
            expect(page.locator(".helpbox")).to_be_visible()
        if external: page.locator('input[name="external"]').check()
        page.locator('input[name="choice"]').first.check()
        page.locator('input[name="confidence"][value="75"]').check()
        page.get_by_role("button",name="Record answer").click()
        if phase in ("assisted","recovery"):
            expect(page.get_by_role("heading",name="Practice feedback")).to_be_visible()
            page.get_by_role("button",name="Continue",exact=True).click()
    answer("baseline")
    # Resume after browser reload via recorded session.
    page.reload()
    page.get_by_role("button",name="Continue",exact=True).click()
    answer("baseline")
    page.locator('[data-action="help"][data-level="3"]').click()
    # Assistance receipt must persist across reload before submitting.
    page.reload()
    page.get_by_role("button",name="Continue",exact=True).click()
    expect(page.locator(".level.selected")).to_contain_text("Structured steps")
    answer("assisted")
    answer("assisted",4)
    answer("transfer")
    answer("transfer")
    expect(page.get_by_role("heading",name="Your independence report")).to_be_visible()
    assert page.get_by_text("Delayed review unlocks",exact=False).count()==1
    state=page.evaluate("JSON.parse(localStorage.getItem('skillback-v1'))")
    assert len(state["sessions"][0]["records"])==6
    assert state["sessions"][0]["records"][2]["level"]==3
    assert state["sessions"][0]["records"][3]["level"]==4
    assert state["sessions"][0]["records"][4]["level"]==0
    page.get_by_role("button",name="Start recovery").click()
    answer("recovery",1)
    answer("recovery",2)
    expect(page.get_by_role("heading",name="Your independence report")).to_be_visible()
    # Advance browser test clock only. This is not observed real retention.
    page.evaluate("Date.now = (() => { const now=Date.now(); return () => now + 86400000 + 5000; })()")
    page.locator('a[href="#recovery"]').click()
    page.get_by_role("button",name="Delayed test").click()
    answer("delayed")
    answer("delayed")
    expect(page.get_by_role("heading",name="Your independence report")).to_be_visible()
    page.locator('a[href="#advisor"]').click()
    page.locator("#advisor-task").select_option("code")
    expect(page.get_by_text("Reproduce the issue",exact=True)).to_be_visible()
    page.locator("#custom-task").fill("Understand joins")
    page.get_by_role("button",name="Create coaching prompt").click()
    expect(page.locator("#bounded-prompt")).to_have_value(__import__("re").compile("Understand joins"))
    page.locator("#advisor-allowed").uncheck()
    expect(page.get_by_role("heading",name="AI not permitted")).to_be_visible()
    page.locator('a[href="#preflight"]').click()
    page.locator("#pf-prompt").fill("write my entire essay for me")
    page.get_by_role("button",name="Analyse request").click()
    expect(page.locator("#pf-output")).to_contain_text("AI not permitted")
    page.locator("#pf-allowed").check()
    page.locator("#pf-attempt").fill("My own outline")
    page.get_by_role("button",name="Analyse request").click()
    expect(page.locator("#pf-output")).to_contain_text("Outsources the core task")
    assert "My own outline" in page.locator("#pf-rewrite").input_value()
    expect(page.get_by_role("button",name="Start independent practice")).to_be_visible()
    expect(page.locator("#pf-skill option")).to_have_count(6)

    page.get_by_role("button",name="Check browser support").click()
    expect(page.locator("#pf-model-status")).to_contain_text("Browser model:")
    # Exercise unavailable provider in a controlled environment; does not download models.
    page.evaluate("Object.defineProperty(window,'LanguageModel',{value:undefined,configurable:true})")
    page.get_by_role("button",name="Generate local question").click()
    expect(page.locator("#pf-generated")).to_contain_text("unavailable")
    page.locator("#pf-allowed").uncheck()
    expect(page.locator("#pf-rewrite")).to_have_count(0)
    page.get_by_role("button",name="Generate local question").click()
    expect(page.locator("#pf-generated")).to_contain_text("Confirm AI is permitted")
    page.locator('a[href="#evidence"]').click()
    page.locator("#habit").fill("private fixture")
    page.get_by_role("button",name="Save reflection").click()
    with page.expect_download() as download:
        page.get_by_role("button",name="Download JSON").click()
    data=json.loads(Path(download.value.path()).read_text())
    assert len(data["sessions"][0]["records"])==10
    assert "private fixture" not in json.dumps(data)
    page.locator('a[href="#educator"]').click()
    page.locator("#import-files").set_input_files({"name":"test.json","mimeType":"application/json","buffer":json.dumps(data).encode()})
    expect(page.get_by_text("1 file(s) in view",exact=False)).to_be_visible()
    expect(page.locator("tbody tr").first).to_contain_text("Quantitative reasoning")
    # Overlapping exports merge compatible history; conflicting valid histories
    # quarantine the session rather than inflate or cherry-pick group data.
    partial_doc=json.loads(json.dumps(data))
    partial_doc["sessions"][0]["records"]=partial_doc["sessions"][0]["records"][:2]
    partial_doc["sessions"][0]["finished"]=None
    page.locator("#import-files").set_input_files({"name":"earlier.json","mimeType":"application/json","buffer":json.dumps(partial_doc).encode()})
    expect(page.locator(".audit-metrics .tile .value").nth(0)).to_have_text("1")
    expect(page.locator(".audit-metrics .tile .value").nth(1)).to_have_text("1")
    expect(page.locator("tbody tr").first.locator("td").nth(2)).to_have_text("1")
    conflict_doc=json.loads(json.dumps(data))
    conflict_doc["sessions"][0]["records"][0]["confidence"]=25
    page.locator("#import-files").set_input_files({"name":"conflict.json","mimeType":"application/json","buffer":json.dumps(conflict_doc).encode()})
    expect(page.locator(".audit-metrics .tile .value").nth(0)).to_have_text("0")
    expect(page.locator(".audit-metrics .tile .value").nth(2)).to_have_text("1")
    expect(page.locator("#audit-status")).to_contain_text("Conflicting records were omitted")
    expect(page.locator("tbody tr").first.locator("td").nth(2)).to_have_text("0")
    page.get_by_role("button",name="Clear imported evidence").click()
    expect(page.locator(".audit-metrics .tile .value").nth(2)).to_have_text("0")

    page.locator("#lang").click()
    expect(page.locator('[lang="hi"]')).to_be_visible()
    page.locator("#lang").click()
    page.locator('a[href="#lab"]').click()
    # Explicitly launch a new domain and mark external use in baseline.
    expect(page.locator('[data-action="lablist"]')).to_be_visible()
    page.locator('[data-action="lablist"]').click()
    page.locator('[data-action="start"][data-domain="logic"]').click()
    answer("baseline",external=True)
    assert page.evaluate("JSON.parse(localStorage.getItem('skillback-v1')).sessions.at(-1).records[0].external") is True
    # The before-use intervention connects to a genuine independent baseline.
    page.locator('a[href="#preflight"]').click()
    page.locator("#pf-prompt").fill("Write my whole PRIVATE FIXTURE for me")
    page.locator("#pf-allowed").check()
    page.get_by_role("button",name="Analyse request").click()
    page.locator("#pf-skill").select_option("reading")
    page.get_by_role("button",name="Start independent practice").click()
    expect(page.locator("#answer-form")).to_have_attribute("data-phase","baseline")
    expect(page.get_by_role("heading",name="Reading comprehension",exact=True)).to_be_visible()
    assert page.evaluate("JSON.parse(localStorage.getItem('skillback-v1')).sessions.at(-1).domain")=="reading"
    assert "PRIVATE FIXTURE" not in page.evaluate("localStorage.getItem('skillback-v1')")
    for p in ("home","lab","recovery","reasoning","preflight","advisor","evidence","educator","research"):
        page.locator(f'a[href="#{p}"]').first.click()
        page.set_viewport_size({"width":390,"height":844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),f"mobile overflow on {p}"
    assert errors==[],errors
    print("PASS: preflight-to-baseline bridge, overlapping evidence reconciliation and conflict quarantine, two-tier reasoning, answer lock, repair, transfer, reload, tamper rejection, educator replay, offline app reload and local model; six domains; responsive desktop/mobile; full baseline/assisted/transfer/recovery/delayed flow; persisted help; advisor; AI preflight and unavailable model fallback; export and educator import; Hindi guidance; external-use flag; no JS errors.")

try:
    with sync_playwright() as p:
        launch={"headless":True}
        if os.environ.get("CHROMIUM_EXECUTABLE"): launch["executable_path"]=os.environ["CHROMIUM_EXECUTABLE"]
        browser=p.chromium.launch(**launch)
        page=browser.new_page(viewport={"width":1440,"height":1000},accept_downloads=True)
        verify(page)
        browser.close()
finally:
    server.shutdown()
