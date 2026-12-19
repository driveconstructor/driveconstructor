import { Locator, Page } from "@playwright/test";

// on CI the run only checks that every step of the guide still works, and
// keeps its pictures out of the repository
export const imageDir = process.env.CI
  ? "test-results/guide"
  : "content/docs/exercises/images/guide";

// A red note on a screenshot, in the style of the guide's first pictures: a
// red ring around the element and a short text, joined by a line. The text
// is centred at (dx, dy) from the element's centre, in pixels. A note with
// no text draws the ring only, for a neighbouring note to explain.
export type Note = {
  target: Locator;
  text: string;
  dx: number;
  dy: number;
  // the text's width, in pixels, before it wraps
  width?: number;
  // a box instead of a ring, for a large target such as a table
  box?: boolean;
};

const red = "#d00000";
// the pictures are shown at about half size in the guide, so the notes are
// large enough to read there
const fontSize = 21;

export async function annotate(page: Page, notes: Note[]) {
  const marks = [];
  for (const n of notes) {
    const box = await n.target.boundingBox({ timeout: 5000 });
    if (box == null) {
      throw new Error(`Nothing to point at for "${n.text}"`);
    }
    marks.push({
      ...box,
      text: n.text,
      dx: n.dx,
      dy: n.dy,
      // widths are given for 15 px text
      w: Math.round((n.width ?? 220) * (fontSize / 15)),
      rect: n.box ?? false,
    });
  }
  await page.evaluate(
    ({ marks, red, fontSize }) => {
      document.getElementById("guide-notes")?.remove();
      // an open dialog is drawn above the whole page, so the notes go into
      // it, fixed to the screen
      const dialog = document.querySelector("dialog[open]");
      const sx = dialog ? 0 : scrollX,
        sy = dialog ? 0 : scrollY;
      const layer = document.createElement("div");
      layer.id = "guide-notes";
      Object.assign(layer.style, {
        position: dialog ? "fixed" : "absolute",
        left: "0",
        top: "0",
        width: dialog ? "100vw" : "100%",
        height: dialog ? "100vh" : document.documentElement.scrollHeight + "px",
        pointerEvents: "none",
        zIndex: "1000",
      });
      const ns = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(ns, "svg");
      svg.setAttribute("width", "100%");
      svg.setAttribute("height", "100%");
      svg.style.overflow = "visible";
      layer.appendChild(svg);
      (dialog ?? document.body).appendChild(layer);

      for (const m of marks) {
        const cx = m.x + sx + m.width / 2,
          cy = m.y + sy + m.height / 2;
        // the ring, just outside the element
        const rx = m.width / 2 + (m.rect ? 5 : 7),
          ry = m.height / 2 + (m.rect ? 5 : 6);
        const ring = document.createElementNS(ns, m.rect ? "rect" : "ellipse");
        const attrs: Record<string, number> = m.rect
          ? { x: cx - rx, y: cy - ry, width: 2 * rx, height: 2 * ry, rx: 8 }
          : { cx, cy, rx, ry };
        for (const [k, v] of Object.entries(attrs)) {
          ring.setAttribute(k, String(v));
        }
        ring.setAttribute("fill", "none");
        ring.setAttribute("stroke", red);
        ring.setAttribute("stroke-width", "3");
        svg.appendChild(ring);
        if (!m.text) {
          continue;
        }

        // the text, on a white ground so it reads over the page
        const tx = cx + m.dx,
          ty = cy + m.dy;
        const text = document.createElement("div");
        text.textContent = m.text;
        Object.assign(text.style, {
          position: "absolute",
          left: tx - m.w / 2 + "px",
          width: m.w + "px",
          color: red,
          font: `600 ${fontSize}px/1.25 system-ui, sans-serif`,
          textAlign: "center",
          background: "rgba(255,255,255,0.94)",
          padding: "2px 4px",
          borderRadius: "4px",
        });
        layer.appendChild(text);
        const h = text.offsetHeight;
        text.style.top = ty - h / 2 + "px";

        // the line, from the ring's edge to the text's edge
        const a = Math.atan2(ty - cy, tx - cx);
        const cos = Math.abs(Math.cos(a)) || 1e-9,
          sin = Math.abs(Math.sin(a)) || 1e-9;
        const r = m.rect
          ? Math.min(rx / cos, ry / sin)
          : 1 / Math.sqrt((cos / rx) ** 2 + (sin / ry) ** 2);
        const k = Math.min((m.w / 2 + 4) / cos, (h / 2 + 2) / sin);
        if (Math.hypot(tx - cx, ty - cy) > r + k + 6) {
          const line = document.createElementNS(ns, "line");
          line.setAttribute("x1", String(cx + r * Math.cos(a)));
          line.setAttribute("y1", String(cy + r * Math.sin(a)));
          line.setAttribute("x2", String(tx - k * Math.cos(a)));
          line.setAttribute("y2", String(ty - k * Math.sin(a)));
          line.setAttribute("stroke", red);
          line.setAttribute("stroke-width", "2.5");
          svg.appendChild(line);
        }
      }
    },
    { marks, red, fontSize },
  );
}

// the same picture on every run: no footer (it carries the build time), no
// "Saved" note, no animation, the mouse out of the way, a settled chart
export async function steady(page: Page) {
  // the notes of an earlier picture
  await page.evaluate(() => document.getElementById("guide-notes")?.remove());
  await page.addStyleTag({
    content: `footer, [data-testid="saved-note"] { display: none !important; }
      *, *::before, *::after { transition: none !important; caret-color: transparent !important; }`,
  });
  await page.mouse.move(0, 0);
  await page.waitForTimeout(1200);
}

export async function shoot(
  page: Page,
  name: string,
  clip?: { x: number; y: number; width: number; height: number },
) {
  await page.screenshot({ path: `${imageDir}/${name}.png`, clip });
}
