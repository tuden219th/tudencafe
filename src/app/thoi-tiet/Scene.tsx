import s from "./sky.module.css";
export default function Scene({
  night,
  rain,
  overcast,
  hanoi,
}: {
  night: boolean;
  rain: boolean;
  overcast: boolean;
  hanoi: boolean;
}) {
  const ink = night ? "#173649" : rain ? "#335765" : "#366962";
  const glow = night ? "#fff1c5" : "#fff4c9";
  return (
    <svg
      className={s.scene}
      viewBox="0 0 760 360"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor={night ? "#243858" : rain ? "#7699a8" : "#85c9ce"} />
          <stop
            offset=".72"
            stopColor={night ? "#b1919f" : rain ? "#ccd6d4" : "#ffe1ad"}
          />
        </linearGradient>
        <linearGradient id="lake" x2="0" y2="1">
          <stop stopColor={night ? "#867e96" : rain ? "#9ebbc2" : "#acd1c5"} />
          <stop
            offset="1"
            stopColor={night ? "#31546b" : rain ? "#628995" : "#549a95"}
          />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor={glow} stopOpacity=".62" />
          <stop offset="1" stopColor={glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <path fill="url(#sky)" d="M0 0H760V360H0z" />
      {!rain && !overcast && (
        <>
          <circle cx="525" cy="105" r="130" fill="url(#halo)" />
          <circle cx="525" cy="105" r={night ? 31 : 46} fill={glow} />
        </>
      )}
      {night &&
        !overcast &&
        !rain &&
        Array.from({ length: 44 }, (_, i) => (
          <circle
            key={i}
            cx={120 + ((i * 139) % 640)}
            cy={(i * 51) % 142}
            r={i % 3 === 0 ? 1.2 : 0.65}
            fill="#fff4cf"
            opacity=".75"
          />
        ))}
      <g
        fill="white"
        opacity={rain || overcast ? 0.46 : 0.24}
        className={s.cloud}
      >
        <path d="M225 107q15-13 58-12 21-30 47-16 45-46 84 10 37-2 59 18zM540 144q19-13 43-12 27-37 57-13 30-9 43 10 24 0 47 15z" />
      </g>
      <path
        d="M0 193Q132 80 269 180T495 176Q555 143 611 177T760 144V268H0"
        fill={ink}
        opacity=".22"
      />
      <path
        d="M0 198Q105 148 201 203T399 192T600 211Q690 142 760 195V280H0"
        fill={ink}
        opacity=".42"
      />
      {Array.from({ length: 66 }, (_, i) => (
        <rect
          key={i}
          x={i * 12}
          y={226 - ((i * 19) % 31)}
          width={14}
          height={55}
          fill={ink}
          opacity=".45"
        />
      ))}
      <path
        fill={ink}
        opacity=".8"
        d="M0 229Q134 203 300 228T600 223T760 207V250H0"
      />
      <path fill="url(#lake)" d="M0 237H760V360H0z" />
      {Array.from({ length: 56 }, (_, i) => (
        <rect
          key={i}
          x={(i * 193) % 765}
          y={239 + ((i * 17) % 119)}
          rx="1"
          width={8 + ((i * 19) % 60)}
          height="1.4"
          fill={glow}
          opacity=".33"
        />
      ))}
      {!rain &&
        !overcast &&
        Array.from({ length: 18 }, (_, i) => (
          <rect
            key={i}
            x={485 + ((i * 37) % 48)}
            y={242 + i * 4}
            rx="2"
            width={20 + ((i * 17) % 45)}
            height="2"
            fill={glow}
            opacity=".42"
          />
        ))}
      {hanoi ? (
        <g transform="translate(565 164)" fill={ink}>
          <ellipse cx="51" cy="111" rx="104" ry="7" />
          <path d="M-8 108V98H4V67H14V40H29V19H72V40H86V67H97V98H110V108Z" />
          <path d="M18 20Q39 19 51 1Q64 19 82 20ZM1 37Q50 49 100 37L88 47H13ZM-9 63Q50 76 110 63L98 74H4Z" />
          <path
            stroke={ink}
            strokeWidth="3"
            d="M51 10V-7M18 27V45M82 27V45M5 52V68M96 52V68"
          />
          <g fill="#ffdc9e">
            {[15, 43, 71].map((x) => (
              <path
                key={x}
                transform={"translate(" + x + " 0)"}
                d="M0 97V86a7 7 0 0 1 14 0V97Z"
              />
            ))}
            {[22, 45, 68].map((x) => (
              <rect key={x} x={x} y="51" width="10" height="13" rx="4" />
            ))}
            <circle cx="51" cy="30" r="6" />
          </g>
          <path opacity=".22" d="M-4 121H107L75 147H23Z" />
        </g>
      ) : (
        <g fill={ink}>
          <path d="M500 268Q555 280 626 262L600 282H521Z" />
          <path stroke={ink} strokeWidth="3" d="M561 272V143" />
          <path
            fill={glow}
            opacity=".83"
            d="M555 151L505 260L555 248ZM568 168V253L610 258Z"
          />
        </g>
      )}
      <path fill={ink} d="M760 269Q697 292 690 318Q632 315 557 360H760Z" />
      <g stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M765 20q-70 6-115 74M741 26q-20 24-20 84M377 147q9-3 16 6q3-10 14-11M412 128q6 0 11 5q4-6 10-6" />
      </g>
      {Array.from({ length: 30 }, (_, i) => (
        <ellipse
          key={i}
          cx={652 + ((i * 41) % 118)}
          cy={82 - ((i * 41) % 118) * 0.62 + ((i * 19) % 43) - 20}
          rx={13 + (i % 9)}
          ry={9 + (i % 6)}
          fill={ink}
          opacity=".77"
        />
      ))}
      {rain && (
        <g stroke="white" opacity=".33">
          {Array.from({ length: 100 }, (_, i) => (
            <path
              key={i}
              d={"M" + ((i * 127) % 760) + " " + ((i * 43) % 333) + "l-5 14"}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
