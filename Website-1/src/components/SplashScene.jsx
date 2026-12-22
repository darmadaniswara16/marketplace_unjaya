// Ilustrasi splash bergaya 3D: dua mahasiswa UNJAYA bertransaksi di atas podium.
const G = ({ id, stops, r }) => r
  ? <radialGradient id={id} cx=".36" cy=".28" r=".85">{stops.map((c, i) => <stop key={c} offset={i / (stops.length - 1)} stopColor={c} />)}</radialGradient>
  : <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">{stops.map((c, i) => <stop key={c} offset={i / (stops.length - 1)} stopColor={c} />)}</linearGradient>;

const Legs = ({ pants }) => [-24, 4].map((x) => (
  <g key={x}>
    <rect x={x} y="-68" width="20" height="62" rx="9" fill={`url(#${pants})`} />
    <path d={`M${x - 3} 2 Q${x - 4} -13 ${x + 9} -14 Q${x + 27} -13 ${x + 27} -2 Q${x + 27} 3 ${x + 21} 3 L${x + 1} 3 Z`} fill="url(#s3Shoe)" />
    <path d={`M${x - 2} 1 H${x + 25}`} stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
  </g>
));

const Arm = ({ d, sleeve, hx, hy }) => (
  <>
    <path d={d} stroke={`url(#${sleeve})`} strokeWidth="17" strokeLinecap="round" fill="none" />
    <circle cx={hx} cy={hy} r="9.5" fill="url(#s3Skin)" />
  </>
);

const Torso = ({ fill }) => (
  <>
    <path d="M-33 -122 Q-30 -136 -13 -138 L13 -138 Q30 -136 33 -122 L30 -62 Q0 -52 -30 -62 Z" fill={`url(#${fill})`} />
    <path d="M-27 -124 Q-22 -133 -12 -134 L-15 -66 Q-23 -67 -26 -70 Z" fill="#fff" opacity=".18" />
    <path d="M0 -132 V-60" stroke="#00000026" strokeWidth="2" />
    <circle cx="17" cy="-108" r="7" fill="#f4c64f" />
    <path d="M13 -108 l3 3 5-6" stroke="#0b3d2e" strokeWidth="2.2" fill="none" strokeLinecap="round" />
  </>
);

const Face = ({ glasses }) => (
  <>
    <ellipse cx="0" cy="-174" rx="37" ry="36" fill="url(#s3Skin)" />
    {[-14, 14].map((x) => (
      <g key={x}>
        <g className="lp-s3-eye">
          <ellipse cx={x} cy="-172" rx="8" ry="10" fill="#fff" />
          <circle cx={x + 1} cy="-171" r="6.2" fill="url(#s3Iris)" />
          <circle cx={x + 1.5} cy="-171" r="3" fill="#160d09" />
          <circle cx={x - 1} cy="-175" r="2.4" fill="#fff" />
        </g>
        <path d={`M${x - 8} -187 Q${x} -192 ${x + 8} -187`} stroke="#33231c" strokeWidth="3" fill="none" strokeLinecap="round" />
        <ellipse cx={x * 1.7} cy="-159" rx="7" ry="4.5" fill="#ff7f7f" opacity=".32" />
      </g>
    ))}
    <path d="M-2 -163 Q0 -159 3 -163" stroke="#c98058" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <path d="M-11 -154 Q0 -139 11 -154 Q0 -149 -11 -154 Z" fill="#8c2f3c" />
    <path d="M-8 -152.5 Q0 -149 8 -152.5 L7 -150.5 Q0 -147 -7 -150.5 Z" fill="#fff" />
    {glasses && (
      <g stroke="#1c2b4a" strokeWidth="2.6" fill="#bfe3ff" fillOpacity=".14">
        <rect x="-27" y="-184" width="25" height="23" rx="10" />
        <rect x="3" y="-184" width="25" height="23" rx="10" />
        <path d="M-2 -175 Q0 -178 3 -175" fill="none" />
      </g>
    )}
  </>
);

// Lambaian tangan (SMIL), berporos di bahu
const Wave = ({ x, y, children }) => (
  <g>
    <animateTransform attributeName="transform" type="rotate" values={`0 ${x} ${y};-13 ${x} ${y};9 ${x} ${y};0 ${x} ${y}`} dur="1.1s" repeatCount="indefinite" />
    {children}
  </g>
);

const Shadow = () => <ellipse cy="6" rx="48" ry="9" fill="#065f46" opacity=".22" filter="url(#s3Blur)" />;

// Mahasiswa berkaus hijau: tos dengan teman sambil membawa buku
const MahasiswaKiri = () => (
  <>
    <Shadow />
    <rect x="-47" y="-132" width="30" height="62" rx="14" fill="url(#s3Gold)" />
    <Legs pants="s3Navy" />
    <Torso fill="s3Jade" />
    <rect x="-9" y="-148" width="18" height="18" rx="7" fill="#d99666" />
    <Face />
    <path d="M-39 -172 Q-50 -210 -20 -217 Q-12 -235 14 -228 Q46 -224 40 -176 Q34 -192 24 -198 Q14 -185 -12 -188 Q-30 -190 -39 -172 Z" fill="url(#s3Hair)" />
    <path d="M-16 -215 Q4 -227 22 -219" stroke="#fff" strokeWidth="4" fill="none" opacity=".25" strokeLinecap="round" />
    <Arm d="M-27 -120 Q-48 -96 -34 -80" sleeve="s3Jade" hx="-32" hy="-78" />
    <g transform="rotate(-10 -30 -82)">
      <rect x="-46" y="-102" width="30" height="38" rx="4" fill="url(#s3Royal)" />
      <rect x="-20" y="-99" width="3" height="32" fill="#fff" />
      <circle cx="-32" cy="-83" r="6" fill="#f4c64f" />
    </g>
    <Arm d="M27 -120 Q58 -108 60 -140" sleeve="s3Jade" hx="62" hy="-147" />
  </>
);

