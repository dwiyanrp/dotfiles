// Appearance chooser for the estro glass layout. Adapted from Herdr Glass
// (https://github.com/noah4520/herdr-glass, MIT): pick a background and a glass
// level; every click writes the shown layout immediately, and Esc/outside closes.
import { View, div, image } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { props, closeOverlay, theme, exec, appHome, shared, readTextFile, writeTextFile, checking } from "herdr";

const SHIPPED = ["main", "terminals", "win98"];
const IMAGE = /\.(png|jpe?g|webp|gif)$/i;
const PRESETS = [
  "backgrounds/graphite.jpg",
  "backgrounds/sunset.png",
  "backgrounds/ocean.jpg",
  "backgrounds/forest.jpg",
  "backgrounds/violet.jpg",
  "backgrounds/rose.jpg",
  "backgrounds/aurora.jpg",
];
// Alpha of the glass cards (sidebar, tab bar, status bar, side panel) and of the
// terminal frame. A brighter picture needs a more opaque glass to keep text readable.
const CARD = "#15171d";
const PANE = "#21252b";
const CARDS = ["sidebar", "tabs", "status", "panel"];
const LEVELS = [
  { id: "clear", label: "Clear", card: "40", pane: "bf" },
  { id: "light", label: "Light", card: "66", pane: "d9" },
  { id: "medium", label: "Medium", card: "99", pane: "e6" },
  { id: "tinted", label: "Tinted", card: "c2", pane: "f0" },
  { id: "solid", label: "Solid", card: "eb", pane: "fa" },
];
const PER_ROW = 3;
const TILE_ROW = 144;
const GRID_ROWS = 3;

function nodes(root) {
  const out = {};
  const walk = (n) => {
    if (n?.id) out[n.id] = n;
    (n?.children ?? []).forEach(walk);
  };
  walk(root);
  return out;
}

// The closest level to the sidebar's alpha, so hand edits still select something.
function levelOf(d) {
  const bg = nodes(d).sidebar?.background;
  const alpha = typeof bg === "string" && /^#[0-9a-f]{8}$/i.test(bg) ? parseInt(bg.slice(7), 16) : null;
  if (alpha === null) return null;
  return LEVELS.reduce((best, l) =>
    Math.abs(parseInt(l.card, 16) - alpha) < Math.abs(parseInt(best.card, 16) - alpha) ? l : best
  ).id;
}

