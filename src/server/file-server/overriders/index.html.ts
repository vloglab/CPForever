import { getMediaFile } from "@server/game-data/files";
import { SettingsManager } from "@server/settings";
import { GameData } from "@server/timelines/game-data";

function injectRuffleIntoHtml(html: string, ip: string, loginPort: number, worldPort: number) {
  const socketProxy = JSON.stringify([
    {
      host: ip,
      port: loginPort,
      proxyUrl: `ws://${ip}:${loginPort}`,
    },
    {
      host: ip,
      port: worldPort,
      proxyUrl: `ws://${ip}:${worldPort}`,
    },
  ]);

  const injectedScript = `
    <script>
      window.RufflePlayer = window.RufflePlayer || {};
      window.RufflePlayer.config = {
        ...window.RufflePlayer.config,
        socketProxy: ${socketProxy}
      };
    </script>
  `;

  return html.replace('</head>', `${injectedScript}</head>`);
}

function injectOptionsButton(html: string) {
  const button = `
    <style>
      #waddle-forever-options-button {
        position: fixed;
        right: 14px;
        bottom: 14px;
        z-index: 2147483647;
        padding: 7px 14px;
        border: 2px solid #003366;
        border-radius: 8px;
        background: #ffcc00;
        color: #003366;
        box-shadow: 0 2px 0 #003366;
        font: bold 14px Arial, sans-serif;
        cursor: pointer;
      }
      #waddle-forever-options-button:hover {
        background: #ffe066;
      }
    </style>
    <button id="waddle-forever-options-button" type="button" aria-label="Options">Options</button>
    <script>
      document.getElementById('waddle-forever-options-button').addEventListener('click', () => {
        window.clubPenguin.openSettings();
      });
    </script>
  `;

  return html.replace(/<\/body>/i, `${button}</body>`);
}

export async function overrideIndexHtml(d: GameData, s: SettingsManager, b: Buffer | string): Promise<Buffer | string> {
  let newFileRef: string | null = null;

  if (s.settings.minified_website && !d.isVanillaEngine()) {
    if (d.getAs3()) {
      newFileRef = 'websites:minified/minified-classic-as3.html';
    } else if (d.isPreCpip()) {
      newFileRef = 'websites:minified/minified-precpip.html';
    } else if (d.useCompositePaths()) {
      newFileRef = 'websites:minified/minified-early-cpip.html'
    } else {
      newFileRef = 'websites:minified/minified-cpip.html'
    }
  }

  if (newFileRef !== null) {
    b = await getMediaFile(newFileRef);
  }

  if (typeof b !== 'string') {
    b = b.toString();
  }

  return injectOptionsButton(injectRuffleIntoHtml(b, s.targetIP, s.loginPort, s.worldPort));
}
