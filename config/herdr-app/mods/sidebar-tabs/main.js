// The two pills at the top of the left pane. They switch the `sidebar-lists`
// stack in the layout between the folders mod and the better-sidebar agents view.
import { View, div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { agents, run, shared, setShared, theme } from "herdr";

const KEY = "sidebar-tabs.tab";
const TABS = ["spaces", "agents"];

export default class SidebarTabs extends View {
  init() {
    const saved = shared(KEY);
    this.tab = TABS.includes(saved) ? saved : "spaces";
    if (this.tab !== "spaces") run("layout.select", { stack: "sidebar-lists", child: this.tab });
  }

  pick(tab, cx) {
    this.tab = tab;
    setShared(KEY, tab);
    run("layout.select", { stack: "sidebar-lists", child: tab });
    cx.notify();
  }

  render() {
    const t = theme();
    const count = agents().length;
    const tab = (id, label, badge) =>
      h_flex()
        .id(`sidebar-tabs-${id}`)
        .px(10)
        .h(24)
        .gap(5)
        .justify_center()
        .items_center()
        .rounded(6)
        .cursor_pointer()
        .text_size(11.5)
        .font_medium()
        .text_color(this.tab === id ? t.foreground : t.dim)
        .when(this.tab === id, (el) => el.bg(t.selected))
        .when(this.tab !== id, (el) => el.hover((s) => s.bg(t.hover).text_color(t.foreground)))
        .on_click((_e, cx) => this.pick(id, cx))
        .child(label)
        .when(badge !== null, (el) =>
          el.child(
            div()
              .flex_none()
              .px(5)
              .py(1)
              .rounded(4)
              .border_1()
              .border_color(t.border)
              .text_size(10)
              .text_color(t.muted)
              .child(String(badge)),
          ),
        );

    return h_flex()
      .id("sidebar-tabs")
      .size_full()
      .px(8)
      .pt(6)
      .pb(6)
      .border_b(1)
      .border_color(t.border)
      .flex_none()
      .gap(6)
      .items_center()
      .child(h_flex().flex_1().gap(2).child(tab("spaces", "Spaces", null)).child(tab("agents", "Agents", count)));
  }
}
