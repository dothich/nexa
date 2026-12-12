// ==================== DUOLINGO-STYLE ANIMATED SVG GREEN OWL MASCOT ====================
window.DuoMascot = {
  render(mood = 'idle', size = 110, accessories = []) {
    const acc = new Set(accessories || []);
    const animCls =
      mood === 'jump' ? 'mascot-jump' :
      mood === 'shock' || mood === 'panic' ? 'mascot-shock' :
      mood === 'rage' ? 'mascot-rage' :
      mood === 'melting' ? 'mascot-melt' :
      mood === 'happy' || mood === 'cool' || mood === 'king' ? 'mascot-happy' : 'mascot-idle';

    // Body color shifts slightly in rage / melting
    const bodyFill = mood === 'rage' ? '#EA580C' : '#58CC02';
    const wingFill = mood === 'rage' ? '#C2410C' : '#46A302';
    const bellyFill = mood === 'rage' ? '#FB923C' : '#89E219';
    const maskFill = mood === 'rage' ? '#FDBA74' : '#89E219';

    // Eye shapes by mood
    let eyesSvg = '';
    if (mood === 'happy' || mood === 'jump' || mood === 'king') {
      eyesSvg = `
        <path d="M35 55 Q43 45 51 55" fill="none" stroke="#1F2937" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M69 55 Q77 45 85 55" fill="none" stroke="#1F2937" stroke-width="4.5" stroke-linecap="round"/>
      `;
    } else if (mood === 'shock' || mood === 'panic') {
      eyesSvg = `
        <circle cx="43" cy="54" r="4.8" fill="#1F2937"/>
        <circle cx="77" cy="54" r="4.8" fill="#1F2937"/>
        <circle cx="44.8" cy="52.2" r="1.8" fill="#FFFFFF"/>
        <circle cx="78.8" cy="52.2" r="1.8" fill="#FFFFFF"/>
        <path d="M32 39 Q43 34 52 40" fill="none" stroke="#1F2937" stroke-width="3" stroke-linecap="round"/>
        <path d="M88 39 Q77 34 68 40" fill="none" stroke="#1F2937" stroke-width="3" stroke-linecap="round"/>
      `;
    } else if (mood === 'sassy') {
      eyesSvg = `
        <circle cx="48" cy="56" r="6" fill="#1F2937"/>
        <circle cx="82" cy="56" r="6" fill="#1F2937"/>
        <circle cx="50" cy="54" r="2" fill="#FFFFFF"/>
        <circle cx="84" cy="54" r="2" fill="#FFFFFF"/>
        <path d="M28 48 L58 51" stroke="${bodyFill}" stroke-width="9" stroke-linecap="round"/>
        <path d="M62 51 L92 48" stroke="${bodyFill}" stroke-width="9" stroke-linecap="round"/>
        <path d="M30 48 L56 51" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M64 51 L90 48" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>
      `;
    } else if (mood === 'guilt') {
      eyesSvg = `
        <circle cx="43" cy="55" r="10.5" fill="#1F2937"/>
        <circle cx="77" cy="55" r="10.5" fill="#1F2937"/>
        <circle cx="39" cy="51" r="4.2" fill="#FFFFFF"/>
        <circle cx="73" cy="51" r="4.2" fill="#FFFFFF"/>
        <circle cx="47" cy="59" r="2.2" fill="#FFFFFF"/>
        <circle cx="81" cy="59" r="2.2" fill="#FFFFFF"/>
        <ellipse cx="43" cy="65" rx="6" ry="2.2" fill="#38BDF8" opacity="0.85"/>
        <ellipse cx="77" cy="65" rx="6" ry="2.2" fill="#38BDF8" opacity="0.85"/>
        <path d="M31 44 L51 39" stroke="#1F2937" stroke-width="3" stroke-linecap="round"/>
        <path d="M89 44 L69 39" stroke="#1F2937" stroke-width="3" stroke-linecap="round"/>
      `;
    } else if (mood === 'melting') {
      eyesSvg = `
        <ellipse cx="43" cy="59" rx="7.5" ry="9" fill="#1F2937"/>
        <ellipse cx="77" cy="62" rx="7.5" ry="9" fill="#1F2937"/>
        <circle cx="45" cy="56" r="2.6" fill="#FFFFFF"/>
        <circle cx="79" cy="59" r="2.6" fill="#FFFFFF"/>
        <path d="M32 49 Q43 53 53 49" fill="none" stroke="#1F2937" stroke-width="3" stroke-linecap="round"/>
        <path d="M67 52 Q77 56 88 52" fill="none" stroke="#1F2937" stroke-width="3" stroke-linecap="round"/>
      `;
    } else if (mood === 'rage') {
      eyesSvg = `
        <path d="M36 60 Q43 38 50 60 Q43 54 36 60 Z" fill="#FF4B4B"/>
        <path d="M39 59 Q43 45 47 59 Z" fill="#FFC800"/>
        <path d="M70 60 Q77 38 84 60 Q77 54 70 60 Z" fill="#FF4B4B"/>
        <path d="M73 59 Q77 45 81 59 Z" fill="#FFC800"/>
        <path d="M29 41 L55 50" stroke="#7C2D12" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M91 41 L65 50" stroke="#7C2D12" stroke-width="4.5" stroke-linecap="round"/>
      `;
    } else if (mood === 'morning') {
      eyesSvg = `
        <circle cx="43" cy="56" r="7" fill="#1F2937"/>
        <circle cx="77" cy="56" r="7" fill="#1F2937"/>
        <circle cx="45" cy="54" r="2.4" fill="#FFFFFF"/>
        <circle cx="79" cy="54" r="2.4" fill="#FFFFFF"/>
        <path d="M29 50 Q43 54 57 50" stroke="${bodyFill}" stroke-width="8" stroke-linecap="round"/>
        <path d="M63 50 Q77 54 91 50" stroke="${bodyFill}" stroke-width="8" stroke-linecap="round"/>
      `;
    } else if (mood === 'sleep') {
      eyesSvg = `
        <path d="M35 56 Q43 62 51 56" fill="none" stroke="#1F2937" stroke-width="4" stroke-linecap="round"/>
        <path d="M69 56 Q77 62 85 56" fill="none" stroke="#1F2937" stroke-width="4" stroke-linecap="round"/>
        <text x="92" y="34" font-size="14" font-weight="900" fill="#1CB0F6">Z</text>
        <text x="102" y="23" font-size="11" font-weight="900" fill="#1CB0F6">z</text>
      `;
    } else {
      eyesSvg = `
        <circle cx="43" cy="54" r="8.5" fill="#1F2937"/>
        <circle cx="77" cy="54" r="8.5" fill="#1F2937"/>
        <circle cx="46" cy="51" r="3" fill="#FFFFFF"/>
        <circle cx="80" cy="51" r="3" fill="#FFFFFF"/>
      `;
    }

    // Mood-specific extra props & effects
    const rageAuraSvg = mood === 'rage' ? `
      <path d="M18 55 Q8 26 30 22 Q38 4 56 16 Q68 2 78 18 Q100 10 98 36 Q114 48 102 74 Z" fill="#FF4B4B" opacity="0.32"/>
      <path d="M26 42 Q22 14 42 20 Q56 4 68 18 Q84 8 88 30 Q100 38 92 56 Z" fill="#FFC800" opacity="0.42"/>
      <circle cx="11" cy="36" r="6" fill="#FFFFFF" opacity="0.9"/>
      <circle cx="18" cy="32" r="4.5" fill="#FFFFFF" opacity="0.85"/>
      <circle cx="109" cy="36" r="6" fill="#FFFFFF" opacity="0.9"/>
      <circle cx="102" cy="32" r="4.5" fill="#FFFFFF" opacity="0.85"/>
    ` : '';

    const meltPuddleSvg = mood === 'melting' ? `
      <ellipse cx="60" cy="109" rx="48" ry="9" fill="#58CC02"/>
      <path d="M24 94 Q28 112 36 106 Q46 116 58 106 Q72 116 84 106 Q92 112 96 94 Z" fill="#58CC02"/>
      <ellipse cx="44" cy="110" rx="12" ry="3.2" fill="#89E219" opacity="0.7"/>
    ` : '';

    const panicPropsSvg = mood === 'panic' ? `
      <path d="M14 42 Q10 50 14 53 Q18 50 14 42 Z" fill="#38BDF8"/>
      <path d="M106 38 Q102 46 106 49 Q110 46 106 38 Z" fill="#38BDF8"/>
      <path d="M19 64 Q16 70 19 72 Q22 70 19 64 Z" fill="#38BDF8"/>
      <path d="M60 76 Q71 86 67 98 Q60 104 53 98 Q49 86 60 76 Z" fill="#FF9600"/>
      <path d="M60 84 Q66 91 63 97 Q60 100 57 97 Q54 91 60 84 Z" fill="#FFC800"/>
    ` : '';

    const rageClockSvg = mood === 'rage' ? `
      <g transform="translate(86,74)">
        <circle cx="14" cy="14" r="13" fill="#FF4B4B" stroke="#991B1B" stroke-width="2"/>
        <circle cx="14" cy="14" r="9.5" fill="#FFFFFF"/>
        <line x1="14" y1="14" x2="14" y2="8" stroke="#1F2937" stroke-width="2" stroke-linecap="round"/>
        <line x1="14" y1="14" x2="19" y2="16" stroke="#FF4B4B" stroke-width="2" stroke-linecap="round"/>
        <path d="M4 2 L9 5 M24 2 L19 5" stroke="#FFC800" stroke-width="3.2" stroke-linecap="round"/>
      </g>
    ` : '';

    const sassyPhoneSvg = mood === 'sassy' ? `
      <g transform="translate(88,58) rotate(12)">
        <rect x="0" y="0" width="17" height="27" rx="3.5" fill="#334155" stroke="#0F172A" stroke-width="2"/>
        <rect x="2.5" y="3.5" width="12" height="19" rx="1.5" fill="#38BDF8"/>
      </g>
      <text x="96" y="35" font-size="16" font-weight="900" fill="#FF9600">?</text>
    ` : '';

    const morningCoffeeSvg = mood === 'morning' ? `
      <g transform="translate(85,72)">
        <rect x="0" y="6" width="18" height="16" rx="3" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2"/>
        <path d="M18 10 Q24 10 24 14 Q24 18 18 18" fill="none" stroke="#94A3B8" stroke-width="2.2"/>
        <path d="M5 3 Q7 -2 5 -5 M11 3 Q13 -2 11 -5" fill="none" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
      </g>
    ` : '';

    const guiltHeartSvg = mood === 'guilt' ? `
      <text x="89" y="34" font-size="18">💔</text>
    ` : '';

    const coolSparklesSvg = (mood === 'cool' || mood === 'king') ? `
      <path d="M16 26 L18 32 L24 34 L18 36 L16 42 L14 36 L8 34 L14 32 Z" fill="#FFC800"/>
      <path d="M104 20 L106 25 L111 27 L106 29 L104 34 L102 29 L97 27 L102 25 Z" fill="#FFC800"/>
    ` : '';

    // Accessories (also auto-enabled by cool / king moods)
    const showCrown = acc.has('crown') || mood === 'king';
    const crownSvg = showCrown ? `
      <path d="M40 24 L45 9 L60 19 L75 9 L80 24 Z" fill="#FFC800" stroke="#E5A400" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="45" cy="9" r="3" fill="#FF4B4B"/>
      <circle cx="60" cy="14" r="3" fill="#1CB0F6"/>
      <circle cx="75" cy="9" r="3" fill="#FF4B4B"/>
    ` : '';

    const gradCapSvg = acc.has('grad-cap') && !showCrown ? `
      <polygon points="60,5 94,18 60,30 26,18" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
      <path d="M40 23 L40 31 Q60 37 80 31 L80 23" fill="#334155"/>
      <line x1="90" y1="19" x2="95" y2="34" stroke="#FFC800" stroke-width="3" stroke-linecap="round"/>
      <circle cx="95" cy="35" r="3.5" fill="#FFC800"/>
    ` : '';

    const showSunglasses = acc.has('sunglasses') || mood === 'cool';
    const sunglassesSvg = showSunglasses ? `
      <rect x="27" y="44" width="30" height="19" rx="6" fill="#0F172A" fill-opacity="0.92" stroke="#FFC800" stroke-width="2.5"/>
      <rect x="63" y="44" width="30" height="19" rx="6" fill="#0F172A" fill-opacity="0.92" stroke="#FFC800" stroke-width="2.5"/>
      <line x1="57" y1="52" x2="63" y2="52" stroke="#FFC800" stroke-width="3"/>
      <line x1="33" y1="49" x2="40" y2="56" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="69" y1="49" x2="76" y2="56" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2.5" stroke-linecap="round"/>
    ` : '';

    const scarfSvg = acc.has('scarf') ? `
      <path d="M29 82 Q60 95 91 82 L88 94 Q60 106 32 94 Z" fill="#FF4B4B" stroke="#D92D20" stroke-width="2"/>
      <path d="M72 91 L82 110 L92 106 L84 88 Z" fill="#FF4B4B" stroke="#D92D20" stroke-width="2"/>
      <line x1="40" y1="88" x2="80" y2="88" stroke="#FFC800" stroke-width="2.5" stroke-dasharray="5 5"/>
    ` : '';

    const wingLeft = (mood === 'jump' || mood === 'happy' || mood === 'rage' || mood === 'king')
      ? 'M22 72 Q4 52 14 40 Q26 48 27 68 Z'
      : 'M24 68 Q10 78 16 95 Q27 92 28 76 Z';
    const wingRight = (mood === 'jump' || mood === 'happy' || mood === 'cool' || mood === 'king')
      ? 'M98 72 Q116 52 106 40 Q94 48 93 68 Z'
      : 'M96 68 Q110 78 104 95 Q93 92 92 76 Z';

    const beakSvg = (mood === 'rage' || mood === 'panic')
      ? `<path d="M51 62 Q60 57 69 62 L60 77 Z" fill="#FFC800" stroke="#E5A400" stroke-width="1.5" stroke-linejoin="round"/>
         <ellipse cx="60" cy="68" rx="4.5" ry="5.5" fill="#991B1B"/>`
      : `<path d="M52 63 Q60 58 68 63 L60 75 Z" fill="#FFC800" stroke="#E5A400" stroke-width="1.5" stroke-linejoin="round"/>`;

    return `
      <svg class="duo-mascot ${animCls}" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
        ${rageAuraSvg}
        ${meltPuddleSvg}
        <!-- Feet -->
        <ellipse cx="45" cy="108" rx="10" ry="6" fill="#FF9600"/>
        <ellipse cx="75" cy="108" rx="10" ry="6" fill="#FF9600"/>
        <!-- Wings -->
        <path d="${wingLeft}" fill="${wingFill}"/>
        <path d="${wingRight}" fill="${wingFill}"/>
        <!-- Body -->
        <rect x="22" y="24" width="76" height="84" rx="38" fill="${bodyFill}"/>
        <!-- Ear tufts -->
        <path d="M27 36 L20 20 L40 27 Z" fill="${bodyFill}"/>
        <path d="M93 36 L100 20 L80 27 Z" fill="${bodyFill}"/>
        <!-- Belly feathers -->
        <ellipse cx="60" cy="84" rx="25" ry="18" fill="${bellyFill}"/>
        <path d="M47 80 Q52 86 57 80 M63 80 Q68 86 73 80 M55 90 Q60 96 65 90" fill="none" stroke="${bodyFill}" stroke-width="3" stroke-linecap="round"/>
        <!-- Eye masks -->
        <circle cx="43" cy="54" r="18" fill="${maskFill}"/>
        <circle cx="77" cy="54" r="18" fill="${maskFill}"/>
        <circle cx="43" cy="54" r="14.5" fill="#FFFFFF"/>
        <circle cx="77" cy="54" r="14.5" fill="#FFFFFF"/>
        ${eyesSvg}
        <!-- Cheeks -->
        <ellipse cx="29" cy="66" rx="5.5" ry="3.2" fill="#FF86D0" opacity="0.55"/>
        <ellipse cx="91" cy="66" rx="5.5" ry="3.2" fill="#FF86D0" opacity="0.55"/>
        <!-- Beak -->
        ${beakSvg}
        ${scarfSvg}
        ${sunglassesSvg}
        ${crownSvg}
        ${gradCapSvg}
        ${panicPropsSvg}
        ${rageClockSvg}
        ${sassyPhoneSvg}
        ${morningCoffeeSvg}
        ${guiltHeartSvg}
        ${coolSparklesSvg}
      </svg>
    `;
  },

  phrases: {
    correct: [
      'Đỉnh của chóp luôn!',
      'Chính xác tuyệt đối!',
      'Quá mượt, giữ phong độ nhé!',
      '10 điểm không có nhưng!',
      'Nhanh như chớp, chuẩn không cần chỉnh!'
    ],
    wrong: [
      'Hơi tiếc một chút, xem kỹ lời giải nhé!',
      'Không sao đâu, cuối bài mình phục thù câu này!',
      'Sai một lần nhớ mãi tới ngày thi!'
    ],
    combo: [
      'Chuỗi trả lời đúng cực cháy!',
      'Phong độ thi đại học 9+ đây rồi!',
      'Không ai cản nổi em yêu lúc này!'
    ]
  },

  randomPhrase(type) {
    const arr = this.phrases[type] || this.phrases.correct;
    return arr[Math.floor(Math.random() * arr.length)];
  }
};
