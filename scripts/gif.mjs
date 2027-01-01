// Records what moves in the header of a card into screenshots/<name>.gif (needs ffmpeg). The animations are paused and
// stepped frame by frame, so a GIF lasts exactly its period whatever the machine's speed.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const FPS = 15;

const ffmpeg = (...args) => execFileSync("ffmpeg", ["-loglevel", "error", ...args], { encoding: "utf8" });
const frames = (file) => ffmpeg("-i", file, "-pix_fmt", "rgba", "-f", "framemd5", "-");

export async function recordGif(page, tag, out, period) {
  const dir = mkdtempSync(join(tmpdir(), "gif-"));
  const clip = await page.locator(`${tag} header`).boundingBox();
  const count = Math.round((period * FPS) / 1000);
  for (let i = 0; i < count; i++) {
    await page.evaluate(
      ({ tag, at, period }) => {
        for (const anim of document.querySelector(tag).shadowRoot.getAnimations()) {
          anim.pause();
          // A loop is caught in full swing, past its delay; what plays once starts with the GIF.
          anim.currentTime = anim.effect.getTiming().iterations === Infinity ? 2 * period + at : at;
        }
      },
      { tag, at: (i * 1000) / FPS, period },
    );
    await page.screenshot({ path: join(dir, `f${String(i).padStart(3, "0")}.png`), clip, animations: "allow" });
  }
  const gif = join(dir, "out.gif");
  const palette = "split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4";
  ffmpeg("-y", "-framerate", String(FPS), "-i", join(dir, "f%03d.png"), "-vf", palette, "-fflags", "+bitexact", "-flags", "+bitexact", "-loop", "0", gif);
  if (!existsSync(out) || frames(out) !== frames(gif)) copyFileSync(gif, out);
  rmSync(dir, { recursive: true });
}
