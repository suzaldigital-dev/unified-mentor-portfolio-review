/**
 * Hand-built SVG cover artwork for the seeded portfolio projects.
 * These are generated into <uploads>/seed/ on first seed so the demo has
 * realistic, self-contained portfolio imagery with zero external dependencies.
 */

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

function svg(inner, extraDefs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800" role="img">${extraDefs ? `<defs>${extraDefs}</defs>` : ''}${inner}</svg>`;
}

const shadow = (id, opacity = 0.22, dy = 18, blur = 22, color = '#0B1B2B') =>
  `<filter id="${id}" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="${dy}" stdDeviation="${blur}" flood-color="${color}" flood-opacity="${opacity}"/></filter>`;

/* ------------------------------------------------------------------ */
/* 1. MediTrack — UI/UX case study (mobile clinic booking app)        */
/* ------------------------------------------------------------------ */
function meditrack() {
  const uiLines = [
    [838, 'Good morning,', 13, '#6E8C86', 600],
    [838, 'Asha', 26, '#0B3D38', 700],
  ];
  return svg(
    `
  <rect width="1200" height="800" fill="url(#mtBg)"/>
  <circle cx="1090" cy="110" r="220" fill="#9FD3C5" opacity="0.42"/>
  <circle cx="640" cy="760" r="270" fill="#7FC0B0" opacity="0.28"/>
  <circle cx="1060" cy="700" r="140" fill="#FFFFFF" opacity="0.38"/>

  <rect x="84" y="106" width="232" height="40" rx="20" fill="#0E6B5E" opacity="0.12"/>
  <text x="104" y="132" font-family="${SANS}" font-size="15" font-weight="700" letter-spacing="2.2" fill="#0E6B5E">UI/UX CASE STUDY</text>
  <text x="80" y="274" font-family="${SERIF}" font-size="116" font-weight="700" fill="#0B3D38" letter-spacing="-2">MediTrack</text>
  <text x="86" y="334" font-family="${SANS}" font-size="30" fill="#2C5F59">Clinic visits, without the wait.</text>
  <text x="86" y="392" font-family="${SANS}" font-size="20" fill="#497A73">A mobile-first booking flow for busy neighbourhood</text>
  <text x="86" y="420" font-family="${SANS}" font-size="20" fill="#497A73">clinics — designed around how patients actually plan care.</text>

  <g transform="translate(86,520)">
    <text x="0" y="26" font-family="${SERIF}" font-size="46" font-weight="700" fill="#0B3D38">3 steps</text>
    <text x="0" y="54" font-family="${SANS}" font-size="16" fill="#497A73">to book a visit</text>
    <line x1="176" y1="4" x2="176" y2="58" stroke="#9CC5BA" stroke-width="2"/>
    <text x="202" y="26" font-family="${SERIF}" font-size="46" font-weight="700" fill="#0B3D38">-41%</text>
    <text x="202" y="54" font-family="${SANS}" font-size="16" fill="#497A73">no-shows in pilot</text>
    <line x1="400" y1="4" x2="400" y2="58" stroke="#9CC5BA" stroke-width="2"/>
    <text x="426" y="26" font-family="${SERIF}" font-size="46" font-weight="700" fill="#0B3D38">4.6/5</text>
    <text x="426" y="54" font-family="${SANS}" font-size="16" fill="#497A73">patient rating</text>
  </g>

  <!-- Phone -->
  <rect x="790" y="92" width="306" height="648" rx="46" fill="#0B3D38" filter="url(#mtShadow)"/>
  <rect x="804" y="106" width="278" height="620" rx="34" fill="#F6FBFA"/>
  <rect x="894" y="118" width="98" height="18" rx="9" fill="#0B3D38"/>

  <text x="838" y="180" font-family="${SANS}" font-size="13" fill="#6E8C86">Good morning,</text>
  <text x="838" y="210" font-family="${SANS}" font-size="26" font-weight="700" fill="#0B3D38">Asha</text>
  <circle cx="1036" cy="188" r="20" fill="#F2B35D"/>
  <text x="1036" y="194" text-anchor="middle" font-family="${SANS}" font-size="14" font-weight="700" fill="#4A2410">A</text>

  <rect x="824" y="232" width="238" height="42" rx="21" fill="#E3F0EC"/>
  <circle cx="848" cy="253" r="6" fill="none" stroke="#6E8C86" stroke-width="2"/>
  <line x1="852" y1="257" x2="857" y2="262" stroke="#6E8C86" stroke-width="2"/>
  <text x="868" y="258" font-family="${SANS}" font-size="13" fill="#6E8C86">Search doctors, clinics</text>

  <rect x="824" y="288" width="76" height="32" rx="16" fill="#0E6B5E"/>
  <text x="862" y="309" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="700" fill="#FFFFFF">General</text>
  <rect x="908" y="288" width="66" height="32" rx="16" fill="#E3F0EC"/>
  <text x="941" y="309" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="600" fill="#2C5F59">Dental</text>
  <rect x="982" y="288" width="72" height="32" rx="16" fill="#E3F0EC"/>
  <text x="1018" y="309" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="600" fill="#2C5F59">Cardio</text>

  <!-- Doctor card 1 -->
  <rect x="824" y="340" width="238" height="108" rx="18" fill="#FFFFFF" stroke="#DCEDE8"/>
  <circle cx="856" cy="380" r="22" fill="#F2B35D"/>
  <text x="856" y="386" text-anchor="middle" font-family="${SANS}" font-size="14" font-weight="700" fill="#4A2410">MR</text>
  <text x="888" y="376" font-family="${SANS}" font-size="15" font-weight="700" fill="#0B3D38">Dr. Meera Rao</text>
  <text x="888" y="396" font-family="${SANS}" font-size="12" fill="#6E8C86">Cardiologist · 12 yrs</text>
  <text x="888" y="414" font-family="${SANS}" font-size="12" fill="#0E6B5E" font-weight="600">Next: Today, 5:30 PM</text>
  <rect x="984" y="412" width="64" height="26" rx="13" fill="#0E6B5E"/>
  <text x="1016" y="429" text-anchor="middle" font-family="${SANS}" font-size="11" font-weight="700" fill="#FFFFFF">Book</text>

  <!-- Doctor card 2 -->
  <rect x="824" y="460" width="238" height="108" rx="18" fill="#FFFFFF" stroke="#DCEDE8"/>
  <circle cx="856" cy="500" r="22" fill="#9FD3C5"/>
  <text x="856" y="506" text-anchor="middle" font-family="${SANS}" font-size="14" font-weight="700" fill="#0B3D38">AS</text>
  <text x="888" y="496" font-family="${SANS}" font-size="15" font-weight="700" fill="#0B3D38">Dr. Arjun Sen</text>
  <text x="888" y="516" font-family="${SANS}" font-size="12" fill="#6E8C86">Dermatologist · 8 yrs</text>
  <text x="888" y="534" font-family="${SANS}" font-size="12" fill="#0E6B5E" font-weight="600">Next: Tomorrow, 11:00 AM</text>
  <rect x="984" y="532" width="64" height="26" rx="13" fill="#E3F0EC"/>
  <text x="1016" y="549" text-anchor="middle" font-family="${SANS}" font-size="11" font-weight="700" fill="#0E6B5E">Book</text>

  <!-- Upcoming visit -->
  <rect x="824" y="584" width="238" height="82" rx="18" fill="#0E6B5E"/>
  <text x="844" y="612" font-family="${SANS}" font-size="12" fill="#A9D6CB">Upcoming visit</text>
  <text x="844" y="636" font-family="${SANS}" font-size="17" font-weight="700" fill="#FFFFFF">Today · 5:30 PM</text>
  <rect x="1002" y="602" width="44" height="46" rx="12" fill="#FFFFFF" opacity="0.16"/>
  <rect x="1010" y="612" width="28" height="26" rx="5" fill="none" stroke="#FFFFFF" stroke-width="2"/>
  <line x1="1010" y1="620" x2="1038" y2="620" stroke="#FFFFFF" stroke-width="2"/>
  <line x1="1018" y1="608" x2="1018" y2="614" stroke="#FFFFFF" stroke-width="2"/>
  <line x1="1030" y1="608" x2="1030" y2="614" stroke="#FFFFFF" stroke-width="2"/>

  <!-- Bottom nav -->
  <circle cx="858" cy="696" r="7" fill="#0E6B5E"/>
  <circle cx="920" cy="696" r="6" fill="#B7CFC9"/>
  <circle cx="978" cy="696" r="6" fill="#B7CFC9"/>
  <circle cx="1036" cy="696" r="6" fill="#B7CFC9"/>
  <rect x="900" y="714" width="86" height="5" rx="2.5" fill="#0B3D38" opacity="0.35"/>

  <!-- Floating confirmation chip -->
  <g filter="url(#mtChip)">
    <rect x="612" y="432" width="262" height="84" rx="22" fill="#FFFFFF"/>
    <circle cx="652" cy="474" r="22" fill="#D9F1E4"/>
    <path d="M642 474 l7 7 l13 -14" fill="none" stroke="#0E8A5F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="688" y="468" font-family="${SANS}" font-size="17" font-weight="700" fill="#0B3D38">Appointment confirmed</text>
    <text x="688" y="490" font-family="${SANS}" font-size="13" fill="#6E8C86">Dr. Meera Rao · Today, 5:30 PM</text>
  </g>
  <g filter="url(#mtChip)">
    <rect x="646" y="148" width="200" height="58" rx="18" fill="#FFFFFF"/>
    <circle cx="676" cy="177" r="13" fill="#F2B35D"/>
    <text x="698" y="174" font-family="${SANS}" font-size="12" fill="#6E8C86">Pilot clinic rating</text>
    <text x="698" y="192" font-family="${SANS}" font-size="15" font-weight="700" fill="#0B3D38">4.6 / 5.0</text>
  </g>
  `,
    `<linearGradient id="mtBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EAF7F2"/><stop offset="1" stop-color="#C4E4DA"/></linearGradient>
     ${shadow('mtShadow', 0.26, 24, 26, '#0B3D38')}
     ${shadow('mtChip', 0.16, 14, 20, '#0B3D38')}`
  );
}

