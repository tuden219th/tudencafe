import {
  Cloud,
  Gamepad2,
  Music,
  Play,
  ArrowLeftRight,
  Monitor,
  Smartphone,
  Camera,
  Sparkles,
  Coffee,
  Cpu,
} from "lucide-react";
import s from "./tech.module.css";

export function Art({ art }: { art: string }) {
  return (
    <div aria-hidden className={s.art + " " + s[art]}>
      {art === "voice" ? (
        <>
          <div className={s.phone}>
            <div className={s.orb} />
          </div>
          <div className={s.bubble}>Siri ơi…</div>
          <div className={s.wave}>
            {Array.from({ length: 45 }, (_, i) => (
              <i
                key={i}
                style={{
                  height:
                    10 +
                    Math.round(
                      Math.sin(i * 0.28) ** 2 * (i > 10 && i < 35 ? 85 : 38),
                    ) +
                    "%",
                }}
              />
            ))}
          </div>
        </>
      ) : art === "photos" ? (
        <>
          <div className={s.print} />
          <div className={s.print}>
            <Camera />
            2026
          </div>
        </>
      ) : art === "layers" ? (
        <>
          <div className={s.layer} />
          <div className={s.layer} />
          <div className={s.layer}>
            <Coffee />
          </div>
          <Sparkles />
        </>
      ) : art === "cloud" ? (
        <>
          <Cloud />
          <div className={s.media}>
            <Play />
            <Gamepad2 />
            <Music />
          </div>
        </>
      ) : art === "desktop" ? (
        <>
          <Monitor />
          <Smartphone />
        </>
      ) : art === "share" ? (
        <>
          <Smartphone />
          <ArrowLeftRight />
          <Smartphone />
        </>
      ) : (
        <Cpu />
      )}
    </div>
  );
}
