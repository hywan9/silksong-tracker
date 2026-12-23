import { createImage, lazyHTMLElement } from "../app/elements.ts";
import { onProgressChanged } from "../app/events.ts";
import { getLoadedSave } from "../app/save-store.ts";
import { getAssetSrc } from "../asset-paths.ts";
import { translate } from "../i18n.ts";
import { formatPlayTime } from "../strings.ts";

const getShardsValue = lazyHTMLElement("shards-value");
const getRosariesValue = lazyHTMLElement("rosaries-value");
const getPlaytimeValue = lazyHTMLElement("playtime-value");
const getCrawbellStat = lazyHTMLElement("crawbell-stat");
const getCrawbellValue = lazyHTMLElement("crawbell-value");
const getModeBanner = lazyHTMLElement("mode-banner");
const getCompletionValue = lazyHTMLElement("completion-value");

export function initSaveHeader(): void {
  onProgressChanged(renderSaveHeader);
}

const EMPTY_STATS = {
  completionPercent: 0,
  crawbell: undefined,
  playTimeSeconds: 0,
  rosaries: 0,
  shellShards: 0,
} as const;

/** Shows the stats and mode of the loaded save in the header, or resets them. */
function renderSaveHeader() {
  const analysis = getLoadedSave()?.analysis;
  const stats = analysis?.stats ?? EMPTY_STATS;
  getCompletionValue().textContent = `${stats.completionPercent}%`;
  getPlaytimeValue().textContent = translate(
    formatPlayTime(stats.playTimeSeconds),
  );
  getRosariesValue().textContent = stats.rosaries.toString();
  getShardsValue().textContent = stats.shellShards.toString();

  const { crawbell } = stats;
  getCrawbellStat().classList.toggle("hidden", crawbell === undefined);
  getCrawbellValue().textContent =
    crawbell === undefined
      ? ""
      : translate(
          "{0} Rosaries, {1} Shell Shards",
          crawbell.rosaries,
          crawbell.shellShards,
        );

  // A manual analysis without a save has no stats, and no mode to show.
  const modeBanner = getModeBanner();
  if (analysis?.stats === undefined) {
    modeBanner.replaceChildren();
    return;
  }

  const isSteelSoul = analysis.mode === "steel";
  if (isSteelSoul) {
    const icon = createImage(
      getAssetSrc("icons/Steel_Soul_Icon.png"),
      "mode-icon",
      translate("Steel Soul"),
    );
    modeBanner.replaceChildren(icon, translate(" STEEL SOUL SAVE LOADED"));
  } else {
    modeBanner.replaceChildren(translate("NORMAL SAVE LOADED"));
  }
  modeBanner.classList.toggle("steel", isSteelSoul);
}