/* ------------------------------------------------------------------ */
/* 2. Saffron — recipe & meal planning app                            */
/* ------------------------------------------------------------------ */
function saffron() {
  return svg(
    `
  <rect width="1200" height="800" fill="url(#sfBg)"/>
  <circle cx="1110" cy="690" r="230" fill="#F6A14B" opacity="0.28"/>
  <circle cx="590" cy="90" r="150" fill="#FFFFFF" opacity="0.4"/>
  <circle cx="1020" cy="90" r="46" fill="#E2683C" opacity="0.9"/>

  <rect x="84" y="106" width="270" height="40" rx="20" fill="#7A3B1A" opacity="0.1"/>
  <text x="104" y="132" font-family="${SANS}" font-size="15" font-weight="700" letter-spacing="2.2" fill="#7A3B1A">PRODUCT DESIGN · RECIPE APP</text>
  <text x="76" y="286" font-family="${SERIF}" font-size="124" font-weight="700" fill="#4A2410" letter-spacing="-2">Saffron</text>
  <text x="84" y="348" font-family="${SANS}" font-size="30" fill="#7A3B1A">Plan the week. Cook with what you have.</text>
  <text x="84" y="406" font-family="${SANS}" font-size="20" fill="#8A5A3B">A pantry-first meal planner that turns half-forgotten</text>
  <text x="84" y="434" font-family="${SANS}" font-size="20" fill="#8A5A3B">ingredients into weeknight dinners people look forward to.</text>

  <g transform="translate(86,520)">
    <circle cx="14" cy="14" r="13" fill="#E2683C"/>
    <text x="38" y="20" font-family="${SANS}" font-size="18" font-weight="600" fill="#4A2410">4.7 App Store rating</text>
    <circle cx="300" cy="14" r="13" fill="#5C8A66"/>
    <text x="324" y="20" font-family="${SANS}" font-size="18" font-weight="600" fill="#4A2410">31% less food waste</text>
  </g>
  <g transform="translate(86,566)">
    <circle cx="14" cy="14" r="13" fill="#E3A72F"/>
    <text x="38" y="20" font-family="${SANS}" font-size="18" font-weight="600" fill="#4A2410">12,000+ weekly meal plans</text>
  </g>

  <!-- Ingredient chips -->
  <g filter="url(#sfChip)">
    <rect x="628" y="150" width="150" height="54" rx="27" fill="#FFFFFF"/>
    <circle cx="660" cy="177" r="15" fill="#FFF1D6"/>
    <circle cx="660" cy="177" r="8" fill="#E3A72F"/>
    <text x="686" y="184" font-family="${SANS}" font-size="17" font-weight="700" fill="#4A2410">Basil</text>
  </g>
  <g filter="url(#sfChip)">
    <rect x="590" y="640" width="196" height="58" rx="29" fill="#FFFFFF"/>
    <circle cx="622" cy="669" r="15" fill="#FFE3D4"/>
    <circle cx="622" cy="669" r="8" fill="#E2683C"/>
    <text x="648" y="676" font-family="${SANS}" font-size="17" font-weight="700" fill="#4A2410">Pantry match: 3/4</text>
  </g>
  <g filter="url(#sfChip)">
    <rect x="1010" y="520" width="140" height="54" rx="27" fill="#4A2410"/>
    <text x="1080" y="554" text-anchor="middle" font-family="${SANS}" font-size="17" font-weight="700" fill="#FFE7C2">30 min</text>
  </g>

  <!-- Phone -->
  <rect x="800" y="92" width="306" height="648" rx="46" fill="#3B1E0E" filter="url(#sfShadow)"/>
  <rect x="814" y="106" width="278" height="620" rx="34" fill="#FFFDF8"/>
  <rect x="904" y="118" width="98" height="18" rx="9" fill="#3B1E0E"/>

  <text x="838" y="174" font-family="${SANS}" font-size="13" fill="#A08066">This week</text>
  <text x="838" y="204" font-family="${SERIF}" font-size="26" font-weight="700" fill="#4A2410">Tonight's picks</text>
  <circle cx="1054" cy="186" r="19" fill="#FFE7C2"/>
  <circle cx="1047" cy="186" r="2.4" fill="#7A3B1A"/><circle cx="1054" cy="186" r="2.4" fill="#7A3B1A"/><circle cx="1061" cy="186" r="2.4" fill="#7A3B1A"/>

  <rect x="830" y="228" width="246" height="196" rx="24" fill="url(#sfDish)"/>
  <circle cx="953" cy="322" r="78" fill="#FFF4E2"/>
  <circle cx="953" cy="322" r="58" fill="#D9572B"/>
  <circle cx="953" cy="322" r="40" fill="#E9773F"/>
  <path d="M930 320 q 22 -26 48 -4 q -20 16 -48 4 z" fill="#FFE7C2" opacity="0.85"/>
  <ellipse cx="932" cy="300" rx="9" ry="4" fill="#5C8A66" transform="rotate(-24 932 300)"/>
  <ellipse cx="974" cy="340" rx="9" ry="4" fill="#5C8A66" transform="rotate(20 974 340)"/>
  <circle cx="918" cy="334" r="4" fill="#F6C35B"/>
  <circle cx="966" cy="352" r="4" fill="#F6C35B"/>

  <text x="838" y="460" font-family="${SERIF}" font-size="23" font-weight="700" fill="#4A2410">Smoked Tomato Dal</text>
  <rect x="838" y="476" width="72" height="28" rx="14" fill="#FFE7C2"/>
  <text x="874" y="495" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="700" fill="#7A3B1A">30 min</text>
  <rect x="918" y="476" width="62" height="28" rx="14" fill="#E8F1E6"/>
  <text x="949" y="495" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="700" fill="#3F6A4C">Easy</text>
  <rect x="988" y="476" width="82" height="28" rx="14" fill="#FFF1D6"/>
  <text x="1029" y="495" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="700" fill="#8A5A1B">4 servings</text>

  <text x="838" y="540" font-family="${SANS}" font-size="12" font-weight="700" letter-spacing="1.4" fill="#A08066">YOU ALREADY HAVE</text>
  <circle cx="846" cy="566" r="7" fill="#5C8A66"/><path d="M842 566 l3 3 l6 -6" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
  <text x="864" y="571" font-family="${SANS}" font-size="15" fill="#4A2410">500 g cherry tomatoes</text>
  <circle cx="846" cy="598" r="7" fill="#5C8A66"/><path d="M842 598 l3 3 l6 -6" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
  <text x="864" y="603" font-family="${SANS}" font-size="15" fill="#4A2410">1 cup red lentils</text>
  <circle cx="846" cy="630" r="7" fill="none" stroke="#D9B48F" stroke-width="2"/>
  <text x="864" y="635" font-family="${SANS}" font-size="15" fill="#8A6A50">2 tbsp ghee · to add</text>

  <rect x="838" y="664" width="232" height="44" rx="22" fill="#E2683C"/>
  <text x="954" y="692" text-anchor="middle" font-family="${SANS}" font-size="15" font-weight="700" fill="#FFFFFF">Start cooking</text>
  `,
    `<linearGradient id="sfBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF7EA"/><stop offset="1" stop-color="#FFD7A2"/></linearGradient>
     <linearGradient id="sfDish" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8B05C"/><stop offset="1" stop-color="#E16A3D"/></linearGradient>
     ${shadow('sfShadow', 0.3, 24, 26, '#4A2410')}
     ${shadow('sfChip', 0.15, 12, 18, '#4A2410')}`
  );
}

