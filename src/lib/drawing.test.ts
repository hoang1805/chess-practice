import { describe, expect, it } from "vitest";
import { drawTap, EMPTY_DRAWING } from "./drawing";

describe("drawTap", () => {
  it("first tap selects the start square", () => {
    expect(drawTap(EMPTY_DRAWING, "e2")).toEqual({
      ...EMPTY_DRAWING,
      from: "e2",
    });
  });

  it("second tap draws an arrow", () => {
    const d = drawTap(drawTap(EMPTY_DRAWING, "e2"), "e4");
    expect(d).toEqual({ arrows: [["e2", "e4"]], marks: [] });
  });

  it("the same arrow again removes it", () => {
    let d = drawTap(drawTap(EMPTY_DRAWING, "e2"), "e4");
    d = drawTap(drawTap(d, "e2"), "e4");
    expect(d.arrows).toEqual([]);
  });

  it("tapping the selected square toggles a mark", () => {
    let d = drawTap(drawTap(EMPTY_DRAWING, "f7"), "f7");
    expect(d).toEqual({ arrows: [], marks: ["f7"] });
    d = drawTap(drawTap(d, "f7"), "f7");
    expect(d.marks).toEqual([]);
  });
});
