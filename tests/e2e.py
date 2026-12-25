"""End-to-End Browser Verification Suite for Rail Green 4-Room BTO 3D Studio.
Runs against the built single-file WebGL2 production bundle in headless Chrome.
"""
import math
import os
import sys
from playwright.sync_api import sync_playwright

REPO_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HTML_PATH = os.path.join(REPO_DIR, "dist-single", "index.html")
OUT_DIR = os.environ.get("E2E_SCREENSHOT_DIR", os.path.join(REPO_DIR, "dist-single", "e2e-shots"))
os.makedirs(OUT_DIR, exist_ok=True)


def run_e2e():
    assert os.path.exists(HTML_PATH), f"Missing {HTML_PATH}; run `npm run build:single` first."
    errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/usr/bin/google-chrome",
            headless=True,
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
        )
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.on("console", lambda m: errors.append(f"CONSOLE {m.type}: {m.text}") if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(f"PAGEERROR: {e}"))

        page.goto(f"file://{HTML_PATH}", wait_until="load")
        page.wait_for_timeout(1300)

        # 1. Verify interactive entities registered cleanly
        ids = page.evaluate("window.__studio.getInteractiveIds()")
        for required in ["door_main", "door_shelter", "door_fridge", "seat_sofa_main", "seat_wc_main", "robovac_main", "ac_living", "tv_living"]:
            assert required in ids, f"Missing interactive entity: {required}"
        print(f"E2E [1/6] Registered {len(ids)} interactive entities OK")

        # 2. Tier 1: Click Open All Doors button -> verify real hinge animation!
        page.evaluate("window.__setView('dollhouse', 'cut', 'japandi', 'island', 'drybar', { sunVal: 18 })")
        page.click("#doors-toggle")
        page.wait_for_function("window.__studio.getItemState('door_main').progress > 0.75", timeout=15000)
        page.wait_for_function("window.__studio.getItemState('door_fridge').progress > 0.75", timeout=15000)
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_1_doors_open.png"))
        print("E2E [2/6] Tier 1 Open All Doors & Fridge animation PASSED")

        # 3. Tier 2 & 3: Sit on L-Sofa -> turn on OLED TV, Living AC Airflow, and cycle Living Fan speed!
        page.evaluate("window.__studio.setAllDoorsOpen(false)")
        page.evaluate("window.__studio.trigger('seat_sofa_main')")
        page.wait_for_function("window.__studio.getState().seated === true && window.__studio.getCameraPos().y < 1.25", timeout=15000)
        st = page.evaluate("window.__studio.getState()")
        cam = page.evaluate("window.__studio.getCameraPos()")
        assert st["seated"] is True and st["activeSeatId"] == "seat_sofa_main", f"Not seated on sofa: {st}"
        assert 0.98 <= cam["y"] <= 1.22, f"Unexpected seated eye height: {cam}"
        assert page.locator("#seat-hud").is_visible(), "Seated HUD banner should be visible"

        page.evaluate("window.__studio.trigger('tv_living')")
        page.evaluate("window.__studio.trigger('ac_living')")
        page.evaluate("window.__studio.trigger('fan_living')")
        page.wait_for_function("window.__studio.getItemState('ac_living').progress > 0.65", timeout=15000)
        assert page.evaluate("window.__studio.getItemState('tv_living').on") is True
        assert page.evaluate("window.__studio.getItemState('ac_living').open") is True
        assert page.evaluate("window.__studio.getItemState('fan_living').speedName") == "Medium"
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_2_seated_sofa_tv_ac.png"))
        print("E2E [3/6] Tier 2 Seated L-Sofa + Tier 3 TV/AC Airflow/Fan Speed PASSED")

        # 4. Tier 2: Sit on Main Bath WC -> verify toilet lid auto-lifts & legroom view!
        page.evaluate("window.__studio.trigger('seat_wc_main')")
        page.wait_for_function("window.__studio.getItemState('lid_wc_main').progress > 0.75", timeout=15000)
        cam_wc = page.evaluate("window.__studio.getCameraPos()")
        assert 0.94 <= cam_wc["y"] <= 1.15, f"Unexpected WC seat height: {cam_wc}"
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_3_seated_wc_legroom.png"))
        page.click("#stand-up-btn")
        page.wait_for_function("window.__studio.getState().seated === false", timeout=10000)
        assert not page.locator("#seat-hud").is_visible()
        print("E2E [4/6] Tier 2 Main Bath WC Seat + Auto-Lift Lid + Stand Up PASSED")

        # 5. Tier 3: Autonomous Robo-Vac Cruise + Open Parallel Galley Fridge & Stacked Washer/Dryer!
        page.evaluate("window.__setView('dollhouse', 'cut', 'japandi', 'island', 'drybar', { sunVal: 20 })")
        v0 = page.evaluate("window.__studio.getItemState('robovac_main').puckPos")
        page.evaluate("window.__studio.trigger('robovac_main')")
        page.wait_for_function(
            f"(() => {{ const p = window.__studio.getItemState('robovac_main').puckPos; return Math.hypot(p.x - ({v0['x']}), p.z - ({v0['z']})) > 0.55; }})()",
            timeout=20000,
        )
        v1 = page.evaluate("window.__studio.getItemState('robovac_main').puckPos")
        moved = math.hypot(v1["x"] - v0["x"], v1["z"] - v0["z"])
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_4_robovac_cruising.png"))

        page.evaluate("window.__setView('kitchen', 'cut', 'japandi', 'galley', 'drybar', { sunVal: 22 })")
        page.evaluate("window.__studio.trigger('door_fridge')")
        page.evaluate("window.__studio.trigger('door_washer')")
        page.evaluate("window.__studio.trigger('door_dryer')")
        page.wait_for_function("window.__studio.getItemState('door_fridge').progress > 0.75 && window.__studio.getItemState('door_washer').progress > 0.75", timeout=15000)
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_5_galley_fridge_open.png"))
        print(f"E2E [5/6] Tier 3 Robo-Vac Cruise ({moved:.2f}m) + Parallel Galley Fridge/Washer Open PASSED")

        # 6. First-Person Walk Mode WASD Movement + Escape Exit!
        page.click("#walk-toggle-btn")
        page.wait_for_function("window.__studio.getState().walkMode === true", timeout=10000)
        c0 = page.evaluate("window.__studio.getCameraPos()")
        page.keyboard.down("KeyW")
        page.wait_for_function(
            f"(() => {{ const c = window.__studio.getCameraPos(); return Math.hypot(c.x - ({c0['x']}), c.z - ({c0['z']})) > 0.25; }})()",
            timeout=15000,
        )
        page.keyboard.up("KeyW")
        c1 = page.evaluate("window.__studio.getCameraPos()")
        walk_dist = math.hypot(c1["x"] - c0["x"], c1["z"] - c0["z"])
        page.keyboard.press("Escape")
        page.wait_for_function("window.__studio.getState().walkMode === false", timeout=10000)
        print(f"E2E [6/6] Walk Mode WASD ({walk_dist:.2f}m) + Esc Exit PASSED")

        browser.close()

    assert len(errors) == 0, f"Browser runtime errors detected: {errors}"
    print("ALL 6 PLAYWRIGHT E2E SUITES PASSED WITH 0 ERRORS!")


if __name__ == "__main__":
    try:
        run_e2e()
    except AssertionError as exc:
        print(f"E2E FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