/* ------------------------------------------------------------------ */
/* 3. Casa Verde — architecture courtyard housing                     */
/* ------------------------------------------------------------------ */
function casaverde() {
  return svg(
    `
  <rect width="1200" height="800" fill="url(#cvSky)"/>
  <circle cx="1006" cy="168" r="86" fill="#F2B35D" opacity="0.92"/>
  <path d="M760 170 q 16 -14 32 0 q 16 -14 32 0" fill="none" stroke="#7A6852" stroke-width="3" stroke-linecap="round"/>
  <path d="M842 128 q 13 -11 26 0 q 13 -11 26 0" fill="none" stroke="#7A6852" stroke-width="3" stroke-linecap="round"/>

  <rect x="74" y="74" width="286" height="40" rx="20" fill="#3F3327" opacity="0.1"/>
  <text x="94" y="100" font-family="${SANS}" font-size="15" font-weight="700" letter-spacing="2.2" fill="#5B4A38">ARCHITECTURE · THESIS</text>
  <text x="70" y="186" font-family="${SERIF}" font-size="76" font-weight="700" fill="#3F3327" letter-spacing="3">Casa Verde</text>
  <text x="76" y="234" font-family="${SANS}" font-size="25" fill="#6B5A47">Courtyard living for urban Pune</text>

  <!-- Distant tree line -->
  <ellipse cx="120" cy="620" rx="180" ry="46" fill="#8FA88B" opacity="0.5"/>
  <ellipse cx="760" cy="628" rx="240" ry="40" fill="#8FA88B" opacity="0.4"/>

  <!-- Ground -->
  <rect x="0" y="650" width="1200" height="150" fill="#D8C3A5"/>
  <rect x="0" y="650" width="1200" height="10" fill="#B9A182" opacity="0.55"/>

  <!-- House -->
  <g filter="url(#cvShadow)">
    <rect x="452" y="292" width="560" height="16" fill="#3F3327"/>
    <rect x="470" y="308" width="524" height="342" fill="#F7F1E7"/>
    <!-- upper floor -->
    <rect x="470" y="308" width="524" height="176" fill="#F1E7D8"/>
    <!-- slatted screen -->
    <rect x="512" y="352" width="220" height="112" fill="#C29262"/>
    <g stroke="#6B4A2F" stroke-width="3" opacity="0.7">
      <line x1="534" y1="352" x2="534" y2="464"/><line x1="556" y1="352" x2="556" y2="464"/>
      <line x1="578" y1="352" x2="578" y2="464"/><line x1="600" y1="352" x2="600" y2="464"/>
      <line x1="622" y1="352" x2="622" y2="464"/><line x1="644" y1="352" x2="644" y2="464"/>
      <line x1="666" y1="352" x2="666" y2="464"/><line x1="688" y1="352" x2="688" y2="464"/>
      <line x1="710" y1="352" x2="710" y2="464"/>
    </g>
    <!-- upper window left -->
    <rect x="760" y="366" width="150" height="86" rx="4" fill="#2F4A3E"/>
    <line x1="835" y1="366" x2="835" y2="452" stroke="#F1E7D8" stroke-width="6"/>
    <!-- terracotta volume -->
    <rect x="850" y="452" width="160" height="198" fill="#C96A45"/>
    <path d="M890 650 L890 560 Q890 512 930 512 Q970 512 970 560 L970 650 Z" fill="#2F4A3E"/>
    <path d="M902 650 L902 562 Q902 524 930 524 Q958 524 958 562 L958 650 Z" fill="#F2B35D" opacity="0.35"/>
    <!-- lower floor -->
    <rect x="470" y="484" width="380" height="166" fill="#FFFBF3"/>
    <rect x="470" y="484" width="380" height="10" fill="#DCCDB9"/>
    <!-- arches -->
    <path d="M506 650 L506 574 Q506 536 548 536 Q590 536 590 574 L590 650 Z" fill="#2F4A3E"/>
    <path d="M520 650 L520 576 Q520 548 548 548 Q576 548 576 576 L576 650 Z" fill="#F2B35D" opacity="0.3"/>
    <path d="M612 650 L612 574 Q612 536 654 536 Q696 536 696 574 L696 650 Z" fill="#2F4A3E"/>
    <rect x="626" y="556" width="56" height="94" fill="#6B4227"/>
    <circle cx="672" cy="606" r="4" fill="#F2B35D"/>
    <path d="M718 650 L718 574 Q718 536 760 536 Q802 536 802 574 L802 650 Z" fill="#2F4A3E"/>
    <path d="M732 650 L732 576 Q732 548 760 548 Q788 548 788 576 L788 650 Z" fill="#F2B35D" opacity="0.3"/>
  </g>

  <!-- planter boxes -->
  <rect x="596" y="628" width="80" height="24" fill="#B98B5E"/>
  <circle cx="614" cy="622" r="15" fill="#4F7A5A"/><circle cx="638" cy="616" r="18" fill="#5C8A66"/><circle cx="660" cy="624" r="13" fill="#3F6A4C"/>

  <!-- Tree -->
  <rect x="322" y="470" width="18" height="182" rx="6" fill="#6B4A2F"/>
  <path d="M331 520 q -40 -24 -66 -62" fill="none" stroke="#6B4A2F" stroke-width="9" stroke-linecap="round"/>
  <circle cx="338" cy="440" r="78" fill="#4F7A5A"/>
  <circle cx="282" cy="482" r="52" fill="#3F6A4C"/>
  <circle cx="396" cy="484" r="56" fill="#5C8A66"/>
  <circle cx="348" cy="392" r="44" fill="#6B9A77"/>
  <circle cx="300" cy="430" r="20" fill="#7FAE8A" opacity="0.6"/>

  <!-- stepping stones -->
  <ellipse cx="566" cy="690" rx="52" ry="10" fill="#C4AE8E"/>
  <ellipse cx="640" cy="716" rx="56" ry="11" fill="#C4AE8E"/>
  <ellipse cx="716" cy="696" rx="50" ry="10" fill="#C4AE8E"/>

  <text x="1060" y="742" text-anchor="end" font-family="${SANS}" font-size="15" fill="#6B5A47" letter-spacing="1.5">AHMEDABAD · 2025</text>
  `,
    `<linearGradient id="cvSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8EFE1"/><stop offset="1" stop-color="#E8D5BB"/></linearGradient>
     ${shadow('cvShadow', 0.18, 16, 22, '#4A3A2A')}`
  );
}