function label(path) {
  const name = path.split("/").pop().replace(/\.[^.]+$/, "");
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export default class Appearance extends View {
  init(_props, cx) {
    this.images = PRESETS;
    this.current = null;
    this.level = null;
    this.message = null;
    this.handle = cx.focus_handle();
    this.handle.focus();
    if (checking()) return;
    this.load(cx);
    // Pictures can be added or removed in Finder while the dialog is open.
    cx.timer.every(3000, (cx) => this.scan(cx));
  }

  dir() { return `${appHome()}/backgrounds`; }
  file() { return `${appHome()}/layouts/${shared("layout")}.json`; }

  load(cx) {
    cx.spawn(async (cx) => {
      try {
        const d = JSON.parse((await readTextFile(this.file())) ?? "{}");
        this.read(d);
      } catch {
        this.current = null;
        this.level = null;
      }
      await this.scan(cx);
    });
  }

  // Presets first, then any pictures the person dropped into backgrounds/.
  async scan(cx) {
    const r = await exec("ls", ["-1", this.dir()]);
    const files = r.code === 0
      ? r.stdout.split("\n").filter((n) => IMAGE.test(n)).sort().map((n) => `backgrounds/${n}`)
      : [];
    const images = [...PRESETS.filter((p) => files.includes(p)), ...files.filter((f) => !PRESETS.includes(f))];
    if (images.join("\n") !== this.images.join("\n")) {
      this.images = images;
      cx.notify();
    }
    if (this.current?.startsWith("backgrounds/") && !files.includes(this.current) && !SHIPPED.includes(shared("layout"))) {
      this.apply(PRESETS[0], cx);
    }
  }

  read(d) {
    this.current = typeof d.background?.image === "string" ? d.background.image : null;
    this.level = levelOf(d);
  }

  // Read the shown layout, change it, write it back only if nobody changed it meanwhile.
  edit(cx, change) {
    const layout = shared("layout");
    if (SHIPPED.includes(layout)) {
      this.message = `“${layout}” is Herdr's own layout and is reset on start. Switch to your own layout first.`;
      cx.notify();
      return;
    }
    cx.spawn(async (cx) => {
      try {
        const text = await readTextFile(this.file());
        const d = JSON.parse(text);
        change(d);
        await writeTextFile(this.file(), JSON.stringify(d, null, 2) + "\n", text);
        this.read(d);
        this.message = null;
      } catch (e) {
        this.message = `Couldn't save the layout: ${e}`;
      }
      cx.notify();
    });
  }

  apply(name, cx) {
    this.edit(cx, (d) => { d.background = { image: name, fit: "cover" }; });
  }

  glass(level, cx) {
    this.edit(cx, (d) => {
      const n = nodes(d);
      for (const id of CARDS) if (n[id]) n[id].background = CARD + level.card;
      if (n.main?.content?.pane) n.main.content.pane.background = PANE + level.pane;
    });
  }

  openFolder() {
    exec("sh", ["-c", 'mkdir -p "$1" && { open "$1" 2>/dev/null || xdg-open "$1"; }', "open", this.dir()]);
  }

  key(e, cx) {
    if (e.key === "escape") { closeOverlay(props().overlay); cx.stop_propagation(); }
  }

  render() {
    const t = theme();
    const heading = (text, extra) => h_flex().items_center()
      .child(div().flex_1().text_size(12.5).font_semibold().child(text))
      .when(Boolean(extra), (el) => el.child(extra));
    const segmented = (id, items, on, pick) => h_flex().id(id).p(3).gap(3).rounded(9).bg(t.raised).border_1().border_color(t.border)
      .children(items.map(([key, itemLabel]) => div().id(`${id}-${key}`).flex_1().h(26).flex().items_center().justify_center().rounded(7)
        .text_size(12).cursor_pointer().bg(key === on ? t.selected : "#00000000")
        .text_color(key === on ? t.foreground : t.muted).hover((s) => s.bg(t.hover).text_color(t.foreground))
        .on_click((_e, cx) => pick(key, cx)).child(itemLabel)));
    const tile = (name) => {
      const on = name === this.current;
      return v_flex().id(`bg-${name}`).w(170).gap(6).p(5).rounded(10).cursor_pointer()
        .border_1().border_color(on ? t.accent : "#00000000").hover((s) => s.bg(t.hover))
        .on_click((_e, cx) => this.apply(name, cx))
        .child(image(name).w(158).h(96).rounded(7))
        .child(div().px(2).truncate().text_size(11.5).text_color(on ? t.foreground : t.muted).child(label(name)));
    };
    const open = div().id("bg-open").px(8).py(3).rounded(6).text_size(12).text_color(t.muted).cursor_pointer()
      .hover((s) => s.bg(t.hover).text_color(t.foreground)).tooltip("~/.config/herdr-app/backgrounds")
      .on_click(() => this.openFolder()).child("Open folder");
    const shown = this.images.length ? this.images : PRESETS;

    return v_flex().id("better-appearance").track_focus(this.handle).on_key_down((e, cx) => this.key(e, cx))
      .w_full().p(18).gap(14).bg(t.popover).text_color(t.foreground)
      .child(div().text_size(15).font_semibold().child("Appearance"))
      .child(v_flex().gap(6)
        .child(heading("Glass"))
        .child(segmented("glass", LEVELS.map((l) => [l.id, l.label]), this.level, (id, cx) =>
          this.glass(LEVELS.find((l) => l.id === id), cx))))
      .child(v_flex().gap(6)
        .child(heading("Background", open))
        .child(v_flex().h(Math.min(Math.ceil(shown.length / PER_ROW), GRID_ROWS) * TILE_ROW - 6)
          .child(v_flex().id("bg-grid").flex_1().min_h(0).overflow_y_scrollbar().mode("always")
            .child(h_flex().flex_wrap().gap(6).children(shown.map(tile))))))
      .child(div().truncate().text_size(11.5).text_color(t.dim)
        .child("Changes apply at once. Add your own pictures to ~/.config/herdr-app/backgrounds."))
      .when(Boolean(this.message), (el) => el.child(div().text_size(12).text_color(t.blocked).child(this.message)));
  }
}