// Mahasiswa berkacamata dan bertopi: tos sambil melambaikan tangan
const MahasiswaKanan = () => (
  <>
    <Shadow />
    <rect x="17" y="-132" width="30" height="62" rx="14" fill="url(#s3Gold)" />
    <Legs pants="s3Slate" />
    <Torso fill="s3Royal" />
    <rect x="-9" y="-148" width="18" height="18" rx="7" fill="#d99666" />
    <Face glasses />
    <path d="M-38 -180 Q-40 -188 -34 -192 L34 -192 Q40 -188 38 -180 Q30 -192 0 -192 Q-30 -192 -38 -180 Z" fill="url(#s3Hair)" />
    <path d="M-37 -188 Q-38 -226 0 -227 Q38 -226 37 -188 Q0 -200 -37 -188 Z" fill="url(#s3Jade)" />
    <path d="M10 -196 Q52 -201 56 -188 Q34 -184 12 -189 Z" fill="#065f46" />
    <circle cx="0" cy="-226" r="4" fill="#f4c64f" />
    <Wave x={-27} y={-118}>
      <Arm d="M-27 -118 Q-60 -110 -60 -148" sleeve="s3Royal" hx="-60" hy="-156" />
    </Wave>
    <Arm d="M27 -120 Q58 -108 60 -140" sleeve="s3Royal" hx="62" hy="-147" />
  </>
);

const Say = ({ x, y, delay, text, tail }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="lp-s3-float" style={{ animationDelay: delay }}>
      <path d={tail} fill="#fff" />
      <rect x="-33" y="-17" width="66" height="34" rx="17" fill="#fff" stroke="#a7f3d0" strokeWidth="2" />
      <text y="6" textAnchor="middle" fontSize="16" fontWeight="800" fill="#065f46" fontFamily="Nunito, Poppins, sans-serif">{text}</text>
    </g>
  </g>
);

export default function SplashScene() {
  return (
    <svg className="lp-splash-scene" viewBox="0 0 480 270" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <filter id="s3Blur" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="4" /></filter>
        <G r id="s3Skin" stops={['#ffe6cc', '#f5bf91', '#d4905f']} />
        <G r id="s3Iris" stops={['#b57a45', '#3a2216']} />
        <G r id="s3Hijab" stops={['#ffffff', '#e3efff', '#9fbcea']} />
        <G r id="s3Hair" stops={['#6a4a3b', '#2b1c17', '#140c0a']} />
        <G id="s3Jade" stops={['#34d399', '#059669', '#065f46']} />
        <G id="s3Royal" stops={['#60a5fa', '#2563eb', '#1e3a8a']} />
        <G id="s3Navy" stops={['#3b5b92', '#172a52']} />
        <G id="s3Slate" stops={['#64748b', '#273449']} />
        <G r id="s3Gold" stops={['#ffe9a8', '#f4c64f', '#b8861f']} />
        <G r id="s3Metal" stops={['#ffffff', '#cbd5e1', '#8393ab']} />
        <G r id="s3Shoe" stops={['#ffffff', '#e2e8f0', '#94a3b8']} />
        <G r id="s3Leaf" stops={['#bbf7d0', '#4ade80', '#15803d']} />
      </defs>

      <path d="M-700 215 Q-100 150 150 200 T640 190 T1200 200 V300 H-700 Z" fill="#bbf0d0" />
      <g opacity=".85">
        <rect x="178" y="158" width="124" height="62" rx="4" fill="#fff" />
        <path d="M168 160 L240 126 L312 160 Z" fill="#bfdbfe" />
        {[190, 212, 256, 278].map((x) => <rect key={x} x={x} y="170" width="12" height="20" rx="3" fill="#93c5fd" />)}
        <rect x="230" y="178" width="20" height="42" rx="9" fill="#60a5fa" />
      </g>
      {[48, 432].map((x) => (
        <g key={x}>
          <rect x={x - 4} y="180" width="8" height="55" rx="3" fill="#a16207" />
          <circle cx={x} cy="163" r="29" fill="url(#s3Leaf)" />
          <circle cx={x - 19} cy="182" r="17" fill="url(#s3Leaf)" />
          <circle cx={x + 19} cy="182" r="17" fill="url(#s3Leaf)" />
        </g>
      ))}
      <path d="M-700 232 Q-80 205 180 228 T700 222 T1200 226 V300 H-700 Z" fill="#6ee7a8" />
      <path d="M-700 252 Q0 235 240 250 T1200 248 V300 H-700 Z" fill="#34c77b" />

      <g transform="translate(177 255) scale(.92)"><g className="lp-s3-in-l"><g className="lp-s3-breathe"><MahasiswaKiri /></g></g></g>
      <g transform="translate(303 255) scale(.92)"><g className="lp-s3-in-r"><g className="lp-s3-breathe"><MahasiswaKanan /></g></g></g>

      <g transform="translate(240 116)">
        <g className="lp-s3-spark">
          {[-150, -110, -70, -30].map((r) => <path key={r} d="M15 0 H27" transform={`rotate(${r})`} stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" />)}
        </g>
      </g>

      <Say x={94} y={66} delay=".2s" text="Halo!" tail="M14 12 L36 30 L28 6 Z" />
      <Say x={388} y={54} delay=".9s" text="Deal!" tail="M-14 12 L-36 30 L-28 6 Z" />
    </svg>
  );
}
