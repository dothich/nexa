// ==================== NEXA ANIMATED SVG CYBER-INDIGO BUFFALO MASCOT (TRÂU CHÀM ÁNH KIM — 14 BIỂU CẢM) ====================
window.DuoMascot = {
  render(mood = 'idle', size = 110, accessories = []) {
    const acc = new Set(accessories || []);
    const animCls =
      mood === 'jump' ? 'mascot-jump' :
      mood === 'shock' || mood === 'panic' ? 'mascot-shock' :
      mood === 'rage' ? 'mascot-rage' :
      mood === 'melting' ? 'mascot-melt' :
      mood === 'happy' || mood === 'cool' || mood === 'king' ? 'mascot-happy' : 'mascot-idle';

    // Signature NEXA Cyber-Indigo & Amber Gold palette (shifts fiery crimson in rage mode)
    const bodyFill = mood === 'rage' ? '#E11D48' : '#4F46E5';
    const shadeFill = mood === 'rage' ? '#9F1239' : '#3730A3';
    const bellyFill = mood === 'rage' ? '#FB923C' : '#818CF8';
    const earInner = mood === 'rage' ? '#FECDD3' : '#C7D2FE';
    const hornFill = mood === 'rage' ? '#FDE047' : '#FBBF24';
    const hornStroke = mood === 'rage' ? '#EA580C' : '#D97706';
    const snoutFill = mood === 'rage' ? '#FDBA74' : '#FEF3C7';
    const snoutStroke = mood === 'rage' ? '#C2410C' : '#F59E0B';

    // Curved Amber-Gold Buffalo Horns (droopy when melting, blazing when rage)
    const hornsSvg = mood === 'melting' ? `
      <path d="M30 34 Q14 38 12 52 Q21 48 31 44 Z" fill="${hornFill}" stroke="${hornStroke}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M90 34 Q106 38 108 52 Q99 48 89 44 Z" fill="${hornFill}" stroke="${hornStroke}" stroke-width="2" stroke-linejoin="round"/>
    ` : `
      <path d="M33 32 Q10 26 11 9 Q21 19 36 22 Z" fill="${hornFill}" stroke="${hornStroke}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M87 32 Q110 26 109 9 Q99 19 84 22 Z" fill="${hornFill}" stroke="${hornStroke}" stroke-width="2.2" stroke-linejoin="round"/>
    `;

    // Expressive Buffalo Ears
    const earsSvg = `
      <ellipse cx="19" cy="44" rx="11" ry="6.5" transform="rotate(-18 19 44)" fill="${shadeFill}"/>
      <ellipse cx="19" cy="44" rx="6.5" ry="3.2" transform="rotate(-18 19 44)" fill="${earInner}" opacity="0.8"/>
      <ellipse cx="101" cy="44" rx="11" ry="6.5" transform="rotate(18 101 44)" fill="${shadeFill}"/>
      <ellipse cx="101" cy="44" rx="6.5" ry="3.2" transform="rotate(18 101 44)" fill="${earInner}" opacity="0.8"/>
    `;

    // Eye shapes by mood
    let eyesSvg = '';
    if (mood === 'happy' || mood === 'jump' || mood === 'king') {
      eyesSvg = `
        <path d="M34 51 Q42 42 50 51" fill="none" stroke="#FFFFFF" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M70 51 Q78 42 86 51" fill="none" stroke="#FFFFFF" stroke-width="4.4" stroke-linecap="round"/>
      `;
    } else if (mood === 'shock' || mood === 'panic') {
      eyesSvg = `
        <circle cx="42" cy="50" r="11" fill="#FFFFFF"/>
        <circle cx="78" cy="50" r="11" fill="#FFFFFF"/>
        <circle cx="42" cy="50" r="4.5" fill="#1F2937"/>
        <circle cx="78" cy="50" r="4.5" fill="#1F2937"/>
        <circle cx="43.8" cy="48.2" r="1.7" fill="#FFFFFF"/>
        <circle cx="79.8" cy="48.2" r="1.7" fill="#FFFFFF"/>
        <path d="M31 37 Q42 32 51 38" fill="none" stroke="#1F2937" stroke-width="3" stroke-linecap="round"/>
        <path d="M89 37 Q78 32 69 38" fill="none" stroke="#1F2937" stroke-width="3" stroke-linecap="round"/>
      `;
    } else if (mood === 'sassy') {
      eyesSvg = `
        <circle cx="42" cy="50" r="10.5" fill="#FFFFFF"/>
        <circle cx="78" cy="50" r="10.5" fill="#FFFFFF"/>
        <circle cx="46" cy="52" r="5.2" fill="#1F2937"/>
        <circle cx="82" cy="52" r="5.2" fill="#1F2937"/>
        <circle cx="47.8" cy="50.2" r="1.8" fill="#FFFFFF"/>
        <circle cx="83.8" cy="50.2" r="1.8" fill="#FFFFFF"/>
        <path d="M29 44 L55 47" stroke="${bodyFill}" stroke-width="8" stroke-linecap="round"/>
        <path d="M65 47 L91 44" stroke="${bodyFill}" stroke-width="8" stroke-linecap="round"/>
        <path d="M31 44 L54 47" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M66 47 L89 44" stroke="#1F2937" stroke-width="3.2" stroke-linecap="round"/>
      `;
    } else if (mood === 'guilt') {
      eyesSvg = `
        <circle cx="42" cy="50" r="11.5" fill="#FFFFFF"/>
        <circle cx="78" cy="50" r="11.5" fill="#FFFFFF"/>
        <circle cx="42" cy="51" r="8.5" fill="#1F2937"/>
        <circle cx="78" cy="51" r="8.5" fill="#1F2937"/>
        <circle cx="38.5" cy="47.5" r="3.6" fill="#FFFFFF"/>
        <circle cx="74.5" cy="47.5" r="3.6" fill="#FFFFFF"/>
        <circle cx="45.5" cy="54" r="1.8" fill="#FFFFFF"/>
        <circle cx="81.5" cy="54" r="1.8" fill="#FFFFFF"/>
        <ellipse cx="42" cy="59.5" rx="5.5" ry="2" fill="#38BDF8" opacity="0.9"/>
        <ellipse cx="78" cy="59.5" rx="5.5" ry="2" fill="#38BDF8" opacity="0.9"/>
        <path d="M31 39 L49 35" stroke="#1F2937" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M89 39 L71 35" stroke="#1F2937" stroke-width="2.8" stroke-linecap="round"/>
      `;
    } else if (mood === 'melting') {
      eyesSvg = `
        <ellipse cx="42" cy="54" rx="9" ry="10.5" fill="#FFFFFF"/>
        <ellipse cx="78" cy="57" rx="9" ry="10.5" fill="#FFFFFF"/>
        <ellipse cx="42" cy="55" rx="5.5" ry="7" fill="#1F2937"/>
        <ellipse cx="78" cy="58" rx="5.5" ry="7" fill="#1F2937"/>
        <circle cx="44" cy="52" r="2.2" fill="#FFFFFF"/>
        <circle cx="80" cy="55" r="2.2" fill="#FFFFFF"/>
      `;
    } else if (mood === 'rage') {
      eyesSvg = `
        <circle cx="42" cy="50" r="11" fill="#FEF08A"/>
        <circle cx="78" cy="50" r="11" fill="#FEF08A"/>
        <path d="M36 55 Q42 37 48 55 Q42 50 36 55 Z" fill="#EF4444"/>
        <path d="M72 55 Q78 37 84 55 Q78 50 72 55 Z" fill="#EF4444"/>
        <path d="M29 37 L54 45" stroke="#7F1D1D" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M91 37 L66 45" stroke="#7F1D1D" stroke-width="4.5" stroke-linecap="round"/>
      `;
    } else if (mood === 'morning') {
      eyesSvg = `
        <circle cx="42" cy="51" r="10" fill="#FFFFFF"/>
        <circle cx="78" cy="51" r="10" fill="#FFFFFF"/>
        <circle cx="42" cy="52" r="5.5" fill="#1F2937"/>
        <circle cx="78" cy="52" r="5.5" fill="#1F2937"/>
        <circle cx="44" cy="50" r="2" fill="#FFFFFF"/>
        <circle cx="80" cy="50" r="2" fill="#FFFFFF"/>
        <path d="M30 46 Q42 50 54 46" stroke="${bodyFill}" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M66 46 Q78 50 90 46" stroke="${bodyFill}" stroke-width="7.5" stroke-linecap="round"/>
      `;
    } else if (mood === 'sleep') {
      eyesSvg = `
        <path d="M34 52 Q42 57 50 52" fill="none" stroke="#FFFFFF" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M70 52 Q78 57 86 52" fill="none" stroke="#FFFFFF" stroke-width="3.8" stroke-linecap="round"/>
        <text x="92" y="34" font-size="14" font-weight="900" fill="#FBBF24">Z</text>
        <text x="102" y="23" font-size="11" font-weight="900" fill="#FBBF24">z</text>
      `;
    } else {
      eyesSvg = `
        <circle cx="42" cy="50" r="11" fill="#FFFFFF"/>
        <circle cx="78" cy="50" r="11" fill="#FFFFFF"/>
        <circle cx="42" cy="50" r="6.8" fill="#1F2937"/>
        <circle cx="78" cy="50" r="6.8" fill="#1F2937"/>
        <circle cx="44.5" cy="47.5" r="2.6" fill="#FFFFFF"/>
        <circle cx="80.5" cy="47.5" r="2.6" fill="#FFFFFF"/>
      `;
    }

    // Buffalo Snout + Nostrils + Stylish Gold Nose Ring (+ iconic steam blasts in rage mode!)
    const snoutSvg = `
      <ellipse cx="60" cy="72" rx="24" ry="15" fill="${snoutFill}" stroke="${snoutStroke}" stroke-width="2"/>
      <ellipse cx="50" cy="69" rx="4" ry="3.2" fill="#78350F"/>
      <ellipse cx="70" cy="69" rx="4" ry="3.2" fill="#78350F"/>
      <path d="M53 75 A7 7 0 1 0 67 75" fill="none" stroke="#FFC800" stroke-width="3.5" stroke-linecap="round"/>
      ${(mood === 'happy' || mood === 'jump' || mood === 'cool' || mood === 'king')
        ? `<path d="M52 80 Q60 86 68 80" fill="none" stroke="#78350F" stroke-width="2.5" stroke-linecap="round"/>`
        : (mood === 'rage' || mood === 'panic')
          ? `<ellipse cx="60" cy="81" rx="7" ry="4.5" fill="#7F1D1D"/>`
          : `<path d="M55 81 Q60 83 65 81" fill="none" stroke="#78350F" stroke-width="2.2" stroke-linecap="round"/>`}
    `;

    // Iconic Buffalo Steam Blasts shooting out of BOTH nostrils in rage mode!
    const rageSteamSvg = mood === 'rage' ? `
      <path d="M18 55 Q8 26 30 22 Q38 4 56 16 Q68 2 78 18 Q100 10 98 36 Q114 48 102 74 Z" fill="#FF4B4B" opacity="0.34"/>
      <circle cx="29" cy="73" r="8" fill="#FFFFFF" opacity="0.92"/>
      <circle cx="19" cy="77" r="6" fill="#FFFFFF" opacity="0.85"/>
      <circle cx="12" cy="82" r="4" fill="#FFFFFF" opacity="0.72"/>
      <circle cx="91" cy="73" r="8" fill="#FFFFFF" opacity="0.92"/>
      <circle cx="101" cy="77" r="6" fill="#FFFFFF" opacity="0.85"/>
      <circle cx="108" cy="82" r="4" fill="#FFFFFF" opacity="0.72"/>
    ` : '';

    const meltPuddleSvg = mood === 'melting' ? `
      <ellipse cx="60" cy="110" rx="50" ry="9" fill="#4F46E5"/>
      <path d="M22 94 Q28 113 38 106 Q48 116 60 106 Q72 116 84 106 Q92 113 98 94 Z" fill="#4F46E5"/>
      <ellipse cx="44" cy="111" rx="12" ry="3" fill="#818CF8" opacity="0.75"/>
    ` : '';

    const panicPropsSvg = mood === 'panic' ? `
      <path d="M12 42 Q8 50 12 53 Q16 50 12 42 Z" fill="#38BDF8"/>
      <path d="M108 38 Q104 46 108 49 Q112 46 108 38 Z" fill="#38BDF8"/>
      <path d="M60 85 Q70 94 66 105 Q60 110 54 105 Q50 94 60 85 Z" fill="#FF9600"/>
      <path d="M60 92 Q65 98 63 103 Q60 106 57 103 Q55 98 60 92 Z" fill="#FFC800"/>
    ` : '';

    const rageClockSvg = mood === 'rage' ? `
      <g transform="translate(86,78)">
        <circle cx="14" cy="14" r="13" fill="#FF4B4B" stroke="#991B1B" stroke-width="2"/>
        <circle cx="14" cy="14" r="9.5" fill="#FFFFFF"/>
        <line x1="14" y1="14" x2="14" y2="8" stroke="#1F2937" stroke-width="2" stroke-linecap="round"/>
        <line x1="14" y1="14" x2="19" y2="16" stroke="#FF4B4B" stroke-width="2" stroke-linecap="round"/>
        <path d="M4 2 L9 5 M24 2 L19 5" stroke="#FFC800" stroke-width="3.2" stroke-linecap="round"/>
      </g>
    ` : '';

    const sassyPhoneSvg = mood === 'sassy' ? `
      <g transform="translate(90,62) rotate(12)">
        <rect x="0" y="0" width="17" height="27" rx="3.5" fill="#334155" stroke="#0F172A" stroke-width="2"/>
        <rect x="2.5" y="3.5" width="12" height="19" rx="1.5" fill="#38BDF8"/>
      </g>
      <text x="97" y="34" font-size="16" font-weight="900" fill="#FF9600">?</text>
    ` : '';

    const morningCoffeeSvg = mood === 'morning' ? `
      <g transform="translate(86,76)">
        <rect x="0" y="6" width="18" height="16" rx="3" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2"/>
        <path d="M18 10 Q24 10 24 14 Q24 18 18 18" fill="none" stroke="#94A3B8" stroke-width="2.2"/>
        <path d="M5 3 Q7 -2 5 -5 M11 3 Q13 -2 11 -5" fill="none" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
      </g>
    ` : '';

    const guiltHeartSvg = mood === 'guilt' ? `<text x="90" y="32" font-size="18">💔</text>` : '';

    const coolSparklesSvg = (mood === 'cool' || mood === 'king') ? `
      <path d="M14 26 L16 32 L22 34 L16 36 L14 42 L12 36 L6 34 L12 32 Z" fill="#FFC800"/>
      <path d="M106 20 L108 25 L113 27 L108 29 L106 34 L104 29 L99 27 L104 25 Z" fill="#FFC800"/>
    ` : '';

    const showCrown = acc.has('crown') || mood === 'king';
    const crownSvg = showCrown ? `
      <path d="M40 24 L45 8 L60 18 L75 8 L80 24 Z" fill="#F59E0B" stroke="#B45309" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="45" cy="8" r="3" fill="#F43F5E"/>
      <circle cx="60" cy="13" r="3" fill="#38BDF8"/>
      <circle cx="75" cy="8" r="3" fill="#F43F5E"/>
    ` : '';

    const gradCapSvg = acc.has('grad-cap') && !showCrown ? `
      <polygon points="60,5 94,18 60,30 26,18" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
      <path d="M40 23 L40 31 Q60 37 80 31 L80 23" fill="#334155"/>
      <line x1="90" y1="19" x2="95" y2="34" stroke="#FFC800" stroke-width="3" stroke-linecap="round"/>
      <circle cx="95" cy="35" r="3.5" fill="#FFC800"/>
    ` : '';

    const showSunglasses = acc.has('sunglasses') || mood === 'cool';
    const sunglassesSvg = showSunglasses ? `
      <rect x="27" y="40" width="29" height="19" rx="6" fill="#0F172A" fill-opacity="0.93" stroke="#FFC800" stroke-width="2.5"/>
      <rect x="64" y="40" width="29" height="19" rx="6" fill="#0F172A" fill-opacity="0.93" stroke="#FFC800" stroke-width="2.5"/>
      <line x1="56" y1="49" x2="64" y2="49" stroke="#FFC800" stroke-width="3"/>
      <line x1="33" y1="45" x2="40" y2="52" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="70" y1="45" x2="77" y2="52" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2.5" stroke-linecap="round"/>
    ` : '';

    const scarfSvg = acc.has('scarf') ? `
      <path d="M29 88 Q60 100 91 88 L88 99 Q60 110 32 99 Z" fill="#FF4B4B" stroke="#D92D20" stroke-width="2"/>
      <path d="M72 96 L82 114 L92 110 L84 93 Z" fill="#FF4B4B" stroke="#D92D20" stroke-width="2"/>
      <line x1="40" y1="93" x2="80" y2="93" stroke="#FFC800" stroke-width="2.5" stroke-dasharray="5 5"/>
    ` : '';

    const armLeft = (mood === 'jump' || mood === 'happy' || mood === 'rage' || mood === 'king')
      ? 'M24 80 Q6 62 15 48 Q26 55 29 74 Z'
      : 'M24 78 Q10 88 17 101 Q28 97 29 84 Z';
    const armRight = (mood === 'jump' || mood === 'happy' || mood === 'cool' || mood === 'king')
      ? 'M96 80 Q114 62 105 48 Q94 55 91 74 Z'
      : 'M96 78 Q110 88 103 101 Q92 97 91 84 Z';

    return `
      <svg class="duo-mascot ${animCls}" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
        ${rageSteamSvg}
        ${meltPuddleSvg}
        <!-- Hooves / Feet -->
        <rect x="37" y="101" width="16" height="11" rx="5" fill="#334155"/>
        <rect x="67" y="101" width="16" height="11" rx="5" fill="#334155"/>
        <!-- Arms -->
        <path d="${armLeft}" fill="${shadeFill}"/>
        <path d="${armRight}" fill="${shadeFill}"/>
        <!-- Ears & Horns -->
        ${earsSvg}
        ${hornsSvg}
        <!-- Chubby Buffalo Body & Head -->
        <rect x="23" y="23" width="74" height="84" rx="34" fill="${bodyFill}"/>
        <!-- Hair Tuft on forehead -->
        <path d="M51 24 Q55 15 60 22 Q65 14 70 24 Z" fill="${shadeFill}"/>
        <!-- Belly Patch -->
        <ellipse cx="60" cy="94" rx="22" ry="12" fill="${bellyFill}"/>
        <!-- Eyes -->
        ${eyesSvg}
        <!-- Rosy Cheeks -->
        <ellipse cx="29" cy="62" rx="5" ry="3" fill="#FF86D0" opacity="0.55"/>
        <ellipse cx="91" cy="62" rx="5" ry="3" fill="#FF86D0" opacity="0.55"/>
        <!-- Buffalo Snout & Gold Nose Ring -->
        ${snoutSvg}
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
      'Chuẩn xác tuyệt đối! Giữ nhịp học đỉnh cao cùng NEXA!',
      'Bứt tốc quá mượt — phong độ thủ khoa là đây!',
      'Đỉnh cao! Trâu Chàm NEXA thả nhẹ điểm 10 cho bạn!',
      'Chính xác trong 1 nốt nhạc — tiếp tục nối chuỗi Combo!',
      'Tư duy sắc bén cực kỳ! Tiến thẳng tới 9+ thôi!'
    ],
    wrong: [
      'Không sao đâu — NEXA không trừ tim, xem nhanh lời giải rồi làm tiếp!',
      'Trâu Chàm đã lưu câu này vào Kho Câu Sai để lát ôn chắc lại nhé!',
      'Sai một lần nhớ cả đời — cuối bài ta chinh phục lại câu này!',
      'Bẫy đề khá tinh vi, đọc kỹ mẹo giải bên dưới rồi cày tiếp nào!'
    ]
  },

  randomPhrase(type) {
    const arr = this.phrases[type] || this.phrases.correct;
    return arr[Math.floor(Math.random() * arr.length)];
  }
};
