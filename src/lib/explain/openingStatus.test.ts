import { describe, expect, it } from "vitest";
import { openingStatus } from "./openingStatus";

describe("openingStatus", () => {
  it("names the opening", () => {
    const s = openingStatus(["e4", "e5", "Nf3", "Nc6", "Bc4"], "w");
    expect(s.name).toContain("Italian Game");
    expect(s.offCourse).toBeUndefined();
  });

  it("opponent deviates from a course", () => {
    expect(
      openingStatus(["e4", "e5", "Nf3", "Nc6", "Bc4", "Be7"], "w").offCourse
    ).toBe(
      "Đối thủ đi Be7 thay vì Bc5 như trong bài Khai cuộc Ý (Giuoco Piano). Bấm «Nên làm gì?» để xem nên làm gì tiếp."
    );
  });

  it("still on a course: no notice", () => {
    expect(
      openingStatus(["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6"], "w").offCourse
    ).toBeUndefined();
  });

  it("player deviates", () => {
    expect(
      openingStatus(["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "d3"], "w")
        .offCourse
    ).toBe("Bạn đi d3, còn bài Khai cuộc Ý (Giuoco Piano) dạy c3.");
  });

  it("black player", () => {
    expect(openingStatus(["e4", "c5", "Nf3", "Nc6"], "b").offCourse).toBe(
      "Bạn đi Nc6, còn bài Phòng thủ Sicilian (biến Najdorf) dạy d6."
    );
  });

  it("transposition keeps the name", () => {
    expect(openingStatus(["Nf3", "Nc6", "e4", "e5"], "w").name).toBe(
      openingStatus(["e4", "e5", "Nf3", "Nc6"], "w").name
    );
    expect(openingStatus(["Nf3", "Nc6", "e4", "e5"], "w").name).toBeTruthy();
  });

  it("notice fades once the game has moved on", () => {
    const sans = [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bc4",
      "Be7",
      "d4",
      "d6",
      "c3",
      "Nf6",
      "O-O",
    ];
    expect(openingStatus(sans, "w").offCourse).toBeUndefined();
    expect(openingStatus(sans.slice(0, 10), "w").offCourse).toBeDefined();
  });

  it("too short to call a deviation", () => {
    expect(openingStatus(["d4", "e5"], "w").offCourse).toBeUndefined();
  });
});
