"""Shared Playwright fixtures for the LearnNest tests.

Every test gets a fresh browser context (empty localStorage) with:
  * a fixed clock: Monday 7 December 2026, 10:00 in Pakistan (Asia/Karachi),
  * the Chart.js CDN blocked (as if offline) unless a test routes it itself,
  * reduced motion (so screenshots and clicks are not affected by animations),
  * a record of console errors, page errors, dialogs and external requests.
When a test ends, the fixture fails it if any unexpected error or outgoing
request happened.
"""
from __future__ import annotations

import datetime as dt
import itertools
import json
import pathlib
import re

import pytest
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
INDEX = ROOT / "index.html"
URL = INDEX.as_uri()
CHROMIUM = pathlib.Path("/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
PKT = dt.timezone(dt.timedelta(hours=5))
NOW = dt.datetime(2026, 12, 7, 10, 0, tzinfo=PKT)          # a Monday
THIS_WEEK = "2026-12-07"
LAST_WEEK = "2026-11-30"
NEXT_WEEK = "2026-12-14"
STORAGE_KEY = "learnnest.v2"
CHART_URL = "https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.js"
VENDOR_CHART = ROOT / "tests" / "vendor" / "chart.umd.js"
CHILD_ID = "c0123456789ab"


def read_block(block_id: str):
    html = INDEX.read_text(encoding="utf-8")
    m = re.search(rf'<script type="application/json" id="{block_id}">(.*?)</script>', html, re.S)
    assert m, f"{block_id} block not found"
    return json.loads(m.group(1))


ACTIVITIES = read_block("activity-data")
BY_ID = {a["id"]: a for a in ACTIVITIES}


def child(**kw):
    c = {"id": CHILD_ID, "name": "Ali", "age": 7, "interests": [], "done": 0, "streak": 0,
         "bestStreak": 0, "lastDay": "", "levelSeen": 1, "badges": []}
    c.update(kw)
    return c


def make_state(children=None, plans=None, **kw):
    children = children or [child()]
    s = {"v": 2, "lang": "en", "reduceMotion": False, "activeChild": children[0]["id"], "children": children,
         "plans": plans or {}, "custom": [], "hidden": [], "feedback": [], "feedbackAsked": False, "pin": None, "report": None}
    s.update(kw)
    return s


def item(n: int, activity: str, done: bool = False) -> dict:
    return {"u": f"i{n:012x}", "a": activity, "d": done, "t": ""}


_item_numbers = itertools.count(1)


def week(**days) -> dict:
    """week(mon=["MAT-04", "SOC-05"], sun=["LIF-01"]) -> a week dict as the app stores it."""
    w = {d: [] for d in ("mon", "tue", "wed", "thu", "fri", "sat", "sun")}
    for d, ids in days.items():
        for a in ids:
            w[d].append(item(next(_item_numbers), a))
    return w


class App:
    """Small helper around a Playwright page that runs LearnNest."""

    def __init__(self, page, context):
        self.page = page
        self.context = context
        self.errors: list[str] = []
        self._requests = []
        self.dialogs: list[str] = []
        self.allowed_errors: list[str] = []
        page.on("console", self._console)
        page.on("pageerror", lambda e: self.errors.append(f"pageerror: {e}"))
        page.on("dialog", self._dialog)
        page.on("request", self._request)

    def _console(self, msg):
        if msg.type not in ("error", "warning"):
            return
        where = (msg.location or {}).get("url", "")
        if where.startswith("https://cdn.jsdelivr.net/") and "Failed to load resource" in msg.text:
            return                                   # the blocked/offline Chart.js CDN
        self.errors.append(f"{msg.type}: {msg.text}")

    def _dialog(self, d):
        self.dialogs.append(f"{d.type}: {d.message}")
        d.dismiss()

    def _request(self, req):
        u = req.url
        if not (u.startswith("file:") or u.startswith("data:") or u.startswith("blob:") or u.startswith("about:")):
            self._requests.append(req)

    @property
    def external(self) -> list[str]:
        """External requests that really left the page. Requests that the Content-Security-Policy
        stopped inside the browser are reported by Chromium with failure 'csp': they are not counted."""
        return [r.url for r in self._requests if r.failure != "csp"]

    @property
    def csp_blocked(self) -> list[str]:
        return [r.url for r in self._requests if r.failure == "csp"]

    # --- navigation and data ---
    def open(self, route: str = "home"):
        self.page.goto(f"{URL}#/{route}")
        return self

    def go(self, route: str):
        """Change screen the way a link does (hash change). The app renders synchronously."""
        self.page.evaluate("r => { location.hash = '#/' + r; }", route)
        self.wait_until("r => location.hash === '#/' + r", route)
        return self

    def wait_until(self, js: str, arg=None, timeout: float = 5.0):
        """Poll a JS predicate. (page.wait_for_function needs eval(), which the app's CSP blocks.)"""
        import time
        end = time.time() + timeout
        while time.time() < end:
            if self.page.evaluate(js, arg):
                return
            self.page.wait_for_timeout(50)
        raise AssertionError(f"timed out waiting for: {js}")

    def seed(self, state: dict | str, route: str = "home"):
        self.page.goto(f"{URL}#/{route}")
        raw = state if isinstance(state, str) else json.dumps(state)
        self.page.evaluate("([k, v]) => localStorage.setItem(k, v)", [STORAGE_KEY, raw])
        self.page.reload()
        return self

    def state(self) -> dict:
        raw = self.page.evaluate("k => localStorage.getItem(k)", STORAGE_KEY)
        return json.loads(raw) if raw else None

    def onboard(self, name="Ali", age=7, interests=()):
        p = self.page
        if not p.url.startswith(URL):
            self.open("home")
        p.fill("#wName", name)
        p.click("#wNext")
        p.click(f'[data-action="w-age"][data-age="{age}"]')
        p.click("#wNext")
        for s in interests:
            p.click(f'[data-action="w-interest"][data-subject="{s}"]')
        p.click("#wFinish")
        p.wait_for_selector("h1.greet")
        return self

    def confirm(self):
        self.page.click('[data-action="confirm-yes"]')

    def toast_text(self) -> str:
        return self.page.text_content("#toast-root") or ""

    def h1(self) -> str:
        return (self.page.text_content("main h1") or "").strip()


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as p:
        kw = {"executable_path": str(CHROMIUM)} if CHROMIUM.exists() else {}
        b = p.chromium.launch(**kw)
        yield b
        b.close()


@pytest.fixture
def make_app(browser):
    """Factory: make_app(width=1280, height=900, reduced_motion='reduce', touch=False, block_cdn=True)."""
    made = []

    def factory(width=1280, height=900, reduced_motion="reduce", touch=False, block_cdn=True):
        ctx = browser.new_context(viewport={"width": width, "height": height}, timezone_id="Asia/Karachi",
                                  locale="en-GB", reduced_motion=reduced_motion, has_touch=touch, accept_downloads=True)
        ctx.clock.set_fixed_time(NOW)
        if block_cdn:
            ctx.route("https://cdn.jsdelivr.net/**", lambda r: r.abort())
        page = ctx.new_page()
        app = App(page, ctx)
        made.append(app)
        return app

    yield factory
    problems = []
    for app in made:
        errors = [e for e in app.errors if not any(a in e for a in app.allowed_errors)]
        external = [u for u in app.external if u != CHART_URL]
        if errors:
            problems.append(f"console/page errors: {errors}")
        if external:
            problems.append(f"unexpected external requests: {external}")
        if app.dialogs:
            problems.append(f"unexpected dialogs: {app.dialogs}")
        app.context.close()
    assert not problems, "\n".join(problems)


@pytest.fixture
def app(make_app):
    return make_app()


@pytest.fixture
def phone(make_app):
    return make_app(width=375, height=740, touch=True)
