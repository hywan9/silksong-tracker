import { readStoredChoice, writeStoredString } from "./app/storage.ts";
import translations from "./zh-CN.json" with { type: "json" };

const messages: ReadonlyMap<string, string> = new Map(
  Object.entries(translations),
);
const languages = ["en", "zh-CN"] as const;
let language: (typeof languages)[number] = "en";

export function preferredLanguage(locale: string): "en" | "zh-CN" {
  return /^zh(?:$|-CN\b|-Hans\b|-MY\b|-SG\b)/iv.test(locale) ? "zh-CN" : "en";
}

export function chinese(text: string): string {
  const translated = messages.get(text);
  if (translated !== undefined) {
    return translated;
  }

  for (const pattern of [
    "All {0} in Hollow Knight: Silksong",
    "More {0} guides",
    "All {0} in Silksong - Locations and Checklist",
    "{0} completion",
    "The list below has {0} entries, in the same order the tracker uses.",
    "Together they are worth {0} of the in-game completion.",
  ] as const) {
    const [prefix = "", suffix = ""] = pattern.split("{0}", 2);
    if (text.startsWith(prefix) && text.endsWith(suffix)) {
      const value = text.slice(prefix.length, text.length - suffix.length);
      const count = /^\d+ /v.exec(value)?.[0] ?? "";
      return translations[pattern].replace(
        "{0}",
        () => count + chinese(value.slice(count.length)),
      );
    }
  }
  const time = /^(?<hours>\d+)h (?<minutes>\d+)m$/v.exec(text)?.groups;
  if (time !== undefined) {
    return translations["{0}h {1}m"]
      .replace("{0}", time["hours"] ?? "")
      .replace("{1}", time["minutes"] ?? "");
  }
  const room = /(?: in | Room: )(?<name>[^.]+ \(\w+\))/v.exec(text)?.groups?.[
    "name"
  ];
  if (room !== undefined) {
    const template = messages.get(text.replace(room, "{room}"));
    if (template !== undefined) {
      return template.replace("{room}", () => chinese(room));
    }
  }
  const suffix = / (?:#?\d+|\(\w+\))$/v.exec(text)?.[0];
  if (suffix !== undefined) {
    return chinese(text.slice(0, -suffix.length)) + suffix;
  }
  const [kind, place] = text.split(": ", 2);
  if (kind !== undefined && place !== undefined && messages.has(kind)) {
    return `${chinese(kind)}\u{FF1A}${chinese(place)}`;
  }
  for (const noun of ["Station", "Tube", "Map"]) {
    if (text.endsWith(` ${noun}`)) {
      return chinese(text.slice(0, -noun.length - 1)) + chinese(noun);
    }
  }
  return text;
}

export function translate(
  text: string,
  ...args: ReadonlyArray<number | string>
): string {
  const template = language === "en" ? text : chinese(text);
  return template.replaceAll(/\{\d+\}/gv, (match: string) =>
    String(args[Number(match.slice(1, -1))] ?? match),
  );
}

export function getLanguage(): string {
  return language;
}

/** Capture only the initial interface, before rendering any save data or virtual cards. */
export function initLanguage(onChange?: () => void): void {
  const select = document.querySelector<HTMLSelectElement>("#language");
  if (select === null) {
    return;
  }
  select.setAttribute("aria-label", "Language / \u{8BED}\u{8A00}");
  select.append(
    new Option("English", "en"),
    new Option("\u{7B80}\u{4F53}\u{4E2D}\u{6587}", "zh-CN"),
  );
  select.hidden = false;
  const bindings: Array<() => void> = [];
  function bind(original: string, set: (value: string) => void) {
    const key = original.trim().replaceAll(/\s+/gv, " ");
    const value = chinese(key);
    if (key !== value) {
      bindings.push(() => {
        set(
          language === "en"
            ? original
            : original.replace(original.trim(), () => value),
        );
      });
    }
  }
  bind(document.title, (value) => {
    document.title = value;
  });
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    const current = node;
    bind(current.textContent ?? "", (value) => {
      current.textContent = value;
    });
  }
  for (const element of document.querySelectorAll(
    "[aria-label], [alt], [title], [placeholder]",
  )) {
    for (const attribute of ["aria-label", "alt", "title", "placeholder"]) {
      const text = element.getAttribute(attribute);
      if (text !== null) {
        bind(text, (value) => {
          element.setAttribute(attribute, value);
        });
      }
    }
  }
  function apply() {
    document.documentElement.lang = language;

    for (const update of bindings) {
      update();
    }
  }
  language =
    readStoredChoice("language", languages)
    ?? preferredLanguage(navigator.language);
  select.value = language;
  apply();
  select.addEventListener("change", () => {
    language = select.value === "zh-CN" ? "zh-CN" : "en";
    writeStoredString("language", language);
    apply();
    onChange?.();
  });
}
