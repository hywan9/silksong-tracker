import { describe, expect, test } from "vitest";
import { CATEGORY_GROUPS } from "./analysis/items.ts";
import { chinese, preferredLanguage, translate } from "./i18n.ts";

describe("Simplified Chinese", () => {
  test("detects Simplified Chinese locales", () => {
    for (const locale of ["zh", "zh-CN", "zh-SG", "zh-Hans-CN"]) {
      expect(preferredLanguage(locale)).toBe("zh-CN");
    }
    for (const locale of ["en-US", "zh-Hant", "zh-TW"]) {
      expect(preferredLanguage(locale)).toBe("en");
    }
  });
  test("covers every group, category and non-room item", () => {
    for (const { categories, title } of CATEGORY_GROUPS) {
      expect(chinese(title)).not.toBe(title);
      for (const category of categories) {
        expect(chinese(category.label)).not.toBe(category.label);
        if (title !== "Rooms") {
          for (const item of category.items) {
            expect(chinese(item.label)).not.toBe(item.label);
          }
        }
      }
    }
  });
  test("translates journal entries, Hornet's notes and wish descriptions", () => {
    for (const group of CATEGORY_GROUPS) {
      if (group.name !== "journal" && group.name !== "wishes") {
        continue;
      }
      for (const { items } of group.categories) {
        for (const item of items) {
          expect(chinese(item.description)).not.toBe(item.description);
          if (item.type === "journal" && item.hornetDescription !== undefined) {
            expect(chinese(item.hornetDescription)).not.toBe(
              item.hornetDescription,
            );
          }
        }
      }
    }
  });
  test("uses the same area names in filters and room descriptions", () => {
    for (const group of CATEGORY_GROUPS) {
      if (group.name === "scenes") {
        for (const { label } of group.categories) {
          expect(chinese(`Area: ${label}.`)).toContain(chinese(label));
        }
      }
    }
  });
  test("translates guide text and keeps technical room IDs", () => {
    expect(
      chinese("All 20 Mask Shards in Silksong - Locations and Checklist"),
    ).toContain(chinese("Mask Shards"));
    expect(
      chinese(
        "Hanging rosary string in Bone Bottom Town (Bonetown). Hit it until all its beads have dropped.",
      ),
    ).toContain(`${chinese("Bone Bottom Town")} (Bonetown)`);
  });

  test("preserves numbers, scene identifiers and unknown names", () => {
    expect(chinese("Mask Shard #1")).toBe(`${chinese("Mask Shard")} #1`);
    expect(chinese("Bench: The Marrow #2")).toContain(chinese("The Marrow"));
    expect(chinese("Moss Grotto (Tut_05)")).toBe(
      `${chinese("Moss Grotto")} (Tut_05)`,
    );
    expect(chinese("Unknown")).toBe("Unknown");
    expect(translate("Show details for {0}", "$&")).toBe("Show details for $&");
  });
});
