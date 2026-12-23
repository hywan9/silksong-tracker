import { COMPLETION_PERCENTS } from "../analysis/completion.ts";
import { isToolUpgrade } from "../analysis/items.ts";
import { createIcon } from "../app/elements.ts";
import { translate } from "../i18n.ts";
import { formatPercent } from "../strings.ts";
import type { Category } from "../types/Category.ts";
import type { Item } from "../types/Item.ts";

interface ItemStatus {
  readonly badgeClass: string;
  readonly badge: Node | string;
  readonly label: string;
  readonly description: string;
}

function describeCompletion(category: Category, percent: number): string {
  const needed = category.completionItemsNeeded;
  return needed === undefined
    ? translate("Adds to the in-game completion percentage")
    : translate(
        "Every {0} add {1} to the in-game completion percentage",
        needed,
        formatPercent(percent * needed),
      );
}

/** What the badges of a card and the details of an item both show about it. */
export function getItemStatuses(
  item: Item,
  outOfReach: boolean,
): readonly ItemStatus[] {
  const statuses: ItemStatus[] = [];

  if (isToolUpgrade(item)) {
    statuses.push({
      badgeClass: "upgrade-icon",
      badge: createIcon("fa-arrow-up"),
      label: translate("Upgrade"),
      description: translate("Upgrade of another tool"),
    });
  }

  if (item.group !== undefined) {
    statuses.push({
      badgeClass: "exclusive-icon",
      badge: createIcon("fa-code-branch"),
      label: translate("Mutually exclusive"),
      description: translate("Only one of these can be obtained"),
    });
  }

  if (item.missable === true) {
    statuses.push({
      badgeClass: "missable-icon",
      badge: "!",
      label: translate("Missable"),
      description: translate("Can be permanently lost"),
    });
  }

  if (outOfReach) {
    statuses.push({
      badgeClass: "out-of-reach-icon",
      badge: createIcon("fa-lock"),
      label: translate("Out of reach"),
      description: translate(
        "Cannot be reached yet with the abilities and items you have (no tricks or glitches)",
      ),
    });
  }

  const completion = COMPLETION_PERCENTS.get(item);
  if (completion !== undefined) {
    const percent = `+${formatPercent(completion.percent)}`;
    statuses.push({
      badgeClass: "card-pill completion-percent",
      badge: percent,
      label: translate("Completion {0}", percent),
      description: describeCompletion(completion.category, completion.percent),
    });
  }

  return statuses;
}
