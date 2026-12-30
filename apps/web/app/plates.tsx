// A stack of machined plates seen from the end of the bar.
export function Plates() {
  return (
    <svg className="plates" viewBox="0 0 560 560" aria-hidden="true">
      <defs>
        <linearGradient id="edge" x2="0" y2="1">
          <stop stopColor="#90f6d3" />
          <stop offset=".14" stopColor="#397a70" />
          <stop offset=".42" stopColor="#122c2c" />
          <stop offset=".72" stopColor="#204c49" />
          <stop offset=".91" stopColor="#0b191d" />
          <stop offset="1" stopColor="#5aa38e" />
        </linearGradient>
        <linearGradient id="face" x2=".8" y2="1">
          <stop stopColor="#bcffe2" />
          <stop offset=".47" stopColor="#68d8af" />
          <stop offset="1" stopColor="#318b77" />
        </linearGradient>
        <linearGradient id="steel" x2="0" y2="1">
          <stop stopColor="#3e5359" />
          <stop offset=".2" stopColor="#f3ffff" />
          <stop offset=".37" stopColor="#819795" />
          <stop offset=".55" stopColor="#202d32" />
          <stop offset=".9" stopColor="#758a8d" />
          <stop offset="1" stopColor="#152024" />
        </linearGradient>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M0 40V0H40" fill="none" stroke="#70e1b5" opacity=".2" />
        </pattern>
        <path id="ring" d="M-127 0a127 127 0 1 1 254 0a127 127 0 1 1-254 0" />
      </defs>
      <rect x="2" y="2" width="556" height="556" rx="24" fill="url(#grid)" />
      <g fill="none" stroke="#70e1b5" opacity=".35">
        <circle cx="280" cy="280" r="257" strokeDasharray="2 8" />
        <path d="M15 280h530M280 15v530" strokeDasharray="5 8" />
        <path d="M10 36V10h26M524 10h26v26M10 524v26h26M524 550h26v-26" />
      </g>
      <g transform="translate(271 276) rotate(-29)">
        <path d="M-270 -26H0v52h-270Z" fill="url(#steel)" />
        {[-118, -56, 6].map((x) => (
          <g key={x} transform={`translate(${x} 0)`} stroke="#0b1b1a" strokeWidth="3">
            <path d="M0-197a148 197 0 0 0 0 394h44a148 197 0 0 0 0-394Z" fill="url(#edge)" />
            <ellipse cx="44" rx="148" ry="197" fill="url(#face)" />
            <ellipse cx="44" rx="140" ry="187" fill="#162f2d" />
          </g>
        ))}
        <g transform="translate(50 0) scale(.75 1)">
          <circle r="185" fill="url(#face)" />
          <circle r="169" stroke="#183e34" strokeWidth="3" fill="none" />
          <circle r="163" stroke="#eafff9" opacity=".5" fill="none" />
          <circle r="105" fill="url(#edge)" stroke="#baffea" strokeWidth="2" />
          <circle cx="4" r="95" fill="url(#face)" />
          <circle r="56" fill="#162f2d" />
          <text fontSize="33" fontWeight="900" letterSpacing="5" fill="#133a32">
            <textPath href="#ring" startOffset="25%" textAnchor="middle">
              20 KG
            </textPath>
          </text>
          <text transform="rotate(180)" fontSize="33" fontWeight="900" letterSpacing="5" fill="#133a32">
            <textPath href="#ring" startOffset="25%" textAnchor="middle">
              20 KG
            </textPath>
          </text>
          <path d="M-151 0h31m240 0h31" stroke="#173a33" strokeWidth="9" />
        </g>
        <path d="M50-39a28 39 0 0 0 0 78h162v-78Z" fill="url(#steel)" />
        {[64, 70, 76, 177, 183, 189].map((x) => (
          <path key={x} d={`M${x} -39a28 39 0 0 0 0 78`} stroke="#132526" opacity=".7" fill="none" />
        ))}
        <ellipse cx="212" rx="29" ry="39" fill="#aac4c5" stroke="#d5eeed" strokeWidth="2" />
        <ellipse cx="214" rx="23" ry="31" fill="#192329" />
        <ellipse cx="214" rx="14" ry="19" fill="#101418" stroke="#556869" />
      </g>
    </svg>
  );
}