/* ------------------------------------------------------------------ */
/* 4. The Reading Room — community library retrofit                   */
/* ------------------------------------------------------------------ */
function readingroom() {
  let booksLeft = '';
  const palette = ['#E3A72F', '#C96A45', '#5C8A66', '#E8D9BF', '#3D7A8A', '#B45A3C', '#D9B48F'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const y = 320 + shelf * 88;
    for (let i = 0; i < 13; i++) {
      const w = 9 + ((i * 7 + shelf * 3) % 9);
      const h = 44 + ((i * 13 + shelf * 5) % 22);
      booksLeft += `<rect x="${84 + i * 17}" y="${y + 54 - h}" width="${w}" height="${h}" rx="2" fill="${palette[(i + shelf) % palette.length]}" opacity="0.88"/>`;
    }
  }
  let booksRight = '';
  for (let shelf = 0; shelf < 4; shelf++) {
    const y = 320 + shelf * 88;
    for (let i = 0; i < 9; i++) {
      const w = 9 + ((i * 5 + shelf * 4) % 8);
      const h = 42 + ((i * 11 + shelf * 7) % 24);
      booksRight += `<rect x="${1000 + i * 16}" y="${y + 54 - h}" width="${w}" height="${h}" rx="2" fill="${palette[(i + shelf + 3) % palette.length]}" opacity="0.85"/>`;
    }
  }
  const arch = (x) =>
    `M ${x} 600 L ${x} 290 Q ${x} 196 ${x + 78} 196 Q ${x + 156} 196 ${x + 156} 290 L ${x + 156} 600 Z`;

  return svg(
    `
  <rect width="1200" height="800" fill="url(#rrBg)"/>
  <rect x="0" y="612" width="1200" height="188" fill="#2A1A10"/>
  <rect x="0" y="612" width="1200" height="8" fill="#6B4527"/>

  <!-- warm light pools -->
  <ellipse cx="478" cy="660" rx="150" ry="34" fill="#F2B35D" opacity="0.22"/>
  <ellipse cx="678" cy="676" rx="150" ry="34" fill="#F2B35D" opacity="0.22"/>
  <ellipse cx="878" cy="660" rx="150" ry="34" fill="#F2B35D" opacity="0.22"/>

  <!-- windows -->
  <path d="${arch(400)}" fill="url(#rrGlow)"/>
  <path d="${arch(600)}" fill="url(#rrGlow)"/>
  <path d="${arch(800)}" fill="url(#rrGlow)"/>
  <g stroke="#3A2618" stroke-width="7" fill="none">
    <path d="${arch(400)}"/><path d="${arch(600)}"/><path d="${arch(800)}"/>
    <line x1="478" y1="200" x2="478" y2="600"/><line x1="678" y1="200" x2="678" y2="600"/><line x1="878" y1="200" x2="878" y2="600"/>
    <line x1="400" y1="330" x2="556" y2="330"/><line x1="600" y1="330" x2="756" y2="330"/><line x1="800" y1="330" x2="956" y2="330"/>
    <line x1="400" y1="452" x2="556" y2="452"/><line x1="600" y1="452" x2="756" y2="452"/><line x1="800" y1="452" x2="956" y2="452"/>
  </g>

  <!-- bookshelves -->
  <rect x="66" y="268" width="270" height="356" fill="#22140C"/>
  <rect x="992" y="268" width="152" height="356" fill="#22140C"/>
  ${[0, 1, 2, 3].map((s) => `<rect x="76" y="${310 + s * 88}" width="250" height="8" fill="#6B4527"/><rect x="1000" y="${310 + s * 88}" width="136" height="8" fill="#6B4527"/>`).join('')}
  ${booksLeft}
  ${booksRight}

  <!-- pendant lamps -->
  ${[478, 678, 878].map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="392" stroke="#1E130C" stroke-width="4"/><circle cx="${x}" cy="430" r="46" fill="#FFD98A" opacity="0.24"/><path d="M ${x - 27} 414 Q ${x} 388 ${x + 27} 414 L ${x + 20} 430 L ${x - 20} 430 Z" fill="#E3A72F"/><circle cx="${x}" cy="434" r="8" fill="#FFF0C2"/>`).join('')}

  <!-- tables -->
  <g>
    <rect x="404" y="644" width="190" height="14" rx="6" fill="#6B4527"/>
    <rect x="420" y="658" width="10" height="66" fill="#4B2F1B"/>
    <rect x="568" y="658" width="10" height="66" fill="#4B2F1B"/>
    <rect x="640" y="644" width="190" height="14" rx="6" fill="#6B4527"/>
    <rect x="656" y="658" width="10" height="66" fill="#4B2F1B"/>
    <rect x="804" y="658" width="10" height="66" fill="#4B2F1B"/>
    <rect x="440" y="622" width="58" height="22" rx="3" fill="#E8D9BF" transform="rotate(-4 440 622)"/>
    <rect x="446" y="616" width="50" height="8" rx="2" fill="#C96A45" transform="rotate(-4 446 616)"/>
    <rect x="712" y="626" width="64" height="18" rx="3" fill="#5C8A66"/>
    <rect x="488" y="634" width="24" height="10" rx="5" fill="#E3A72F"/>
    <rect x="756" y="634" width="24" height="10" rx="5" fill="#E3A72F"/>
  </g>

  <!-- title -->
  <rect x="66" y="70" width="220" height="38" rx="19" fill="#E3A72F" opacity="0.18"/>
  <text x="86" y="95" font-family="${SANS}" font-size="14" font-weight="700" letter-spacing="2.2" fill="#F2C36B">ADAPTIVE REUSE</text>
  <text x="64" y="176" font-family="${SERIF}" font-size="64" font-weight="700" fill="#F8EAD3">The Reading Room</text>
  <text x="68" y="216" font-family="${SANS}" font-size="22" fill="#D9B98A">A sunlit community library inside a 1960s warehouse.</text>
  <text x="1136" y="752" text-anchor="end" font-family="${SANS}" font-size="15" fill="#B99C7A" letter-spacing="1.5">ADAPTIVE REUSE · 2024</text>
  `,
    `<linearGradient id="rrBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#25170F"/><stop offset="1" stop-color="#4A3020"/></linearGradient>
     <linearGradient id="rrGlow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE1A6"/><stop offset="1" stop-color="#E9A852"/></linearGradient>
     <radialGradient id="rrVignette" cx="0.5" cy="0.4" r="0.8"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></radialGradient>`
  );
}

/* ------------------------------------------------------------------ */
/* 5. Kalakari — brand identity for a handloom collective             */
/* ------------------------------------------------------------------ */
function kalakari() {
  return svg(
    `
  <rect width="1200" height="800" fill="url(#kkBg)"/>
  <rect x="792" y="0" width="408" height="800" fill="url(#kkPattern)"/>
  <rect x="792" y="0" width="12" height="800" fill="#E3A72F"/>
  <rect x="804" y="0" width="6" height="800" fill="#E2683C"/>

  <rect x="76" y="80" width="250" height="40" rx="20" fill="none" stroke="#F6E7CE" stroke-opacity="0.4" stroke-width="1.5"/>
  <text x="96" y="106" font-family="${SANS}" font-size="14" font-weight="700" letter-spacing="2.4" fill="#F6E7CE">BRAND IDENTITY · 2025</text>

  <text x="68" y="318" font-family="${SERIF}" font-size="142" font-weight="700" fill="#F6E7CE" letter-spacing="-2">kalakari</text>
  <text x="78" y="378" font-family="${SANS}" font-size="30" fill="#E3A72F">A new voice for handloom.</text>
  <text x="78" y="436" font-family="${SANS}" font-size="20" fill="#BFC3E3">Identity, packaging and market story for a 40-woman</text>
  <text x="78" y="464" font-family="${SANS}" font-size="20" fill="#BFC3E3">weaving collective in Kutch, ready for city shelves.</text>

  <!-- swatches -->
  <circle cx="92" cy="558" r="18" fill="#F6E7CE"/>
  <circle cx="138" cy="558" r="18" fill="#E3A72F"/>
  <circle cx="184" cy="558" r="18" fill="#E2683C"/>
  <circle cx="230" cy="558" r="18" fill="#2F8F83"/>
  <circle cx="276" cy="558" r="18" fill="#8E9BE8"/>
  <text x="312" y="564" font-family="${SANS}" font-size="15" fill="#BFC3E3">Palette drawn from natural dyes</text>

  <!-- business card 1 -->
  <g transform="rotate(-5 250 660)" filter="url(#kkShadow)">
    <rect x="88" y="600" width="310" height="176" rx="14" fill="#F6E7CE"/>
    <path d="M124 646 l22 22 l-22 22 l-22 -22 z" fill="#E3A72F"/>
    <path d="M124 654 l14 14 l-14 14 l-14 -14 z" fill="#E2683C"/>
    <text x="160" y="680" font-family="${SERIF}" font-size="38" font-weight="700" fill="#1E2A5A">kalakari</text>
    <text x="114" y="726" font-family="${SANS}" font-size="14" fill="#5A5F86">Handloom collective · Kutch</text>
    <text x="114" y="750" font-family="${SANS}" font-size="13" fill="#8A8FB0">hello@kalakari.coop</text>
  </g>

  <!-- business card 2 -->
  <g transform="rotate(6 560 650)" filter="url(#kkShadow)">
    <rect x="404" y="576" width="270" height="158" rx="14" fill="#E3A72F"/>
    <path d="M446 618 l24 24 l-24 24 l-24 -24 z" fill="#1E2A5A"/>
    <path d="M446 626 l16 16 l-16 16 l-16 -16 z" fill="#F6E7CE"/>
    <text x="484" y="654" font-family="${SERIF}" font-size="34" font-weight="700" fill="#1E2A5A">kalakari</text>
    <rect x="424" y="690" width="140" height="7" rx="3.5" fill="#1E2A5A" opacity="0.7"/>
    <rect x="424" y="706" width="96" height="7" rx="3.5" fill="#1E2A5A" opacity="0.45"/>
  </g>
  <text x="76" y="760" font-family="${SANS}" font-size="15" fill="#8E9BE8" letter-spacing="1.4">LOOM TIE-DYE · LOGOTYPE · PACKAGING</text>
  `,
    `<linearGradient id="kkBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#232F66"/><stop offset="1" stop-color="#121A3D"/></linearGradient>
     <pattern id="kkPattern" width="86" height="86" patternUnits="userSpaceOnUse">
       <rect width="86" height="86" fill="#16204A"/>
       <path d="M43 9 L77 43 L43 77 L9 43 Z" fill="none" stroke="#E3A72F" stroke-width="5"/>
       <path d="M43 26 L60 43 L43 60 L26 43 Z" fill="#E2683C"/>
       <circle cx="9" cy="9" r="4.5" fill="#F6E7CE"/>
       <circle cx="77" cy="9" r="4.5" fill="#2F8F83"/>
       <circle cx="9" cy="77" r="4.5" fill="#2F8F83"/>
       <circle cx="77" cy="77" r="4.5" fill="#F6E7CE"/>
     </pattern>
     ${shadow('kkShadow', 0.3, 14, 16, '#050814')}`
  );
}

/* ------------------------------------------------------------------ */
/* 6. Paper Planes Quarterly — editorial design                       */
/* ------------------------------------------------------------------ */
function paperplanes() {
  const colLines = [];
  for (let col = 0; col < 3; col++) {
    for (let i = 0; i < 7; i++) {
      const w = col === 2 && i === 6 ? 70 : 108;
      colLines.push(
        `<rect x="${36 + col * 128}" y="${30 + i * 20}" width="${w}" height="7" rx="3.5" fill="#B9AC97" opacity="${i === 0 ? 0.95 : 0.62}"/>`
      );
    }
  }
  return svg(
    `
  <rect width="1200" height="800" fill="#F1EADF"/>
  <circle cx="90" cy="740" r="240" fill="#E4D8C6" opacity="0.7"/>
  <circle cx="1140" cy="70" r="170" fill="#E7DCCB" opacity="0.8"/>

  <text x="72" y="86" font-family="${SANS}" font-size="15" font-weight="700" letter-spacing="2.4" fill="#7A6A58">EDITORIAL DESIGN · ART DIRECTION</text>
  <text x="72" y="128" font-family="${SANS}" font-size="21" fill="#8A7A66">A quarterly print magazine on slow design and everyday craft.</text>

  <!-- issue badge -->
  <g filter="url(#ppShadow)">
    <circle cx="1074" cy="164" r="76" fill="#14213D"/>
    <text x="1074" y="158" text-anchor="middle" font-family="${SERIF}" font-size="34" font-weight="700" fill="#F8EFE2">07</text>
    <text x="1074" y="184" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="700" letter-spacing="2.2" fill="#E3A72F">ISSUE</text>
    <text x="1074" y="204" text-anchor="middle" font-family="${SANS}" font-size="12" fill="#C9C2B4">Spring 2025</text>
  </g>

  <!-- magazine spread -->
  <g transform="translate(596 438) rotate(-3)" filter="url(#ppShadow)">
    <rect x="-456" y="-286" width="912" height="572" rx="6" fill="#DCCFBB" transform="rotate(3)"/>
    <rect x="-440" y="-280" width="440" height="560" fill="#D9572B"/>
    <rect x="0" y="-280" width="440" height="560" fill="#FBF6EC"/>
    <line x1="0" y1="-280" x2="0" y2="280" stroke="#CDBFA7" stroke-width="2"/>

    <!-- left page -->
    <text x="-404" y="-116" font-family="${SERIF}" font-size="146" font-weight="700" fill="#F8EFE2" letter-spacing="2">PAPER</text>
    <circle cx="-166" cy="56" r="100" fill="#F2B35D"/>
    <circle cx="-166" cy="56" r="68" fill="#E3A72F" opacity="0.55"/>
    <path d="M-404 128 Q -344 100 -284 128 T -164 128 T -44 128" fill="none" stroke="#14213D" stroke-width="7" stroke-linecap="round"/>
    <path d="M-404 160 Q -344 132 -284 160 T -164 160 T -44 160" fill="none" stroke="#14213D" stroke-width="7" stroke-linecap="round" opacity="0.65"/>
    <text x="-404" y="220" font-family="${SANS}" font-size="18" fill="#F8EFE2">Inside the studios keeping craft alive</text>
    <text x="-404" y="246" font-family="${SANS}" font-size="14" fill="#F2C4A8">46 makers · 9 cities · 1 slow question</text>

    <!-- right page -->
    <text x="30" y="-126" font-family="${SERIF}" font-size="118" font-weight="700" fill="#14213D" letter-spacing="1">PLANES</text>
    <text x="36" y="-72" font-family="${SANS}" font-size="13" font-weight="700" letter-spacing="2" fill="#D9572B">THE MAKING ISSUE</text>
    ${colLines.join('')}
    <circle cx="300" cy="170" r="78" fill="#2E5EAA"/>
    <path d="M300 92 A 78 78 0 0 1 378 170 L300 170 Z" fill="#E3A72F"/>
    <path d="M240 214 L330 214 L285 268 Z" fill="#D9572B"/>
    <rect x="36" y="238" width="132" height="6" rx="3" fill="#14213D"/>
    <text x="404" y="262" text-anchor="end" font-family="${SERIF}" font-size="16" fill="#7A6A58">34</text>
  </g>

  <text x="72" y="756" font-family="${SERIF}" font-size="24" fill="#3E3428">Paper Planes Quarterly</text>
  <text x="72" y="778" font-family="${SANS}" font-size="14" fill="#8A7A66">Masthead, grid system and art direction · 2024–25</text>
  `,
    `${shadow('ppShadow', 0.24, 22, 26, '#3E3428')}`
  );
}

/* ------------------------------------------------------------------ */
/* 7. FinLit — gamified financial literacy for teens                  */
/* ------------------------------------------------------------------ */
function finlit() {
  const coin = (x, y, r, symbol = '₹') => `
    <g filter="url(#flCoin)">
      <circle cx="${x}" cy="${y}" r="${r}" fill="#FFC83D"/>
      <circle cx="${x}" cy="${y}" r="${r - 6}" fill="none" stroke="#E3A72F" stroke-width="3"/>
      <text x="${x}" y="${y + r * 0.32}" text-anchor="middle" font-family="${SANS}" font-size="${r * 0.95}" font-weight="800" fill="#A96A08">${symbol}</text>
    </g>`;
  return svg(
    `
  <rect width="1200" height="800" fill="url(#flBg)"/>
  <circle cx="640" cy="120" r="190" fill="#FFFFFF" opacity="0.07"/>
  <circle cx="1130" cy="720" r="250" fill="#FFFFFF" opacity="0.06"/>
  <circle cx="80" cy="690" r="140" fill="#FFFFFF" opacity="0.05"/>
  ${coin(1084, 112, 40)}
  ${coin(652, 128, 28)}
  ${coin(600, 610, 34)}
  ${coin(118, 690, 30)}
  ${coin(1108, 690, 24, '+')}

  <rect x="78" y="96" width="322" height="40" rx="20" fill="#FFFFFF" opacity="0.14"/>
  <text x="98" y="122" font-family="${SANS}" font-size="15" font-weight="700" letter-spacing="2.2" fill="#FFFFFF">UI/UX · FINANCIAL LITERACY</text>
  <text x="72" y="284" font-family="${SANS}" font-size="128" font-weight="800" fill="#FFFFFF" letter-spacing="-3">FinLit</text>
  <text x="80" y="344" font-family="${SANS}" font-size="30" fill="#E9E4FF">Money makes sense when it feels like a game.</text>
  <text x="80" y="402" font-family="${SANS}" font-size="20" fill="#CFC7FF">A six-week learning journey that helps teenagers budget,</text>
  <text x="80" y="430" font-family="${SANS}" font-size="20" fill="#CFC7FF">save and spot scams — one streak at a time.</text>

  <g transform="translate(80,512)">
    <text x="0" y="24" font-family="${SANS}" font-size="40" font-weight="800" fill="#FFFFFF">72%</text>
    <text x="0" y="52" font-family="${SANS}" font-size="16" fill="#CFC7FF">finish their first budget</text>
    <line x1="212" y1="0" x2="212" y2="56" stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="2"/>
    <text x="238" y="24" font-family="${SANS}" font-size="40" font-weight="800" fill="#FFFFFF">6 wks</text>
    <text x="238" y="52" font-family="${SANS}" font-size="16" fill="#CFC7FF">pilot with 3 schools</text>
  </g>

  <!-- floating chips -->
  <g filter="url(#flShadow)" transform="rotate(-4 700 430)">
    <rect x="586" y="404" width="236" height="72" rx="20" fill="#FFFFFF"/>
    <circle cx="622" cy="440" r="22" fill="#FFF1CC"/>
    <path d="M622 426 q 8 10 0 20 q -8 -10 0 -20 z" fill="#F2A51A"/>
    <text x="656" y="436" font-family="${SANS}" font-size="16" font-weight="700" fill="#1E1B4B">12-day saving streak</text>
    <text x="656" y="456" font-family="${SANS}" font-size="13" fill="#6B6A8F">Keep going, Riya!</text>
  </g>
  <g filter="url(#flShadow)" transform="rotate(3 700 190)">
    <rect x="606" y="150" width="206" height="62" rx="18" fill="#FFFFFF"/>
    <circle cx="640" cy="181" r="18" fill="#E6E1FF"/>
    <path d="M640 168 l4 8 l9 1 l-7 6 l2 9 l-8 -4 l-8 4 l2 -9 l-7 -6 l9 -1 z" fill="#6B4BE8"/>
    <text x="668" y="178" font-family="${SANS}" font-size="14" font-weight="700" fill="#1E1B4B">Level up!</text>
    <text x="668" y="196" font-family="${SANS}" font-size="12" fill="#6B6A8F">+50 XP for saving</text>
  </g>

  <!-- Phone -->
  <rect x="790" y="84" width="312" height="652" rx="48" fill="#15123A" filter="url(#flShadow)"/>
  <rect x="804" y="98" width="284" height="624" rx="36" fill="#F6F6FF"/>
  <rect x="896" y="110" width="100" height="18" rx="9" fill="#15123A"/>

  <text x="830" y="170" font-family="${SANS}" font-size="14" fill="#7B7A9E">Good morning,</text>
  <text x="830" y="198" font-family="${SANS}" font-size="25" font-weight="800" fill="#1E1B4B">Riya</text>
  <rect x="984" y="160" width="88" height="34" rx="17" fill="#FFF1CC"/>
  <circle cx="1004" cy="177" r="9" fill="#FFC83D"/><text x="1004" y="181" text-anchor="middle" font-family="${SANS}" font-size="11" font-weight="800" fill="#A96A08">₹</text>
  <text x="1020" y="182" font-family="${SANS}" font-size="14" font-weight="800" fill="#7A4C08">120</text>

  <!-- balance card -->
  <rect x="824" y="214" width="244" height="128" rx="24" fill="url(#flCard)"/>
  <text x="846" y="246" font-family="${SANS}" font-size="13" fill="#DDD7FF">Pocket money left</text>
  <text x="846" y="290" font-family="${SANS}" font-size="40" font-weight="800" fill="#FFFFFF">₹ 2,450</text>
  <rect x="846" y="306" width="132" height="22" rx="11" fill="#FFFFFF" opacity="0.18"/>
  <text x="858" y="322" font-family="${SANS}" font-size="11" font-weight="600" fill="#FFFFFF">+ ₹300 this week</text>
  <circle cx="1030" cy="252" r="24" fill="#FFFFFF" opacity="0.16"/>
  <path d="M1030 240 l4 8 l9 1 l-7 6 l2 9 l-8 -4 l-8 4 l2 -9 l-7 -6 l9 -1 z" fill="#FFC83D"/>

  <!-- progress -->
  <text x="830" y="378" font-family="${SANS}" font-size="14" font-weight="700" fill="#1E1B4B">Budgeting</text>
  <text x="1062" y="378" text-anchor="end" font-family="${SANS}" font-size="14" font-weight="700" fill="#5B4BE8">72%</text>
  <rect x="830" y="388" width="232" height="10" rx="5" fill="#E4E2F5"/>
  <rect x="830" y="388" width="167" height="10" rx="5" fill="#5B4BE8"/>

  <text x="830" y="428" font-family="${SANS}" font-size="14" font-weight="700" fill="#1E1B4B">Saving goal · Headphones</text>
  <text x="1062" y="428" text-anchor="end" font-family="${SANS}" font-size="14" font-weight="700" fill="#0E8A6B">58%</text>
  <rect x="830" y="438" width="232" height="10" rx="5" fill="#E4E2F5"/>
  <rect x="830" y="438" width="135" height="10" rx="5" fill="#2BB48C"/>

  <!-- quiz card -->
  <rect x="824" y="472" width="244" height="164" rx="22" fill="#FFFFFF" stroke="#E4E2F5"/>
  <text x="846" y="502" font-family="${SANS}" font-size="12" font-weight="700" letter-spacing="1.2" fill="#8B89AD">DAILY QUIZ · +20 XP</text>
  <text x="846" y="528" font-family="${SANS}" font-size="16" font-weight="700" fill="#1E1B4B">Which one is a need?</text>
  <rect x="844" y="546" width="204" height="36" rx="18" fill="#E7F8F1" stroke="#2BB48C" stroke-width="2"/>
  <text x="864" y="569" font-family="${SANS}" font-size="14" font-weight="600" fill="#116A54">Bus pass</text>
  <circle cx="1030" cy="564" r="10" fill="#2BB48C"/>
  <path d="M1025 564 l4 4 l7 -7" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
  <rect x="844" y="590" width="204" height="34" rx="17" fill="#F4F3FB"/>
  <text x="864" y="612" font-family="${SANS}" font-size="14" fill="#5B5A7E">New sneakers</text>

  <rect x="900" y="704" width="92" height="5" rx="2.5" fill="#1E1B4B" opacity="0.3"/>
  `,
    `<linearGradient id="flBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#453BE3"/><stop offset="1" stop-color="#7C5BE8"/></linearGradient>
     <linearGradient id="flCard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5B4BE8"/><stop offset="1" stop-color="#9B7BFA"/></linearGradient>
     ${shadow('flShadow', 0.3, 20, 22, '#120E3A')}
     ${shadow('flCoin', 0.22, 8, 10, '#1E1B4B')}`
  );
}

/* ------------------------------------------------------------------ */
/* 8. RailYatri — station ticketing redesign                          */
/* ------------------------------------------------------------------ */
function railyatri() {
  const qr = [];
  const pattern = [
    '111011101', '100010001', '101110101', '101000100', '101110101', '100010001', '111011101',
  ];
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 9; c++) {
      if (pattern[r][c] === '1') {
        qr.push(`<rect x="${942 + c * 10}" y="${410 + r * 10}" width="8" height="8" fill="#13294B"/>`);
      }
    }
  }
  return svg(
    `
  <rect width="1200" height="800" fill="#F5F0E6"/>
  <path d="M0 612 L360 612 L360 800 L0 800 Z" fill="#13294B"/>
  <path d="M0 640 L300 640" stroke="#F5F0E6" stroke-width="4" opacity="0.5"/>
  <path d="M0 700 L300 700" stroke="#F5F0E6" stroke-width="4" opacity="0.5"/>
  ${Array.from({ length: 7 }, (_, i) => `<rect x="${30 + i * 44}" y="646" width="12" height="48" fill="#F5F0E6" opacity="0.35"/>`).join('')}

  <rect x="78" y="86" width="316" height="40" rx="20" fill="#13294B" opacity="0.08"/>
  <text x="98" y="112" font-family="${SANS}" font-size="15" font-weight="700" letter-spacing="2.2" fill="#13294B">PRODUCT REDESIGN · 2025</text>
  <text x="72" y="276" font-family="${SANS}" font-size="116" font-weight="800" fill="#13294B" letter-spacing="-3">RailYatri</text>
  <text x="80" y="334" font-family="${SANS}" font-size="31" fill="#C8452D">A calmer station experience.</text>
  <text x="80" y="390" font-family="${SANS}" font-size="20" fill="#49566B">Redesigning ticket discovery, platform changes and PNR</text>
  <text x="80" y="418" font-family="${SANS}" font-size="20" fill="#49566B">status for the 18 million people who travel by rail daily.</text>

  <g transform="translate(80,458)">
    <circle cx="16" cy="16" r="16" fill="#C8452D"/>
    <text x="46" y="22" font-family="${SANS}" font-size="18" font-weight="600" fill="#13294B">Ticket in 2 taps</text>
    <circle cx="264" cy="16" r="16" fill="#F2B35D"/>
    <text x="294" y="22" font-family="${SANS}" font-size="18" font-weight="600" fill="#13294B">28% fewer missed trains</text>
  </g>
  <g transform="translate(80,504)">
    <circle cx="16" cy="16" r="16" fill="#2F8F83"/>
    <text x="46" y="22" font-family="${SANS}" font-size="18" font-weight="600" fill="#13294B">Offline-ready PNR &amp; platform alerts</text>
  </g>

  <!-- floating chips -->
  <g filter="url(#ryShadow)" transform="rotate(-5 700 180)">
    <rect x="596" y="138" width="248" height="76" rx="20" fill="#FFFFFF"/>
    <circle cx="634" cy="176" r="22" fill="#E4F4EF"/>
    <path d="M623 176 l8 8 l14 -15" fill="none" stroke="#1D8A72" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="670" y="170" font-family="${SANS}" font-size="16" font-weight="700" fill="#13294B">On time · Platform 5</text>
    <text x="670" y="192" font-family="${SANS}" font-size="13" fill="#68758A">Updated 2 minutes ago</text>
  </g>
  <g filter="url(#ryShadow)" transform="rotate(3 700 590)">
    <rect x="606" y="560" width="218" height="66" rx="18" fill="#13294B"/>
    <circle cx="640" cy="593" r="17" fill="#F2B35D"/>
    <path d="M633 593 h14 M640 586 v14" stroke="#13294B" stroke-width="3" stroke-linecap="round"/>
    <text x="668" y="589" font-family="${SANS}" font-size="14" font-weight="700" fill="#FFFFFF">PNR saved offline</text>
    <text x="668" y="607" font-family="${SANS}" font-size="12" fill="#B9C3D6">Works in tunnels too</text>
  </g>

  <!-- Phone -->
  <rect x="798" y="92" width="308" height="648" rx="48" fill="#13294B" filter="url(#ryShadow)"/>
  <rect x="812" y="106" width="280" height="620" rx="36" fill="#FCFBF7"/>
  <rect x="904" y="118" width="98" height="18" rx="9" fill="#13294B"/>

  <text x="836" y="168" font-family="${SANS}" font-size="13" fill="#7B8799">Your next journey</text>
  <text x="836" y="198" font-family="${SANS}" font-size="25" font-weight="800" fill="#13294B">Pune → Mumbai</text>
  <rect x="1008" y="174" width="64" height="28" rx="14" fill="#FDECE8"/>
  <text x="1040" y="193" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="700" fill="#C8452D">Today</text>

  <!-- ticket card -->
  <rect x="828" y="222" width="248" height="140" rx="20" fill="#13294B"/>
  <rect x="828" y="222" width="12" height="140" rx="6" fill="#C8452D"/>
  <text x="860" y="252" font-family="${SANS}" font-size="12" font-weight="700" letter-spacing="1.6" fill="#F2B35D">SHATABDI EXP · 12007</text>
  <text x="860" y="288" font-family="${SANS}" font-size="22" font-weight="800" fill="#FFFFFF">PUNE → CSMT</text>
  <text x="860" y="316" font-family="${SANS}" font-size="14" fill="#B9C3D6">07:15 · Coach C2 · Seat 34</text>
  <line x1="860" y1="332" x2="1044" y2="332" stroke="#FFFFFF" stroke-opacity="0.2" stroke-dasharray="6 6"/>
  <text x="860" y="350" font-family="${SANS}" font-size="12" fill="#9FD8CC">Platform 5 · 3 min walk from Gate 2</text>

  <!-- QR + status -->
  <rect x="932" y="400" width="112" height="112" rx="10" fill="#FFFFFF" stroke="#DCE1E8"/>
  ${qr.join('')}
  <text x="836" y="406" font-family="${SANS}" font-size="12" font-weight="700" letter-spacing="1.2" fill="#7B8799">BOARDING PASS</text>
  <text x="836" y="432" font-family="${SANS}" font-size="16" font-weight="700" fill="#13294B">Coach C2</text>
  <text x="836" y="454" font-family="${SANS}" font-size="14" fill="#68758A">Window seat</text>
  <text x="836" y="476" font-family="${SANS}" font-size="14" fill="#68758A">Chart prepared</text>
  <rect x="836" y="492" width="78" height="24" rx="12" fill="#E4F4EF"/>
  <text x="875" y="508" text-anchor="middle" font-family="${SANS}" font-size="11" font-weight="700" fill="#1D8A72">On time</text>

  <!-- timeline -->
  <line x1="848" y1="556" x2="848" y2="650" stroke="#D5DCE5" stroke-width="3"/>
  <circle cx="848" cy="560" r="8" fill="#2F8F83"/>
  <text x="870" y="556" font-family="${SANS}" font-size="14" font-weight="700" fill="#13294B">Pune Jn</text>
  <text x="870" y="572" font-family="${SANS}" font-size="12" fill="#7B8799">Departs 07:15 · Platform 5</text>
  <circle cx="848" cy="602" r="8" fill="#F2B35D"/>
  <text x="870" y="598" font-family="${SANS}" font-size="14" font-weight="700" fill="#13294B">Lonavala</text>
  <text x="870" y="614" font-family="${SANS}" font-size="12" fill="#7B8799">Arrives 08:20 · 2 min halt</text>
  <circle cx="848" cy="648" r="8" fill="none" stroke="#C8452D" stroke-width="3"/>
  <text x="870" y="644" font-family="${SANS}" font-size="14" font-weight="700" fill="#13294B">CSMT</text>
  <text x="870" y="660" font-family="${SANS}" font-size="12" fill="#7B8799">Arrives 10:35</text>

  <rect x="836" y="684" width="232" height="30" rx="15" fill="#13294B"/>
  <text x="952" y="704" text-anchor="middle" font-family="${SANS}" font-size="13" font-weight="700" fill="#FFFFFF">Add to wallet</text>
  `,
    `${shadow('ryShadow', 0.26, 22, 24, '#0B1B33')}`
  );
}

module.exports = {
  meditrack,
  saffron,
  casaverde,
  readingroom,
  kalakari,
  paperplanes,
  finlit,
  railyatri,
};
