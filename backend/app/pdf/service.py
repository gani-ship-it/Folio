import asyncio
import os
from pathlib import Path
from typing import Optional

from playwright.async_api import Browser, Playwright, async_playwright


class PdfExportService:
    """Manages a persistent headless Chromium instance for A4 HTML-to-PDF rendering."""

    def __init__(self) -> None:
        self._playwright: Optional[Playwright] = None
        self._browser: Optional[Browser] = None
        self._lock = asyncio.Lock()

    def _find_cached_chromium(self) -> Optional[Path]:
        local_app_data = Path(os.environ.get("LOCALAPPDATA", ""))
        cache_dir = local_app_data / "ms-playwright"
        if not cache_dir.exists():
            return None

        patterns = [
            "chromium-*/chrome-win64/chrome.exe",
            "chromium_headless_shell-*/chrome-headless-shell-win64/chrome-headless-shell.exe",
        ]
        for pattern in patterns:
            matches = sorted(cache_dir.glob(pattern), reverse=True)
            if matches:
                return matches[0]
        return None

    async def _launch_browser(self, pw: Playwright) -> Browser:
        launch_args = [
            "--no-sandbox",
            "--disable-dev-shm-usage",
            "--disable-gpu",
            "--disable-crash-reporter",
        ]

        # 1. Default Playwright Chromium (when installed for exact Playwright version)
        try:
            return await pw.chromium.launch(headless=True, args=launch_args)
        except Exception:
            pass

        # 2. Cached ms-playwright Chromium executable
        cached_exe = self._find_cached_chromium()
        if cached_exe is not None:
            try:
                return await pw.chromium.launch(
                    executable_path=str(cached_exe),
                    headless=True,
                    args=launch_args,
                )
            except Exception:
                pass

        # 3. Fallback to system Edge
        edge_path = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")
        if edge_path.exists():
            return await pw.chromium.launch(
                executable_path=str(edge_path),
                headless=True,
                args=launch_args,
            )

        return await pw.chromium.launch(channel="msedge", headless=True, args=launch_args)

    async def _ensure_browser(self) -> Browser:
        async with self._lock:
            if self._browser is not None and self._browser.is_connected():
                return self._browser
            if self._playwright is None:
                self._playwright = await async_playwright().start()
            self._browser = await self._launch_browser(self._playwright)
            return self._browser

    async def render_a4_pdf(self, html_content: str) -> bytes:
        browser = await self._ensure_browser()
        context = await browser.new_context(viewport={"width": 794, "height": 1123})
        try:
            page = await context.new_page()
            await page.set_content(html_content, wait_until="load")
            pdf_bytes = await page.pdf(
                format="A4",
                print_background=True,
                prefer_css_page_size=True,
            )
            return pdf_bytes
        finally:
            await context.close()

    async def shutdown(self) -> None:
        async with self._lock:
            if self._browser is not None:
                await self._browser.close()
                self._browser = None
            if self._playwright is not None:
                await self._playwright.stop()
                self._playwright = None


pdf_service = PdfExportService()
