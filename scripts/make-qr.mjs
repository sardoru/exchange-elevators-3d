import QRCode from "qrcode";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(new URL("..", import.meta.url).pathname);
const targets = [
  { name: "anatomy", url: "https://www.keytree-am.com/assets/elevator-anatomy" },
  { name: "film", url: "https://www.keytree-am.com/hyperframes/elevators" },
];

for (const t of targets) {
  const svg = await QRCode.toString(t.url, {
    type: "svg",
    margin: 1,
    color: { dark: "#f2f1ec", light: "#00000000" },
    errorCorrectionLevel: "M",
  });
  writeFileSync(join(ROOT, "assets", "qr", `${t.name}.svg`), svg);
  console.log(`QR wrote assets/qr/${t.name}.svg -> ${t.url}`);
}
