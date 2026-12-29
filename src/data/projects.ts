import type { Localized } from '../i18n';

export interface ResultChart {
  title: Localized;
  /** rows = label, value, and true for the project's own result */
  groups: { name: Localized; max: number; unit?: Localized; rows: [label: Localized, value: number, isOurs?: boolean][] }[];
  note: Localized;
}

export interface ProjectDetail {
  slug: string;
  name: Localized;
  year: Localized;
  type: Localized;
  description: Localized;
  colors: [string, string];
  image?: string;
  /** Demo results, shown under the motion diagram; credits = whose pictures are seen in the video */
  video?: { src: string; label: Localized; caption?: Localized; credits?: [title: string, url: string][] };
  screenshot?: { src: string; caption: Localized };
  results?: ResultChart;
  role: Localized;
  challenge: Localized;
  outcome: Localized;
  decisions: [Localized, Localized][];
  githubUrl?: string;
  demoUrl?: string;
  /** Path on huggingface.co: 'owner/model' or 'datasets/owner/name' */
  huggingFace?: string;
  detail?: {
    timeline?: [Localized, Localized][];
    artifacts?: Localized[];
    reflection?: Localized;
  };
  publication?: {
    journal?: Localized;
    conference?: Localized;
    authors: Localized;
    date: Localized;
    doi?: string;
    status?: Localized;
    abstract: Localized;
    pdfUrl?: string;
  };
}

/** Same text in both languages (paper titles, conference names, product/tech names). */
const same = (text: string): Localized => ({ en: text, vi: text });

