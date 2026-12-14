// ==================== TOÁN HỌC 12 GDPT 2018 — LÝ THUYẾT & CÔNG THỨC (MCQ + ĐÚNG/SAI) ====================
window.MATH_THEORY_BANK = [
  {
    id: 'm_c1',
    kicker: 'Chương 1',
    title: 'Đạo Hàm & Khảo Sát Hàm Số',
    desc: 'Tính đơn điệu, cực trị, GTLN–GTNN, tiệm cận đứng/ngang/xiên và nhận dạng đồ thị hàm số.',
    mcq: [
      { id: 'mt1_1', level: 'nhan-biet', question: 'Cho hàm số $y = f(x)$ có đạo hàm trên khoảng $(a; b)$. Nếu $f\'(x) > 0$ với mọi $x \\in (a; b)$ thì hàm số', options: ['đồng biến trên $(a; b)$', 'nghịch biến trên $(a; b)$', 'không đổi trên $(a; b)$', 'đạt cực đại trên $(a; b)$'], answer: 0, explain: 'Định lí đơn điệu: $f\'(x) > 0$ trên $(a; b) \\Rightarrow f(x)$ đồng biến trên $(a; b)$.' },
      { id: 'mt1_2', level: 'nhan-biet', question: 'Điều kiện để hàm số $y = f(x)$ liên tục tại $x_0$ đạt cực đại tại $x_0$ là đạo hàm $f\'(x)$ đổi dấu khi qua $x_0$ từ', options: ['âm sang dương', 'dương sang âm', 'không đổi dấu', 'bằng 0 tại mọi điểm'], answer: 1, explain: 'Qua $x_0$, $f\'(x)$ đổi dấu từ dương $(+)$ sang âm $(-)$ thì $x_0$ là điểm cực đại.' },
      { id: 'mt1_3', level: 'nhan-biet', question: 'Đường thẳng $y = y_0$ là tiệm cận ngang của đồ thị hàm số $y = f(x)$ nếu ít nhất một trong hai điều kiện sau thỏa mãn:', options: ['$\\lim_{x \\to +\\infty} f(x) = y_0$ hoặc $\\lim_{x \\to -\\infty} f(x) = y_0$', '$\\lim_{x \\to y_0^+} f(x) = \\infty$', '$f(y_0) = 0$', '$f\'(y_0) = 0$'], answer: 0, explain: 'Định nghĩa tiệm cận ngang: giới hạn của $f(x)$ khi $x \\to +\\infty$ hoặc $x \\to -\\infty$ bằng hằng số $y_0$.' },
      { id: 'mt1_4', level: 'thong-hieu', question: 'Đường tiệm cận đứng và tiệm cận ngang của đồ thị hàm số $y = \\dfrac{ax + b}{cx + d}$ ($c \\neq 0, ad - bc \\neq 0$) lần lượt là', options: ['$x = -\\dfrac{d}{c}$ và $y = \\dfrac{a}{c}$', '$x = \\dfrac{a}{c}$ và $y = -\\dfrac{d}{c}$', '$x = \\dfrac{d}{c}$ và $y = \\dfrac{a}{c}$', '$x = -\\dfrac{b}{a}$ và $y = \\dfrac{c}{d}$'], answer: 0, explain: 'TCĐ là nghiệm mẫu $cx + d = 0 \\Rightarrow x = -d/c$; TCN là tỉ số hệ số bậc nhất $y = a/c$.' },
      { id: 'mt1_5', level: 'thong-hieu', question: 'Hàm số bậc ba $y = ax^3 + bx^2 + cx + d$ ($a \\neq 0$) có hai điểm cực trị khi và chỉ khi', options: ['$b^2 - 3ac > 0$', '$b^2 - 3ac \\le 0$', '$b^2 - 4ac > 0$', '$a > 0$'], answer: 0, explain: '$y\' = 3ax^2 + 2bx + c$ có 2 nghiệm phân biệt $\\Leftrightarrow \\Delta\' = b^2 - 3ac > 0$.' },
      { id: 'mt1_6', level: 'thong-hieu', question: 'Tâm đối xứng của đồ thị hàm số bậc ba $y = ax^3 + bx^2 + cx + d$ là điểm uốn có hoành độ', options: ['$x_I = -\\dfrac{b}{3a}$', '$x_I = -\\dfrac{b}{2a}$', '$x_I = \\dfrac{b}{3a}$', '$x_I = -\\dfrac{c}{a}$'], answer: 0, explain: 'Nghiệm của $y\'\' = 6ax + 2b = 0$ là $x_I = -\\frac{b}{3a}$.' },
      { id: 'mt1_7', level: 'nhan-biet', question: 'Đường thẳng $y = ax + b$ ($a \\neq 0$) là tiệm cận xiên của đồ thị hàm số $y = f(x)$ khi $x \\to +\\infty$ nếu', options: ['$\\lim_{x \\to +\\infty} [f(x) - (ax + b)] = 0$', '$\\lim_{x \\to +\\infty} [f(x) + (ax + b)] = 0$', '$\\lim_{x \\to 0} f(x) = ax + b$', '$f\'(x) = a$'], answer: 0, explain: 'Định nghĩa tiệm cận xiên trong SGK GDPT 2018: $\\lim_{x \\to \\pm\\infty}[f(x)-(ax+b)] = 0$.' },
      { id: 'mt1_8', level: 'thong-hieu', question: 'Hàm số nhất biến $y = \\dfrac{ax + b}{cx + d}$ ($c \\neq 0, ad - bc \\neq 0$) có bao nhiêu điểm cực trị?', options: ['0 điểm cực trị', '1 điểm cực trị', '2 điểm cực trị', 'Tùy dấu của $ad - bc$'], answer: 0, explain: '$y\' = \\frac{ad - bc}{(cx + d)^2}$ luôn cùng dấu trên từng khoảng xác định nên hàm số KHÔNG có cực trị.' },
      { id: 'mt1_9', level: 'nhan-biet', question: 'Nếu hàm số $y = f(x)$ liên tục trên đoạn $[a; b]$ thì khẳng định nào sau đây luôn đúng về giá trị lớn nhất và giá trị nhỏ nhất?', options: ['Hàm số luôn có cả GTLN và GTNN trên $[a; b]$', 'Hàm số chỉ có GTLN khi $f\'(x) = 0$ có nghiệm', 'GTLN luôn đạt tại một trong hai đầu mút $a$ hoặc $b$', 'Hàm số có thể không có GTNN trên $[a; b]$'], answer: 0, explain: 'Theo định lí Weierstrass, mọi hàm số liên tục trên đoạn đóng $[a; b]$ đều tồn tại GTLN và GTNN trên $[a; b]$.' },
      { id: 'mt1_10', level: 'nhan-biet', question: 'Để tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = f(x)$ liên tục trên đoạn $[a; b]$ bằng phương pháp đạo hàm, ta so sánh các giá trị của $f(x)$ tại', options: ['Hai đầu mút $a, b$ và các điểm $x_i \\in (a; b)$ làm $f\'(x_i) = 0$ hoặc $f\'(x_i)$ không xác định', 'Chỉ các điểm $x_i$ thỏa mãn $f\'(x_i) = 0$', 'Chỉ hai đầu mút $a$ và $b$', 'Các điểm mà $f\'\'(x) = 0$'], answer: 0, explain: 'Quy tắc 3 bước tìm GTLN–GTNN trên $[a; b]$: tìm các điểm tới hạn trong $(a; b)$ rồi so sánh $f(a), f(b), f(x_i)$.' },
      { id: 'mt1_11', level: 'thong-hieu', question: 'Nếu hàm số $y = f(x)$ đồng biến trên đoạn $[a; b]$ thì giá trị lớn nhất và giá trị nhỏ nhất của hàm số trên $[a; b]$ lần lượt là', options: ['$\\max_{[a;b]} f(x) = f(b)$ và $\\min_{[a;b]} f(x) = f(a)$', '$\\max_{[a;b]} f(x) = f(a)$ và $\\min_{[a;b]} f(x) = f(b)$', '$\\max_{[a;b]} f(x) = f\\left(\\dfrac{a+b}{2}\\right)$ và $\\min_{[a;b]} f(x) = f(a)$', 'Không đủ điều kiện xác định'], answer: 0, explain: 'Hàm số đồng biến tăng dần từ $a$ đến $b$ nên đạt GTNN tại $x = a$ và GTLN tại $x = b$.' },
      { id: 'mt1_12', level: 'thong-hieu', question: 'Cho hàm số $y = f(x)$ có duy nhất một điểm cực trị $x_0$ trên khoảng $(a; b)$. Nếu $x_0$ là điểm cực tiểu thì khẳng định đúng là', options: ['$f(x_0)$ là giá trị nhỏ nhất của $f(x)$ trên $(a; b)$', '$f(x_0)$ là giá trị lớn nhất của $f(x)$ trên $(a; b)$', 'Hàm số không có GTNN trên $(a; b)$', 'Cần kiểm tra thêm hai đầu mút $a, b$ mới kết luận được'], answer: 0, explain: 'Khi hàm liên tục chỉ có 1 cực tiểu duy nhất trên $(a; b)$ thì đó cũng là giá trị nhỏ nhất toàn cục trên $(a; b)$.' }
    ],
    tf: [
      {
        id: 'mtf1_1', level: 'thong-hieu',
        question: 'Xét các mệnh đề lý thuyết về tính đơn điệu và cực trị của hàm số $y = f(x)$:',
        items: [
          { text: 'Nếu $f\'(x_0) = 0$ thì $x_0$ chắc chắn là điểm cực trị của hàm số $f(x)$.', answer: false, explain: 'Sai. Phải có thêm điều kiện $f\'(x)$ đổi dấu qua $x_0$ (VD: $y = x^3$ có $y\'(0)=0$ nhưng không có cực trị).' },
          { text: 'Hàm số $y = f(x)$ vẫn có thể đạt cực trị tại $x_0$ dù không có đạo hàm tại $x_0$.', answer: true, explain: 'Đúng. Ví dụ $y = |x|$ liên tục tại $x = 0$, đạt cực tiểu tại $x = 0$ nhưng không có đạo hàm tại $x = 0$.' },
          { text: 'Hàm số liên tục trên đoạn $[a; b]$ luôn tồn tại giá trị lớn nhất và giá trị nhỏ nhất trên $[a; b]$.', answer: true, explain: 'Đúng (Định lí Weierstrass).' },
          { text: 'Đồ thị hàm phân thức $y = \\frac{ax^2 + bx + c}{mx + n}$ ($a, m \\neq 0$, tử không chia hết cho mẫu) luôn có tiệm cận ngang.', answer: false, explain: 'Sai. Bậc tử lớn hơn bậc mẫu 1 đơn vị nên đồ thị có tiệm cận xiên, không có tiệm cận ngang.' }
        ],
        explain: 'Nắm chắc 4 bẫy lý thuyết kinh điển của Chương 1: điều kiện cực trị, hàm $|x|$, định lí GTLN-GTNN và tiệm cận xiên.'
      },
      {
        id: 'mtf1_2', level: 'thong-hieu',
        question: 'Xét các khẳng định về đồ thị hàm số bậc ba $y = ax^3 + bx^2 + cx + d$ ($a \\neq 0$):',
        items: [
          { text: 'Khi $a > 0$, nhánh phải ngoài cùng của đồ thị luôn đi lên ($\\lim_{x\\to+\\infty} y = +\\infty$).', answer: true, explain: 'Đúng.' },
          { text: 'Đồ thị hàm bậc ba luôn cắt trục hoành tại ít nhất một điểm.', answer: true, explain: 'Đúng vì $\\lim_{x\\to -\\infty} y$ và $\\lim_{x\\to +\\infty} y$ luôn trái dấu.' },
          { text: 'Hàm số bậc ba có thể có đúng 1 điểm cực trị.', answer: false, explain: 'Sai. Hàm bậc ba chỉ có 0 hoặc 2 điểm cực trị.' },
          { text: 'Tâm đối xứng của đồ thị hàm bậc ba luôn nằm trên đồ thị.', answer: true, explain: 'Đúng, điểm uốn $I(-\\frac{b}{3a}; f(-\\frac{b}{3a}))$ thuộc đồ thị.' }
        ],
        explain: 'Các tính chất nhận dạng đồ thị hàm bậc ba rất hay gặp trong câu hỏi Đúng/Sai.'
      }
    ]
  },
  {
    id: 'm_c2',
    kicker: 'Chương 2',
    title: 'Vectơ & Hệ Tọa Độ Oxyz',
    desc: 'Tọa độ vectơ, tích vô hướng, tích có hướng, phương trình mặt phẳng, đường thẳng và mặt cầu trong không gian Oxyz.',
    mcq: [
      { id: 'mt2_1', level: 'nhan-biet', question: 'Trong không gian $Oxyz$, cho $\\vec{a} = (a_1; a_2; a_3)$ và $\\vec{b} = (b_1; b_2; b_3)$. Tích vô hướng $\\vec{a}\\cdot\\vec{b}$ bằng', options: ['$a_1b_1 + a_2b_2 + a_3b_3$', '$(a_1b_1; a_2b_2; a_3b_3)$', '$\\sqrt{a_1b_1 + a_2b_2 + a_3b_3}$', '$a_1b_2 - a_2b_1$'], answer: 0, explain: 'Tích vô hướng là một số thực: $\\vec{a}\\cdot\\vec{b} = a_1b_1 + a_2b_2 + a_3b_3$.' },
      { id: 'mt2_2', level: 'nhan-biet', question: 'Hai vectơ $\\vec{a}$ và $\\vec{b}$ vuông góc với nhau khi và chỉ khi', options: ['$\\vec{a}\\cdot\\vec{b} = 0$', '$[\\vec{a}, \\vec{b}] = \\vec{0}$', '$\\vec{a} = k\\vec{b}$', '$|\\vec{a}| = |\\vec{b}|$'], answer: 0, explain: '$\\vec{a} \\perp \\vec{b} \\Leftrightarrow \\vec{a}\\cdot\\vec{b} = 0$.' },
      { id: 'mt2_3', level: 'nhan-biet', question: 'Trong không gian $Oxyz$, mặt phẳng $(P): Ax + By + Cz + D = 0$ ($A^2+B^2+C^2 > 0$) có một vectơ pháp tuyến là', options: ['$\\vec{n} = (A; B; C)$', '$\\vec{n} = (A; B; D)$', '$\\vec{n} = (-A; B; D)$', '$\\vec{n} = (B; C; D)$'], answer: 0, explain: 'Các hệ số của $x, y, z$ chính là tọa độ một vectơ pháp tuyến $\\vec{n} = (A; B; C)$.' },
      { id: 'mt2_4', level: 'nhan-biet', question: 'Khoảng cách từ điểm $M(x_0; y_0; z_0)$ đến mặt phẳng $(P): Ax + By + Cz + D = 0$ được tính bởi công thức', options: ['$d(M, (P)) = \\dfrac{|Ax_0 + By_0 + Cz_0 + D|}{\\sqrt{A^2 + B^2 + C^2}}$', '$d(M, (P)) = \\dfrac{Ax_0 + By_0 + Cz_0 + D}{A^2 + B^2 + C^2}$', '$d(M, (P)) = \\dfrac{|Ax_0 + By_0 + Cz_0|}{\\sqrt{A^2 + B^2 + C^2}}$', '$d(M, (P)) = \\sqrt{A^2 + B^2 + C^2}$'], answer: 0, explain: 'Công thức khoảng cách từ điểm đến mặt phẳng bắt buộc có dấu giá trị tuyệt đối ở tử và căn bậc hai ở mẫu.' },
      { id: 'mt2_5', level: 'nhan-biet', question: 'Mặt cầu $(S): x^2 + y^2 + z^2 - 2ax - 2by - 2cz + d = 0$ tồn tại khi và chỉ khi', options: ['$a^2 + b^2 + c^2 - d > 0$', '$a^2 + b^2 + c^2 + d > 0$', '$a^2 + b^2 + c^2 - d \\ge 0$', '$a + b + c > d$'], answer: 0, explain: 'Bán kính $R = \\sqrt{a^2 + b^2 + c^2 - d} > 0 \\Leftrightarrow a^2 + b^2 + c^2 - d > 0$.' },
      { id: 'mt2_6', level: 'thong-hieu', question: 'Góc $\\varphi$ giữa đường thẳng $d$ (VTCP $\\vec{u}$) và mặt phẳng $(P)$ (VTPT $\\vec{n}$) thỏa mãn', options: ['$\\sin\\varphi = \\dfrac{|\\vec{u}\\cdot\\vec{n}|}{|\\vec{u}|\\cdot|\\vec{n}|}$', '$\\cos\\varphi = \\dfrac{|\\vec{u}\\cdot\\vec{n}|}{|\\vec{u}|\\cdot|\\vec{n}|}$', '$\\tan\\varphi = \\dfrac{|\\vec{u}\\cdot\\vec{n}|}{|\\vec{u}|\\cdot|\\vec{n}|}$', '$\\sin\\varphi = \\dfrac{\\vec{u}\\cdot\\vec{n}}{|\\vec{u}|\\cdot|\\vec{n}|}$'], answer: 0, explain: 'Góc giữa đường thẳng và mặt phẳng dùng hàm $\\sin\\varphi$ (vì $\\vec{n}$ vuông góc với $(P)$), còn 2 đường hoặc 2 mặt dùng $\\cos$.' },
      { id: 'mt2_7', level: 'nhan-biet', question: 'Trong không gian $Oxyz$, hình chiếu vuông góc của điểm $M(a; b; c)$ lên mặt phẳng $(Oxy)$ có tọa độ là', options: ['$(a; b; 0)$', '$(0; 0; c)$', '$(a; 0; c)$', '$(0; b; c)$'], answer: 0, explain: 'Chiếu lên $(Oxy)$ thì giữ nguyên $x, y$ và cho $z = 0$ → $(a; b; 0)$.' },
      { id: 'mt2_8', level: 'thong-hieu', question: 'Mặt phẳng cắt 3 trục tọa độ tại $A(a;0;0), B(0;b;0), C(0;0;c)$ ($abc \\neq 0$) có phương trình đoạn chắn là', options: ['$\\dfrac{x}{a} + \\dfrac{y}{b} + \\dfrac{z}{c} = 1$', '$\\dfrac{x}{a} + \\dfrac{y}{b} + \\dfrac{z}{c} = 0$', '$ax + by + cz = 1$', '$\\dfrac{x}{a} + \\dfrac{y}{b} + \\dfrac{z}{c} = -1$'], answer: 0, explain: 'Phương trình mặt phẳng theo đoạn chắn luôn có vế phải bằng $1$.' }
    ],
    tf: [
      {
        id: 'mtf2_1', level: 'thong-hieu',
        question: 'Trong không gian $Oxyz$, xét các mệnh đề lý thuyết về vectơ và hình học tọa độ:',
        items: [
          { text: 'Tích có hướng $[\\vec{a}, \\vec{b}]$ là một vectơ vuông góc với cả $\\vec{a}$ và $\\vec{b}$.', answer: true, explain: 'Đúng.' },
          { text: 'Nếu hai đường thẳng $d_1, d_2$ có VTCP cùng phương thì chúng chắc chắn song song.', answer: false, explain: 'Sai. Chúng có thể song song hoặc trùng nhau.' },
          { text: 'Mặt phẳng $(Oyz)$ có phương trình là $x = 0$.', answer: true, explain: 'Đúng, mọi điểm thuộc $(Oyz)$ đều có hoành độ $x = 0$.' },
          { text: 'Góc giữa hai mặt phẳng luôn là góc nhọn hoặc góc vuông ($0^\\circ \\le \\varphi \\le 90^\\circ$).', answer: true, explain: 'Đúng, nên trong công thức $\\cos\\varphi$ luôn có dấu giá trị tuyệt đối.' }
        ],
        explain: 'Các tính chất nền tảng của Oxyz — cực dễ mất điểm nếu quên trường hợp trùng nhau.'
      }
    ]
  },
  {
    id: 'm_c3',
    kicker: 'Chương 3',
    title: 'Nguyên Hàm & Tích Phân',
    desc: 'Bảng nguyên hàm cơ bản, tính chất tích phân và công thức diện tích hình phẳng, thể tích khối tròn xoay.',
    mcq: [
      { id: 'mt3_1', level: 'nhan-biet', question: 'Nguyên hàm của hàm số $f(x) = \\dfrac{1}{x}$ ($x \\neq 0$) là', options: ['$\\ln|x| + C$', '$\\ln x + C$', '$-\\dfrac{1}{x^2} + C$', '$e^x + C$'], answer: 0, explain: 'Bắt buộc có trị tuyệt đối: $\\int \\frac{1}{x}\\,dx = \\ln|x| + C$.' },
      { id: 'mt3_2', level: 'nhan-biet', question: 'Nguyên hàm của hàm số $f(x) = a^x$ ($0 < a \\neq 1$) là', options: ['$\\dfrac{a^x}{\\ln a} + C$', '$a^x \\ln a + C$', '$\\dfrac{a^{x+1}}{x+1} + C$', '$a^x + C$'], answer: 0, explain: '$\\int a^x\\,dx = \\frac{a^x}{\\ln a} + C$ (nhớ chia cho $\\ln a$, đừng nhầm với đạo hàm là nhân $\\ln a$).' },
      { id: 'mt3_3', level: 'nhan-biet', question: 'Nguyên hàm của hàm số $f(x) = \\sin x$ là', options: ['$-\\cos x + C$', '$\\cos x + C$', '$\\sin x + C$', '$-\\sin x + C$'], answer: 0, explain: 'Vì $(-\\cos x)\' = \\sin x$ nên $\\int \\sin x\\,dx = -\\cos x + C$.' },
      { id: 'mt3_4', level: 'nhan-biet', question: 'Công thức tính diện tích hình phẳng giới hạn bởi đồ thị hai hàm liên tục $y = f(x), y = g(x)$ và hai đường $x = a, x = b$ ($a < b$) là', options: ['$S = \\int_a^b |f(x) - g(x)|\\,dx$', '$S = \\pi \\int_a^b |f(x) - g(x)|\\,dx$', '$S = \\int_a^b (f(x) - g(x))\\,dx$', '$S = \\int_a^b [f(x) - g(x)]^2\\,dx$'], answer: 0, explain: 'Diện tích KHÔNG có $\\pi$ và bắt buộc có dấu giá trị tuyệt đối $|f(x) - g(x)|$.' },
      { id: 'mt3_5', level: 'nhan-biet', question: 'Thể tích khối tròn xoay tạo thành khi quay hình phẳng giới hạn bởi $y = f(x)$, trục $Ox$, $x = a, x = b$ quanh trục $Ox$ là', options: ['$V = \\pi \\int_a^b [f(x)]^2\\,dx$', '$V = \\int_a^b [f(x)]^2\\,dx$', '$V = \\pi \\int_a^b |f(x)|\\,dx$', '$V = 2\\pi \\int_a^b f(x)\\,dx$'], answer: 0, explain: 'Khối tròn xoay quanh $Ox$ luôn có $\\pi$ phía trước và bình phương $[f(x)]^2$ bên trong tích phân.' },
      { id: 'mt3_6', level: 'thong-hieu', question: 'Nếu một vật thể có thiết diện cắt bởi mặt phẳng vuông góc trục $Ox$ tại $x \\in [a; b]$ có diện tích $S(x)$ liên tục thì thể tích vật thể là', options: ['$V = \\int_a^b S(x)\\,dx$', '$V = \\pi \\int_a^b S(x)\\,dx$', '$V = \\pi \\int_a^b [S(x)]^2\\,dx$', '$V = \\int_a^b |S\'(x)|\\,dx$'], answer: 0, explain: 'Công thức thể tích theo diện tích thiết diện KHÔNG có $\\pi$ và KHÔNG bình phương $S(x)$!' }
    ],
    tf: [
      {
        id: 'mtf3_1', level: 'thong-hieu',
        question: 'Cho $F(x)$ là một nguyên hàm của $f(x)$ liên tục trên $[a; b]$. Xét các mệnh đề sau:',
        items: [
          { text: '$\\int_a^b f(x)\\,dx = F(b) - F(a)$.', answer: true, explain: 'Đúng (Công thức Newton – Leibniz).' },
          { text: '$\\int_a^b f(x)\\,dx = -\\int_b^a f(x)\\,dx$.', answer: true, explain: 'Đúng, đổi cận tích phân thì đổi dấu.' },
          { text: '$\\int [f(x)\\cdot g(x)]\\,dx = \\int f(x)\\,dx \\cdot \\int g(x)\\,dx$.', answer: false, explain: 'Sai! Nguyên hàm của tích KHÔNG bằng tích các nguyên hàm.' },
          { text: '$\\int_a^b f(x)\\,dx = \\int_a^b f(t)\\,dt$.', answer: true, explain: 'Đúng, tích phân không phụ thuộc vào ký hiệu biến lấy tích phân.' }
        ],
        explain: 'Cẩn thận bẫy nguyên hàm của tích — sai lầm kinh điển nhất Chương 3!'
      }
    ]
  },
  {
    id: 'm_c4',
    kicker: 'Chương 4',
    title: 'Thống Kê & Xác Suất Có Điều Kiện',
    desc: 'Khoảng biến thiên, khoảng tứ phân vị, phương sai, độ lệch chuẩn mẫu ghép nhóm, công thức xác suất toàn phần và Bayes.',
    mcq: [
      { id: 'mt4_1', level: 'nhan-biet', question: 'Độ lệch chuẩn $s$ của mẫu số liệu ghép nhóm liên hệ với phương sai $s^2$ bởi công thức', options: ['$s = \\sqrt{s^2}$', '$s = (s^2)^2$', '$s = \\dfrac{s^2}{n}$', '$s = 2s^2$'], answer: 0, explain: 'Độ lệch chuẩn là căn bậc hai số học của phương sai: $s = \\sqrt{s^2}$, cùng đơn vị với số liệu.' },
      { id: 'mt4_2', level: 'nhan-biet', question: 'Khoảng tứ phân vị $\\Delta_Q$ của mẫu số liệu ghép nhóm được định nghĩa là', options: ['$\\Delta_Q = Q_3 - Q_1$', '$\\Delta_Q = Q_3 + Q_1$', '$\\Delta_Q = Q_2 - Q_1$', '$\\Delta_Q = \\dfrac{Q_3 - Q_1}{2}$'], answer: 0, explain: 'Khoảng tứ phân vị $\\Delta_Q = Q_3 - Q_1$ đo độ phân tán của 50% số liệu ở giữa.' },
      { id: 'mt4_3', level: 'nhan-biet', question: 'Công thức tính xác suất có điều kiện $P(A|B)$ với $P(B) > 0$ là', options: ['$P(A|B) = \\dfrac{P(A \\cap B)}{P(B)}$', '$P(A|B) = \\dfrac{P(A \\cap B)}{P(A)}$', '$P(A|B) = P(A) \\cdot P(B)$', '$P(A|B) = P(A) + P(B)$'], answer: 0, explain: 'Xác suất của $A$ với điều kiện $B$ luôn chia cho $P(B)$ ở mẫu.' },
      { id: 'mt4_4', level: 'thong-hieu', question: 'Công thức xác suất toàn phần cho biến cố $A$ theo hai biến cố đối lập $B$ và $\\overline{B}$ là', options: ['$P(A) = P(B)\\cdot P(A|B) + P(\\overline{B})\\cdot P(A|\\overline{B})$', '$P(A) = P(B) + P(\\overline{B})$', '$P(A) = P(A|B) + P(A|\\overline{B})$', '$P(A) = P(B)\\cdot P(\\overline{B})$'], answer: 0, explain: 'Công thức xác suất toàn phần phân rã $A$ theo hai nhánh $B$ và $\\overline{B}$.' },
      { id: 'mt4_5', level: 'thong-hieu', question: 'Nếu $A$ và $B$ là hai biến cố độc lập ($P(B) > 0$) thì khẳng định nào sau đây ĐÚNG?', options: ['$P(A|B) = P(A)$', '$P(A|B) = 0$', '$P(A \\cap B) = 0$', '$P(A|B) = P(B)$'], answer: 0, explain: 'Hai biến cố độc lập nghĩa là việc xảy ra $B$ không làm thay đổi xác suất của $A$: $P(A|B) = P(A)$.' },
      { id: 'mt4_6', level: 'nhan-biet', question: 'Trong thống kê, đại lượng nào ít bị ảnh hưởng bởi các giá trị bất thường (ngoại lệ) nhất?', options: ['Khoảng tứ phân vị $\\Delta_Q$', 'Khoảng biến thiên $R$', 'Số trung bình cộng $\\bar{x}$', 'Phương sai $s^2$'], answer: 0, explain: 'Khoảng tứ phân vị $\\Delta_Q = Q_3 - Q_1$ chỉ phụ thuộc 50% dữ liệu giữa nên rất bền vững trước giá trị ngoại lệ.' }
    ],
    tf: [
      {
        id: 'mtf4_1', level: 'thong-hieu',
        question: 'Xét các khẳng định về Xác suất có điều kiện và Thống kê lớp 12:',
        items: [
          { text: 'Phương sai và độ lệch chuẩn càng nhỏ thì mức độ phân tán của mẫu số liệu càng thấp (đồng đều hơn).', answer: true, explain: 'Đúng.' },
          { text: 'Với mọi biến cố $A, B$ ($P(A)>0, P(B)>0$), ta luôn có $P(A|B) = P(B|A)$.', answer: false, explain: 'Sai! $P(A|B) = \\frac{P(AB)}{P(B)}$ khác $P(B|A) = \\frac{P(AB)}{P(A)}$ khi $P(A) \\neq P(B)$.' },
          { text: 'Công thức Bayes cho phép tính $P(B|A) = \\dfrac{P(B)\\cdot P(A|B)}{P(A)}$.', answer: true, explain: 'Đúng.' },
          { text: 'Khoảng biến thiên $R$ bằng hiệu giữa đầu mút phải nhóm cuối và đầu mút trái nhóm đầu.', answer: true, explain: 'Đúng (với mẫu số liệu ghép nhóm).' }
        ],
        explain: 'Nhớ phân biệt rõ $P(A|B)$ và $P(B|A)$ trong bài toán Bayes!'
      }
    ]
  }
];
