import { GameData } from "@server/timelines/game-data";
import { SettingsManager } from "@server/settings";

export async function overrideGameStrings(_d: GameData, _s: SettingsManager, binary: Buffer | string): Promise<Buffer | string> {
  const json = JSON.parse(typeof binary === 'string' ? binary : binary.toString()) as { lang?: unknown };
  if (!Array.isArray(json.lang)) {
    return binary;
  }

  const manageAccount = json.lang.find((entry: unknown): entry is [string, string] =>
    Array.isArray(entry) && entry[0] === 'Manage Account' && typeof entry[1] === 'string'
  );
  if (manageAccount !== undefined) {
    manageAccount[1] = 'Options';
  }

  return JSON.stringify(json);
}