export const PROJECTS: ProjectDetail[] = [
  {
    slug: 'conflict-aware-rag-routing',
    name: same('Conflict-Aware RAG Routing: Balancing Cost and Accuracy via Context Contradiction'),
    year: same('2026'),
    type: {
      en: "Scientific Publication · IEEE IS'26 (Published in IEEE Xplore)",
      vi: "Công bố khoa học · IEEE IS'26 (Đã xuất bản trên IEEE Xplore)"
    },
    description: {
      en: "Scientific publication at IEEE IS'26: proposes a RAG router that is aware of NLI context conflict, saving ~35% of API calls while retaining 83.2%–92.2% of the Always-LLM F1.",
      vi: "Công bố khoa học tại IEEE IS'26: Đề xuất bộ định tuyến RAG nhận thức mâu thuẫn ngữ cảnh NLI, tiết kiệm ~35% API calls trong khi giữ lại 83.2%–92.2% F1 của Always-LLM."
    },
    colors: ['#e6aa60', '#5e320f'],
    image: '/images/project-conflict-aware-rag-routing.webp',
    results: {
      title: { en: 'ANSWER QUALITY (TOKEN F1, %)', vi: 'CHẤT LƯỢNG CÂU TRẢ LỜI (TOKEN F1, %)' },
      groups: (
        [
          ['HotpotQA', 23.85, 40.38, 48.53],
          ['MuSiQue', 13.01, 20.24, 24.15],
          ['2Wiki', 16.4, 23.46, 25.45]
        ] as const
      ).map(([dataset, slm, router, llm]) => ({
        name: same(dataset),
        max: 50,
        rows: [
          [{ en: 'Local SLM only', vi: 'Chỉ dùng SLM tại chỗ' }, slm],
          [{ en: 'Router, ~65% of API calls', vi: 'Router, ~65% lượt gọi API' }, router, true],
          [{ en: 'API LLM every time', vi: 'Luôn gọi LLM qua API' }, llm]
        ]
      })),
      note: {
        en: '1,000 questions per dataset. The router keeps 83–92% of the quality of always calling the API and saves about 35% of the calls. No single router wins everywhere: overall it is close to a simpler one based on the retrieval score (RRF).',
        vi: '1.000 câu hỏi mỗi bộ dữ liệu. Router giữ được 83–92% chất lượng so với luôn gọi API và tiết kiệm khoảng 35% lượt gọi. Không router nào thắng ở mọi nơi: xét chung, nó ngang với một router đơn giản hơn dựa trên điểm truy hồi (RRF).'
      }
    },
    role: {
      en: 'First Author · AI Researcher',
      vi: 'Tác giả chính · Nhà nghiên cứu AI'
    },
    challenge: {
      en: 'Current adaptive RAG routers rely mainly on similarity or rank-confidence scores (RRF) and do not assess whether the retrieved passages factually contradict one another. When retrieved documents contain internal contradictions or distracting information, small language models (SLMs) are highly prone to degraded reasoning, while calling a large LLM API for every question wastes cost and adds latency.',
      vi: 'Các bộ định tuyến RAG thích ứng hiện nay chủ yếu dựa vào độ tương đồng hoặc điểm tin cậy xếp hạng (RRF), không đánh giá liệu các đoạn văn bản được nạp vào có mâu thuẫn dữ kiện với nhau hay không. Khi tài liệu truy xuất chứa mâu thuẫn nội tại hoặc thông tin gây nhiễu, các mô hình nhỏ gọn (SLM) rất dễ bị suy giảm suy luận, trong khi việc gọi API LLM lớn cho mọi câu hỏi gây lãng phí chi phí và độ trễ.'
    },
    outcome: {
      en: 'Proposed a 5-feature Random Forest (Context Conflict C, Query Length, Context Length, Chunk Overlap, RRF Confidence) with a nested budget-calibration procedure (leakage-resistant nested 5-fold calibration). Evaluated on 3,000 multi-hop questions (MuSiQue, HotpotQA, 2Wiki) with Qwen2.5-1.5B-Instruct and DeepSeek-V4-Flash: at a ~65% call rate, the router saves ~35% of API calls while retaining 83.2%–92.2% of the Always-LLM F1. In the high-RRF/high-conflict subgroup, the router intervenes by escalating to the LLM, achieving an F1 gain of +14.35 on HotpotQA and +6.50 on 2Wiki over RRF (exploratory subgroup analysis; a simple top-conflict override did not beat equal-cost random escalation).',
      vi: 'Đề xuất mô hình Random Forest 5 đặc trưng (Context Conflict C, Query Length, Context Length, Chunk Overlap, RRF Confidence) với quy trình hiệu chuẩn ngân sách lồng (nested 5-fold calibration chống rò rỉ dữ liệu). Đánh giá trên 3,000 câu hỏi multi-hop (MuSiQue, HotpotQA, 2Wiki) với Qwen2.5-1.5B-Instruct và DeepSeek-V4-Flash: ở mức ~65% lượt gọi, router tiết kiệm ~35% API calls trong khi giữ lại 83.2%–92.2% F1 của Always-LLM. Trong nhóm truy vấn có RRF cao nhưng mâu thuẫn cao (high-RRF/high-conflict), router can thiệp chuyển tiếp lên LLM, đạt F1 gain +14.35 trên HotpotQA và +6.50 trên 2Wiki so với RRF (phân tích nhóm con mang tính khám phá; override đơn giản theo conflict không tốt hơn leo thang ngẫu nhiên cùng chi phí).'
    },
    decisions: [
      [
        {
          en: 'Bidirectional NLI Context Conflict (C)',
          vi: 'Mâu thuẫn ngữ cảnh NLI hai chiều (C)'
        },
        {
          en: 'Uses the cross-encoder/nli-deberta-v3-small model to score symmetric contradiction between the top 3 parent chunks: q_ij = [S(pi,pj) + S(pj,pi)]/2, combined as C = 0.7 max(q) + 0.3 mean(q) to capture both deep local disagreement and overall inconsistency.',
          vi: 'Sử dụng mô hình cross-encoder/nli-deberta-v3-small chấm điểm mâu thuẫn đối xứng giữa top 3 parent chunks: q_ij = [S(pi,pj) + S(pj,pi)]/2, kết hợp C = 0.7 max(q) + 0.3 mean(q) để nắm bắt cả bất đồng cục bộ sâu sắc lẫn sự thiếu nhất quán tổng thể.'
        }
      ],
      [
        {
          en: '5-Feature Random Forest & Leakage-Resistant Calibration',
          vi: 'Random Forest 5 đặc trưng & Hiệu chuẩn chống rò rỉ dữ liệu'
        },
        {
          en: 'Trains a 500-tree Random Forest with nested 5-fold cross-validation, selecting budget thresholds (30%, 50%, 65%) entirely from inner out-of-fold scores rather than in-sample scores to eliminate data leakage.',
          vi: 'Huấn luyện Random Forest 500 cây với quy trình Nested 5-fold cross-validation, lựa chọn ngưỡng ngân sách (30%, 50%, 65%) hoàn toàn từ inner out-of-fold scores thay vì in-sample scores để triệt tiêu rò rỉ dữ liệu.'
        }
      ],
      [
        {
          en: 'Diagnostic High-RRF / High-Conflict Subgroup Recovery',
          vi: 'Phục hồi nhóm chẩn đoán High-RRF / High-Conflict'
        },
        {
          en: 'Shows that context conflict acts as a valuable exception signal: when RRF confidence is high but the context disagrees, the hybrid router escalates to the LLM, achieving an F1 gain of +14.35 on HotpotQA (p = 0.006) and +6.50 on 2Wiki (p = 0.006).',
          vi: 'Chứng minh mâu thuẫn ngữ cảnh đóng vai trò tín hiệu ngoại lệ giá trị: khi RRF tin cậy cao nhưng ngữ cảnh bất đồng, hybrid router chuyển hướng lên LLM, đạt F1 gain +14.35 trên HotpotQA (p = 0.006) và +6.50 trên 2Wiki (p = 0.006).'
        }
      ]
    ],
    githubUrl: 'https://github.com/RAG-Routing-Via-Context-Confliction/RAG_Router_Via_Context_Conflict',
    publication: {
      conference: same("The 13th IEEE International Conference on Intelligent Systems (IEEE IS'26)"),
      journal: same("IEEE IS'26: The 13th IEEE International Conference on Intelligent Systems"),
      authors: {
        en: 'Dang Phuong Nam (First Author), Tran Huy Tuan, Doan Duy Long, Cao Van Mai (Faculty of Artificial Intelligence, FPT University)',
        vi: 'Dang Phuong Nam (Tác giả chính), Tran Huy Tuan, Doan Duy Long, Cao Van Mai (Khoa Trí tuệ Nhân tạo, Trường Đại học FPT)'
      },
      date: {
        en: 'September 2026',
        vi: 'Tháng 9/2026'
      },
      status: {
        en: "Presented at IEEE IS'26 · Published in IEEE Xplore",
        vi: "Đã trình bày tại IEEE IS'26 · Đã xuất bản trên IEEE Xplore"
      },
      abstract: {
        en: 'Adaptive model routing can reduce the cost of retrieval-augmented generation (RAG), but the routing signal must identify when a small language model (SLM) is likely to fail. We study context conflict, the contradiction among retrieved passages, as one such signal. A five-feature Random Forest combines conflict with query length, retrieved-context length, chunk overlap, and Reciprocal Rank Fusion (RRF) confidence. We evaluate the pipeline on 3,000 multi-hop questions from MuSiQue, HotpotQA, and 2WikiMultiHopQA using Qwen2.5-1.5B-Instruct locally and DeepSeek-V4-Flash through an API. Nested five-fold calibration selects budget cutoffs from inner out-of-fold rather than in-sample training scores. At an approximately 65% LLM-call rate, the hybrid router saves about 35% of API calls while retaining 83.2–92.2% of the Always-LLM F1. In high-RRF/high-conflict subgroups, hybrid-minus-RRF F1 improves by +14.35 on HotpotQA and +6.50 on 2Wiki.',
        vi: 'Định tuyến mô hình thích ứng có thể giảm chi phí của retrieval-augmented generation (RAG), nhưng tín hiệu định tuyến phải nhận diện được khi nào một mô hình ngôn ngữ nhỏ (SLM) có khả năng thất bại. Chúng tôi nghiên cứu mâu thuẫn ngữ cảnh — sự mâu thuẫn giữa các đoạn văn bản được truy xuất — như một tín hiệu như vậy. Một mô hình Random Forest năm đặc trưng kết hợp mức độ mâu thuẫn với độ dài truy vấn, độ dài ngữ cảnh truy xuất, độ chồng lấp giữa các chunk và độ tin cậy Reciprocal Rank Fusion (RRF). Chúng tôi đánh giá pipeline trên 3,000 câu hỏi multi-hop từ MuSiQue, HotpotQA và 2WikiMultiHopQA, sử dụng Qwen2.5-1.5B-Instruct chạy cục bộ và DeepSeek-V4-Flash qua API. Quy trình hiệu chuẩn lồng năm fold (nested five-fold calibration) chọn các ngưỡng ngân sách từ điểm inner out-of-fold thay vì điểm huấn luyện in-sample. Ở tỷ lệ gọi LLM xấp xỉ 65%, hybrid router tiết kiệm khoảng 35% lượt gọi API trong khi giữ lại 83.2–92.2% F1 của Always-LLM. Trong các nhóm high-RRF/high-conflict, F1 của hybrid trừ RRF cải thiện +14.35 trên HotpotQA và +6.50 trên 2Wiki.'
      },
      doi: '10.1109/IS71416.2026.11727222',
      pdfUrl: '/paper_93.pdf'
    },
    detail: {
      timeline: [
        [
          { en: '01 / RESEARCH GAP & FORMULATION', vi: '01 / KHOẢNG TRỐNG NGHIÊN CỨU & ĐẶT BÀI TOÁN' },
          {
            en: 'Surveyed the limitations of RAG routers that rely only on relevance/RRF and cannot detect contradictions among the retrieved evidence.',
            vi: 'Khảo sát hạn chế của các bộ định tuyến RAG chỉ dựa vào độ liên quan/RRF, thiếu khả năng phát hiện mâu thuẫn giữa các bằng chứng được nạp vào.'
          }
        ],
        [
          { en: '02 / CONFLICT SCORE & 5-FEATURE ROUTER', vi: '02 / ĐIỂM MÂU THUẪN & ROUTER 5 ĐẶC TRƯNG' },
          {
            en: 'Defined the context conflict score C via DeBERTa-v3 NLI and built a 5-feature Random Forest with leakage-resistant nested 5-fold budget calibration.',
            vi: 'Định nghĩa điểm số mâu thuẫn ngữ cảnh C qua DeBERTa-v3 NLI và xây dựng 5-feature Random Forest với nested 5-fold budget calibration chống rò rỉ điểm số.'
          }
        ],
        [
          { en: "03 / BENCHMARK & IEEE IS'26 ACCEPTANCE", vi: "03 / BENCHMARK & ĐƯỢC CHẤP NHẬN TẠI IEEE IS'26" },
          {
            en: "Rigorous experimental evaluation on 3,000 multi-hop questions with Qwen2.5-1.5B and DeepSeek-V4-Flash; the paper was peer-reviewed, presented at IEEE IS'26 and published in IEEE Xplore.",
            vi: "Đánh giá thực nghiệm chặt chẽ trên 3,000 câu hỏi multi-hop với Qwen2.5-1.5B và DeepSeek-V4-Flash; bài báo được bình duyệt, trình bày tại IEEE IS'26 và xuất bản trên IEEE Xplore."
          }
        ]
      ],
      artifacts: [
        { en: 'Full Research Manuscript (paper_93.pdf)', vi: 'Bản thảo nghiên cứu đầy đủ (paper_93.pdf)' },
        {
          en: "IEEE IS'26 Presentation Slides & Technical Oral Briefing",
          vi: "Slide trình bày IEEE IS'26 & Phần thuyết trình kỹ thuật"
        },
        {
          en: 'Multi-Hop Benchmark Suite (MuSiQue, HotpotQA, 2Wiki)',
          vi: 'Bộ benchmark multi-hop (MuSiQue, HotpotQA, 2Wiki)'
        },
        {
          en: 'Nested 5-Fold Calibration & Out-of-Fold Evaluation Pipeline',
          vi: 'Pipeline hiệu chuẩn nested 5-fold & đánh giá out-of-fold'
        }
      ],
      reflection: {
        en: 'Context conflict is not a universal difficulty measure for every dataset (its practical effectiveness depends on the distribution of retrieved data). The core practical value of this research lies in identifying exception regions (high-RRF / high-conflict) — where rank-confidence scores misjudge the complexity of conflicting passages — so that timely escalation can be applied.',
        vi: 'Context conflict không phải là thước đo độ khó phổ quát cho mọi tập dữ liệu (hiệu quả thực tế phụ thuộc vào phân phối dữ liệu truy xuất). Giá trị thực tiễn cốt lõi của nghiên cứu nằm ở việc nhận diện các vùng lỗi ngoại lệ (high-RRF / high-conflict) — khi điểm tin cậy xếp hạng đánh giá sai độ phức tạp của các đoạn văn bản xung đột — để hỗ trợ can thiệp chuyển tiếp kịp thời.'
      }
    }
  },
  {
    slug: 'finstar-data',
    name: same('FinSTAR-Data: Leakage-Resistant Multimodal Data Pipeline for Vietnamese Equities'),
    year: same('2026'),
    type: {
      en: 'Research Paper · IEEE COMNETSAT 2026 · FinSTAR Capstone',
      vi: 'Bài báo khoa học · IEEE COMNETSAT 2026 · Đồ án FinSTAR'
    },
    description: {
      en: 'Co-first-author paper accepted at IEEE COMNETSAT 2026, written for our FinSTAR graduation capstone: the auditable, leakage-resistant data pipeline that feeds FinSTAR’s forecasts and explanations for 48 Vietnamese equities (2020–2026).',
      vi: 'Bài báo (đồng tác giả chính) được chấp nhận tại IEEE COMNETSAT 2026, phục vụ đồ án tốt nghiệp FinSTAR: pipeline dữ liệu có thể kiểm toán, chống rò rỉ, cung cấp dữ liệu cho phần dự báo và giải thích của FinSTAR trên 48 cổ phiếu Việt Nam (2020–2026).'
    },
    colors: ['#5fd4ff', '#123a8c'],
    image: '/images/project-finstar-data.webp',
    huggingFace: 'datasets/4Bros/FinSTAR-HOSE48',
    results: {
      title: { en: 'BEFORE AND AFTER THE PIPELINE', vi: 'TRƯỚC VÀ SAU PIPELINE' },
      groups: [
        {
          name: { en: 'Trading volume that matches between the two sources', vi: 'Khối lượng giao dịch khớp giữa hai nguồn' },
          max: 100,
          unit: same('%'),
          rows: [
            [{ en: 'Raw feeds', vi: 'Dữ liệu thô' }, 38.61],
            [same('FinSTAR-Data'), 100, true]
          ]
        },
        {
          name: { en: 'Quarterly filings whose balance sheet adds up', vi: 'Báo cáo quý có bảng cân đối khớp' },
          max: 100,
          unit: same('%'),
          rows: [
            [{ en: 'Raw feeds', vi: 'Dữ liệu thô' }, 82.4],
            [same('FinSTAR-Data'), 100, true]
          ]
        },
        {
          name: { en: 'GPU time to read the annual reports (less is better)', vi: 'Thời gian GPU để đọc báo cáo thường niên (càng ít càng tốt)' },
          max: 210,
          unit: { en: ' h', vi: ' giờ' },
          rows: [
            [{ en: 'OCR on every page', vi: 'OCR mọi trang' }, 210],
            [same('FinSTAR-Data'), 14.1, true]
          ]
        }
      ],
      note: {
        en: 'From Table I of the paper: 48 stocks, 1,226 quarterly filings and 37,765 annual-report pages.',
        vi: 'Theo Bảng I của bài báo: 48 cổ phiếu, 1.226 báo cáo quý và 37.765 trang báo cáo thường niên.'
      }
    },
    role: {
      en: 'Co-First Author · Data Engineering',
      vi: 'Đồng tác giả chính · Kỹ thuật dữ liệu'
    },
    challenge: {
      en: 'Quantitative AI in emerging markets usually fails upstream, in the data: backward-adjusted prices leak future corporate actions, data vendors silently disagree on trading volume, tokenizers shatter multi-digit monetary values, over 90% of financial disclosures are stamped scanned PDFs, and ESG reports are full of unverified claims. A forecasting model trained on such data looks good in backtests and breaks in live use.',
      vi: 'AI định lượng ở thị trường mới nổi thường hỏng ngay từ dữ liệu: giá điều chỉnh ngược làm rò rỉ sự kiện doanh nghiệp tương lai, các nhà cung cấp lệch nhau về khối lượng mà không báo, tokenizer làm vỡ các con số tiền tệ nhiều chữ số, hơn 90% công bố tài chính là PDF scan có dấu mộc, và báo cáo ESG đầy tuyên bố chưa kiểm chứng. Mô hình học trên dữ liệu như vậy chạy backtest đẹp nhưng gãy khi chạy thật.'
    },
    outcome: {
      en: 'FinSTAR-Data covers 48 equities across 10 sectors over 7 years (2020–2026), with distressed and suspended firms kept to avoid survivorship bias. It reconciles 80,832 OHLCV rows from two sources with forward point-in-time prices, extracts 1,226 scanned quarterly filings (~60,000 pages) with 100% balance-sheet parity, cuts annual-report visual processing by 93.26% on 37,765 pages, and turns 78,006 news articles into 28,321 train-ready samples. This data is the foundation of the FinSTAR capstone models and live benchmark.',
      vi: 'FinSTAR-Data bao phủ 48 cổ phiếu thuộc 10 ngành trong 7 năm (2020–2026), giữ lại cả doanh nghiệp khó khăn, bị đình chỉ để tránh survivorship bias. Pipeline đối soát 80.832 dòng OHLCV từ hai nguồn kèm giá point-in-time điều chỉnh xuôi, trích xuất 1.226 báo cáo quý dạng scan (~60.000 trang) với bảng cân đối khớp 100%, giảm 93,26% khối lượng xử lý hình ảnh trên 37.765 trang báo cáo thường niên, và biến 78.006 bài báo thành 28.321 mẫu sẵn sàng huấn luyện. Đây là nền dữ liệu cho các mô hình và live benchmark của đồ án FinSTAR.'
    },
    decisions: [
      [
        { en: 'Point-in-time prices and a 14:45 cutoff', vi: 'Giá point-in-time và mốc cắt 14:45' },
        {
          en: 'Dual-source, cell-level OHLCV reconciliation with forward point-in-time adjusted prices (adj_close_pit), and a macro stream cut at the 14:45 market close, checked with 4-fold walk-forward validation for spurious alpha.',
          vi: 'Đối soát OHLCV hai nguồn đến từng ô, kèm giá điều chỉnh xuôi point-in-time (adj_close_pit), và luồng vĩ mô cắt tại 14:45, kiểm tra alpha giả bằng walk-forward 4 fold.'
        }
      ],
      [
        { en: 'VLM cluster for scanned filings', vi: 'Cụm VLM cho báo cáo dạng scan' },
        {
          en: 'A distributed 3-node vision-language model cluster extracts quarterly financial statements from low-resolution scanned PDFs, validated by balance-sheet identities.',
          vi: 'Cụm mô hình thị giác-ngôn ngữ 3 node trích xuất báo cáo tài chính quý từ PDF scan độ phân giải thấp, kiểm chứng bằng các đẳng thức bảng cân đối.'
        }
      ],
      [
        { en: 'Vector-first ESG screening', vi: 'Sàng lọc ESG vector-first' },
        {
          en: 'Annual reports are screened on their vector text layer first, sending only needed pages to visual processing, and ESG scores are capped (≤ 0.60) unless claims are backed by evidence: an anti-greenwashing ceiling.',
          vi: 'Báo cáo thường niên được sàng lọc trên lớp văn bản vector trước, chỉ gửi các trang cần thiết sang xử lý hình ảnh, và điểm ESG bị giới hạn (≤ 0,60) nếu tuyên bố không có bằng chứng: trần chống greenwashing.'
        }
      ],
      [
        { en: 'News as numbers, not fragmented tokens', vi: 'Tin tức thành số, không để tokenizer làm vỡ' },
        {
          en: 'A 9-phase news feature store serializes 10 float scalars per sample so monetary values reach the model intact instead of being split by BPE tokenizers.',
          vi: 'Kho đặc trưng tin tức 9 giai đoạn tuần tự hóa 10 giá trị số thực cho mỗi mẫu, để các con số tiền tệ đến mô hình nguyên vẹn thay vì bị tokenizer BPE cắt vụn.'
        }
      ]
    ],
    publication: {
      conference: same('2026 IEEE International Conference on Communication, Networks and Satellite (COMNETSAT)'),
      journal: same('IEEE COMNETSAT 2026: IEEE International Conference on Communication, Networks and Satellite'),
      authors: {
        en: 'Nguyen Nhat Bang, Dang Phuong Nam (Co-First Authors), Doan Minh Tuan, Dien Vu (Department of Artificial Intelligence, FPT University)',
        vi: 'Nguyen Nhat Bang, Dang Phuong Nam (Đồng tác giả chính), Doan Minh Tuan, Dien Vu (Khoa Trí tuệ Nhân tạo, Đại học FPT)'
      },
      date: {
        en: 'Accepted · 2026',
        vi: 'Đã được chấp nhận · 2026'
      },
      status: {
        en: 'Accepted at IEEE COMNETSAT 2026 · Archive Manuscript (Non-presented)',
        vi: 'Được chấp nhận tại IEEE COMNETSAT 2026 · Bản thảo lưu trữ (không trình bày)'
      },
      abstract: {
        en: 'Quantitative AI in emerging equity markets is impaired by upstream data engineering failures rather than neural architecture. FinSTAR-Data is an auditable, leakage-resistant multimodal pipeline for 48 Vietnamese equities across 10 sectors (2020–2026) with five synchronized pillars: dual-source reconciled OHLCV with forward point-in-time prices; a 14:45-cutoff point-in-time macro stream; a 3-node VLM cluster for scanned quarterly filings; vector-first visual screening of annual reports with an anti-greenwashing ceiling; and a 9-phase news feature store. It is the data foundation of the FinSTAR graduation capstone.',
        vi: 'AI định lượng ở thị trường chứng khoán mới nổi bị cản trở bởi lỗi kỹ thuật dữ liệu đầu vào hơn là kiến trúc mô hình. FinSTAR-Data là pipeline đa phương thức có thể kiểm toán, chống rò rỉ cho 48 cổ phiếu Việt Nam thuộc 10 ngành (2020–2026), gồm năm trụ cột đồng bộ: OHLCV đối soát hai nguồn kèm giá point-in-time điều chỉnh xuôi; luồng vĩ mô point-in-time cắt lúc 14:45; cụm VLM 3 node cho báo cáo quý dạng scan; sàng lọc hình ảnh vector-first cho báo cáo thường niên với trần chống greenwashing; và kho đặc trưng tin tức 9 giai đoạn. Đây là nền dữ liệu của đồ án tốt nghiệp FinSTAR.'
      },
      pdfUrl: '/comnetsat_2026_finstar_data.pdf'
    }
  },
  {
    slug: 'probabilistic-stock-breakout-vietnam',
    name: same('Probabilistic Modeling of Stock Breakout Success in the Vietnamese Equity Market'),
    year: same('2026'),
    type: {
      en: 'Scientific Publication · ICITDA 2026 (Accepted · Archive Manuscript)',
      vi: 'Công bố khoa học · ICITDA 2026 (Đã được chấp nhận · Bản thảo lưu trữ)'
    },
    description: {
      en: 'Research paper accepted at ICITDA 2026: models the probability of successful breakouts from consolidation bases in the Vietnamese stock market using LightGBM with a Minervini SEPA / VCP feature set, reaching Precision@10 = 90.0% and a 72.5% Win Rate at the P > 0.8 threshold.',
      vi: 'Nghiên cứu khoa học được chấp thuận tại ICITDA 2026: Mô hình hóa xác suất breakout thành công từ nền tích lũy trên TTCK Việt Nam bằng LightGBM kết hợp bộ đặc trưng Minervini SEPA / VCP, đạt Precision@10 = 90.0% và Win Rate 72.5% tại ngưỡng P > 0.8.'
    },
    colors: ['#4ade80', '#14532d'],
    image: '/images/project-probabilistic-stock-breakout-vietnam.webp',
    results: {
      title: { en: 'WIN RATE ON UNSEEN DATA', vi: 'TỈ LỆ THẮNG TRÊN DỮ LIỆU CHƯA THẤY' },
      groups: [
        {
          name: { en: 'Breakouts from 2024 onward', vi: 'Các cú breakout từ 2024 trở đi' },
          max: 100,
          unit: same('%'),
          rows: [
            [{ en: 'Buy all 216', vi: 'Mua cả 216' }, 49.07],
            [{ en: 'Probability above 0.8 (40 trades)', vi: 'Xác suất trên 0,8 (40 lệnh)' }, 72.5, true],
            [{ en: 'Model’s top 20', vi: '20 lựa chọn đầu của mô hình' }, 80, true],
            [{ en: 'Model’s top 10', vi: '10 lựa chọn đầu của mô hình' }, 90, true]
          ]
        }
      ],
      note: {
        en: 'The model ranks breakouts; it does not predict every one (AUC 0.632). Transaction costs and slippage are not included, and the top 10 is a small sample.',
        vi: 'Mô hình xếp hạng các cú breakout chứ không đoán đúng từng cú (AUC 0,632). Chưa tính phí giao dịch và trượt giá, và 10 lựa chọn đầu là mẫu nhỏ.'
      }
    },
    role: {
      en: 'Co-Author · Quantitative ML Researcher',
      vi: 'Đồng tác giả · Nhà nghiên cứu Quantitative ML'
    },
    challenge: {
      en: 'Breakout trading from consolidation bases is very popular in technical analysis but frequently runs into false breakouts / bull traps in frontier/emerging markets such as Vietnam (VNINDEX). Traditional systems (Donchian, fixed price channels) are qualitative, lack quantitative probabilities and have no mechanism to filter out market-structure noise.',
      vi: 'Chiến lược giao dịch breakout từ nền tích lũy (consolidation base) rất phổ biến trong phân tích kỹ thuật nhưng thường xuyên gặp phải hiện tượng bẫy tăng giá (false breakouts / bull traps) tại các thị trường cận biên/mới nổi như Việt Nam (VNINDEX). Các hệ thống truyền thống (Donchian, kênh giá cố định) hoạt động mang tính định tính, thiếu xác suất định lượng và không có cơ chế lọc bỏ nhiễu cấu trúc thị trường.'
    },
    outcome: {
      en: 'Built an event-driven probabilistic modeling framework over a universe of 255 highly liquid HOSE/HNX stocks (market cap > 2,500 billion VND) from 2010–2026, with a strict causal structure X_t ← X_{t-1} that eliminates lookahead bias. The LightGBM model is optimized with a SEPA / VCP feature set capturing volatility compression and volume momentum. Strict out-of-sample evaluation (2024–2026, 216 real breakout events): the Top-10 predictions reach a 90.00% Win Rate (Precision@10 = 0.9000); at the P > 0.8 probability threshold the strategy reaches a 72.5% Win Rate with a Profit Factor of 4.89 and an average return of +13.94% per trade, staying notably stable in both Neutral (Win Rate 75.86%) and Uptrend (Win Rate 72.73%) markets.',
      vi: 'Xây dựng khung mô hình hóa xác suất theo sự kiện (event-driven) trên vũ trụ 255 cổ phiếu thanh khoản cao sàn HOSE/HNX (vốn hóa > 2,500 tỷ VND) giai đoạn 2010–2026 với cấu trúc nhân quả nghiêm ngặt X_t ← X_{t-1} triệt tiêu lookahead bias. Mô hình LightGBM được tối ưu hóa cùng bộ đặc trưng SEPA / VCP nén biến động và động lượng khối lượng. Đánh giá out-of-sample nghiêm ngặt (2024–2026, 216 sự kiện breakout thực tế): Top-10 dự báo đạt Win Rate 90.00% (Precision@10 = 0.9000); tại ngưỡng xác suất P > 0.8 đạt Win Rate 72.5% với Profit Factor 4.89 và lợi nhuận bình quân +13.94%/giao dịch, duy trì độ ổn định vượt trội trong cả thị trường Neutral (Win Rate 75.86%) lẫn Uptrend (Win Rate 72.73%).'
    },
    decisions: [
      [
        {
          en: 'Causal Feature Engineering & Zero-Lookahead Pipeline',
          vi: 'Feature engineering nhân quả & Pipeline không lookahead'
        },
        {
          en: 'Completely eliminates future data leakage through the strict causal principle X_t ← X_{t-1}, aligning adjusted OHLCV data for 255 large-cap stocks with the VNINDEX from 2010 to 2026.',
          vi: 'Triệt tiêu hoàn toàn rò rỉ dữ liệu tương lai bằng nguyên tắc nhân quả nghiêm ngặt X_t ← X_{t-1}, đồng bộ dữ liệu OHLCV điều chỉnh của 255 cổ phiếu lớn với chỉ số VNINDEX từ 2010 đến 2026.'
        }
      ],
      [
        {
          en: 'Quantifying Minervini SEPA & the Volatility Contraction Pattern (VCP)',
          vi: 'Định lượng hóa chiến lược Minervini SEPA & Mô hình nén biến động (VCP)'
        },
        {
          en: 'Turns the SEPA momentum-trading philosophy into verifiable mathematical features: the ATR(14)/ATR(60) compression ratio, 60-day base depth, 20-day variance contraction, relative price strength (RS Line vs. VNINDEX) and breakout volume surge relative to MA20.',
          vi: 'Chuyển hóa triết lý giao dịch đà tăng trưởng SEPA thành các đặc trưng toán học kiểm chứng được: tỷ số nén ATR(14)/ATR(60), độ sâu nền tích lũy 60 ngày, độ co hẹp phương sai 20 ngày, sức mạnh giá tương quan (RS Line so với VNINDEX) và tỷ lệ nổ vol breakout so với MA20.'
        }
      ],
      [
        {
          en: 'LightGBM Probability Calibration & Asymmetric Signal Filtering (Precision@10 = 90%)',
          vi: 'Hiệu chuẩn xác suất LightGBM & Lọc tín hiệu bất đối xứng (Precision@10 = 90%)'
        },
        {
          en: 'Trains LightGBM with dynamic class reweighting (scale_pos_weight) and TimeSeriesSplit validation. Rather than plain binary classification, the model acts as an opportunity ranking filter, concentrating the big winners in the highest-probability group (Top 5% reaches a 90% Win Rate; P > 0.8 reaches a Profit Factor of 4.89).',
          vi: 'Huấn luyện LightGBM với dynamic class reweighting (scale_pos_weight) và TimeSeriesSplit validation. Thay vì chỉ phân loại nhị phân thông thường, mô hình đóng vai trò bộ xếp hạng cơ hội (opportunity ranking filter), cô đọng các lệnh thắng lớn ở nhóm xác suất cao nhất (Top 5% đạt 90% Win Rate, P > 0.8 đạt Profit Factor 4.89).'
        }
      ]
    ],
    publication: {
      conference: same('2026 11th International Conference on Information Technology and Digital Applications (ICITDA)'),
      journal: same('The 11th International Conference on Information Technology and Digital Applications (ICITDA 2026)'),
      authors: {
        en: 'Doan Duy Long, Tran Huy Tuan, Dang Phuong Nam (Co-Author), Cao Van Mai (Faculty of Artificial Intelligence, FPT University)',
        vi: 'Doan Duy Long, Tran Huy Tuan, Dang Phuong Nam (Đồng tác giả), Cao Van Mai (Khoa Trí tuệ Nhân tạo, Trường Đại học FPT)'
      },
      date: {
        en: 'Accepted · 2026',
        vi: 'Đã được chấp nhận · 2026'
      },
      status: {
        en: 'Accepted at ICITDA 2026 · Archive Manuscript (Non-presented)',
        vi: 'Đã được chấp nhận tại ICITDA 2026 · Bản thảo lưu trữ (Không trình bày)'
      },
      abstract: {
        en: "This paper proposes a probabilistic modeling framework to estimate the likelihood of successful stock breakouts during price consolidation phases in the Vietnamese equity market. Formulating breakout prediction as a supervised machine learning task, we construct a causal feature set capturing price compression, volatility contraction (VCP), volume dynamics, and multi-horizon trend alignment inspired by Minervini's SEPA methodology. Evaluated on a strictly causal panel of 255 liquid Vietnamese equities (>2,500 billion VND market cap) from 2010 to 2026, the trained LightGBM model achieves strong ranking concentration on an out-of-sample test set (2024–2026, 216 breakout events). While the baseline market win rate is 49.07%, the model's Top-10 predictions achieve a 90.00% win rate (Precision@10 = 0.9000, Top-5% = 90.0%). Under a calibrated probability threshold P > 0.8, the strategy realizes a 72.5% win rate, a profit factor of 4.89, and an average trade return of +13.94%, demonstrating high regime robustness across both neutral and bullish market environments.",
        vi: 'Bài báo này đề xuất một khung mô hình hóa xác suất nhằm ước lượng khả năng breakout thành công của cổ phiếu trong các giai đoạn tích lũy giá trên thị trường chứng khoán Việt Nam. Đặt bài toán dự báo breakout dưới dạng một tác vụ học máy có giám sát, chúng tôi xây dựng một bộ đặc trưng nhân quả nắm bắt sự nén giá, sự co hẹp biến động (VCP), động lực khối lượng và sự đồng thuận xu hướng đa khung thời gian, lấy cảm hứng từ phương pháp SEPA của Minervini. Được đánh giá trên một panel nhân quả nghiêm ngặt gồm 255 cổ phiếu Việt Nam có thanh khoản cao (vốn hóa >2,500 tỷ VND) từ 2010 đến 2026, mô hình LightGBM sau huấn luyện đạt mức tập trung xếp hạng cao trên tập kiểm tra out-of-sample (2024–2026, 216 sự kiện breakout). Trong khi win rate cơ sở của thị trường là 49.07%, Top-10 dự báo của mô hình đạt win rate 90.00% (Precision@10 = 0.9000, Top-5% = 90.0%). Với ngưỡng xác suất đã hiệu chuẩn P > 0.8, chiến lược đạt win rate 72.5%, profit factor 4.89 và lợi nhuận trung bình mỗi giao dịch +13.94%, cho thấy độ bền vững cao qua các chế độ thị trường, cả trung tính lẫn tăng giá.'
      },
      pdfUrl: '/icitda_2026_stock_breakout.pdf'
    },
    detail: {
      timeline: [
        [
          {
            en: '01 / MARKET PHENOMENON & CAUSAL FORMULATION',
            vi: '01 / HIỆN TƯỢNG THỊ TRƯỜNG & ĐẶT BÀI TOÁN NHÂN QUẢ'
          },
          {
            en: 'Surveyed false breakouts in the Vietnamese stock market (VNINDEX); built a data-collection pipeline for a panel of 255 stocks with market cap > 2,500 billion VND (2010–2026) under the causal principle X_t ← X_{t-1}.',
            vi: 'Khảo sát thực trạng false breakouts trên thị trường chứng khoán Việt Nam (VNINDEX); xây dựng pipeline thu thập dữ liệu panel 255 cổ phiếu vốn hóa > 2,500 tỷ VND (2010–2026) với nguyên tắc nhân quả X_t ← X_{t-1}.'
          }
        ],
        [
          {
            en: '02 / SEPA & VCP QUANTITATIVE FEATURE EXTRACTION',
            vi: '02 / TRÍCH XUẤT ĐẶC TRƯNG ĐỊNH LƯỢNG SEPA & VCP'
          },
          {
            en: 'Modeled ATR(14)/ATR(60) volatility-compression indicators, RS Line relative strength, liquidity spikes and 30-day resistance pressure; hard-filtered out stocks that do not meet the momentum criteria.',
            vi: 'Mô hình hóa các chỉ báo nén biến động ATR(14)/ATR(60), sức mạnh tương đối RS Line, đột biến thanh khoản và áp lực kháng cự 30 ngày; lọc cứng các cổ phiếu không đạt chuẩn đà tăng trưởng.'
          }
        ],
        [
          {
            en: '03 / LIGHTGBM MODELING & OUT-OF-SAMPLE BENCHMARK',
            vi: '03 / MÔ HÌNH LIGHTGBM & BENCHMARK OUT-OF-SAMPLE'
          },
          {
            en: 'TimeSeriesSplit time-series validation; out-of-sample evaluation on 216 breakout events from 2024 onward. The paper was peer-reviewed and accepted at the ICITDA 2026 international conference.',
            vi: 'Kiểm định chuỗi thời gian TimeSeriesSplit; đánh giá out-of-sample trên 216 sự kiện breakout từ năm 2024 trở đi. Bài báo được bình duyệt và chấp thuận tại hội nghị quốc tế ICITDA 2026.'
          }
        ]
      ],
      artifacts: [
        {
          en: 'Full Research Manuscript (icitda_2026_stock_breakout.pdf)',
          vi: 'Bản thảo nghiên cứu đầy đủ (icitda_2026_stock_breakout.pdf)'
        },
        {
          en: 'Strict Causal Data Ingestion & Panel Construction Pipeline',
          vi: 'Pipeline nạp dữ liệu nhân quả nghiêm ngặt & xây dựng panel'
        },
        {
          en: 'SEPA / VCP Quantitative Feature Engineering Module',
          vi: 'Module feature engineering định lượng SEPA / VCP'
        },
        {
          en: 'LightGBM Probability Calibration & Regime Backtest Suite',
          vi: 'Bộ hiệu chuẩn xác suất LightGBM & backtest theo chế độ thị trường'
        }
      ],
      reflection: {
        en: 'The core of quantitative finance research is not trying to precisely predict every random price jump, but acting as a quality filter (signal filter): patiently rejecting false bull traps and committing capital only to the breakout opportunities with the highest asymmetric probability.',
        vi: 'Điểm cốt lõi của nghiên cứu định lượng tài chính không phải là cố gắng dự báo chính xác từng bước nhảy giá ngẫu nhiên, mà là đóng vai trò như một bộ lọc chất lượng (signal filter): kiên nhẫn loại bỏ các bẫy tăng giá giả và chỉ giải ngân vào những cơ hội breakout có xác suất bất đối xứng cao nhất.'
      }
    }
  },
  {
    slug: 'stock-multitask-transformer',
    name: {
      en: 'FinSTAR: Stock Forecasting with Verified Vietnamese Explanations',
      vi: 'FinSTAR: Dự báo cổ phiếu kèm giải thích tiếng Việt có kiểm chứng'
    },
    year: same('2026'),
    type: {
      en: 'Capstone Project · FPT University',
      vi: 'Đồ án tốt nghiệp · ĐH FPT'
    },
    description: {
      en: 'Capstone project at FPT University: each session, for 48 Vietnamese stocks, a LightGBM model forecasts whether the stock will beat, trail or match the market over the next 5 sessions, and a fine-tuned Qwen2.5-1.5B writes a Vietnamese explanation that is checked automatically before it is shown. Its data pipeline is published as FinSTAR-Data (IEEE COMNETSAT 2026, co-first author). Live demo online.',
      vi: 'Đồ án tốt nghiệp tại ĐH FPT: mỗi phiên, với 48 mã cổ phiếu Việt Nam, mô hình LightGBM dự báo mã sẽ mạnh hơn, yếu hơn hay ngang thị trường trong 5 phiên tới, và Qwen2.5-1.5B đã fine-tune viết lời giải thích tiếng Việt được kiểm tra tự động trước khi hiển thị. Pipeline dữ liệu được công bố thành bài FinSTAR-Data (IEEE COMNETSAT 2026, đồng tác giả chính). Có web demo chạy thật.'
    },
    colors: ['#77b6ff', '#252ed9'],
    image: '/images/project-stock-multitask-transformer.webp',
    video: {
      src: '/videos/finstar-demo.mp4',
      label: {
        en: 'FinSTAR demo without sound: a five-session forecast for FPT, what drove it, and five forecasts checked against the real result',
        vi: 'Video demo FinSTAR, không có tiếng: dự báo 5 phiên cho FPT, các yếu tố tác động, và 5 dự báo được đối chiếu với kết quả thật'
      },
      caption: {
        en: 'A 13-second tour by the project team: forecast, reasons, then the check against the real result (3 of these 5 were right). The full numbers are below.',
        vi: 'Giới thiệu 13 giây do nhóm thực hiện: dự báo, lý do, rồi đối chiếu với kết quả thật (5 dự báo này đúng 3). Số liệu đầy đủ ở bên dưới.'
      }
    },
    role: {
      en: 'Vice Team Leader · AI System Architect',
      vi: 'Phó trưởng nhóm · AI System Architect'
    },
    challenge: {
      en: 'Forecasting Vietnamese stocks means combining five noisy sources (prices, financial statements, annual reports and ESG, news, macro) without leaking future information, and an investor also needs to know why a forecast was made. A language model that writes explanations can easily invent numbers or contradict the forecast it is meant to explain.',
      vi: 'Dự báo cổ phiếu Việt Nam đòi hỏi kết hợp năm nguồn dữ liệu nhiễu (giá, báo cáo tài chính, báo cáo thường niên và ESG, tin tức, vĩ mô) mà không rò rỉ thông tin tương lai, và nhà đầu tư còn cần biết vì sao có dự báo đó. Mô hình ngôn ngữ viết giải thích rất dễ bịa số liệu hoặc nói ngược với chính dự báo cần giải thích.'
    },
    outcome: {
      en: 'Built a two-model system on a 79,676-sample dataset (57 tables, 8.66 GB). Head 1, a multi-horizon LightGBM retrained every quarter, raised development AUC from 0.534 to 0.561; on the test split, scored exactly once, AUC fell to 0.520 [0.497; 0.544], so the forecasting signal is not yet proven out of sample. Head 2, Qwen2.5-1.5B with LoRA, writes explanations of which 97.4% of 1,000 test samples pass all 7 verifier rules, with every number found in the input facts. Forecasts are sealed every session in a live benchmark against a web-search Gemini agent and naive baselines; after 37 scored sessions (22 Oct – 14 Dec 2026, our system in 33) accuracy is 32.2%, no better than a momentum baseline (32.5%), with an up/down AUC of 0.457. Forecasts and explanations are served on a live web demo.',
      vi: 'Xây dựng hệ thống hai mô hình trên bộ dữ liệu 79.676 mẫu (57 bảng, 8,66 GB). Head 1 là LightGBM học 5 kỳ hạn, train lại mỗi quý, nâng AUC giai đoạn phát triển từ 0,534 lên 0,561; trên tập test chấm đúng một lần, AUC giảm còn 0,520 [0,497; 0,544], nên tín hiệu dự báo ngoài mẫu chưa được chứng minh. Head 2 là Qwen2.5-1.5B với LoRA, viết lời giải thích đạt đủ 7 tiêu chí kiểm chứng ở 97,4% trên 1.000 mẫu test, mọi con số đều có trong dữ kiện đầu vào. Dự báo được niêm phong mỗi phiên trong live benchmark so với agent Gemini có tìm kiếm web và các mốc đơn giản; sau 37 phiên đã chấm (22/10 – 14/12/2026, hệ của nhóm có mặt ở 33 phiên), độ chính xác 32,2%, không hơn mốc động lượng (32,5%), AUC tăng/giảm 0,457. Dự báo và lời giải thích chạy trên web demo.'
    },
    decisions: [
      [
        {
          en: 'Split forecasting from explanation',
          vi: 'Tách dự báo và giải thích'
        },
        {
          en: 'The first design, one fine-tuned Qwen2.5-1.5B that both forecasts and explains, lost to a LightGBM baseline in all 5 iterations (best fair run MCC 0.059 vs. 0.107 on the same data), while its explanations were good. The team split the tasks: LightGBM forecasts, the LLM only explains.',
          vi: 'Thiết kế đầu, một Qwen2.5-1.5B fine-tune vừa dự báo vừa giải thích, thua mốc LightGBM ở cả 5 lần cải tiến (lần so sánh công bằng: MCC 0,059 so với 0,107 trên cùng dữ liệu), trong khi phần giải thích lại tốt. Nhóm tách hai việc: LightGBM dự báo, LLM chỉ giải thích.'
        }
      ],
      [
        {
          en: 'Multi-horizon LightGBM, retrained quarterly',
          vi: 'LightGBM học 5 kỳ hạn, train lại mỗi quý'
        },
        {
          en: 'Five models on 1- to 5-session labels, rank-averaged within each day and calibrated into three probabilities. Neighbouring horizons reduce label noise; this was the step that passed the pre-registered rule (gain ≥ 0.005 AUC and better in ≥ 2 of 3 periods).',
          vi: 'Năm mô hình trên nhãn 1 đến 5 phiên, lấy trung bình hạng trong ngày rồi hiệu chỉnh thành ba xác suất. Các kỳ hạn gần nhau giúp giảm nhiễu nhãn; đây là bước qua được luật ghi trước (tăng ≥ 0,005 AUC và tốt hơn ở ≥ 2/3 giai đoạn).'
        }
      ],
      [
        {
          en: 'More data is not more signal',
          vi: 'Thêm dữ liệu không đồng nghĩa thêm tín hiệu'
        },
        {
          en: 'Numeric financial statements, ESG scores, news embeddings, news tone, 83 extra tickers and a PatchTST ensemble were all tested and rejected under the same rule; only prices and lagged order flow contributed clearly.',
          vi: 'Báo cáo tài chính dạng số, điểm ESG, vector nội dung tin, sắc thái tin, thêm 83 mã và ghép PatchTST đều được thử và bị loại theo cùng một luật; chỉ giá và sổ lệnh lùi 1 phiên đóng góp rõ.'
        }
      ],
      [
        {
          en: 'Explanations verified before they are shown',
          vi: 'Giải thích được kiểm chứng trước khi hiển thị'
        },
        {
          en: 'A label-blind selector picks 6 facts per stock; the LLM writes from that fact sheet and the head-1 label. Seven rules (C1–C7) check structure, title, numbers, tickers, banned certainty words, length and honesty when facts disagree; failing the title, number or ticker rule replaces the text with a refusal. 1.5B was chosen over 3B: near-equal pass rate (99.0% vs. 99.5%) at about half the time per sample.',
          vi: 'Bộ chọn không nhìn nhãn lấy 6 ý cho mỗi mã; LLM viết từ fact sheet đó và nhãn của head 1. Bảy tiêu chí (C1–C7) kiểm tra cấu trúc, tiêu đề, con số, mã cổ phiếu, từ khẳng định bị cấm, độ dài và sự trung thực khi dữ kiện ngược; trượt tiêu chí tiêu đề, con số hoặc mã thì lời giải thích bị thay bằng câu từ chối. Chọn 1.5B thay vì 3B: tỷ lệ đạt gần bằng (99,0% so với 99,5%) với khoảng một nửa thời gian mỗi mẫu.'
        }
      ]
    ],
    githubUrl: 'https://github.com/Lilkremxxxx/Capstone_Project_FPT',
    demoUrl: 'https://finstar.pp.ua/app',
    publication: {
      conference: same('2026 IEEE International Conference on Communication, Networks and Satellite (COMNETSAT)'),
      journal: same('IEEE COMNETSAT 2026: IEEE International Conference on Communication, Networks and Satellite'),
      authors: {
        en: 'Nguyen Nhat Bang, Dang Phuong Nam (Co-First Authors), Doan Minh Tuan, Dien Vu (FPT University)',
        vi: 'Nguyen Nhat Bang, Dang Phuong Nam (Đồng tác giả chính), Doan Minh Tuan, Dien Vu (Đại học FPT)'
      },
      date: {
        en: 'Accepted · 2026',
        vi: 'Đã được chấp nhận · 2026'
      },
      status: {
        en: 'Accepted at IEEE COMNETSAT 2026 · Archive Manuscript (Non-presented)',
        vi: 'Được chấp nhận tại IEEE COMNETSAT 2026 · Bản thảo lưu trữ (không trình bày)'
      },
      abstract: {
        en: 'FinSTAR-Data, the data paper of this project: an auditable, leakage-resistant multimodal data pipeline for 48 Vietnamese equities (2020–2026) covering reconciled OHLCV with point-in-time prices, a point-in-time macro stream, VLM extraction of scanned quarterly filings, vector-first screening of annual reports with an anti-greenwashing ceiling for ESG, and a 9-phase news feature store.',
        vi: 'FinSTAR-Data, bài báo dữ liệu của đồ án: pipeline dữ liệu đa phương thức có thể kiểm toán, chống rò rỉ cho 48 cổ phiếu Việt Nam (2020–2026), gồm OHLCV đối soát kèm giá point-in-time, luồng vĩ mô point-in-time, trích xuất báo cáo quý dạng scan bằng VLM, sàng lọc báo cáo thường niên vector-first có trần chống greenwashing cho ESG, và kho đặc trưng tin tức 9 giai đoạn.'
      },
      pdfUrl: '/comnetsat_2026_finstar_data.pdf'
    },
    detail: {
      timeline: [
        [
          { en: '01 / DATA PIPELINE', vi: '01 / PIPELINE DỮ LIỆU' },
          {
            en: 'Built point-in-time data from five sources into a 57-table warehouse, with label and leakage audits; published as the FinSTAR-Data paper (IEEE COMNETSAT 2026).',
            vi: 'Dựng dữ liệu point-in-time từ năm nguồn thành kho 57 bảng, có kiểm tra nhãn và rò rỉ; công bố thành bài FinSTAR-Data (IEEE COMNETSAT 2026).'
          }
        ],
        [
          { en: '02 / ONE MODEL FOR BOTH TASKS (DROPPED)', vi: '02 / MỘT MÔ HÌNH CHO CẢ HAI VIỆC (ĐÃ BỎ)' },
          {
            en: 'Five iterations of a fine-tuned Qwen2.5-1.5B forecasting and explaining together; forecasting stayed below simple baselines, so the design was split.',
            vi: 'Năm lần cải tiến Qwen2.5-1.5B fine-tune vừa dự báo vừa giải thích; phần dự báo vẫn thua các mốc đơn giản nên nhóm tách thiết kế.'
          }
        ],
        [
          { en: '03 / TWO-HEAD SYSTEM & ONE-SHOT TEST', vi: '03 / HỆ HAI HEAD & TEST CHẤM MỘT LẦN' },
          {
            en: 'Multi-horizon LightGBM for forecasting and a LoRA explainer with a 7-rule verifier, selected on purged time splits (2023, 2024, 2025H1) and scored on the test split once.',
            vi: 'LightGBM học 5 kỳ hạn cho dự báo và LLM LoRA giải thích kèm bộ kiểm 7 tiêu chí, chọn trên các giai đoạn tách theo thời gian có purge (2023, 2024, 2025H1) và chấm test đúng một lần.'
          }
        ],
        [
          { en: '04 / LIVE BENCHMARK & WEB DEMO', vi: '04 / LIVE BENCHMARK & WEB DEMO' },
          {
            en: 'Daily sealed forecasts against a web-search Gemini agent and naive baselines (37 of the 40 sessions the protocol asks for are scored; no forecasting skill so far), shown with SHAP drivers on the live web demo.',
            vi: 'Dự báo niêm phong mỗi phiên so với agent Gemini có tìm kiếm web và các mốc đơn giản (đã chấm 37 trên 40 phiên mà protocol yêu cầu; chưa thấy kỹ năng dự báo), hiển thị kèm các yếu tố SHAP trên web demo.'
          }
        ]
      ],
      artifacts: [
        {
          en: 'FinSTAR-Data paper (IEEE COMNETSAT 2026)',
          vi: 'Bài báo FinSTAR-Data (IEEE COMNETSAT 2026)'
        },
        {
          en: 'Multi-horizon LightGBM forecaster (frozen, with sha256 manifest)',
          vi: 'Mô hình dự báo LightGBM 5 kỳ hạn (đã đóng băng, có manifest sha256)'
        },
        {
          en: 'Qwen2.5-1.5B LoRA explainer and C1–C7 verifier',
          vi: 'LLM giải thích Qwen2.5-1.5B LoRA và bộ kiểm C1–C7'
        },
        {
          en: 'Pre-registered live benchmark and web demo (finstar.pp.ua/app)',
          vi: 'Live benchmark ghi trước luật và web demo (finstar.pp.ua/app)'
        }
      ],
      reflection: {
        en: 'Splitting the work was the right call: the explanations are reliable and every number in them can be traced. Forecasting is still the weak part; the one-shot test did not prove skill, and 37 live sessions have not shown any either. Reporting that honestly mattered more than a good-looking number.',
        vi: 'Tách hai việc là đúng hướng: lời giải thích đáng tin cậy và mọi con số đều truy được nguồn. Dự báo vẫn là phần yếu; test chấm một lần chưa chứng minh được kỹ năng, và 37 phiên chạy thật cũng chưa cho thấy điều đó. Báo cáo trung thực điều đó quan trọng hơn một con số đẹp.'
      }
    }
  },
  {
    slug: 'officeslm',
    name: {
      en: 'OfficeSLM: a Vietnamese Spreadsheet Assistant on Small Local Models',
      vi: 'OfficeSLM: Trợ lý bảng tính tiếng Việt chạy bằng mô hình nhỏ trên máy'
    },
    year: same('2026'),
    type: {
      en: 'Solo Project · Small Language Models',
      vi: 'Dự án cá nhân · Mô hình ngôn ngữ nhỏ'
    },
    description: {
      en: 'Type a request in Vietnamese ("sort by average score, descending") and the sheet changes after a preview you confirm. Small fine-tuned models run locally on an ordinary office CPU; every change can be undone. Works in LibreOffice Calc; the Excel add-in is written but not yet tested in real Excel.',
      vi: 'Gõ yêu cầu bằng tiếng Việt ("sắp xếp theo điểm TB giảm dần") và bảng tính thay đổi sau khi bạn xác nhận bản xem trước. Các mô hình nhỏ đã fine-tune chạy ngay trên CPU máy văn phòng; mọi thay đổi đều hoàn tác được. Đã chạy trong LibreOffice Calc; add-in Excel đã viết nhưng chưa thử trên Excel thật.'
    },
    colors: ['#7bc786', '#14532d'],
    image: '/images/project-officeslm.webp',
    huggingFace: 'zafkielz/OfficeSLM',
    screenshot: {
      src: '/images/officeslm-screenshot.webp',
      caption: {
        en: 'The assistant next to a class list in LibreOffice Calc: low marks are highlighted, and the sort waits for a yes.',
        vi: 'Trợ lý bên cạnh bảng điểm trong LibreOffice Calc: điểm thấp đã được tô màu, còn lệnh sắp xếp đang chờ bạn đồng ý.'
      }
    },
    role: { en: 'Solo Developer · Models, Evaluation & Add-in', vi: 'Tự phát triển · Mô hình, đánh giá & add-in' },
    challenge: {
      en: 'Office workers and teachers want to say what they need in Vietnamese, but their laptops have no GPU and their data should stay on the machine. Zero-shot, a 4B model got 76.2% of requests fully right and took 6.3 s each on a CPU, and a wrong edit on a real sheet costs more than a refusal.',
      vi: 'Người làm văn phòng và giáo viên muốn ra lệnh bằng tiếng Việt, nhưng máy của họ không có GPU và dữ liệu nên ở lại trên máy. Khi chưa fine-tune, mô hình 4B làm đúng hoàn toàn 76,2% yêu cầu và mất 6,3 giây mỗi câu trên CPU, còn một lần sửa sai trên bảng thật thì đắt hơn một lời từ chối.'
    },
    outcome: {
      en: 'A fine-tuned Quyet-1.2-Tiny encoder (183M parameters) picks one of 30 actions in about 0.2 s on CPU, rules fill the parameters they are sure of, and Qwen3.5-0.8B with LoRA fills only what is left. On sealed test sets written by separate worker models: 233/250 requests fully right with 7 harmful edits, 201/231 with none, and 172/200 with 6 on the newest teacher and accountant commands. Code is on GitHub and the models on Hugging Face (zafkielz/OfficeSLM).',
      vi: 'Bộ mã hoá Quyet-1.2-Tiny đã fine-tune (183 triệu tham số) chọn một trong 30 thao tác trong khoảng 0,2 giây trên CPU, quy tắc điền các tham số chắc chắn, và Qwen3.5-0.8B kèm LoRA chỉ điền phần còn lại. Trên các bộ kiểm tra kín do mô hình khác viết: đúng hoàn toàn 233/250 yêu cầu với 7 lần sửa có hại, 201/231 với 0 lần, và 172/200 với 6 lần ở nhóm lệnh mới cho giáo viên và kế toán. Code có trên GitHub, mô hình có trên Hugging Face (zafkielz/OfficeSLM).'
    },
    githubUrl: 'https://github.com/zafkielzz/OfficeSLM',
    decisions: [
      [
        { en: 'The model never writes code', vi: 'Mô hình không bao giờ viết code' },
        {
          en: 'It picks one action from a fixed catalogue and fills its parameters, constrained to a JSON schema. Unclear requests get a question back, impossible ones a short refusal.',
          vi: 'Nó chọn một thao tác trong danh mục cố định rồi điền tham số, bị ràng buộc theo JSON schema. Yêu cầu chưa rõ thì hỏi lại, không làm được thì từ chối ngắn gọn.'
        }
      ],
      [
        { en: 'Count harmful edits separately', vi: 'Đếm riêng các lần sửa có hại' },
        {
          en: 'A wrong action on a sheet is worse than a question back, so a new model becomes the default only if accuracy holds and harmful edits do not rise.',
          vi: 'Làm sai trên bảng tính tệ hơn hỏi lại, nên mô hình mới chỉ thành mặc định khi độ chính xác không giảm và số lần sửa có hại không tăng.'
        }
      ],
      [
        { en: 'Sealed test sets', vi: 'Bộ kiểm tra kín' },
        {
          en: 'The first test set was too close to the training templates (93% there, 77% on new wording), so evaluation moved to sets the author never reads, only their totals.',
          vi: 'Bộ kiểm tra đầu quá giống mẫu câu huấn luyện (93% ở đó, 77% với cách nói mới), nên việc đánh giá chuyển sang các bộ mà tác giả không đọc, chỉ xem tổng điểm.'
        }
      ]
    ]
  },
  {
    slug: 'lumi',
    name: {
      en: 'Lumi: a Creature That Lives by Its Own Senses',
      vi: 'Lumi: sinh vật tự sống bằng giác quan của chính nó'
    },
    year: {
      en: '2026 (In Development)',
      vi: '2026 (Đang phát triển)'
    },
    type: {
      en: 'Solo Project · Autonomous Agent (In Development)',
      vi: 'Dự án cá nhân · Tác tử tự hành (Đang phát triển)'
    },
    description: {
      en: 'An autonomous agent that lives in a small 3D block world without being given tasks. It knows only what its senses report, remembers places, and learns from experience what is food and what is dangerous. Its emotions and memory will grow out of my earlier Emotional AI prototype.',
      vi: 'Một tác tử tự hành sống trong thế giới khối 3D nhỏ mà không được giao nhiệm vụ. Nó chỉ biết những gì giác quan báo về, nhớ các địa điểm, và học từ trải nghiệm xem thứ gì ăn được, thứ gì nguy hiểm. Phần cảm xúc và trí nhớ sẽ phát triển từ nguyên mẫu Emotional AI trước đó của tôi.'
    },
    colors: ['#8fb4ff', '#2f5d2a'],
    image: '/images/project-lumi.webp',
    githubUrl: 'https://github.com/zafkielzz/Lumi_Agent',
    role: { en: 'Solo Developer', vi: 'Tự phát triển' },
    challenge: {
      en: 'Game characters usually read the world straight from the engine, and LLM agents usually wait for a task. The question here is whether something can look after itself for days with only noisy sight, hearing, touch and the feel of its own steps: no map, no coordinates, no goal.',
      vi: 'Nhân vật game thường đọc thẳng thế giới từ engine, còn tác tử LLM thường chờ được giao việc. Câu hỏi ở đây là liệu một thứ có thể tự lo cho mình nhiều ngày chỉ với thị giác, thính giác, xúc giác có nhiễu và cảm nhận bước chân của chính nó: không bản đồ, không tọa độ, không mục tiêu.'
    },
    outcome: {
      en: 'The first version can look after itself for a simulated week. In 8 worlds of 7 days each it fed itself and never fainted. In the 3 worlds where it was attacked, learned fear limited the attacks to 1 each; with that memory switched off, it was hurt 9, 14 and 24 times. Its sense of position stayed within 2.5 blocks of the truth. This is a small test on one map. Real vision from pixels, long-term memory and speech are still to come.',
      vi: 'Phiên bản đầu tiên tự sống được một tuần mô phỏng. Trong 8 thế giới, mỗi thế giới 7 ngày, nó tự kiếm ăn và không ngất lần nào. Ở 3 thế giới nó bị tấn công, nỗi sợ học được giữ số lần bị đánh ở mức 1 lần mỗi thế giới; khi tắt trí nhớ đó, nó bị đánh 9, 14 và 24 lần. Cảm nhận vị trí của nó lệch không quá 2,5 ô so với thực tế. Đây là phép thử nhỏ trên một bản đồ. Thị giác thật từ điểm ảnh, trí nhớ dài hạn và khả năng nói chuyện vẫn ở phía trước.'
    },
    decisions: [
      [
        { en: 'Only the senses', vi: 'Chỉ có giác quan' },
        {
          en: 'The world (Godot) and the mind (Python) are separate programs linked by one message of sense data. Position and map never cross that line; the true position is used only to measure the trials.',
          vi: 'Thế giới (Godot) và bộ não (Python) là hai chương trình riêng, nối với nhau bằng một thông điệp dữ liệu giác quan. Vị trí và bản đồ không bao giờ đi qua ranh giới đó; vị trí thật chỉ dùng để đo thí nghiệm.'
        }
      ],
      [
        { en: 'Needs instead of tasks', vi: 'Nhu cầu thay cho nhiệm vụ' },
        {
          en: 'Hunger, tiredness, curiosity, loneliness and fear score every possible action, and the best one wins. No language model is needed to survive; one will be added later, only for talking and reflecting.',
          vi: 'Cơn đói, sự mệt mỏi, tò mò, cô đơn và nỗi sợ chấm điểm mọi hành động có thể, và hành động điểm cao nhất thắng. Việc sống sót không cần mô hình ngôn ngữ; sau này mới thêm vào, chỉ để trò chuyện và suy ngẫm.'
        }
      ],
      [
        { en: 'Every claim needs a control', vi: 'Kết luận nào cũng cần đối chứng' },
        {
          en: 'The world waits for the mind at every step, so whole lives can be replayed faster than real time from the same seed, with one ability switched off.',
          vi: 'Thế giới chờ bộ não ở từng bước, nên cả một cuộc đời có thể chạy lại nhanh hơn thời gian thực từ cùng một hạt giống, với một khả năng bị tắt đi.'
        }
      ]
    ]
  },
  {
    slug: 'agent-farm-orchestration',
    name: {
      en: 'Agent Farm & Vi-Habblaud: a Boss and Its AI Coding Workers',
      vi: 'Agent Farm & Vi-Habblaud: một boss và đội worker AI viết code'
    },
    year: same('2026'),
    type: {
      en: 'Solo Project · Multi-Agent Tooling (fork of Habblaud)',
      vi: 'Dự án cá nhân · Công cụ đa tác tử (fork từ Habblaud)'
    },
    description: {
      en: 'One Claude Code session becomes the boss and gives jobs to workers: other Claude Code or Antigravity accounts. Agent Farm is the scripts and skills; Vi-Habblaud adds a pixel-art office where you watch them work. Vi-Habblaud is a fork of Habblaud by Márcio Junior (MIT).',
      vi: 'Một phiên Claude Code làm boss và giao việc cho các worker: những tài khoản Claude Code hoặc Antigravity khác. Agent Farm là phần script và skill; Vi-Habblaud thêm một văn phòng pixel để xem chúng làm việc. Vi-Habblaud là bản fork của Habblaud, tác giả Márcio Junior (MIT).'
    },
    colors: ['#f08a3c', '#3b2a5e'],
    image: '/images/project-agent-farm.webp',
    role: { en: 'Solo Developer of the Fork', vi: 'Tự phát triển bản fork' },
    challenge: {
      en: 'Several coding agents at once step on each other, mix accounts and quotas, and fill the supervisor’s context with their reasoning. It is also hard to see who is doing what.',
      vi: 'Chạy nhiều agent viết code cùng lúc thì chúng giẫm chân nhau, lẫn tài khoản và quota, và làm đầy ngữ cảnh của agent giám sát bằng phần suy luận của chúng. Cũng khó biết ai đang làm gì.'
    },
    outcome: {
      en: 'agy-ask and claude-ask send a job to a worker account and return only its final answer. Each account runs in its own profile, each office has rules on folders, commands and quota, and a board lists jobs with their token use. The fork also adds one building per project, watchable worker terminals, a warning when the boss’s context is overloaded, and an English and Vietnamese interface.',
      vi: 'agy-ask và claude-ask gửi việc cho một tài khoản worker và chỉ trả về câu trả lời cuối. Mỗi tài khoản chạy trong profile riêng, mỗi văn phòng có nội quy về thư mục, lệnh và quota, và một bảng liệt kê các việc kèm số token. Bản fork còn thêm mỗi dự án một toà nhà, terminal của worker xem được trực tiếp, cảnh báo khi ngữ cảnh của boss quá tải, và giao diện tiếng Anh, tiếng Việt.'
    },
    githubUrl: 'https://github.com/zafkielzz/Vi-Habblaud',
    decisions: [
      [
        { en: 'Return only the answer', vi: 'Chỉ trả về câu trả lời' },
        {
          en: 'Every job is a new conversation and only its final answer comes back, so the boss’s context stays small.',
          vi: 'Mỗi việc là một cuộc trò chuyện mới và chỉ câu trả lời cuối quay về, nên ngữ cảnh của boss luôn gọn.'
        }
      ],
      [
        { en: 'Rules checked by code', vi: 'Nội quy do code kiểm tra' },
        {
          en: 'Folder, command and quota rules are enforced by a hook before each tool call, not left to the prompt. They guard against mistakes; they are not a sandbox.',
          vi: 'Luật về thư mục, lệnh và quota do hook kiểm tra trước mỗi lần gọi công cụ, không phó mặc cho prompt. Chúng chặn sai sót chứ không phải sandbox.'
        }
      ],
      [
        { en: 'Scripts usable on their own', vi: 'Script dùng riêng được' },
        {
          en: 'The orchestration scripts are also published alone as github.com/zafkielzz/Agent-Farm, for people who do not want the office.',
          vi: 'Phần script điều phối cũng được công bố riêng tại github.com/zafkielzz/Agent-Farm cho người không cần văn phòng.'
        }
      ]
    ]
  },
  {
    slug: 'glasspane',
    name: {
      en: 'Glasspane: a Glass Terminal for Windows',
      vi: 'Glasspane: terminal bằng kính cho Windows'
    },
    year: same('2026'),
    type: {
      en: 'Solo Project · Open-Source Desktop App',
      vi: 'Dự án cá nhân · Ứng dụng desktop mã nguồn mở'
    },
    description: {
      en: 'A terminal for Windows with see-through panes over moving backgrounds. Drop a picture or a video on it and it becomes a theme, and the background answers to what you run: a failed command, a finished job, a quiet desk.',
      vi: 'Terminal cho Windows với các ô trong suốt đặt trên nền động. Thả một tấm ảnh hay video vào là thành theme, và nền phản ứng theo việc bạn đang làm: lệnh lỗi, việc chạy xong, lúc bạn rời máy.'
    },
    colors: ['#8fa5e8', '#141a3c'],
    image: '/images/project-glasspane.webp',
    video: {
      src: '/videos/glasspane-demo.mp4',
      label: {
        en: 'Glasspane demo without sound: changing themes, start animations, splitting panes and adjusting the glass',
        vi: 'Video demo Glasspane, không có tiếng: đổi theme, hoạt ảnh mở đầu, chia ô và chỉnh độ kính'
      },
      credits: [
        ['Sword Art Online', 'https://steamcommunity.com/sharedfiles/filedetails/?id=2593565229'],
        ['Violet Evergarden', 'https://steamcommunity.com/sharedfiles/filedetails/?id=3026085319'],
        ['Ghibli Coffee Shop', 'https://steamcommunity.com/sharedfiles/filedetails/?id=3268056062'],
        ['夏日海滨', 'https://steamcommunity.com/sharedfiles/filedetails/?id=3324181838'],
        ['Aemeath', 'https://steamcommunity.com/sharedfiles/filedetails/?id=3683176053']
      ]
    },
    role: { en: 'Solo Developer', vi: 'Tự phát triển' },
    challenge: {
      en: 'A terminal should look good without getting in the way: text must stay readable over a moving picture, several programs have to stay visible at once, and a new look should not need a change in the code.',
      vi: 'Terminal cần đẹp mà không vướng việc: chữ phải dễ đọc trên nền động, nhiều chương trình phải cùng nhìn thấy được, và thêm giao diện mới thì không phải sửa code.'
    },
    outcome: {
      en: 'A small Python and JavaScript app, open source under the MIT license. It runs real programs through ConPTY and draws their text on the GPU with xterm.js. Panes come in three layouts, move between tabs, and one can be zoomed while the others keep running as live miniatures. Backgrounds can be your own pictures or videos, with rain on the glass or a picture that moves with the bass of the music if you like. Ctrl+F finds text in what a pane has printed, the shell and the font are yours to choose, and one script packs everything into a zip that runs without Python. The interface is in English and Vietnamese. Tested on Windows with Python 3.12 only.',
      vi: 'Một ứng dụng nhỏ viết bằng Python và JavaScript, mã nguồn mở theo giấy phép MIT. Chương trình thật chạy qua ConPTY, chữ được vẽ bằng GPU nhờ xterm.js. Các ô có ba kiểu bố cục, chuyển được giữa các tab, và khi phóng to một ô thì những ô khác vẫn chạy dưới dạng thu nhỏ. Nền có thể là ảnh hoặc video của bạn, thêm mưa trên kính hoặc cho nền nhún theo tiếng trầm của nhạc nếu thích. Ctrl+F tìm chữ trong những gì một ô đã in ra, shell và phông chữ tự chọn được, và một script gói tất cả thành file zip chạy không cần Python. Giao diện có tiếng Anh và tiếng Việt. Mới chỉ thử trên Windows với Python 3.12.'
    },
    githubUrl: 'https://github.com/zafkielzz/glasspane-terminal',
    decisions: [
      [
        { en: 'A theme is a folder', vi: 'Mỗi theme là một thư mục' },
        {
          en: 'Colours, background and start animation sit together in one folder. Copy it, change it, restart, and the new theme is in the list.',
          vi: 'Màu, nền và hoạt ảnh mở đầu nằm chung một thư mục. Chép ra, sửa, mở lại là theme mới có trong danh sách.'
        }
      ],
      [
        { en: 'Zoom one, keep the rest alive', vi: 'Phóng to một ô, các ô khác vẫn chạy' },
        {
          en: 'A zoomed pane does not hide the others: they shrink to live miniatures at the side, so a long job stays in sight.',
          vi: 'Phóng to một ô không làm mất các ô khác: chúng thu nhỏ ở bên cạnh và vẫn chạy, nên việc nào đang chạy lâu vẫn nhìn thấy được.'
        }
      ],
      [
        { en: 'The background knows what the terminal does', vi: 'Nền biết terminal đang làm gì' },
        {
          en: 'The shell marks where each command starts and how it ended. A failed command flashes its pane and gets the theme\'s effect along its line, a long one that ends in another tab marks that tab, and after five quiet minutes the glass fades and leaves the picture.',
          vi: 'Shell đánh dấu mỗi lệnh bắt đầu ở đâu và kết thúc ra sao. Lệnh lỗi thì ô nháy viền và hiệu ứng của theme chạy dọc dòng lệnh, lệnh dài chạy xong ở tab khác thì tab đó được đánh dấu, và sau năm phút yên lặng kính mờ dần, chỉ còn lại bức tranh.'
        }
      ],
      [
        { en: 'A picture is enough for a theme', vi: 'Một tấm ảnh là đủ thành theme' },
        {
          en: 'Drop a picture or a video on the settings panel: it gets a folder of its own, and the colours are read from the picture itself. Video wallpapers of Wallpaper Engine on the machine are listed too.',
          vi: 'Thả một tấm ảnh hay video vào bảng cài đặt: nó có thư mục riêng, còn màu thì được đọc từ chính tấm ảnh. Các hình nền video của Wallpaper Engine trên máy cũng hiện sẵn để chọn.'
        }
      ]
    ]
  },
  {
    slug: 'vietsign-edge-ai',
    name: {
      en: 'VietSign Edge AI: On-Device Traffic Sign Detection & Classification',
      vi: 'VietSign Edge AI: Phát hiện & phân loại biển báo giao thông trên thiết bị'
    },
    year: same('2026'),
    type: same('Computer Vision · Edge AI · Android TFLite'),
    description: {
      en: 'Detects and classifies 48 classes of Vietnamese traffic signs entirely on an Android device using a 2-stage YOLOv8n + MobileNetV3-Small pipeline; the classifier is compressed with knowledge distillation, pruning and INT8 QAT. The detector reaches 82.27% mAP@0.5 and the classifier 91.92% Top-1, with both models totaling just 5.07 MB.',
      vi: 'Nhận diện và phân loại 48 lớp biển báo giao thông Việt Nam hoàn toàn trên thiết bị Android bằng pipeline 2 giai đoạn YOLOv8n + MobileNetV3-Small; classifier được nén bằng knowledge distillation, pruning và INT8 QAT. Detector đạt 82,27% mAP@0.5, classifier đạt 91,92% Top-1, tổng hai model chỉ 5,07 MB.'
    },
    colors: ['#ffaa40', '#9b3010'],
    image: '/images/project-vietsign.webp',
    screenshot: {
      src: '/images/project-vietsign.webp',
      caption: {
        en: 'One street frame in the desktop test tool: three signs found, each with a track number, its sign code (P.106b, R.301e, P.130) and how sure the vote is.',
        vi: 'Một khung hình đường phố trong công cụ thử trên máy tính: tìm thấy ba biển báo, mỗi biển có số theo dõi, mã biển (P.106b, R.301e, P.130) và độ chắc chắn của phiếu bầu.'
      }
    },
    role: {
      en: 'Team Leader · Computer Vision & Edge AI Engineer',
      vi: 'Trưởng nhóm · Kỹ sư Computer Vision & Edge AI'
    },
    challenge: {
      en: 'Accurately detect and classify Vietnamese traffic signs directly on a phone, without Internet, under complex field conditions (camera shake, backlighting, small or occluded signs). Targets: detector mAP@0.5 ≥ 80%, classifier Top-1 ≥ 90%, total model size ≤ 5 MB and at least 15 FPS on device.',
      vi: 'Nhận diện và phân loại chính xác biển báo giao thông Việt Nam trực tiếp trên điện thoại, không cần Internet, trong điều kiện thực địa phức tạp (camera rung, ngược sáng, biển nhỏ hoặc bị che khuất). Mục tiêu đặt ra: detector mAP@0.5 ≥ 80%, classifier Top-1 ≥ 90%, tổng dung lượng model ≤ 5 MB và tối thiểu 15 FPS trên thiết bị.'
    },
    outcome: {
      en: 'Delivered a prototype running on a real Android device: YOLOv8n (TFLite INT8, 3.19 MB) localizes signs, MobileNetV3-Small (TFLite INT8, 1.88 MB) classifies 48 classes per QCVN 41:2019/BGTVT, and a ByteTrack-style tracker with a Kalman filter stabilizes boxes and labels. On the test set: the detector reaches 82.27% mAP@0.5 (92.61% recall), the FP32 classifier reaches 91.92% Top-1 / 99.80% Top-5, and the deployed INT8 version about 89.6%. Both models total 5.07 MB. Real-world speed on the test device is about 5–6 FPS, short of the 15 FPS target — clearly documented in the report as the next optimization direction.',
      vi: 'Hoàn thiện prototype chạy trên thiết bị Android thật: YOLOv8n (TFLite INT8, 3,19 MB) định vị biển báo, MobileNetV3-Small (TFLite INT8, 1,88 MB) phân loại 48 lớp theo QCVN 41:2019/BGTVT, tracker kiểu ByteTrack kết hợp Kalman filter ổn định box và nhãn. Trên tập test: detector đạt mAP@0.5 82,27% (recall 92,61%), classifier FP32 đạt Top-1 91,92% / Top-5 99,80%, bản INT8 deploy khoảng 89,6%. Tổng hai model 5,07 MB. Tốc độ thực tế trên thiết bị thử nghiệm khoảng 5–6 FPS, chưa đạt mục tiêu 15 FPS — được ghi nhận rõ trong báo cáo như hướng tối ưu tiếp theo.'
    },
    githubUrl: 'https://github.com/VietSign-Edge-AI/VietSign-Edge-AI',
    decisions: [
      [
        {
          en: 'Two-Stage Cascaded Detection',
          vi: 'Phát hiện phân tầng hai giai đoạn'
        },
        {
          en: 'Stage 1 uses an ultra-light YOLOv8n to detect traffic-sign ROIs; stage 2 crops each ROI (10% padding) and uses a 96×96 MobileNetV3-Small to classify it into 48 fine-grained sign classes.',
          vi: 'Giai đoạn 1 dùng YOLOv8n siêu nhẹ để phát hiện ROI biển báo; giai đoạn 2 crop ROI (padding 10%) và dùng MobileNetV3-Small 96×96 phân loại chi tiết 48 lớp biển báo.'
        }
      ],
      [
        same('Knowledge Distillation, Pruning & QAT'),
        {
          en: 'Distilled knowledge from a ResNet-50 teacher into a MobileNetV3-Small student, applied 3 rounds of L1 pruning (~50% sparsity), and switched from PTQ to Quantization-Aware Training when PTQ sharply reduced accuracy; exported PyTorch → ONNX → TFLite down to 1.88 MB.',
          vi: 'Chưng cất tri thức từ teacher ResNet-50 sang student MobileNetV3-Small, L1 pruning 3 vòng (~50% sparsity) và chuyển từ PTQ sang Quantization-Aware Training khi PTQ làm giảm mạnh accuracy; export PyTorch → ONNX → TFLite còn 1,88 MB.'
        }
      ],
      [
        {
          en: 'ByteTrack-style Tracking & Kalman Filter',
          vi: 'Tracking kiểu ByteTrack & Kalman filter'
        },
        {
          en: 'Keeps traffic-sign IDs across frames with a constant-velocity Kalman filter, reducing bounding-box jitter and label flicker between frames.',
          vi: 'Lưu vết ID biển báo qua chuỗi khung hình với Kalman filter vận tốc không đổi, giảm rung bounding box và hiện tượng nhảy nhãn giữa các frame.'
        }
      ],
      [
        {
          en: 'Honest Test/Deploy Metrics',
          vi: 'Báo cáo trung thực metric test/deploy'
        },
        {
          en: 'Validation reached ~98% mAP and >99% accuracy, but the team deliberately reported results on the test set and the deployed TFLite build (82.27% mAP@0.5; 91.92% Top-1) because they are closer to real-world conditions.',
          vi: 'Validation đạt ~98% mAP và >99% accuracy, nhưng nhóm chủ động báo cáo kết quả trên tập test và bản deploy TFLite (82,27% mAP@0.5; 91,92% Top-1) vì gần điều kiện thực tế hơn.'
        }
      ]
    ],
    detail: {
      timeline: [
        [
          { en: '01 / DATA & 48-CLASS MAPPING', vi: '01 / DỮ LIỆU & MAPPING 48 LỚP' },
          {
            en: 'Standardized 10,031 sign crops across 48 classes (70/15/15 split) and built a unified class-mapping file shared by the data, the models and the Android app.',
            vi: 'Chuẩn hóa 10.031 crop biển báo thuộc 48 lớp (chia 70/15/15), xây dựng file mapping lớp thống nhất giữa dữ liệu, model và ứng dụng Android.'
          }
        ],
        [
          { en: '02 / TRAINING & COMPRESSION', vi: '02 / HUẤN LUYỆN & NÉN MÔ HÌNH' },
          {
            en: 'Trained YOLOv8n and MobileNetV3-Small; distillation from ResNet-50, pruning to ~50% sparsity, INT8 QAT and TFLite export.',
            vi: 'Huấn luyện YOLOv8n và MobileNetV3-Small; distillation từ ResNet-50, pruning ~50% sparsity, QAT INT8 và export TFLite.'
          }
        ],
        [
          { en: '03 / ANDROID INTEGRATION & DEVICE TEST', vi: '03 / TÍCH HỢP ANDROID & KIỂM THỬ TRÊN THIẾT BỊ' },
          {
            en: 'Integrated both TFLite models into a Kotlin + CameraX app, handled preview coordinate mapping and the tracker, and tested on a real device.',
            vi: 'Tích hợp hai model TFLite vào ứng dụng Kotlin + CameraX, xử lý mapping tọa độ preview, tracker và kiểm thử trên thiết bị thật.'
          }
        ]
      ],
      artifacts: [
        {
          en: 'TFLite INT8 Detector (3.19 MB) & Classifier (1.88 MB)',
          vi: 'Detector (3,19 MB) & Classifier (1,88 MB) TFLite INT8'
        },
        {
          en: 'Android Kotlin + CameraX Application Source Code',
          vi: 'Mã nguồn ứng dụng Android Kotlin + CameraX'
        },
        {
          en: 'Distillation, Pruning & QAT Training Pipeline',
          vi: 'Pipeline huấn luyện Distillation, Pruning & QAT'
        },
        {
          en: 'Project Report with Test/Deploy Benchmark',
          vi: 'Báo cáo dự án kèm benchmark test/deploy'
        }
      ],
      reflection: {
        en: 'The gap between validation (~98% mAP) and test/deploy (82.27%) was the biggest lesson: high internal metrics do not reflect the real experience once there is domain shift and class imbalance. Reporting honestly on test/deploy results makes the next improvements clear — more diverse Vietnamese data and on-device speed optimization.',
        vi: 'Khoảng cách giữa validation (~98% mAP) và test/deploy (82,27%) là bài học lớn nhất: metric nội bộ cao chưa phản ánh trải nghiệm thật khi có domain shift và mất cân bằng lớp. Báo cáo trung thực theo kết quả test/deploy giúp nhìn rõ hướng cải thiện tiếp theo — dữ liệu Việt Nam đa dạng hơn và tối ưu tốc độ trên thiết bị.'
      }
    }
  },
  {
    slug: 'luc-bat-poem-generator',
    name: {
      en: 'Lục Bát Poem Generator: Neural-Symbolic Constrained Generation for Vietnamese Poetry',
      vi: 'Lục Bát Poem Generator: Sinh thơ tiếng Việt có ràng buộc theo hướng Neural-Symbolic'
    },
    year: same('2026'),
    type: {
      en: 'Natural Language Processing · LLM · Constrained Decoding',
      vi: 'Xử lý ngôn ngữ tự nhiên · LLM · Constrained Decoding'
    },
    description: {
      en: 'Solo project generating Lục Bát Tết-greeting poems with a neural-symbolic approach: Qwen3-8B proposes content, a hand-written Logits Processor enforces the 6/8-syllable meter, tones and rhyme during generation, and a verifier + N-best reranker post-checks the output. The strictly valid poem rate rose from 0/12 (free-form Qwen3-8B) to 12/12 on a held-out prompt set.',
      vi: 'Dự án cá nhân sinh thơ Lục Bát chúc Tết theo hướng neural-symbolic: Qwen3-8B đề xuất nội dung, Logits Processor tự viết giữ luật 6/8 tiếng, thanh điệu và vần ngay lúc sinh, verifier + N-best reranker hậu kiểm. Tỷ lệ bài hợp lệ nghiêm ngặt tăng từ 0/12 (Qwen3-8B sinh tự do) lên 12/12 trên tập prompt held-out.'
    },
    colors: ['#cce67f', '#3c6b43'],
    image: '/images/project-luc-bat-poem-generator.webp',
    role: {
      en: 'Solo Project · NLP & LLM Engineer',
      vi: 'Dự án cá nhân · Kỹ sư NLP & LLM'
    },
    challenge: {
      en: 'Lục Bát poetry has very strict rules: alternating 6- and 8-syllable lines, Bằng/Trắc (level/oblique) tones at positions 2-4-6-8, and internal and end rhymes. LLMs are good at semantics but cannot count syllables: free-form Qwen3-8B produces 0/12 strictly valid poems, with a rhyme match score (RMA) of only 2.8%.',
      vi: 'Thơ Lục Bát có luật rất chặt: câu 6 – câu 8 tiếng luân phiên, Bằng/Trắc tại các vị trí 2-4-6-8, gieo vần lưng và vần chân. LLM giỏi ngữ nghĩa nhưng không đếm được âm tiết: Qwen3-8B sinh tự do chỉ đạt 0/12 bài hợp lệ nghiêm ngặt, điểm khớp vần (RMA) chỉ 2,8%.'
    },
    outcome: {
      en: 'Built a neural-symbolic pipeline: creative brief → 4-line plan → Qwen3-8B generates N candidates → LucBatLogitsProcessor (hard constraints: syllable count, line boundaries, valid syllables; soft constraints: tone, rhyme) → verifier + lexical guard + N-best reranker. On 12 held-out prompts, the pipeline produces 12/12 valid poems with SCR/TCR/RMA = 100/100/100, at an intervention cost of about 0.84 ms per generation step; 195 regression tests. A QLoRA pilot on 117 poems is kept as a fully documented negative result.',
      vi: 'Xây dựng pipeline neural-symbolic: creative brief → plan 4 dòng → Qwen3-8B sinh N ứng viên → LucBatLogitsProcessor (ràng buộc cứng: số tiếng, biên xuống dòng, âm tiết hợp lệ; ràng buộc mềm: thanh điệu, vần) → verifier + lexical guard + N-best reranker. Trên 12 prompt held-out, pipeline đạt 12/12 bài hợp lệ với SCR/TCR/RMA = 100/100/100, chi phí can thiệp khoảng 0,84 ms/bước sinh; 195 regression test. Pilot QLoRA trên 117 bài được giữ lại như một negative result có tài liệu đầy đủ.'
    },
    githubUrl: 'https://github.com/zafkielzz/Luc_Bat_Poem_Generator',
    decisions: [
      [
        {
          en: 'Deterministic → Code, Probabilistic → LLM',
          vi: 'Tất định → Code, Xác suất → LLM'
        },
        {
          en: 'Syllable counting, line breaking and blocking meaningless tokens (via a syllable trie) are left to code; the LLM only handles emotion, imagery and flow of ideas.',
          vi: 'Giao phần đếm âm tiết, ngắt dòng và chặn token vô nghĩa (trie âm tiết) cho code; LLM chỉ đảm nhiệm cảm xúc, hình ảnh và mạch ý.'
        }
      ],
      [
        {
          en: 'Hard vs Soft Constraints',
          vi: 'Ràng buộc cứng & ràng buộc mềm'
        },
        {
          en: 'Only syllable count, line boundaries and valid syllables are hard-enforced (−∞); tone and rhyme get soft penalties only (tone 1.5, rhyme 3.0) and slant rhymes are allowed, so the model is not forced into awkward word choices.',
          vi: 'Chỉ ép cứng (−∞) số tiếng, biên dòng và âm tiết hợp lệ; thanh điệu và vần chỉ bị phạt mềm (tone 1.5, rhyme 3.0) và cho phép vần thông, tránh ép mô hình chọn từ gượng gạo.'
        }
      ],
      [
        same('Verifier, Lexical Guard & N-best Reranker'),
        {
          en: 'Generates best-of-8, re-checks the rules after generation, blocks compound words used out of context and ranks the candidates; poems that fail are REJECTED instead of returning rule-breaking verse.',
          vi: 'Sinh best-of-8, kiểm luật lại sau khi sinh, chặn từ ghép sai ngữ cảnh và xếp hạng ứng viên; bài không đạt sẽ bị REJECT thay vì trả ra thơ sai luật.'
        }
      ],
      [
        {
          en: 'Baseline-First & Honest Evaluation',
          vi: 'Đo baseline trước & Đánh giá trung thực'
        },
        {
          en: 'Measured the un-fine-tuned Qwen3-8B baseline before investing in SFT; kept rule metrics (SCR/TCR/RMA) separate from poetic quality and designed a blind 5-criterion human evaluation rubric.',
          vi: 'Đo baseline Qwen3-8B chưa fine-tune trước khi đầu tư SFT; tách bạch metric luật (SCR/TCR/RMA) với chất lượng thơ và thiết kế rubric human evaluation blind 5 tiêu chí.'
        }
      ]
    ],
    detail: {
      timeline: [
        [
          { en: '01 / PHONETIC RULES & SYLLABLE ASSETS', vi: '01 / LUẬT NGỮ ÂM & TÀI NGUYÊN ÂM TIẾT' },
          {
            en: 'Built modules for Vietnamese tones, rhymes, slant rhymes and a syllable trie; plus the SCR/TCR/RMA evaluator.',
            vi: 'Xây dựng module thanh điệu, vần, vần thông và trie âm tiết tiếng Việt; bộ evaluator SCR/TCR/RMA.'
          }
        ],
        [
          { en: '02 / LOGITS ENGINE & RERANKER', vi: '02 / LOGITS ENGINE & RERANKER' },
          {
            en: 'Implemented LucBatLogitsProcessor with hard/soft constraints, the verifier, lexical guard and N-best reranker; ablated each component.',
            vi: 'Cài đặt LucBatLogitsProcessor với ràng buộc cứng/mềm, verifier, lexical guard và N-best reranker; ablation từng thành phần.'
          }
        ],
        [
          { en: '03 / QLORA PILOT & EVALUATION', vi: '03 / PILOT QLORA & ĐÁNH GIÁ' },
          {
            en: 'QLoRA pilot for 2 epochs on 117 poems (96 train / 21 dev); held-out evaluation on 12 prompts, documenting the limits on naturalness.',
            vi: 'Pilot QLoRA 2 epoch trên 117 bài (96 train / 21 dev); đánh giá held-out 12 prompt và ghi nhận giới hạn về độ tự nhiên.'
          }
        ]
      ],
      artifacts: [
        {
          en: 'LucBatLogitsProcessor (Hard/Soft Constraint Engine)',
          vi: 'LucBatLogitsProcessor (Engine ràng buộc cứng/mềm)'
        },
        {
          en: 'Phonetics Library: Tone, Rhyme & Slant-Rhyme Checker',
          vi: 'Thư viện ngữ âm: Kiểm tra thanh điệu, vần & vần thông'
        },
        same('Verifier, Lexical Guard & N-best Reranker'),
        {
          en: '195 Regression Tests & Human Evaluation Rubric',
          vi: '195 regression test & Rubric human evaluation'
        }
      ],
      reflection: {
        en: 'Following the rules is not the same as being good. The pipeline controls form at 100%, but when forced to fit tone and rhyme, the model still sometimes picks awkward words. Clearly separating "follows the rules" from "good poetry" — and reporting the negative result too — is the most important lesson of this project.',
        vi: 'Đúng luật chưa phải là hay. Pipeline kiểm soát hình thức đạt 100%, nhưng khi bị ép theo thanh và vần, mô hình vẫn có lúc chọn từ gượng gạo. Phân biệt rõ ràng giữa "đúng luật" và "thơ hay" — và báo cáo cả negative result — là bài học quan trọng nhất của dự án.'
      }
    }
  },
  {
    slug: 'verba-ai-meeting',
    name: {
      en: 'Verba: AI-Powered Meeting Minutes & Speech-to-Text Platform',
      vi: 'Verba: Nền tảng biên bản họp & chuyển giọng nói thành văn bản bằng AI'
    },
    year: same('2026'),
    type: {
      en: 'Speech AI · Full-Stack Platform · LLM Summarization',
      vi: 'Speech AI · Nền tảng Full-Stack · Tóm tắt bằng LLM'
    },
    description: {
      en: 'A meeting transcription and summarization platform: users upload recordings (.mp3, .wav), the system converts speech to text with PhoWhisper/faster-whisper and summarizes it with the Gemini API into key points, decisions, tasks and deadlines.',
      vi: 'Nền tảng gỡ băng và tóm tắt cuộc họp: người dùng tải lên file ghi âm (.mp3, .wav), hệ thống chuyển giọng nói thành văn bản bằng PhoWhisper/faster-whisper và tóm tắt bằng Gemini API thành nội dung chính, quyết định, công việc và deadline.'
    },
    colors: ['#77b6ff', '#0f325e'],
    image: '/images/project-verba-ai-meeting.webp',
    video: {
      src: '/videos/verba-demo.mp4',
      label: {
        en: 'Verba demo without sound: upload a recording, get the transcript, then an AI summary with decisions and tasks',
        vi: 'Video demo Verba, không có tiếng: tải bản ghi âm lên, nhận bản chép lời, rồi bản tóm tắt AI với quyết định và đầu việc'
      },
      caption: {
        en: 'A 13-second tour by the project team: from a recording to the transcript, the summary, the decisions and the tasks.',
        vi: 'Giới thiệu 13 giây do nhóm thực hiện: từ bản ghi âm đến bản chép lời, tóm tắt, quyết định và đầu việc.'
      }
    },
    role: {
      en: 'Full-Stack Engineer',
      vi: 'Kỹ sư Full-Stack'
    },
    challenge: {
      en: 'Taking meeting minutes by hand is time-consuming and easily misses important decisions, action items and deadlines — especially in long Vietnamese meetings with many speakers.',
      vi: 'Ghi chép biên bản họp thủ công tốn thời gian và dễ bỏ sót các quyết định, đầu việc và deadline quan trọng — đặc biệt với các cuộc họp tiếng Việt dài, nhiều người nói.'
    },
    outcome: {
      en: 'Delivered a web platform where users can register, upload meeting recordings (.mp3, .wav), track processing progress and view the transcript. Speech is converted to text with PhoWhisper/faster-whisper and stored in PostgreSQL; the Gemini API summarizes it into key points, decisions, tasks and deadlines. An audio player synchronized with the text allows editing and exporting the result to a .docx file, reducing manual note-taking and highlighting important content and deadlines.',
      vi: 'Hoàn thiện nền tảng web cho phép người dùng đăng ký tài khoản, tải lên file ghi âm cuộc họp (.mp3, .wav), theo dõi tiến trình xử lý và xem bản gỡ băng. Giọng nói được chuyển thành văn bản bằng PhoWhisper/faster-whisper và lưu trữ trong PostgreSQL; Gemini API tóm tắt thành nội dung chính, quyết định, công việc và deadline. Trình phát âm thanh đồng bộ với văn bản cho phép chỉnh sửa và xuất kết quả ra file .docx, giúp giảm việc ghi chép thủ công và làm nổi bật các nội dung, deadline quan trọng.'
    },
    githubUrl: 'https://github.com/Biggbros/Verba-AI-Meeting-Recognition',
    decisions: [
      [
        {
          en: 'PhoWhisper / faster-whisper Speech-to-Text',
          vi: 'Speech-to-Text với PhoWhisper / faster-whisper'
        },
        {
          en: 'Integrated PhoWhisper (optimized for Vietnamese) together with faster-whisper to transcribe meeting recordings, storing transcripts in PostgreSQL.',
          vi: 'Tích hợp PhoWhisper (tối ưu cho tiếng Việt) cùng faster-whisper để gỡ băng file ghi âm cuộc họp, lưu bản gỡ băng vào PostgreSQL.'
        }
      ],
      [
        {
          en: 'Structured Summarization with Gemini API',
          vi: 'Tóm tắt có cấu trúc với Gemini API'
        },
        {
          en: 'Summarizes the transcript with the Gemini API into structured sections: content summary, decisions, tasks and deadlines.',
          vi: 'Tóm tắt bản gỡ băng bằng Gemini API thành các phần có cấu trúc: tóm tắt nội dung, quyết định, công việc và deadline.'
        }
      ],
      [
        {
          en: 'Synchronized Audio Player, Editing & .docx Export',
          vi: 'Trình phát âm thanh đồng bộ, chỉnh sửa & xuất .docx'
        },
        {
          en: 'An audio player synchronized with the text lets users cross-check and edit the transcript and export the result to a .docx file.',
          vi: 'Trình phát âm thanh đồng bộ với văn bản giúp người dùng đối chiếu, chỉnh sửa bản gỡ băng và xuất kết quả ra file .docx.'
        }
      ]
    ],
    detail: {
      timeline: [
        [
          { en: '01 / UPLOAD & PROCESSING FLOW', vi: '01 / LUỒNG TẢI LÊN & XỬ LÝ' },
          {
            en: 'Built the account registration, recording upload (.mp3, .wav) and processing-progress flow with FastAPI.',
            vi: 'Xây dựng luồng đăng ký tài khoản, tải lên file ghi âm (.mp3, .wav) và theo dõi tiến trình xử lý với FastAPI.'
          }
        ],
        [
          { en: '02 / SPEECH-TO-TEXT & SUMMARIZATION', vi: '02 / SPEECH-TO-TEXT & TÓM TẮT' },
          {
            en: 'Integrated PhoWhisper/faster-whisper transcription, PostgreSQL storage and structured summarization with the Gemini API.',
            vi: 'Tích hợp PhoWhisper/faster-whisper gỡ băng, lưu trữ PostgreSQL và tóm tắt có cấu trúc bằng Gemini API.'
          }
        ],
        [
          { en: '03 / PLAYER, EDITING & EXPORT', vi: '03 / TRÌNH PHÁT, CHỈNH SỬA & XUẤT FILE' },
          {
            en: 'Finished the text-synchronized audio player, editing features and exporting minutes to .docx.',
            vi: 'Hoàn thiện trình phát âm thanh đồng bộ văn bản, chức năng chỉnh sửa và xuất biên bản ra .docx.'
          }
        ]
      ],
      artifacts: [
        {
          en: 'FastAPI Backend & Audio Upload Pipeline',
          vi: 'Backend FastAPI & Pipeline tải lên âm thanh'
        },
        {
          en: 'PhoWhisper / faster-whisper Transcription Module',
          vi: 'Module gỡ băng PhoWhisper / faster-whisper'
        },
        {
          en: 'Gemini API Meeting Summarization Module',
          vi: 'Module tóm tắt cuộc họp bằng Gemini API'
        },
        {
          en: 'Synchronized Audio Player & .docx Export',
          vi: 'Trình phát âm thanh đồng bộ & Xuất .docx'
        }
      ],
      reflection: {
        en: 'The value of a meeting-minutes tool lies not only in transcription accuracy, but in turning the raw transcript into decisions, action items and deadlines that users can review, edit and share right away.',
        vi: 'Giá trị của một công cụ biên bản họp không chỉ nằm ở độ chính xác gỡ băng, mà ở việc biến bản gỡ băng thô thành các quyết định, đầu việc và deadline mà người dùng có thể kiểm tra, chỉnh sửa và chia sẻ ngay.'
      }
    }
  },
  {
    slug: 'jobmatching-scc',
    name: {
      en: 'Smart Job Matching Platform — SCC',
      vi: 'Nền tảng khớp nối việc làm thông minh — SCC'
    },
    year: same('2025'),
    type: {
      en: 'Applied AI · Semantic Search · Vector Database',
      vi: 'AI ứng dụng · Tìm kiếm ngữ nghĩa · Vector Database'
    },
    description: {
      en: 'A platform that matches candidates with job postings in 2 stages: semantic search with pgvector on PostgreSQL, then skill-gap analysis with an LLM.',
      vi: 'Dự án nền tảng khớp nối ứng viên và tin tuyển dụng qua 2 giai đoạn: Tìm kiếm ngữ nghĩa bằng pgvector trên PostgreSQL và phân tích khoảng cách kỹ năng bằng LLM.'
    },
    colors: ['#9ee6b8', '#1c4a2a'],
    image: '/images/project-jobmatching-scc.webp',
    screenshot: {
      src: '/images/jobmatching-screenshot.webp',
      caption: {
        en: 'What a recruiter sees for one test application: the fit score, the evidence from the CV, what is missing, and the hard requirements that failed.',
        vi: 'Màn hình nhà tuyển dụng với một hồ sơ thử: điểm phù hợp, bằng chứng từ CV, phần còn thiếu và các yêu cầu bắt buộc chưa đạt.'
      }
    },
    role: {
      en: 'AI & Backend Engineer',
      vi: 'Kỹ sư AI & Backend'
    },
    challenge: {
      en: 'Matching candidate resumes (CVs) with job descriptions (JDs) usually relies on plain keywords, missing equivalent experience or indirectly related skills; meanwhile, candidates struggle to know exactly which skills they still lack for the position they want.',
      vi: 'Khớp nối hồ sơ ứng viên (CV) và bản mô tả công việc (JD) thường dựa trên từ khóa đơn thuần, bỏ lỡ ngữ cảnh kinh nghiệm tương đương hoặc kỹ năng liên quan gián tiếp; đồng thời ứng viên gặp khó khăn trong việc biết rõ mình còn thiếu kỹ năng gì để đáp ứng vị trí mong muốn.'
    },
    outcome: {
      en: 'Built a 2-stage matching system: Stage 1 performs semantic search with pgvector (HNSW indexing) on PostgreSQL using Gemini Embeddings; Stage 2 analyzes the skill gap and gives tailored suggestions with the DeepSeek LLM.',
      vi: 'Xây dựng hệ thống khớp nối 2 giai đoạn: Giai đoạn 1 tìm kiếm ngữ nghĩa với pgvector (HNSW Indexing) trên PostgreSQL sử dụng Gemini Embeddings; Giai đoạn 2 phân tích khoảng cách kỹ năng (skill-gap) và đưa ra gợi ý phù hợp bằng DeepSeek LLM.'
    },
    githubUrl: 'https://github.com/nghiadt13/EXE101-JobMatching-SCC',
    decisions: [
      [
        {
          en: 'Two-Stage Hybrid Search',
          vi: 'Tìm kiếm lai hai giai đoạn'
        },
        {
          en: "Quickly filters the top candidates with pgvector cosine similarity, then uses an LLM to assess real competence and project experience.",
          vi: 'Lọc nhanh top ứng viên bằng pgvector cosine similarity, sau đó dùng LLM để đánh giá năng lực thực chất và kinh nghiệm dự án.'
        }
      ],
      [
        {
          en: 'Automated Resume Parsing',
          vi: 'Bóc tách CV tự động'
        },
        {
          en: 'Automatically parses CV formats (PDF, DOCX) into structured JSON covering education, skills, experience and certifications.',
          vi: 'Bóc tách tự động các định dạng CV (PDF, DOCX) thành cấu trúc dữ liệu JSON bao gồm học vấn, kỹ năng, kinh nghiệm và chứng chỉ.'
        }
      ],
      [
        {
          en: 'Skill-Gap Advisory',
          vi: 'Tư vấn khoảng cách kỹ năng'
        },
        {
          en: 'Automatically analyzes and recommends a skill-building roadmap for candidates based on the requirements they are missing relative to the job description.',
          vi: 'Tự động phân tích và đưa ra đề xuất lộ trình bổ sung kỹ năng cho ứng viên dựa trên các yêu cầu còn thiếu so với mô tả công việc.'
        }
      ],
      [
        {
          en: 'Robust Enterprise Architecture',
          vi: 'Kiến trúc doanh nghiệp vững chắc'
        },
        {
          en: 'NestJS backend following Clean Architecture principles, a PostgreSQL database extended with pgvector, with integrated security and role-based access control.',
          vi: 'Backend NestJS theo nguyên lý Clean Architecture, cơ sở dữ liệu PostgreSQL mở rộng với pgvector, tích hợp bảo mật và phân quyền vai trò.'
        }
      ]
    ],
    detail: {
      timeline: [
        [
          { en: '01 / DATA SCHEMA & CV PARSING', vi: '01 / DATA SCHEMA & BÓC TÁCH CV' },
          {
            en: 'Defined an industry skill taxonomy and built a pipeline that automatically parses CVs into a JSON Schema.',
            vi: 'Định nghĩa taxonomy kỹ năng ngành nghề và xây dựng pipeline bóc tách CV tự động về JSON Schema.'
          }
        ],
        [
          { en: '02 / VECTOR SEARCH & HYBRID ROUTING', vi: '02 / VECTOR SEARCH & ĐỊNH TUYẾN LAI' },
          {
            en: 'Integrated pgvector into PostgreSQL, configured the HNSW index and connected the Gemini Embedding API.',
            vi: 'Tích hợp pgvector vào PostgreSQL, cấu hình chỉ mục HNSW và kết nối Gemini Embedding API.'
          }
        ],
        [
          { en: '03 / DEEPSEEK RE-RANKING & PRODUCTION', vi: '03 / RE-RANKING VỚI DEEPSEEK & TRIỂN KHAI' },
          {
            en: 'Deployed the DeepSeek skill-gap analysis module and completed the NestJS API system.',
            vi: 'Triển khai module phân tích khoảng cách kỹ năng bằng DeepSeek và hoàn thiện hệ thống NestJS API.'
          }
        ]
      ],
      artifacts: [
        {
          en: 'NestJS Enterprise Backend API',
          vi: 'Backend API NestJS cho doanh nghiệp'
        },
        {
          en: 'pgvector Semantic Search Schema & Migration Scripts',
          vi: 'Schema tìm kiếm ngữ nghĩa pgvector & Migration scripts'
        },
        {
          en: 'Automated CV Parsing & Skill Extraction Module',
          vi: 'Module bóc tách CV & trích xuất kỹ năng tự động'
        },
        {
          en: 'DeepSeek Skill-Gap Analysis Engine',
          vi: 'Engine phân tích khoảng cách kỹ năng DeepSeek'
        }
      ],
      reflection: {
        en: 'Combining vector search for fast, broad screening with a language model for detailed analysis lets the system respond quickly while also giving candidates concrete suggestions for improving their skills.',
        vi: 'Sự kết hợp giữa tìm kiếm vector để sàng lọc nhanh diện rộng và mô hình ngôn ngữ để phân tích chi tiết giúp hệ thống vừa phản hồi nhanh chóng, vừa đưa ra những gợi ý cải thiện kỹ năng cụ thể cho ứng viên.'
      }
    }
  }
];
