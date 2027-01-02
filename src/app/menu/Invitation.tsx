"use client";
import { useState, useRef, useEffect } from "react";
import { MailOpen, Download, Share2 } from "lucide-react";
import { menu } from "@/data/menu";
import s from "./invite.module.css";
function paint(
  canvas: HTMLCanvasElement,
  name: string,
  drink: string,
  message: string,
) {
  const ctx = canvas.getContext("2d")!;
  const green = "#163e35",
    paper = "#fff1d9",
    orange = "#c95225";
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = "#b9956b";
  ctx.lineWidth = 2;
  ctx.strokeRect(35, 35, 1010, 1280);
  function text(
    value: string,
    y: number,
    size: number,
    color = green,
    font = "'Times New Roman',serif",
  ) {
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.font = "bold " + size + "px " + font;
    ctx.fillText(value, 540, y, 915);
  }
  text("T Ừ   Đ Ế N     /     H À   N Ộ I", 125, 28, green, "Arial");
  text(name ? "Gửi " + name + "," : "Hẹn nhau một chút,", 267, 81, orange);
  text(message, 352, 42);
  function ellipse(x: number, y: number, w: number, h: number, fill: string) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(92, 420, 896, 538, 42);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 420, 0, 958);
  sky.addColorStop(0, "#f4aa65");
  sky.addColorStop(1, "#f8dcc0");
  ctx.fillStyle = sky;
  ctx.fillRect(92, 420, 896, 538);
  ellipse(748, 592, 108, 108, "#ffebac");
  for (const [i, c] of ["#cf6d41", "#648574", green].entries()) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(80, 520 + i * 80);
    ctx.bezierCurveTo(
      425,
      495 + i * 130,
      510,
      840 + i * 30,
      1020,
      555 + i * 60,
    );
    ctx.lineTo(1020, 970);
    ctx.lineTo(80, 970);
    ctx.fill();
  }
  function cup(x: number, y: number, c: string, d: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(d, d);
    ellipse(0, 145, 180, 31, "#0d2825");
    ellipse(0, 130, 174, 32, c);
    ellipse(124, 34, 56, 50, c);
    ellipse(124, 34, 32, 26, green);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-132, 0);
    ctx.bezierCurveTo(-132, 174, 132, 174, 132, 0);
    ctx.fill();
    ellipse(0, 0, 132, 42, c);
    ellipse(0, 0, 114, 31, "#542818");
    ellipse(-6, -3, 93, 22, "#a44e28");
    ctx.fillStyle = paper;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.bezierCurveTo(-94, -15, -22, -25, 0, -9);
    ctx.bezierCurveTo(27, -25, 88, -14, 0, 14);
    ctx.fill();
    ctx.strokeStyle = paper;
    ctx.lineCap = "round";
    ctx.lineWidth = 7;
    for (const shift of [-24, 20]) {
      ctx.beginPath();
      ctx.moveTo(shift, -64);
      ctx.bezierCurveTo(shift + 32, -102, shift - 36, -114, shift, -154);
      ctx.stroke();
    }
    ctx.restore();
  }
  cup(716, 702, "#f28a59", 0.81);
  cup(387, 757, paper, 1.06);
  ctx.restore();
  text("Mình gọi " + drink + " nhé?", 1052, 50);
  text("219 Tô Hiệu  ·  Nghĩa Đô  ·  Hà Nội", 1150, 34, green, "Arial");
  text("tudencafe.com/menu", 1246, 32, orange, "Arial");
}
const lines = [
  "Hôm nào mình ngồi thêm một chút nhé?",
  "Cà phê cuối tuần, mình kể nhau nghe.",
  "Chiều nay, dành nhau một giờ nhé?",
  "Có chuyện vui, muốn kể bạn đầu tiên.",
];
export function Invitation() {
  const [strong, setStrong] = useState(3),
    [sweet, setSweet] = useState(2),
    [offset, pick] = useState(0),
    [name, setName] = useState(""),
    [message, choose] = useState(lines[0]),
    [notice, say] = useState("");
  const details = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function open() {
      if (location.hash === "#hen" && details.current) {
        details.current.open = true;
        details.current.scrollIntoView();
      }
    }
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  const canvas = useRef<HTMLCanvasElement>(null);
  const score = (m: (typeof menu)[number]) =>
    Math.abs(m.strength - strong) + Math.abs(m.sweetness - sweet);
  const sorted = [...menu].sort((a, b) => score(a) - score(b));
  const options = sorted.filter((x) => score(x) <= score(sorted[0]) + 1);
  const drink = options[offset % options.length];
  useEffect(() => {
    if (canvas.current) paint(canvas.current, name.trim(), drink.name, message);
  }, [name, drink, message]);
  function download() {
    const a = document.createElement("a");
    a.href = canvas.current!.toDataURL("image/png");
    a.download = "hen-o-tu-den.png";
    a.click();
  }
  async function share() {
    say("");
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.current!.toBlob(resolve),
      );
      if (blob) {
        const files = [
          new File([blob], "hen-o-tu-den.png", { type: "image/png" }),
        ];
        if (navigator.canShare?.({ files })) {
          await navigator.share({ files });
          return;
        }
      }
      download();
      say(
        "Thiết bị chưa hỗ trợ chia sẻ ảnh trực tiếp. Bạn có thể gửi ảnh vừa tải.",
      );
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError"))
        say("Hãy dùng nút Tải thiệp để lưu ảnh.");
    }
  }
  return (
    <details ref={details} className={s.invite} id="hen">
      <summary>
        <MailOpen size={29} />
        <span>
          Hẹn một ly ở Từ Đến<small>Chọn gu cà phê · Làm thiệp mời bạn</small>
        </span>
      </summary>
      <div className={s.inside}>
        <div>
          {(
            [
              ["Độ đậm", strong, setStrong, ["Nhẹ", "Vừa", "Đậm"], [2, 3, 5]],
              ["Vị ngọt", sweet, setSweet, ["Ít", "Vừa", "Ngọt"], [1, 2, 4]],
            ] as const
          ).map(([label, value, update, labels, values]) => (
            <div key={label} role="group" aria-label={label}>
              <b>{label}</b>
              <div className={s.row}>
                {labels.map((v, i) => (
                  <button
                    key={v}
                    aria-pressed={value === values[i]}
                    onClick={() => {
                      update(values[i]);
                      pick(0);
                    }}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className={s.choice} aria-live="polite">
            <strong>
              {drink.name} · {drink.price.toLocaleString("vi-VN")} đ
            </strong>
            <p>{drink.description}</p>
            {options.length > 1 && (
              <button onClick={() => pick(offset + 1)}>Thử món khác ↻</button>
            )}
          </div>
          <label>
            Gửi ai?
            <input
              maxLength={26}
              placeholder="Tên người bạn muốn mời"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Lời hẹn
            <select value={message} onChange={(e) => choose(e.target.value)}>
              {lines.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <p>
            Tên chỉ dùng để vẽ thiệp trên máy bạn. Thiệp không đặt bàn hay gọi
            món.
          </p>
        </div>
        <div>
          <canvas
            ref={canvas}
            width={1080}
            height={1350}
            role="img"
            aria-label={"Thiệp mời " + name + " uống " + drink.name}
          />
          <div className={s.row}>
            <button onClick={download}>
              <Download size={16} />
              Tải thiệp
            </button>
            <button onClick={share}>
              <Share2 size={16} />
              Chia sẻ
            </button>
          </div>
          <p role="status">{notice}</p>
        </div>
      </div>
    </details>
  );
}
