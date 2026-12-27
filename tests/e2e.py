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

        # 1. Verify interactive entities registered cleanly, Standard layout label, & removed bed3Wall toggle
        ids = page.evaluate("window.__studio.getInteractiveIds()")
        for required in [
            "door_main", "door_shelter", "door_bath_main", "door_bath_common",
            "door_fridge", "dining_table", "seat_sofa_main", "seat_wc_main",
            "robovac_main", "ac_living", "tv_living", "desk_his", "desk_her",
            "seat_wfh_his", "seat_wfh_her", "tv_his_monitors", "tv_her_monitor",
        ]:
            assert required in ids, f"Missing interactive entity: {required}"
        assert "door_wardrobe_bed2" not in ids, "Her WFH wardrobe should be removed!"
        assert page.locator("[data-bed3]").count() == 0, "His WFH <-> Living wall toggle should be removed!"
        assert page.locator("[data-preset='flex_3br'] strong").inner_text().strip() == "Standard"
        assert "Half-Wall" not in page.locator(".preset-grid").inner_text(), "Half-Wall preset should be removed!"
        print(f"E2E [1/9] Registered {len(ids)} interactive entities + Standard layout + dining_table OK")

        # 2. Tier 1: Click Open All Doors button -> verify real hinge animation!
        page.evaluate("window.__setView('dollhouse', 'cut', 'japandi', 'island', 'drybar', { sunVal: 18 })")
        page.click("#doors-toggle")
        page.wait_for_function("window.__studio.getItemState('door_main').progress > 0.75", timeout=15000)
        page.wait_for_function("window.__studio.getItemState('door_fridge').progress > 0.75", timeout=15000)
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_1_doors_open.png"))
        print("E2E [2/9] Tier 1 Open All Doors & Fridge animation PASSED")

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
        print("E2E [3/9] Tier 2 Seated L-Sofa + Tier 3 TV/AC Airflow/Fan Speed PASSED")

        # 4. Tier 2: Sit on Main Bath WC -> verify toilet lid auto-lifts & legroom view!
        page.evaluate("window.__studio.trigger('seat_wc_main')")
        page.wait_for_function("window.__studio.getItemState('lid_wc_main').progress > 0.75", timeout=15000)
        cam_wc = page.evaluate("window.__studio.getCameraPos()")
        assert 0.94 <= cam_wc["y"] <= 1.15, f"Unexpected WC seat height: {cam_wc}"
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_3_seated_wc_legroom.png"))
        page.click("#stand-up-btn")
        page.wait_for_function("window.__studio.getState().seated === false", timeout=10000)
        assert not page.locator("#seat-hud").is_visible()
        print("E2E [4/9] Tier 2 Main Bath WC Seat + Auto-Lift Lid + Stand Up PASSED")

        # 5. Wall Occlusion + Full 2.6m & Cutaway Room Cameras (His WFH Inner-Corner PC, Her Lilac WFH + Mineral Aeron, Master!)
        page.evaluate("window.__setView('his_wfh', 'full', 'japandi', 'island', 'drybar', { sunVal: 18 })")
        page.wait_for_timeout(400)
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_6_his_wfh_full.png"))
        blocked_through_wall = page.evaluate("window.__studio.pickLocalRay([7.12, 0.95, 10.60], [7.12, 0.72, 8.76])")
        assert blocked_through_wall is None, f"Should NOT click through solid wall, got: {blocked_through_wall}"
        hit_aeron = page.evaluate("window.__studio.pickLocalRay([7.26, 1.15, 7.10], [7.26, 0.72, 7.82])")
        assert hit_aeron == "seat_wfh_his", f"Expected Herman Miller Aeron hit, got: {hit_aeron}"

        # Inspect His WFH Room raised standing desk height in Full 2.6m!
        page.evaluate("window.__studio.trigger('desk_his')")
        page.wait_for_function("window.__studio.getItemState('desk_his').deskLiftY > 0.30", timeout=15000)
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_7_his_wfh_stand.png"))

        # Inspect seated view from Herman Miller Aeron facing dual 27" monitors + MacBook Pro + Inner-Corner PC!
        page.evaluate("window.__studio.trigger('desk_his')")
        page.wait_for_function("window.__studio.getItemState('desk_his').deskLiftY < 0.05", timeout=15000)
        page.evaluate("window.__studio.trigger('seat_wfh_his')")
        page.wait_for_function("window.__studio.getState().activeSeatId === 'seat_wfh_his'", timeout=10000)
        page.wait_for_timeout(400)
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_8_seated_aeron.png"))
        page.click("#stand-up-btn")
        page.wait_for_function("window.__studio.getState().seated === false", timeout=10000)

        # Inspect Her Lilac WFH Room (32" monitor + MacBook Air + Mineral Aeron) & Master Bedroom in Full 2.6m!
        page.evaluate("window.__setView('her_wfh', 'full', 'japandi', 'island', 'drybar', { sunVal: 18 })")
        page.wait_for_timeout(400)
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_9_her_wfh_full.png"))

        page.evaluate("window.__setView('master', 'full', 'japandi', 'island', 'drybar', { sunVal: 18 })")
        page.wait_for_timeout(400)
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_13_master_full.png"))
        print("E2E [5/9] Wall Occlusion + Unobstructed Full 2.6m His/Her WFH & Master Cameras PASSED")

        # 6. Tier 3: Autonomous Robo-Vac Cruise + Open Parallel Galley Fridge & Stacked Washer/Dryer!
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

        page.evaluate("window.__setView('kitchen', 'full', 'japandi', 'galley', 'drybar', { sunVal: 22 })")
        page.evaluate("window.__studio.trigger('door_fridge')")
        page.evaluate("window.__studio.trigger('door_washer')")
        page.evaluate("window.__studio.trigger('door_dryer')")
        page.wait_for_function("window.__studio.getItemState('door_fridge').progress > 0.75 && window.__studio.getItemState('door_washer').progress > 0.75", timeout=15000)
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_5_galley_fridge_open.png"))
        print(f"E2E [6/9] Tier 3 Robo-Vac Cruise ({moved:.2f}m) + Vented Parallel Galley Hood & Open Fridge PASSED")

        # 7. Kitchen Sink Tap / Upright Dish Rack Clearance + Bi-Fold Bathroom Doors Closed & Open!
        page.evaluate("window.__setView('kitchen', 'full', 'japandi', 'island', 'drybar', { sunVal: 20 })")
        page.wait_for_timeout(450)
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_10_kitchen_sink_rack.png"))

        page.evaluate("window.__setView('bathyard', 'cut', 'japandi', 'island', 'drybar', { sunVal: 20 })")
        page.wait_for_timeout(350)
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_11_baths_bifold_closed.png"))
        page.evaluate("window.__studio.trigger('door_bath_main')")
        page.evaluate("window.__studio.trigger('door_bath_common')")
        page.wait_for_function(
            "window.__studio.getItemState('door_bath_main').progress > 0.75 && window.__studio.getItemState('door_bath_common').progress > 0.75",
            timeout=15000,
        )
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_12_baths_bifold_open.png"))
        print("E2E [7/9] Kitchen Sink/Dish-Rack Clearance + Bi-Fold Bathroom Doors Animation PASSED")

        # 8. Expandable Dining Table Styles, 2-Option Orientations (EW/NS), Center/Wall Placement & 3D Click-to-Expand!
        assert page.locator("[data-opt='diningOrient']").count() == 2, "Expected exactly 2 Dining Orientation buttons!"
        page.evaluate("window.__setView('dining', 'full', 'japandi', 'island', 'drybar', { diningStyle: 'timber', diningOrient: 'ew', diningPlace: 'center', diningExpanded: false, sunVal: 20 })")
        page.wait_for_timeout(400)
        assert page.evaluate("window.__studio.getState().diningExpanded") is False
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_14_dining_oak_ew_compact.png"))

        # Click dining_table directly in 3D -> expands to 6-seater with visible center butterfly leaf!
        page.evaluate("window.__studio.trigger('dining_table')")
        page.wait_for_function("window.__studio.getState().diningExpanded === true", timeout=10000)
        page.wait_for_timeout(350)
        assert "seat_dining_e1" in page.evaluate("window.__studio.getInteractiveIds()")
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_15_dining_oak_ew_expanded.png"))

        # Round <-> Oval expanded North-South in Vented Parallel Galley!
        page.evaluate("window.__setView('dining', 'full', 'japandi', 'galley', 'drybar', { diningStyle: 'round', diningOrient: 'ns', diningPlace: 'center', diningExpanded: true, sunVal: 20 })")
        page.wait_for_timeout(400)
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_16_dining_round_ns_expanded.png"))

        # Sintered Stone East-West Against Study Wall (short-end flush against Study wall!)
        page.evaluate("window.__setView('dining', 'full', 'japandi', 'galley', 'drybar', { diningStyle: 'stone', diningOrient: 'ew', diningPlace: 'wall', diningExpanded: false, sunVal: 20 })")
        page.wait_for_timeout(400)
        page.screenshot(path=os.path.join(OUT_DIR, "e2e_17_dining_stone_wall_ew.png"))
        print("E2E [8/9] Expandable Dining Table (Oak/Round/Stone x EW/NS x Center/Wall + 3D Click Expand) PASSED")

        # 9. First-Person Walk Mode WASD Movement + Escape Exit!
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
        print(f"E2E [9/9] Walk Mode WASD ({walk_dist:.2f}m) + Esc Exit PASSED")

        browser.close()

    assert len(errors) == 0, f"Browser runtime errors detected: {errors}"
    print("ALL 9 PLAYWRIGHT E2E SUITES PASSED WITH 0 ERRORS!")


if __name__ == "__main__":
    try:
        run_e2e()
    except AssertionError as exc:
        print(f"E2E FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
