// ==================== NEXA 60-SECOND LESSON GUIDES (GDPT 2018 — TOÁN, LÝ, HÓA, ANH 12) ====================
window.NEXA_LESSON_GUIDES = {
  // ==================== TOÁN HỌC 12 ====================
  toan_c1_b1: {
    title: 'Bài 1: Tính đơn điệu và Cực trị của hàm số',
    summary: 'Nắm vững dấu đạo hàm cấp 1 để xét đồng biến, nghịch biến và tìm điểm cực đại, cực tiểu.',
    keyPoints: [
      'Hàm số đồng biến trên $K$ khi $f\'(x) \\ge 0\\,\\forall x \\in K$ (bằng 0 tại hữu hạn điểm); nghịch biến khi $f\'(x) \\le 0$.',
      'Đổi dấu $f\'(x)$ qua $x_0$: từ $+$ sang $-$ là cực đại; từ $-$ sang $+$ là cực tiểu.',
      'Phân biệt rõ 3 khái niệm: điểm cực trị của hàm số ($x_0$), giá trị cực trị ($y_0 = f(x_0)$), điểm cực trị của đồ thị ($(x_0; y_0)$).'
    ],
    formulas: [
      'Hàm bậc 3 $y = ax^3+bx^2+cx+d$ có 2 cực trị $\\Leftrightarrow \\Delta_{y\'} = b^2 - 3ac > 0$',
      'Hàm bậc 1/1 $y = \\frac{ax+b}{cx+d}$ đơn điệu trên từng khoảng xác định: $ad - bc > 0$ (ĐB), $ad - bc < 0$ (NB)'
    ],
    trap: 'Hàm số $y = \\frac{ax+b}{cx+d}$ KHÔNG bao giờ kết luận đồng biến trên $D_1 \\cup D_2$ — phải dùng chữ "và" (trên từng khoảng)!'
  },
  toan_c1_b2: {
    title: 'Bài 2: Giá trị lớn nhất và Giá trị nhỏ nhất (GTLN – GTNN)',
    summary: 'Tìm Max – Min hàm số liên tục trên đoạn $[a;b]$ và các khoảng mở bằng đạo hàm.',
    keyPoints: [
      'Hàm liên tục trên đoạn $[a;b]$ luôn đạt cả GTLN và GTNN.',
      'Quy trình trên $[a;b]$: giải $f\'(x)=0$ lấy nghiệm $x_i \\in (a;b)$, tính $f(a), f(b), f(x_i)$ rồi so sánh.',
      'Trên khoảng mở $(a;b)$ bắt buộc lập bảng biến thiên và kiểm tra giới hạn tại hai đầu mút.'
    ],
    formulas: [
      '$M = \\max_{[a;b]} f(x) = \\max\\{f(a), f(b), f(x_i)\\}$',
      'Hàm đơn điệu trên $[a;b]$ đạt GTLN và GTNN ngay tại hai đầu mút $a, b$'
    ],
    trap: 'Quên kiểm tra nghiệm $x_i$ có nằm trong đoạn $[a;b]$ không, hoặc nhầm giữa GTLN ($y$) và giá trị $x$ đạt GTLN.'
  },
  toan_c1_b3: {
    title: 'Bài 3: Đường tiệm cận của đồ thị hàm số',
    summary: 'Xác định nhanh tiệm cận đứng, tiệm cận ngang và tiệm cận xiên bằng giới hạn.',
    keyPoints: [
      'Tiệm cận ngang $y = y_0$ khi $\\lim_{x\\to+\\infty} f(x) = y_0$ hoặc $\\lim_{x\\to-\\infty} f(x) = y_0$ (tối đa 2 TCN).',
      'Tiệm cận đứng $x = x_0$ khi ít nhất một giới hạn một bên tại $x_0$ bằng $\\pm\\infty$.',
      'Tiệm cận xiên $y = ax + b$ ($a \\ne 0$) xuất hiện phổ biến ở hàm phân thức bậc 2 / bậc 1.'
    ],
    formulas: [
      '$y = \\frac{ax+b}{cx+d} \\Rightarrow$ TCĐ: $x = -\\frac{d}{c}$, TCN: $y = \\frac{a}{c}$',
      'TCX $y = ax + b$: $a = \\lim_{x\\to\\pm\\infty} \\frac{f(x)}{x} \\ne 0$, $b = \\lim_{x\\to\\pm\\infty}[f(x) - ax]$'
    ],
    trap: 'Nghiệm của mẫu số $x_0$ KHÔNG phải tiệm cận đứng nếu nó bị triệt tiêu với nghiệm tử số (hoặc làm hàm không xác định bên nào gần $x_0$ như căn thức).'
  },
  toan_c1_b4: {
    title: 'Bài 4: Khảo sát sự biến thiên và Đồ thị hàm số',
    summary: 'Nhận diện nhanh đồ thị bậc 3, hàm phân thức bậc 1/1, bậc 2/1 và giao điểm trục tọa độ.',
    keyPoints: [
      'Nhánh cuối bên phải đi lên $\\Leftrightarrow a > 0$; đi xuống $\\Leftrightarrow a < 0$.',
      'Giao với trục $Oy$ (cho $x = 0$) cho biết dấu hệ số tự do $d$ (bậc 3) hoặc $\\frac{b}{d}$ (phân thức).',
      'Tâm đối xứng của đồ thị hàm bậc 3 là điểm uốn ($y\'\'=0$); của hàm phân thức là giao điểm hai tiệm cận.'
    ],
    formulas: [
      'Bậc 3: $x_I = -\\frac{b}{3a}$; Phân thức bậc 1/1: $I\\left(-\\frac{d}{c}; \\frac{a}{c}\\right)$',
      'Số giao điểm $f(x) = m$ là số giao điểm của đồ thị $(C)$ và đường thẳng nằm ngang $y = m$'
    ],
    trap: 'Nhầm đồ thị của $f(x)$ với đồ thị của $f\'(x)$ — luôn đọc kỹ trục tung ghi $y=f(x)$ hay $y=f\'(x)$!'
  },
  toan_c2_b1: {
    title: 'Bài 1: Vectơ và các phép toán trong không gian',
    summary: 'Quy tắc hình hộp, quy tắc 3 điểm, tích vô hướng và góc giữa hai vectơ trong không gian.',
    keyPoints: [
      'Quy tắc hình hộp: $\\overrightarrow{AB} + \\overrightarrow{AD} + \\overrightarrow{AA\'} = \\overrightarrow{AC\'}$.',
      'Quy tắc trung điểm: $I$ là trung điểm $AB \\Leftrightarrow \\overrightarrow{MA} + \\overrightarrow{MB} = 2\\overrightarrow{MI}$.',
      'Quy tắc trọng tâm: $G$ là trọng tâm $\\Delta ABC \\Leftrightarrow \\overrightarrow{MA} + \\overrightarrow{MB} + \\overrightarrow{MC} = 3\\overrightarrow{MG}$.'
    ],
    formulas: [
      '$\\vec{a}\\cdot\\vec{b} = |\\vec{a}|\\cdot|\\vec{b}|\\cdot\\cos(\\vec{a},\\vec{b})$',
      '$\\vec{a} \\perp \\vec{b} \\Leftrightarrow \\vec{a}\\cdot\\vec{b} = 0$'
    ],
    trap: 'Góc giữa hai vectơ $(\\vec{a}, \\vec{b}) \\in [0^\\circ; 180^\\circ]$ có thể tù (nhớ đưa về chung gốc trước khi đọc góc!).'
  },
  toan_c2_b2: {
    title: 'Bài 2: Hệ trục tọa độ Oxyz trong không gian',
    summary: 'Tọa độ điểm, tọa độ vectơ, hình chiếu vuông góc lên các trục và mặt phẳng tọa độ.',
    keyPoints: [
      '$\\overrightarrow{OM} = x\\vec{i} + y\\vec{j} + z\\vec{k} \\Leftrightarrow M(x; y; z)$.',
      'Hình chiếu của $M(x;y;z)$ lên trục/mặt nào thì giữ nguyên tọa độ đó, các tọa độ còn lại bằng $0$.',
      'Điểm đối xứng qua mặt phẳng tọa độ đổi dấu tọa độ khuyết; qua trục đổi dấu hai tọa độ khuyết.'
    ],
    formulas: [
      '$\\overrightarrow{AB} = (x_B - x_A;\\; y_B - y_A;\\; z_B - z_A)$',
      'Trung điểm $I\\left(\\frac{x_A+x_B}{2}; \\frac{y_A+y_B}{2}; \\frac{z_A+z_B}{2}\\right)$, Trọng tâm $G = \\frac{A+B+C}{3}$'
    ],
    trap: 'Nhầm thứ tự $\\overrightarrow{AB} = B - A$ thành $A - B$, hoặc nhầm hình chiếu với điểm đối xứng.'
  },
  toan_c2_b3: {
    title: 'Bài 3: Biểu thức tọa độ các phép toán vectơ',
    summary: 'Độ dài vectơ, tích vô hướng, góc giữa hai vectơ và tích có hướng trong Oxyz.',
    keyPoints: [
      'Cộng, trừ, nhân số thực thực hiện trực tiếp theo từng hoành độ, tung độ, cao độ.',
      'Hai vectơ cùng phương $\\vec{a} = k\\vec{b}$ khi tỉ số từng cặp tọa độ tương ứng bằng nhau.',
      'Tích có hướng $[\\vec{a}, \\vec{b}]$ tạo vectơ vuông góc với cả $\\vec{a}$ và $\\vec{b}$, dùng tìm VTPT mặt phẳng.'
    ],
    formulas: [
      '$|\\vec{a}| = \\sqrt{a_1^2 + a_2^2 + a_3^2}$; $\\quad \\vec{a}\\cdot\\vec{b} = a_1b_1 + a_2b_2 + a_3b_3$',
      '$\\cos(\\vec{a},\\vec{b}) = \\frac{a_1b_1+a_2b_2+a_3b_3}{\\sqrt{a_1^2+a_2^2+a_3^2}\\cdot\\sqrt{b_1^2+b_2^2+b_3^2}}$'
    ],
    trap: 'Khi tìm góc giữa 2 đường thẳng lấy $|\\cos|$, còn góc giữa 2 vectơ KHÔNG lấy trị tuyệt đối!'
  },
  toan_c3_b1: {
    title: 'Bài 1: Nguyên hàm và Bảng nguyên hàm cơ bản',
    summary: 'Định nghĩa $F\'(x) = f(x)$, tính chất tuyến tính và thuộc nằm lòng bảng nguyên hàm sơ cấp.',
    keyPoints: [
      'Mọi hàm số liên tục trên $K$ đều có nguyên hàm trên $K$; họ nguyên hàm sai khác nhau hằng số $+ C$.',
      'Tính chất: $\\int [f(x) \\pm g(x)]dx = \\int f(x)dx \\pm \\int g(x)dx$ (KHÔNG tách tích hay thương!).',
      'Khi có hàm hợp bậc nhất $ax + b$, nhớ nhân thêm $\\frac{1}{a}$ phía trước.'
    ],
    formulas: [
      '$\\int x^\\alpha dx = \\frac{x^{\\alpha+1}}{\\alpha+1}+C\\;(\\alpha\\ne -1)$; $\\quad \\int \\frac{1}{x}dx = \\ln|x|+C$',
      '$\\int e^x dx = e^x+C$; $\\quad \\int \\cos x\\,dx = \\sin x+C$; $\\quad \\int \\sin x\\,dx = -\\cos x+C$'
    ],
    trap: 'Cực hay nhầm dấu nguyên hàm của $\\sin x$ (là $-\\cos x$) với đạo hàm của $\\sin x$ (là $+\\cos x$), và quên $\\frac{1}{a}$ ở $\\int e^{ax+b}dx$.'
  },
  toan_c3_b2: {
    title: 'Bài 2: Tích phân và Các tính chất cốt lõi',
    summary: 'Công thức Newton – Leibniz, đổi cận, tách cận và giá trị tích phân không phụ thuộc biến.',
    keyPoints: [
      'Công thức Newton – Leibniz: $\\int_a^b f(x)dx = F(b) - F(a)$.',
      'Đảo cận đổi dấu: $\\int_a^b f(x)dx = -\\int_b^a f(x)dx$; hai cận trùng nhau thì tích phân bằng $0$.',
      'Tách cận: $\\int_a^b f(x)dx = \\int_a^c f(x)dx + \\int_c^b f(x)dx$ với mọi $c$.'
    ],
    formulas: [
      '$\\int_a^b f(x)dx = \\int_a^b f(t)dt = F(b) - F(a)$',
      '$\\int_a^b k\\cdot f(x)dx = k\\int_a^b f(x)dx$'
    ],
    trap: 'Tính $F(a) - F(b)$ ngược dấu, hoặc quên đổi dấu khi đảo cận tích phân.'
  },
  toan_c3_b3: {
    title: 'Bài 3: Ứng dụng hình học của Tích phân',
    summary: 'Tính diện tích hình phẳng giới hạn bởi các đường cong và thể tích khối tròn xoay.',
    keyPoints: [
      'Diện tích hình phẳng LUÔN có dấu trị tuyệt đối $|f(x) - g(x)|$ trong tích phân.',
      'Thể tích vật thể có thiết diện $S(x)$ là $V = \\int_a^b S(x)dx$ (KHÔNG có $\\pi$).',
      'Thể tích khối tròn xoay quay quanh $Ox$ CÓ hệ số $\\pi$ và bình phương $f^2(x)$.'
    ],
    formulas: [
      'Diện tích: $S = \\int_a^b |f(x) - g(x)|\\,dx$',
      'Khối tròn xoay quanh $Ox$: $V = \\pi \\int_a^b [f(x)]^2\\,dx$'
    ],
    trap: 'Quên hệ số $\\pi$ hoặc quên bình phương $f(x)$ trong công thức thể tích tròn xoay $V = \\pi \\int_a^b f^2(x)dx$!'
  },
  toan_c4_b1: {
    title: 'Bài 1: Các số đặc trưng đo độ phân tán mẫu số liệu ghép nhóm',
    summary: 'Khoảng biến thiên $R$, khoảng tứ phân vị $\\Delta_Q$, phương sai $s^2$ và độ lệch chuẩn $s$.',
    keyPoints: [
      'Khoảng biến thiên $R = u_{k+1} - u_1$ dễ bị ảnh hưởng bởi giá trị ngoại lệ.',
      'Khoảng tứ phân vị $\\Delta_Q = Q_3 - Q_1$ đo độ phân tán của 50% số liệu ở giữa, không bị ảnh hưởng bởi giá trị ngoại lệ.',
      'Phương sai $s^2$ và độ lệch chuẩn $s = \\sqrt{s^2}$ càng nhỏ thì số liệu càng tập trung (ổn định).'
    ],
    formulas: [
      '$\\Delta_Q = Q_3 - Q_1$; $\\quad s^2 = \\frac{1}{n}\\sum n_i(c_i - \\bar{x})^2 = \\frac{1}{n}\\sum n_i c_i^2 - \\bar{x}^2$',
      'Độ lệch chuẩn: $s = \\sqrt{s^2}$ (cùng đơn vị với số liệu mẫu)'
    ],
    trap: 'Đề hỏi độ lệch chuẩn $s$ nhưng quên lấy căn bậc hai của phương sai $s^2$, hoặc nhầm $s^2$ với $\\Delta_Q$.'
  },
  toan_c4_b2: {
    title: 'Bài 2: Xác suất có điều kiện và Công thức Bayes',
    summary: 'Tính xác suất $P(A|B)$, công thức nhân xác suất, xác suất toàn phần và định lí Bayes.',
    keyPoints: [
      '$P(A|B)$ là xác suất xảy ra $A$ khi BIẾT $B$ đã xảy ra ($P(B) > 0$).',
      'Hai biến cố độc lập $\\Leftrightarrow P(A|B) = P(A)$ và $P(AB) = P(A)\\cdot P(B)$.',
      'Công thức Bayes dùng để tính xác suất nguyên nhân ngược lại sau khi đã quan sát được kết quả.'
    ],
    formulas: [
      '$P(A|B) = \\frac{P(AB)}{P(B)}$; $\\quad P(A) = P(B)P(A|B) + P(\\bar{B})P(A|\\bar{B})$',
      'Bayes: $P(B|A) = \\frac{P(B)\\cdot P(A|B)}{P(A)}$'
    ],
    trap: 'Đảo ngược thứ tự $P(A|B)$ với $P(B|A)$ — hãy xác định rõ sự kiện nào ĐÃ BIẾT để đặt ở phía sau dấu gạch đứng!'
  },

  // ==================== VẬT LÍ 12 ====================
  vl_c1_b1: {
    title: 'Bài 1: Cấu trúc của chất và Sự chuyển thể',
    summary: 'Mô hình động học phân tử, chất rắn kết tinh/vô định hình, nóng chảy, bay hơi và sôi.',
    keyPoints: [
      'Các chất cấu tạo từ hạt riêng biệt chuyển động nhiệt không ngừng; nhiệt độ càng cao chuyển động càng nhanh.',
      'Chất rắn kết tinh có cấu trúc tinh thể và nhiệt độ nóng chảy xác định; chất rắn vô định hình (thủy tinh, nhựa, sáp) thì không.',
      'Bay hơi xảy ra ở MỌI nhiệt độ trên mặt thoáng; sự sôi xảy ra ở nhiệt độ xác định trong cả lòng và mặt thoáng chất lỏng.'
    ],
    formulas: [
      'Lực tương tác: $F_{\\text{rắn}} > F_{\\text{lỏng}} > F_{\\text{khí}}$',
      'Khoảng cách phân tử: $r_{\\text{rắn}} < r_{\\text{lỏng}} \\ll r_{\\text{khí}}$'
    ],
    trap: 'Nhầm bay hơi với sự sôi, hoặc quên trong suốt quá trình nóng chảy/sôi của chất tinh khiết thì nhiệt độ KHÔNG ĐỔI.'
  },
  vl_c1_b2: {
    title: 'Bài 2: Nội năng và Định luật I Nhiệt động lực học',
    summary: 'Khái niệm nội năng $U$, hai cách làm thay đổi nội năng và quy ước dấu của $\\Delta U = A + Q$.',
    keyPoints: [
      'Nội năng $U = W_đ + W_t$ là tổng động năng và thế năng tương tác của các phân tử cấu tạo nên vật, phụ thuộc nhiệt độ $T$ và thể tích $V$.',
      'Hai cách làm đổi nội năng: Thực hiện công (có chuyển hóa dạng năng lượng) và Truyền nhiệt (chỉ truyền nội năng từ nóng sang lạnh).',
      'Quy ước dấu: Nhận ($>0$), Tỏa/Thực hiện ($<0$).'
    ],
    formulas: [
      '$\\Delta U = A + Q$ (với $Q>0$: nhận nhiệt, $Q<0$: tỏa nhiệt; $A>0$: nhận công, $A<0$: sinh công)',
      'Khí giãn nở đẩy pit-tông (sinh công): $A = -p\\Delta V < 0$'
    ],
    trap: 'Sai dấu của công $A$ khi khí dãn nở (khí sinh công $\\Rightarrow A < 0$) hoặc khí tỏa nhiệt ($Q < 0$).'
  },
  vl_c1_b3: {
    title: 'Bài 3: Nhiệt độ và Thang nhiệt độ (Celsius – Kelvin)',
    summary: 'Chiều truyền nhiệt, cân bằng nhiệt, độ không tuyệt đối và chuyển đổi giữa $^\\circ\\text{C}$ và $\\text{K}$.',
    keyPoints: [
      'Nhiệt tự truyền từ vật có nhiệt độ cao hơn sang vật có nhiệt độ thấp hơn cho đến khi cân bằng nhiệt.',
      'Thang Kelvin có điểm gốc $0\\text{ K} = -273,15^\\circ\\text{C}$ (độ không tuyệt đối — không thể có nhiệt độ âm Kelvin).',
      'Độ biến thiên nhiệt độ ở hai thang là bằng nhau: $\\Delta T(\\text{K}) = \\Delta t(^\\circ\\text{C})$.'
    ],
    formulas: [
      '$T(\\text{K}) = t(^\\circ\\text{C}) + 273,15 \\approx t + 273$',
      '$\\Delta T(\\text{K}) = \\Delta t(^\\circ\\text{C})$'
    ],
    trap: 'Nhầm lấy $\\Delta T = \\Delta t + 273$ — phép cộng 273 CHỈ dùng cho nhiệt độ tại một trạng thái, KHÔNG dùng cho độ tăng/giảm nhiệt độ!'
  },
  vl_c1_b4: {
    title: 'Bài 4: Nhiệt dung riêng',
    summary: 'Định nghĩa, đơn vị và phương trình cân bằng nhiệt khi vật tăng/giảm nhiệt độ.',
    keyPoints: [
      'Nhiệt dung riêng $c$ là nhiệt lượng cần cung cấp để $1\\text{ kg}$ chất tăng thêm $1\\text{ K}$ (hay $1^\\circ\\text{C}$).',
      'Đơn vị SI của nhiệt dung riêng là $\\text{J/(kg}\\cdot\\text{K)}$.',
      'Nước có nhiệt dung riêng rất lớn ($\\approx 4200\\text{ J/(kg}\\cdot\\text{K)}$) nên điều hòa khí hậu tốt.'
    ],
    formulas: [
      '$Q = m\\cdot c\\cdot \\Delta T \\Rightarrow c = \\frac{Q}{m\\cdot \\Delta T}$',
      'Cân bằng nhiệt: $Q_{\\text{tỏa}} = Q_{\\text{thu}}$'
    ],
    trap: 'Quên đổi khối lượng từ gam sang kilôgam ($1\\text{ kg} = 1000\\text{ g}$) hoặc dùng sai nhiệt dung riêng khi chất đã chuyển thể.'
  },
  vl_c1_b5: {
    title: 'Bài 5: Nhiệt nóng chảy riêng',
    summary: 'Định nghĩa $\\lambda$, đơn vị $\\text{J/kg}$ và nhiệt lượng làm nóng chảy hoàn toàn chất rắn.',
    keyPoints: [
      'Nhiệt nóng chảy riêng $\\lambda$ là nhiệt lượng cần để làm nóng chảy hoàn toàn $1\\text{ kg}$ chất rắn ở nhiệt độ nóng chảy.',
      'Trong giai đoạn đang nóng chảy, vật thu nhiệt nhưng nhiệt độ không tăng (nhiệt lượng dùng phá vỡ liên kết tinh thể).',
      'Đơn vị SI là $\\text{J/kg}$.'
    ],
    formulas: [
      '$Q = \\lambda\\cdot m \\Rightarrow \\lambda = \\frac{Q}{m}$',
      'Nhiệt lượng tổng từ rắn $t_1 < t_{\\text{nc}}$ đến lỏng $t_2 > t_{\\text{nc}}$: $Q = mc_{\\text{r}}(t_{\\text{nc}}-t_1) + \\lambda m + mc_{\\text{l}}(t_2-t_{\\text{nc}})$'
    ],
    trap: 'Quên tính giai đoạn làm nóng vật rắn lên đến nhiệt độ nóng chảy trước khi áp dụng $Q = \\lambda m$.'
  },
  vl_c1_b6: {
    title: 'Bài 6: Nhiệt hóa hơi riêng',
    summary: 'Định nghĩa $L$, đơn vị $\\text{J/kg}$ và ứng dụng tính nhiệt lượng hóa hơi của chất lỏng.',
    keyPoints: [
      'Nhiệt hóa hơi riêng $L$ là nhiệt lượng cần để làm hóa hơi hoàn toàn $1\\text{ kg}$ chất lỏng ở nhiệt độ sôi.',
      'Phụ thuộc bản chất chất lỏng và nhiệt độ (khi nhiệt độ tăng, $L$ giảm).',
      'Khi hóa hơi, các phân tử thắng lực hút giữa chúng và thực hiện công đẩy khí quyển.'
    ],
    formulas: [
      '$Q = L\\cdot m \\Rightarrow L = \\frac{Q}{m}$',
      'Công suất đun: $P\\cdot t\\cdot H = m\\cdot L$ (với $H$ là hiệu suất)'
    ],
    trap: 'Đề cho phần khối lượng nước bị bay hơi $\\Delta m$ (chứ không phải toàn bộ khối lượng ban đầu $m_0$)!'
  },
  vl_c2_b1: {
    title: 'Bài 1: Mô hình động học phân tử chất khí',
    summary: 'Tính chất khí lí tưởng, chuyển động Brown, số mol và hằng số Avogadro.',
    keyPoints: [
      'Khí lí tưởng coi phân tử là chất điểm, chỉ tương tác khi va chạm đàn hồi với nhau và với thành bình.',
      'Áp suất chất khí gây ra bởi sự va chạm liên tục của các phân tử khí lên thành bình.',
      '1 mol bất kỳ chất nào đều chứa $N_A = 6,02 \\times 10^{23}$ phân tử.'
    ],
    formulas: [
      '$n = \\frac{m}{M} = \\frac{N}{N_A}$; $\\quad N_A \\approx 6,02 \\times 10^{23}\\text{ mol}^{-1}$',
      'Điều kiện tiêu chuẩn (2018): $25^\\circ\\text{C}, 1\\text{ bar} \\Rightarrow 24,79\\text{ l}$; (cũ): $0^\\circ\\text{C}, 1\\text{ atm} \\Rightarrow 22,4\\text{ l}$'
    ],
    trap: 'Nhầm lẫn giữa khí thực và khí lí tưởng: khí lí tưởng bỏ qua thể tích riêng phân tử và lực tương tác khi không va chạm.'
  },
  vl_c2_b2: {
    title: 'Bài 2: Định luật Boyle (Quá trình đẳng nhiệt)',
    summary: 'Quan hệ tỉ lệ nghịch giữa áp suất $p$ và thể tích $V$ khi $T = \\text{const}$ và dạng đường đẳng nhiệt.',
    keyPoints: [
      'Khi nhiệt độ không đổi, áp suất tỉ lệ nghịch với thể tích: $pV = \\text{const}$.',
      'Trong hệ $(p,V)$ đường đẳng nhiệt là nhánh hypebol (đường ứng với $T_2 > T_1$ nằm phía trên xa gốc hơn).',
      'Trong hệ $(p,T)$ và $(V,T)$ đường đẳng nhiệt là đường thẳng vuông góc với trục $T$.'
    ],
    formulas: [
      '$p_1 V_1 = p_2 V_2$',
      'Bơm bóng (ban đầu có khí $p_0$): $p_2 V = p_0 V + n p_0 V_b$'
    ],
    trap: 'Phân biệt kỹ "nén" ($V$ giảm, $p$ tăng) vs "dãn nở" ($V$ tăng, $p$ giảm) và "giá trị sau" vs "độ thay đổi"!'
  },
  vl_c2_b3: {
    title: 'Bài 3: Định luật Charles (Quá trình đẳng áp)',
    summary: 'Quan hệ tỉ lệ thuận giữa thể tích $V$ và nhiệt độ tuyệt đối $T$ khi $p = \\text{const}$.',
    keyPoints: [
      'Khi áp suất không đổi, thể tích tỉ lệ thuận với nhiệt độ tuyệt đối $T$ (Kelvin — KHÔNG phải độ C!).',
      'Đường đẳng áp trong hệ $(V,T)$ là đường thẳng kéo dài đi qua gốc tọa độ $O$.',
      'Trong hệ $(V,t^\\circ\\text{C})$ đường đẳng áp cắt trục hoành tại $-273,15^\\circ\\text{C}$.'
    ],
    formulas: [
      '$\\frac{V_1}{T_1} = \\frac{V_2}{T_2} = \\text{const}$',
      'Quá trình đẳng tích ($V = \\text{const}$): $\\frac{p_1}{T_1} = \\frac{p_2}{T_2}$'
    ],
    trap: 'THAY THẲNG ĐỘ C ($t^\\circ\\text{C}$) VÀO TỈ SỐ $\\frac{V_1}{T_1} = \\frac{V_2}{T_2}$ LÀ SAI NGAY LẬP TỨC — luôn đổi sang Kelvin $T = t + 273$!'
  },
  vl_c2_b4: {
    title: 'Bài 4: Phương trình trạng thái khí lí tưởng',
    summary: 'Phương trình tổng quát cho khối khí xác định và phương trình Clapeyron $pV = nRT$.',
    keyPoints: [
      'Áp dụng cho quá trình bất kỳ khi lượng khí không đổi: $\\frac{p_1 V_1}{T_1} = \\frac{p_2 V_2}{T_2}$.',
      'Phương trình Clapeyron liên hệ trực tiếp số mol $n$, khối lượng $m$, khối lượng riêng $\\rho$.',
      'Chú ý đồng nhất đơn vị của $R$: dùng $8,31\\text{ J/(mol}\\cdot\\text{K)}$ thì $p$ phải là $\\text{Pa}$ và $V$ là $\\text{m}^3$.'
    ],
    formulas: [
      '$\\frac{p_1 V_1}{T_1} = \\frac{p_2 V_2}{T_2}$; $\\quad pV = nRT = \\frac{m}{M}RT$',
      'Khối lượng riêng: $\\rho = \\frac{pM}{RT}$'
    ],
    trap: 'Dùng $R = 8,31$ nhưng để $V$ theo đơn vị lít hoặc $p$ theo atm (quên đổi $1\\text{ atm} = 1,013\\times 10^5\\text{ Pa}$, $1\\text{ l} = 10^{-3}\\text{ m}^3$).'
  },
  vl_c2_b5: {
    title: 'Bài 5: Áp suất khí theo mô hình động học & Động năng phân tử',
    summary: 'Liên hệ vi mô giữa áp suất $p$, mật độ phân tử $\\mu$, tốc độ căn quân phương và động năng tịnh tiến.',
    keyPoints: [
      'Động năng tịnh tiến trung bình của phân tử khí CHỈ phụ thuộc nhiệt độ tuyệt đối $T$ (không phụ thuộc loại khí!).',
      'Áp suất khí tỉ lệ thuận với mật độ phân tử $\\mu = \\frac{N}{V}$ và động năng trung bình $\\overline{E}_đ$.',
      'Hằng số Boltzmann $k = \\frac{R}{N_A} \\approx 1,38 \\times 10^{-23}\\text{ J/K}$.'
    ],
    formulas: [
      '$p = \\frac{1}{3}\\mu m \\overline{v^2} = \\frac{2}{3}\\mu \\overline{E}_đ = \\mu k T$',
      '$\\overline{E}_đ = \\frac{3}{2}kT$; $\\quad v_{\\text{rms}} = \\sqrt{\\overline{v^2}} = \\sqrt{\\frac{3RT}{M}}$'
    ],
    trap: 'Nhầm $v_{\\text{rms}}$ phụ thuộc khối lượng mol $M$ còn $\\overline{E}_đ = \\frac{3}{2}kT$ KHÔNG phụ thuộc loại khí!'
  },
  vl_c3_b1: {
    title: 'Bài 1: Từ trường và Cảm ứng từ',
    summary: 'Đường sức từ, từ trường đều, quy tắc nắm bàn tay phải và đơn vị Tesla (T).',
    keyPoints: [
      'Từ trường tồn tại quanh nam châm và dòng điện; tính chất cơ bản là tác dụng lực từ lên nam châm/dòng điện khác.',
      'Đường sức từ là đường cong kín (vào Nam, ra Bắc bên ngoài nam châm) và không cắt nhau.',
      'Từ trường đều có các đường sức song song, cùng chiều và cách đều nhau.'
    ],
    formulas: [
      '$B = \\frac{F}{I\\cdot L\\cdot \\sin\\alpha}$ (đơn vị: Tesla, $\\text{T}$)',
      'Dây dẫn thẳng dài: $B = 2\\cdot 10^{-7}\\frac{I}{r}$; Ống dây: $B = 4\\pi\\cdot 10^{-7}nI$'
    ],
    trap: 'Nhầm chiều đường sức từ bên trong nam châm (từ Nam sang Bắc) với bên ngoài nam châm (từ Bắc sang Nam).'
  },
  vl_c3_b2: {
    title: 'Bài 2: Lực từ tác dụng lên đoạn dây dẫn mang dòng điện',
    summary: 'Công thức $F = BIL\\sin\\alpha$ và quy tắc bàn tay trái xác định chiều lực từ.',
    keyPoints: [
      'Lực từ vuông góc với cả đoạn dây mang dòng điện và vectơ cảm ứng từ $\\vec{B}$.',
      'Quy tắc bàn tay trái: $\\vec{B}$ đâm vào lòng bàn tay, chiều cổ tay đến ngón tay là chiều dòng điện $I$, ngón cái choãi $90^\\circ$ chỉ chiều $\\vec{F}$.',
      'Khi dây dẫn song song đường sức từ ($\\alpha = 0^\\circ$ hoặc $180^\\circ$) thì lực từ bằng $0$.'
    ],
    formulas: [
      '$F = B\\cdot I\\cdot L\\cdot \\sin\\alpha$',
      'Lực cực đại khi dây vuông góc $\\vec{B}$: $F_{\\max} = B\\cdot I\\cdot L$'
    ],
    trap: 'Nhầm góc $\\alpha$ (góc giữa dây dẫn và $\\vec{B}$) hoặc dùng nhầm tay phải thay vì bàn tay trái!'
  },
  vl_c3_b3: {
    title: 'Bài 3: Từ thông và Hiện tượng Cảm ứng điện từ',
    summary: 'Công thức từ thông $\\Phi$, định luật Lenz xác định chiều dòng cảm ứng và định luật Faraday.',
    keyPoints: [
      'Dòng điện cảm ứng chỉ xuất hiện khi TỪ THÔNG qua mạch kín BIẾN THIÊN.',
      'Định luật Lenz: dòng cảm ứng có chiều sao cho từ trường của nó chống lại nguyên nhân sinh ra nó.',
      'Độ lớn suất điện động cảm ứng tỉ lệ thuận với tốc độ biến thiên từ thông.'
    ],
    formulas: [
      '$\\Phi = N\\cdot B\\cdot S\\cdot \\cos\\alpha$ (đơn vị Weber, $\\text{Wb}$)',
      'Faraday: $|e_c| = \\left|\\frac{\\Delta\\Phi}{\\Delta t}\\right| = N\\left|\\frac{\\Delta(BS\\cos\\alpha)}{\\Delta t}\\right|$'
    ],
    trap: 'Góc $\\alpha$ trong $\\Phi = NBS\\cos\\alpha$ là góc giữa $\\vec{B}$ và PHÁP TUYẾN $\\vec{n}$ của khung dây (nếu đề cho góc hợp với mặt phẳng khung là $\\beta$ thì $\\alpha = 90^\\circ - \\beta$)!'
  },
  vl_c3_b4: {
    title: 'Bài 4: Dòng điện xoay chiều và Máy biến áp',
    summary: 'Giá trị hiệu dụng, cực đại, tần số dòng xoay chiều và nguyên lí máy biến áp lí tưởng.',
    keyPoints: [
      'Giá trị hiệu dụng bằng giá trị cực đại chia $\\sqrt{2}$ (dùng đo bằng ampe kế, vôn kế xoay chiều).',
      'Dòng điện xoay chiều đổi chiều $2f$ lần trong 1 giây (mạng điện VN $f = 50\\text{ Hz}$ đổi chiều 100 lần/s).',
      'Máy biến áp hoạt động dựa trên hiện tượng cảm ứng điện từ, CHỈ biến đổi điện áp xoay chiều (không hoạt động với dòng 1 chiều không đổi!).'
    ],
    formulas: [
      '$I = \\frac{I_0}{\\sqrt{2}}$; $\\quad U = \\frac{U_0}{\\sqrt{2}}$; $\\quad E_0 = \\omega N B S$',
      'Máy biến áp lí tưởng: $\\frac{U_1}{U_2} = \\frac{N_1}{N_2} = \\frac{I_2}{I_1}$'
    ],
    trap: 'Cấp điện áp 1 chiều không đổi vào máy biến áp thì $U_2 = 0$; và nhớ máy biến áp KHÔNG làm thay đổi tần số $f$!'
  },
  vl_c3_b5: {
    title: 'Bài 5: Điện từ trường và Sóng điện từ',
    summary: 'Bản chất sóng ngang của sóng điện từ, đồng pha của $\\vec{E}$ và $\\vec{B}$, tốc độ truyền trong chân không.',
    keyPoints: [
      'Điện trường biến thiên sinh ra từ trường biến thiên và ngược lại, lan truyền tạo thành sóng điện từ.',
      'Sóng điện từ là sóng NGANG ($\vec{E} \\perp \\vec{B} \\perp \\vec{v}$), truyền được trong chân không với tốc độ $c = 3\\times 10^8\\text{ m/s}$.',
      'Tại mọi điểm trên phương truyền sóng, $\\vec{E}$ và $\\vec{B}$ luôn dao động CÙNG PHA.'
    ],
    formulas: [
      '$\\lambda = c\\cdot T = \\frac{c}{f}$ (trong chân không $c = 3\\times 10^8\\text{ m/s}$)',
      'Thứ tự bước sóng giảm dần: Vô tuyến > Hồng ngoại > Ánh sáng nhìn thấy > Tử ngoại > Tia X > Tia Gamma'
    ],
    trap: 'Nhầm $\\vec{E}$ và $\\vec{B}$ vuông pha nhau — chúng vuông PHƯƠNG trong không gian nhưng CÙNG PHA theo thời gian!'
  },
  vl_c4_b1: {
    title: 'Bài 1: Cấu trúc hạt nhân và Độ hụt khối',
    summary: 'Kí hiệu $^A_Z X$, số proton, neutron, nucleon, đồng vị và công thức độ hụt khối $\\Delta m$.',
    keyPoints: [
      'Hạt nhân $^A_Z X$ gồm $Z$ proton và $N = A - Z$ neutron (tổng $A$ nucleon).',
      'Đồng vị là các hạt nhân có cùng số proton $Z$ nhưng khác số neutron $N$ (khác số khối $A$).',
      'Khối lượng hạt nhân luôn nhỏ hơn tổng khối lượng các nucleon riêng rẽ tạo nên nó (độ hụt khối $\\Delta m > 0$).'
    ],
    formulas: [
      '$R = 1,2\\times 10^{-15}\\cdot A^{1/3}\\text{ (m)}$; $\\quad \\Delta m = Z m_p + (A-Z)m_n - m_X$',
      '$1\\text{ amu} \\approx 931,5\\text{ MeV}/c^2$'
    ],
    trap: 'Đề hỏi số neutron nhưng lại trả lời nhầm số khối $A$ hoặc số proton $Z$!'
  },
  vl_c4_b2: {
    title: 'Bài 2: Năng lượng liên kết & Phản ứng hạt nhân',
    summary: 'Năng lượng liên kết riêng đặc trưng độ bền vững, phản ứng phân hạch và nhiệt hạch.',
    keyPoints: [
      'Hạt nhân có năng lượng liên kết RIÊNG $E_{\\text{lkr}} = E_{\\text{lk}}/A$ càng lớn thì càng bền vững (bền nhất vùng $50 \\le A \\le 70$, như $^{56}\\text{Fe}$).',
      'Phản ứng hạt nhân bảo toàn: số nucleon ($A$), điện tích ($Z$), năng lượng toàn phần và động lượng (KHÔNG bảo toàn khối lượng nghỉ!).',
      'Phân hạch là hạt nhân nặng vỡ thành 2 hạt trung bình; Nhiệt hạch là 2 hạt rất nhẹ tổng hợp thành hạt nặng hơn.'
    ],
    formulas: [
      '$E_{\\text{lk}} = \\Delta m\\cdot c^2$; $\\quad E_{\\text{lkr}} = \\frac{E_{\\text{lk}}}{A}$',
      'Năng lượng phản ứng: $\\Delta E = (m_{\\text{trước}} - m_{\\text{sau}})c^2 = E_{\\text{lk sau}} - E_{\\text{lk trước}}$'
    ],
    trap: 'Đánh giá độ bền vững bằng $E_{\\text{lk}}$ thay vì $E_{\\text{lkr}}$, hoặc nhầm định luật bảo toàn khối lượng (phản ứng hạt nhân KHÔNG bảo toàn khối lượng!).'
  },
  vl_c4_b3: {
    title: 'Bài 3: Hiện tượng Phóng xạ và Chu kì bán rã',
    summary: 'Bản chất tia $\\alpha, \\beta^-, \\beta^+, \\gamma$, định luật phóng xạ $N(t)$ và độ phóng xạ $H$.',
    keyPoints: [
      'Phóng xạ là quá trình tự phát, ngẫu nhiên, KHÔNG phụ thuộc nhiệt độ, áp suất hay tác động bên ngoài.',
      'Tia $\\alpha$ ($^4_2\\text{He}$), $\\beta^-$ ($e^-$), $\\beta^+$ ($e^+$) bị lệch trong điện/từ trường; tia $\\gamma$ là sóng điện từ không mang điện nên KHÔNG lệch.',
      'Sau mỗi chu kì bán rã $T$, số hạt nhân phóng xạ còn lại giảm đi một nửa.'
    ],
    formulas: [
      '$N(t) = N_0\\cdot 2^{-t/T} = N_0 e^{-\\lambda t}$; $\\quad \\lambda = \\frac{\\ln 2}{T}$',
      'Số hạt bị phân rã: $\\Delta N = N_0(1 - 2^{-t/T})$; $\\quad H = \\lambda N$'
    ],
    trap: 'Đề hỏi số hạt nhân ĐÃ BỊ PHÂN RÃ ($\\Delta N$) nhưng lại tính nhầm số hạt nhân CÒN LẠI ($N$)!'
  },

  // ==================== HÓA HỌC 12 ====================
  hh_c1_b1: {
    title: 'Bài 1: Ester – Lipid',
    summary: 'Cấu tạo, danh pháp, tính chất hóa học (thủy phân trong acid/kiềm) và chất béo.',
    keyPoints: [
      'Ester no, đơn chức, mạch hở có công thức $\\text{C}_n\\text{H}_{2n}\\text{O}_2$ ($n \\ge 2$); không tạo liên kết hydrogen giữa các phân tử nên nhiệt độ sôi thấp hơn acid và alcohol cùng phân tử khối.',
      'Thủy phân trong môi trường acid là phản ứng thuận nghịch; trong kiềm (xà phòng hóa) là phản ứng một chiều.',
      'Chất béo là triester của glycerol với acid béo (palmitic, stearic, oleic, linoleic).'
    ],
    formulas: [
      'Xà phòng hóa: $\\text{RCOOR\'} + \\text{NaOH} \\xrightarrow{t^\\circ} \\text{RCOONa} + \\text{R\'OH}$',
      'Isoamyl acetate (mùi chuối chín); Ethyl butyrate (mùi dứa); Benzyl acetate (mùi hoa nhài)'
    ],
    trap: 'Ester của phenol ($\\text{RCOOC}_6\\text{H}_5$) phản ứng với $\\text{NaOH}$ theo tỉ lệ $1:2$ tạo 2 muối và nước (KHÔNG tạo alcohol!).'
  },
  hh_c1_b2: {
    title: 'Bài 2: Xà phòng và Chất giặt rửa tổng hợp',
    summary: 'Cấu tạo đầu ưa nước / đuôi kị nước, điều chế xà phòng và ưu nhược điểm trong nước cứng.',
    keyPoints: [
      'Xà phòng là muối $\\text{Na}^+$ hoặc $\\text{K}^+$ của acid béo; chất giặt rửa tổng hợp thường là muối sodium alkylsulfate / alkylbenzenesulfonate.',
      'Đều có đầu phân cực ưa nước và đuôi hydrocarbon dài kị nước (ưa dầu mỡ).',
      'Xà phòng bị mất tác dụng trong nước cứng (tạo kết tủa với $\\text{Ca}^{2+}, \\text{Mg}^{2+}$), còn chất giặt rửa tổng hợp dùng tốt trong nước cứng.'
    ],
    formulas: [
      'Chất béo + $3\\text{NaOH} \\xrightarrow{t^\\circ}$ $3$ Muối acid béo (xà phòng) + Glycerol',
      'Muối kết tủa trong nước cứng: $(\\text{RCOO})_2\\text{Ca}$, $(\\text{RCOO})_2\\text{Mg}$'
    ],
    trap: 'Nhầm lẫn xà phòng với chất giặt rửa tổng hợp về khả năng dùng trong nước cứng và khả năng phân hủy sinh học.'
  },
  hh_c2_b1: {
    title: 'Bài 3: Glucose và Fructose (Monosaccharide)',
    summary: 'Cấu tạo mạch hở/vòng, tính chất polyalcohol, phản ứng tráng bạc và phân biệt glucose với fructose.',
    keyPoints: [
      'Cùng công thức $\\text{C}_6\\text{H}_{12}\\text{O}_6$: glucose chứa nhóm $-\\text{CHO}$ (aldehyde), fructose chứa nhóm $-\\text{CO}-$ (ketone).',
      'Cả hai đều hòa tan $\\text{Cu(OH)}_2$ tạo dung dịch xanh lam và đều tráng bạc (vì trong môi trường kiềm fructose chuyển hóa thành glucose).',
      'CHỈ glucose làm mất màu nước $\\text{Br}_2$ (thuốc thử phân biệt glucose và fructose!).'
    ],
    formulas: [
      '$\\text{C}_6\\text{H}_{12}\\text{O}_6 \\xrightarrow{\\text{AgNO}_3/\\text{NH}_3} 2\\text{Ag}\\downarrow$',
      'Lên men rượu: $\\text{C}_6\\text{H}_{12}\\text{O}_6 \\xrightarrow{\\text{enzyme}} 2\\text{C}_2\\text{H}_5\\text{OH} + 2\\text{CO}_2$'
    ],
    trap: 'Tưởng fructose không tráng bạc (SAI — fructose vẫn tráng bạc trong môi trường kiềm $\\text{NH}_3$, chỉ KHÔNG làm mất màu nước $\\text{Br}_2$!).'
  },
  hh_c2_b2: {
    title: 'Bài 4: Saccharose, Maltose, Tinh bột và Cellulose',
    summary: 'Disaccharide và Polysaccharide: thủy phân, nhận biết tinh bột bằng $I_2$ và cellulose với $\\text{HNO}_3$.',
    keyPoints: [
      'Saccharose ($\\text{C}_{12}\\text{H}_{22}\\text{O}_{11}$) cấu tạo từ $\\alpha$-glucose và $\\beta$-fructose; KHÔNG tráng bạc, hòa tan $\\text{Cu(OH)}_2$ tạo xanh lam.',
      'Tinh bột gồm amylose (không nhánh) và amylopectin (phân nhánh); hồ tinh bột tác dụng dung dịch $\\text{I}_2$ tạo màu xanh tím.',
      'Cellulose mạch không nhánh tạo từ $\\beta$-glucose, mỗi mắt xích có 3 nhóm $-\\text{OH}$ tự do ($[\\text{C}_6\\text{H}_7\\text{O}_2(\\text{OH})_3]_n$).'
    ],
    formulas: [
      'Thủy phân saccharose $\\rightarrow$ 1 Glucose + 1 Fructose',
      'Cellulose + $3n\\text{HNO}_3 \\xrightarrow{\\text{H}_2\\text{SO}_4\\text{ đ}} [\\text{C}_6\\text{H}_7\\text{O}_2(\\text{ONO}_2)_3]_n$ (thuốc súng không khói)'
    ],
    trap: 'Saccharose KHÔNG tráng bạc nhưng sau khi thủy phân trong môi trường acid thì dung dịch thu được lại tráng bạc (tạo $4\\text{Ag}$)!'
  },
  hh_c3_b1: {
    title: 'Bài 5: Amine',
    summary: 'Bậc amine, tính base, phản ứng với acid, $\\text{HNO}_2$ và nhận biết aniline bằng nước bromine.',
    keyPoints: [
      'Bậc của amine = số nguyên tử H trong $\\text{NH}_3$ bị thay thế bởi gốc hydrocarbon.',
      'Các alkylamine làm xanh quỳ tím; aniline ($\\text{C}_6\\text{H}_5\\text{NH}_2$) có tính base rất yếu nên KHÔNG làm đổi màu quỳ tím.',
      'Aniline tác dụng nước $\\text{Br}_2$ tạo kết tủa trắng 2,4,6-tribromoaniline.'
    ],
    formulas: [
      'Tính base: $\\text{Alkylamine} > \\text{NH}_3 > \\text{Aniline}$',
      '$\\text{C}_6\\text{H}_5\\text{NH}_2 + 3\\text{Br}_2 \\rightarrow \\text{C}_6\\text{H}_2\\text{Br}_3\\text{NH}_2\\downarrow\\text{ (trắng)} + 3\\text{HBr}$'
    ],
    trap: 'Nhầm bậc amine với bậc alcohol! VD: $(\\text{CH}_3)_3\\text{C}-\\text{NH}_2$ là amine bậc 1 (không phải bậc 3!).'
  },
  hh_c3_b2: {
    title: 'Bài 6: Amino acid, Peptide và Protein',
    summary: 'Tính lưỡng tính, màu quỳ tím của amino acid, liên kết peptide và phản ứng màu biuret.',
    keyPoints: [
      'Amino acid vừa có nhóm $-\\text{NH}_2$ vừa có $-\\text{COOH}$ nên có tính lưỡng tính, tồn tại chủ yếu ở dạng ion lưỡng cực (chất rắn kết tinh, dễ tan).',
      'Đổi màu quỳ: Gly, Ala, Val (không đổi); Lys (hóa xanh); Glu (hóa hồng/đỏ).',
      'Peptide có từ 2 liên kết peptide trở lên (tripeptide trở lên) và Protein có phản ứng màu biuret với $\\text{Cu(OH)}_2$ tạo phức màu tím.'
    ],
    formulas: [
      'Số liên kết peptide trong $k$-peptide là $k - 1$',
      'Tripeptide trở lên + $\\text{Cu(OH)}_2 \\rightarrow$ Phức màu tím (Biuret)'
    ],
    trap: 'Dipeptide (VD: Gly-Ala) chỉ có 1 liên kết peptide nên KHÔNG có phản ứng màu biuret!'
  },
  hh_c4_b12: {
    title: 'Bài 12: Đại cương về Polymer',
    summary: 'Monomer, mắt xích, cấu trúc mạch (không nhánh, phân nhánh, mạng không gian), trùng hợp và trùng ngưng.',
    keyPoints: [
      'Mạch phân nhánh: amylopectin, glycogen; Mạch mạng không gian: cao su lưu hóa, nhựa bakelite (phenol-formaldehyde).',
      'Trùng hợp: monomer có liên kết bội ($\\text{C}=\\text{C}$) hoặc vòng kém bền, KHÔNG giải phóng phân tử nhỏ.',
      'Trùng ngưng: monomer có ít nhất 2 nhóm chức phản ứng được với nhau, giải phóng phân tử nhỏ (thường là $\\text{H}_2\\text{O}$).'
    ],
    formulas: [
      'Hệ số polymer hóa: $n = \\frac{M_{\\text{polymer}}}{M_{\\text{mắt xích}}}$',
      'Tơ nylon-6,6 điều chế bằng trùng ngưng hexamethylenediamine + adipic acid'
    ],
    trap: 'Nhầm tơ capron (nylon-6): có thể điều chế bằng cả trùng hợp mở vòng caprolactam LẪN trùng ngưng $\\varepsilon$-aminocaproic acid!'
  },
  hh_c4_b13: {
    title: 'Bài 13: Vật liệu Polymer (Chất dẻo, Tơ, Cao su, Keo dán)',
    summary: 'Phân loại tơ tự nhiên / bán tổng hợp / tổng hợp, chất dẻo thông dụng và cao su.',
    keyPoints: [
      'Tơ bán tổng hợp (nhân tạo): tơ visco, tơ cellulose acetate (nguồn gốc từ cellulose tự nhiên).',
      'Tơ polyamide (nylon-6, nylon-6,6, capron) và tơ polyester (lapsan) kém bền trong môi trường acid và kiềm.',
      'Cao su thiên nhiên là polymer của isoprene (cis-1,4-polyisoprene); lưu hóa cao su tạo cầu nối disulfide $-\\text{S}-\\text{S}-$ tăng độ bền.'
    ],
    formulas: [
      'Chất dẻo: PE, PP, PVC, PS, PMMA (thủy tinh hữu cơ), PPF (nhựa bakelite)',
      'Tơ nitron (olon) điều chế từ acrylonitrile $\\text{CH}_2=\\text{CH}-\\text{CN}$ (trùng hợp)'
    ],
    trap: 'Nhầm tơ tằm (protein thiên nhiên) hoặc tơ visco (bán tổng hợp) thành tơ tổng hợp!'
  },
  hh_c5_b1: {
    title: 'Bài 14: Thế điện cực chuẩn và Pin điện hóa',
    summary: 'Quy tắc alpha, xác định cực âm (anode) – cực dương (cathode) và sức điện động chuẩn của pin Galvani.',
    keyPoints: [
      'Giá trị $E^\\circ$ càng nhỏ thì tính khử kim loại càng mạnh; $E^\\circ$ càng lớn thì tính oxi hóa cation càng mạnh.',
      'Trong pin điện hóa: Anode (cực âm) là kim loại mạnh hơn — xảy ra quá trình OXI HÓA (mất e); Cathode (cực dương) xảy ra quá trình KHỬ (nhận e).',
      'Dòng electron chạy từ cực âm (anode) sang cực dương (cathode) qua dây dẫn ngoài.'
    ],
    formulas: [
      '$E^\\circ_{\\text{pin}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}} = E^\\circ_{(+)} - E^\\circ_{(-)} > 0$',
      'Quy tắc alpha: Oxi hóa mạnh + Khử mạnh $\\rightarrow$ Khử yếu + Oxi hóa yếu'
    ],
    trap: 'Nhầm dấu cực của Pin điện hóa (Anode âm, Cathode dương) với Bình điện phân (Anode dương, Cathode âm) — nhớ quy tắc chung bất biến: **AN-OXI, CA-KHỬ**!'
  },
  hh_c5_b2: {
    title: 'Bài 15: Điện phân (Nóng chảy và Dung dịch)',
    summary: 'Thứ tự điện phân tại cathode/anode và định luật Faraday tính khối lượng chất thoát ra.',
    keyPoints: [
      'Tại Cathode (cực âm): cation có tính oxi hóa mạnh hơn bị khử trước (ion kim loại từ $\\text{Al}^{3+}$ về trước KHÔNG bị khử trong dung dịch mà $\\text{H}_2\\text{O}$ bị khử tạo $\\text{H}_2$).',
      'Tại Anode (cực dương, điện cực trơ): anion dễ bị oxi hóa hơn phóng điện trước ($\\text{I}^- > \\text{Br}^- > \\text{Cl}^- > \\text{H}_2\\text{O}$; $\\text{SO}_4^{2-}, \\text{NO}_3^-$ không bị oxi hóa).',
      'Điện phân nóng chảy dùng điều chế kim loại mạnh (nhóm IA, IIA, Al).'
    ],
    formulas: [
      'Định luật Faraday: $m = \\frac{A\\cdot I\\cdot t}{n\\cdot F}$ (với $F = 96500\\text{ C/mol}$)',
      'Số mol electron trao đổi: $n_e = \\frac{I\\cdot t}{F}$'
    ],
    trap: 'Điện phân dung dịch $\\text{NaCl}$ (có màng ngăn) sinh $\\text{NaOH} + \\text{H}_2 + \\text{Cl}_2$, KHÔNG sinh kim loại $\\text{Na}$!'
  },
  hh_c6_b1: {
    title: 'Bài 16: Đại cương về Kim loại và Tách kim loại',
    summary: 'Tính chất vật lí chung do electron tự do, dãy điện hóa và 3 phương pháp tách kim loại.',
    keyPoints: [
      '4 tính chất vật lí chung (dẻo, dẫn điện, dẫn nhiệt, ánh kim) đều do các electron tự do trong mạng tinh thể kim loại gây ra.',
      'Dẫn điện tốt nhất: $\\text{Ag} > \\text{Cu} > \\text{Au} > \\text{Al} > \\text{Fe}$; Dẻo nhất: $\\text{Au}$; Cứng nhất: $\\text{Cr}$; Nóng chảy thấp nhất: $\\text{Hg}$.',
      'Tách kim loại: Điện phân nóng chảy (IA, IIA, Al); Nhiệt luyện / Thủy luyện (kim loại trung bình, yếu sau Al).'
    ],
    formulas: [
      'Nhiệt luyện: $\\text{CO}, \\text{H}_2, \\text{C}, \\text{Al}$ khử oxide kim loại đứng sau $\\text{Al}$',
      'Thủy luyện: Kim loại mạnh hơn (không tác dụng $\\text{H}_2\\text{O}$) đẩy kim loại yếu hơn ra khỏi dung dịch muối'
    ],
    trap: 'Dùng $\\text{CO}$ khử $\\text{MgO}$ hoặc $\\text{Al}_2\\text{O}_3$ là SAI — $\\text{CO}$ chỉ khử được oxide của kim loại đứng SAU $\\text{Al}$!'
  },
  hh_c6_b2: {
    title: 'Bài 17: Ăn mòn kim loại và Bảo vệ kim loại',
    summary: 'Phân biệt ăn mòn hóa học với ăn mòn điện hóa và phương pháp bảo vệ điện hóa (vật hi sinh).',
    keyPoints: [
      'Ăn mòn điện hóa BẮT BUỘC đủ 3 điều kiện: (1) 2 điện cực khác bản chất, (2) tiếp xúc trực tiếp/qua dây dẫn, (3) cùng nhúng trong dung dịch chất điện li.',
      'Trong ăn mòn điện hóa, kim loại hoạt động mạnh hơn làm cực âm (anode) và bị ăn mòn trước.',
      'Bảo vệ vỏ tàu thép (Fe) bằng cách gắn tấm kẽm (Zn) ở đáy tàu — Zn mạnh hơn Fe nên Zn bị ăn mòn thay (phương pháp điện hóa).'
    ],
    formulas: [
      'Thép ($\\text{Fe}-\\text{C}$) trong không khí ẩm: $\\text{Fe}$ là cực âm bị ăn mòn',
      'Gắn $\\text{Zn}$ vào $\\text{Fe}$: $\\text{Zn}$ bị ăn mòn, $\\text{Fe}$ được bảo vệ'
    ],
    trap: 'Nhầm chiều bảo vệ: gắn Cu (yếu hơn Fe) vào vỏ tàu Fe sẽ làm Fe bị ăn mòn NHANH HƠN chứ không bảo vệ được!'
  },

  // ==================== TIẾNG ANH 12 ====================
  en_u1: {
    title: 'Unit 1–3: Life Stories, Multicultural World & Green Living',
    summary: 'Từ vựng chủ đề tiểu sử, đa văn hóa, sống xanh cùng thì Quá khứ đơn/tiếp diễn và mạo từ.',
    keyPoints: [
      'Phối hợp thì: hành động đang diễn ra (Past Continuous) thì hành động khác xen vào (Past Simple).',
      'Cụm từ sống xanh hay thi: carbon footprint, compost, decompose, eco-friendly, landfill, single-use.',
      'Mạo từ: dùng "the" trước vật duy nhất, so sánh nhất, nhạc cụ, địa danh có số nhiều (the US, the Philippines).'
    ],
    formulas: [
      'While + S + was/were + V-ing, S + V2/ed',
      'work out (tìm ra), carry out (tiến hành), cut down on (cắt giảm)'
    ],
    trap: 'Dùng sai giới từ sau động từ: depend ON, contribute TO, result IN (dẫn đến) vs result FROM (bắt nguồn từ).'
  },
  en_u2: {
    title: 'Unit 4–6: Urbanisation, World of Work & Artificial Intelligence',
    summary: 'So sánh kép, thể sai khiến (Causative) và từ vựng công việc, đô thị hóa, trí tuệ nhân tạo.',
    keyPoints: [
      'So sánh kép đồng tiến: The + so sánh hơn + S + V, the + so sánh hơn + S + V.',
      'Thể sai khiến bị động: have/get + something + V3/ed (nhờ/thuê ai làm gì).',
      'Từ vựng trọng tâm: automated, hands-on, chatbot, virtual reality, vacancy, shift, overtime.'
    ],
    formulas: [
      'The more + adj/adv + S + V, the more + adj/adv + S + V',
      'Active causative: have sb DO sth / get sb TO DO sth; Passive: have/get sth DONE'
    ],
    trap: 'Quên bỏ "to" sau "have sb DO sth" hoặc nhầm giữa "have sth done" với thì hiện tại hoàn thành!'
  },
  en_u3: {
    title: 'Unit 7–10: Mass Media, Wildlife & Lifelong Learning',
    summary: 'Cấu trúc so...that / such...that, câu tường thuật, điều kiện và từ vựng truyền thông, bảo tồn.',
    keyPoints: [
      'so + adj/adv + that vs such + (a/an) + adj + N + that.',
      'Câu điều kiện loại 2, 3 và dạng đảo ngữ: Were / Had + S + ..., S + would...',
      'Từ vựng bảo tồn & học tập: endangered, habitat loss, poach, credible, fact-check, boost.'
    ],
    formulas: [
      'S + V + so + adj/adv + that + clause',
      'S + V + such + (a/an) + adj + N + that + clause'
    ],
    trap: 'Nhầm "so" với "such" khi có danh từ đếm được số ít (phải dùng "such a/an + adj + N", không dùng "so a...").'
  },
  en_g1: {
    title: 'Chuyên đề 1: Thì động từ, Hòa hợp S–V & Câu bị động',
    summary: 'Quy tắc phối hợp thì, chia động từ theo chủ ngữ đặc biệt và công thức bị động chuẩn.',
    keyPoints: [
      'Hiện tại hoàn thành đi với since + mốc quá khứ / for + khoảng thời gian.',
      'The number of + N số nhiều + V số ÍT; A number of + N số nhiều + V số NHIỀU.',
      'Cấu trúc bị động luôn có dạng: be (chia theo thì) + V3/ed.'
    ],
    formulas: [
      'S + have/has + V3/ed + since + S + V2/ed',
      'Neither A nor B / Either A or B / Not only A but also B $\\rightarrow$ chia động từ theo B'
    ],
    trap: 'Nhầm "A number of" (số nhiều) với "The number of" (số ít), hoặc chia nhầm động từ theo danh từ đứng sau giới từ (with, along with, as well as).'
  },
  en_g2: {
    title: 'Chuyên đề 2: Mệnh đề quan hệ rút gọn, Đảo ngữ & Từ loại',
    summary: 'Rút gọn V-ing / V3-ed / To-V, cấu trúc đảo ngữ phủ định và trật tự từ loại trong câu.',
    keyPoints: [
      'Rút gọn MĐQH: Chủ động dùng V-ing; Bị động dùng V3/ed; sau so sánh nhất / the first, second, only dùng To-V.',
      'Đảo ngữ với trạng từ phủ định đầu câu (Never, Rarely, Seldom, Not only, Hardly...): Đảo trợ động từ lên TRƯỚC chủ ngữ.',
      'Trật tự từ loại phổ biến: Adv + Adj + Noun; Mạo từ/Tính từ sở hữu + (Adv) + Adj + Noun.'
    ],
    formulas: [
      'Hardly/Scarcely + had + S + V3 + when + S + V2',
      'No sooner + had + S + V3 + than + S + V2'
    ],
    trap: 'Dùng "that" sau dấu phẩy (MĐQH không xác định KHÔNG được dùng "that"!) hoặc nhầm "Hardly...when" với "No sooner...than".'
  }
};
