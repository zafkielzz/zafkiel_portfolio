import type { Localized } from '../i18n';

export type Tint = 'pale' | 'amber' | 'coral' | 'teal';
export type Icon =
  | 'arrow' | 'bubble' | 'camera' | 'chart' | 'check' | 'chip' | 'clock' | 'cross' | 'cube' | 'doc' | 'eye' | 'folder' | 'heart'
  | 'list' | 'panes' | 'person' | 'phone' | 'picture' | 'points' | 'shield' | 'sign' | 'squeeze' | 'stack' | 'star' | 'swap'
  | 'table' | 'target' | 'terminal' | 'text' | 'tree' | 'wave';

interface FlowOf<Id extends string> {
  /** What the diagram says, in one or two plain sentences */
  caption: Localized;
  /** at = [along the flow, across it], 0 to 1. A label may have a second line. */
  nodes: Record<Id, { at: [number, number]; tint: Tint; icon?: Icon; r?: number; label?: Localized }>;
  /** What a signal can do: each step is one or more moves at the same time. The shares add up to 1. */
  runs: { share: number; steps: `${NoInfer<Id>}>${NoInfer<Id>}`[][] }[];
}
export type Flow = FlowOf<string>;

/** Lets TypeScript check that every step uses places that exist. */
const flow = <Id extends string>(f: FlowOf<Id>) => f as Flow;

/** The motion diagram of each project, by slug. */
export const FLOWS: Record<string, Flow> = {
  // About 65% of the questions still go to the API: the paper's budget
  'conflict-aware-rag-routing': flow({
    caption: {
      en: 'Each question fetches three passages. If the passages contradict each other the question goes to a large model; if not, a small local model is usually enough. That saves about 35% of the API calls.',
      vi: 'Mỗi câu hỏi lấy về ba đoạn văn. Nếu các đoạn mâu thuẫn nhau, câu hỏi được chuyển cho mô hình lớn; nếu không, mô hình nhỏ chạy tại chỗ thường là đủ. Nhờ vậy tiết kiệm khoảng 35% lượt gọi API.'
    },
    nodes: {
      ask: { at: [0.1, 0.5], tint: 'pale', icon: 'bubble', r: 26, label: { en: 'QUESTION', vi: 'CÂU HỎI' } },
      p1: { at: [0.35, 0.2], tint: 'amber', icon: 'doc', r: 24 },
      p2: { at: [0.35, 0.5], tint: 'amber', icon: 'doc', r: 24 },
      p3: { at: [0.35, 0.8], tint: 'amber', icon: 'doc', r: 24, label: { en: 'TOP-3 PASSAGES', vi: '3 ĐOẠN VĂN' } },
      router: { at: [0.61, 0.5], tint: 'coral', icon: 'swap', r: 40, label: { en: 'DO THEY CONTRADICT?', vi: 'CÓ MÂU THUẪN?' } },
      local: { at: [0.87, 0.25], tint: 'teal', icon: 'chip', r: 32, label: { en: 'LOCAL SLM ~35%', vi: 'SLM LOCAL ~35%' } },
      api: { at: [0.87, 0.75], tint: 'amber', icon: 'star', r: 32, label: { en: 'API LLM ~65%', vi: 'API LLM ~65%' } }
    },
    runs: [
      { share: 0.65, steps: [['ask>p1', 'ask>p2', 'ask>p3'], ['p1>router', 'p2>router', 'p3>router'], ['router>api']] },
      { share: 0.35, steps: [['ask>p1', 'ask>p2', 'ask>p3'], ['p1>router', 'p2>router', 'p3>router'], ['router>local']] }
    ]
  }),

  'finstar-data': flow({
    caption: {
      en: 'Three kinds of raw data are cleaned in their own way, then pass one rule: nothing from the future may enter the dataset.',
      vi: 'Ba loại dữ liệu thô được làm sạch theo cách riêng, rồi cùng qua một luật: không thông tin nào của tương lai được lọt vào bộ dữ liệu.'
    },
    nodes: {
      prices: { at: [0.09, 0.16], tint: 'pale', icon: 'chart', label: { en: 'PRICES\n80,832 rows', vi: 'GIÁ\n80.832 dòng' } },
      filings: { at: [0.09, 0.47], tint: 'pale', icon: 'doc', label: { en: 'SCANNED FILINGS\n1,226 reports', vi: 'BÁO CÁO SCAN\n1.226 báo cáo' } },
      news: { at: [0.09, 0.78], tint: 'pale', icon: 'bubble', label: { en: 'NEWS\n78,006 articles', vi: 'TIN TỨC\n78.006 bài' } },
      match: { at: [0.37, 0.16], tint: 'amber', icon: 'swap', label: { en: 'TWO SOURCES\ncompared cell by cell', vi: 'HAI NGUỒN\nso từng ô' } },
      vlm: { at: [0.37, 0.47], tint: 'amber', icon: 'eye', label: { en: 'VISION MODELS\nbalance sheet must add up', vi: 'MÔ HÌNH THỊ GIÁC\nbảng cân đối phải khớp' } },
      store: { at: [0.37, 0.78], tint: 'amber', icon: 'list', label: { en: '9-PHASE CLEANING\n28,321 samples kept', vi: 'LÀM SẠCH 9 BƯỚC\ngiữ 28.321 mẫu' } },
      gate: { at: [0.67, 0.47], tint: 'coral', icon: 'clock', r: 42, label: { en: 'POINT IN TIME\nno future data', vi: 'ĐÚNG THỜI ĐIỂM\nkhông dữ liệu tương lai' } },
      data: { at: [0.91, 0.47], tint: 'teal', icon: 'table', r: 40, label: { en: 'DATASET\n48 stocks', vi: 'BỘ DỮ LIỆU\n48 cổ phiếu' } }
    },
    runs: [
      { share: 0.34, steps: [['prices>match'], ['match>gate'], ['gate>data']] },
      { share: 0.33, steps: [['filings>vlm'], ['vlm>gate'], ['gate>data']] },
      { share: 0.33, steps: [['news>store'], ['store>gate'], ['gate>data']] }
    ]
  }),

  'probabilistic-stock-breakout-vietnam': flow({
    caption: {
      en: 'A price that swings less and less is often about to break out. The model gives every breakout a probability, and only the most likely ones count as a signal.',
      vi: 'Giá dao động hẹp dần thường là lúc sắp bứt phá. Mô hình chấm xác suất cho từng lần bứt phá, và chỉ những lần có khả năng cao nhất mới thành tín hiệu.'
    },
    nodes: {
      prices: { at: [0.09, 0.45], tint: 'pale', icon: 'chart', label: { en: 'PRICE, VOLUME\n255 stocks', vi: 'GIÁ, KHỐI LƯỢNG\n255 cổ phiếu' } },
      base: { at: [0.35, 0.45], tint: 'amber', icon: 'squeeze', r: 42, label: { en: 'TIGHTENING BASE\nswings get smaller', vi: 'NỀN GIÁ CO LẠI\ndao động hẹp dần' } },
      model: { at: [0.62, 0.45], tint: 'coral', icon: 'tree', r: 42, label: { en: 'LIGHTGBM\nwill the breakout hold?', vi: 'LIGHTGBM\nbứt phá có thành công?' } },
      signal: { at: [0.9, 0.2], tint: 'teal', icon: 'check', label: { en: 'P > 0.8\n72.5% won', vi: 'P > 0,8\nthắng 72,5%' } },
      skip: { at: [0.9, 0.72], tint: 'pale', icon: 'cross', label: { en: 'NOT SURE\nskipped', vi: 'CHƯA CHẮC\nbỏ qua' } }
    },
    runs: [
      { share: 0.4, steps: [['prices>base'], ['base>model'], ['model>signal']] },
      { share: 0.6, steps: [['prices>base'], ['base>model'], ['model>skip']] }
    ]
  }),

  'stock-multitask-transformer': flow({
    caption: {
      en: 'One model forecasts, another explains the forecast in Vietnamese. Every explanation must pass seven checks before anyone sees it; one with a wrong number or ticker is replaced by a refusal.',
      vi: 'Một mô hình dự báo, một mô hình khác giải thích dự báo bằng tiếng Việt. Mỗi lời giải thích phải qua bảy luật kiểm tra mới được hiện ra; sai số liệu hoặc sai mã thì bị thay bằng lời từ chối.'
    },
    nodes: {
      data: { at: [0.08, 0.45], tint: 'pale', icon: 'stack', label: { en: 'MARKET DATA\n48 stocks', vi: 'DỮ LIỆU\n48 cổ phiếu' } },
      forecast: { at: [0.3, 0.2], tint: 'amber', icon: 'tree', label: { en: 'LIGHTGBM\nbeat, match or trail?', vi: 'LIGHTGBM\nhơn, ngang hay kém?' } },
      facts: { at: [0.3, 0.72], tint: 'amber', icon: 'list', label: { en: '6 FACTS\nper stock', vi: '6 DỮ KIỆN\nmỗi cổ phiếu' } },
      writer: { at: [0.53, 0.45], tint: 'coral', icon: 'star', r: 40, label: { en: 'QWEN 1.5B\nwrites why', vi: 'QWEN 1.5B\nviết lý do' } },
      rules: { at: [0.74, 0.45], tint: 'coral', icon: 'shield', r: 40, label: { en: '7 CHECKS', vi: '7 LUẬT KIỂM TRA' } },
      shown: { at: [0.92, 0.2], tint: 'teal', icon: 'check', label: { en: 'SHOWN\n97.4% pass', vi: 'HIỂN THỊ\n97,4% đạt' } },
      refused: { at: [0.92, 0.72], tint: 'pale', icon: 'cross', label: { en: 'REFUSED', vi: 'TỪ CHỐI' } }
    },
    runs: [
      { share: 0.88, steps: [['data>forecast', 'data>facts'], ['forecast>writer', 'facts>writer'], ['writer>rules'], ['rules>shown']] },
      { share: 0.12, steps: [['data>forecast', 'data>facts'], ['forecast>writer', 'facts>writer'], ['writer>rules'], ['rules>refused']] }
    ]
  }),

  officeslm: flow({
    caption: {
      en: 'A small model picks one action from a fixed list, rules and a second small model fill in the details, and the sheet changes only after you confirm. An unclear request gets a question back.',
      vi: 'Một mô hình nhỏ chọn một thao tác trong danh sách có sẵn, luật và mô hình nhỏ thứ hai điền chi tiết, và bảng tính chỉ đổi sau khi bạn xác nhận. Yêu cầu chưa rõ thì được hỏi lại.'
    },
    nodes: {
      ask: { at: [0.08, 0.45], tint: 'pale', icon: 'bubble', label: { en: 'YOU TYPE\n"sort by score"', vi: 'BẠN GÕ\n"xếp theo điểm"' } },
      pick: { at: [0.3, 0.45], tint: 'coral', icon: 'chip', r: 40, label: { en: 'PICKS 1 OF 30\n0.2 s on a CPU', vi: 'CHỌN 1 TRONG 30\n0,2 giây trên CPU' } },
      rules: { at: [0.53, 0.14], tint: 'amber', icon: 'list', label: { en: 'RULES\nfill what is sure', vi: 'LUẬT\nđiền phần chắc chắn' } },
      slm: { at: [0.53, 0.47], tint: 'amber', icon: 'star', label: { en: 'QWEN 0.8B\nfills the rest', vi: 'QWEN 0.8B\nđiền phần còn lại' } },
      back: { at: [0.53, 0.8], tint: 'pale', icon: 'bubble', label: { en: 'UNCLEAR?\nasks you back', vi: 'CHƯA RÕ?\nhỏi lại bạn' } },
      preview: { at: [0.75, 0.45], tint: 'coral', icon: 'eye', label: { en: 'PREVIEW\nyou confirm', vi: 'XEM TRƯỚC\nbạn xác nhận' } },
      sheet: { at: [0.93, 0.45], tint: 'teal', icon: 'table', label: { en: 'SHEET\ncan be undone', vi: 'BẢNG TÍNH\nhoàn tác được' } }
    },
    runs: [
      { share: 0.5, steps: [['ask>pick'], ['pick>rules'], ['rules>preview'], ['preview>sheet']] },
      { share: 0.3, steps: [['ask>pick'], ['pick>rules'], ['rules>slm'], ['slm>preview'], ['preview>sheet']] },
      { share: 0.2, steps: [['ask>pick'], ['pick>back']] }
    ]
  }),

  lumi: flow({
    caption: {
      en: 'Lumi lives in a loop. It knows the world only through its senses, remembers what fed it and what hurt it, and at every moment its strongest need chooses what to do.',
      vi: 'Lumi sống trong một vòng lặp: chỉ biết thế giới qua giác quan, nhớ thứ gì ăn được và thứ gì gây đau, và ở mỗi lúc, nhu cầu mạnh nhất quyết định việc sẽ làm.'
    },
    nodes: {
      world: { at: [0.11, 0.47], tint: 'teal', icon: 'cube', r: 44, label: { en: 'BLOCK WORLD', vi: 'THẾ GIỚI KHỐI' } },
      senses: { at: [0.36, 0.17], tint: 'pale', icon: 'eye', label: { en: 'SENSES\nno map, no position', vi: 'GIÁC QUAN\nkhông bản đồ, không vị trí' } },
      memory: { at: [0.64, 0.17], tint: 'amber', icon: 'stack', label: { en: 'MEMORY\nfood, danger, places', vi: 'TRÍ NHỚ\nđồ ăn, nguy hiểm, nơi chốn' } },
      needs: { at: [0.88, 0.47], tint: 'coral', icon: 'heart', r: 44, label: { en: 'NEEDS\nhunger, fear, curiosity', vi: 'NHU CẦU\nđói, sợ, tò mò' } },
      act: { at: [0.5, 0.76], tint: 'amber', icon: 'arrow', label: { en: 'THE BEST ACTION WINS', vi: 'HÀNH ĐỘNG TỐT NHẤT THẮNG' } }
    },
    runs: [{ share: 1, steps: [['world>senses'], ['senses>memory'], ['memory>needs'], ['needs>act'], ['act>world']] }]
  }),

  'agent-farm-orchestration': flow({
    caption: {
      en: 'The boss gives each worker a job. A rule check stands between a worker and the files, and only the final answer goes back, so the boss is never flooded.',
      vi: 'Boss giao việc cho từng worker. Giữa worker và file luôn có một bước kiểm tra nội quy, và chỉ câu trả lời cuối quay về nên boss không bị ngập thông tin.'
    },
    nodes: {
      boss: { at: [0.11, 0.45], tint: 'coral', icon: 'person', r: 44, label: { en: 'BOSS\ngets answers only', vi: 'BOSS\nchỉ nhận câu trả lời' } },
      w1: { at: [0.42, 0.14], tint: 'amber', icon: 'terminal', label: { en: 'WORKER 1', vi: 'WORKER 1' } },
      w2: { at: [0.42, 0.46], tint: 'amber', icon: 'terminal', label: { en: 'WORKER 2', vi: 'WORKER 2' } },
      w3: { at: [0.42, 0.78], tint: 'amber', icon: 'terminal', label: { en: 'WORKER 3', vi: 'WORKER 3' } },
      hook: { at: [0.68, 0.46], tint: 'pale', icon: 'shield', r: 40, label: { en: 'OFFICE RULES\nfolder, command, quota', vi: 'NỘI QUY\nthư mục, lệnh, quota' } },
      files: { at: [0.91, 0.46], tint: 'teal', icon: 'folder', r: 40, label: { en: 'PROJECT FILES', vi: 'FILE DỰ ÁN' } }
    },
    runs: [
      { share: 0.34, steps: [['boss>w1'], ['w1>hook'], ['hook>files'], ['w1>boss']] },
      { share: 0.33, steps: [['boss>w2'], ['w2>hook'], ['hook>files'], ['w2>boss']] },
      { share: 0.33, steps: [['boss>w3'], ['w3>hook'], ['hook>files'], ['w3>boss']] }
    ]
  }),

  'vietsign-edge-ai': flow({
    caption: {
      en: 'All of this runs on the phone. One small model finds the sign, another names it, and a tracker keeps the label steady from frame to frame. A large teacher model trained the small one beforehand.',
      vi: 'Tất cả chạy ngay trên điện thoại. Một mô hình nhỏ tìm biển báo, một mô hình khác gọi tên, và bộ theo dõi giữ nhãn ổn định qua từng khung hình. Trước đó, một mô hình lớn đã dạy mô hình nhỏ.'
    },
    nodes: {
      camera: { at: [0.08, 0.6], tint: 'pale', icon: 'camera', label: { en: 'CAMERA', vi: 'CAMERA' } },
      find: { at: [0.29, 0.6], tint: 'amber', icon: 'target', r: 40, label: { en: 'YOLOV8N FINDS\n3.19 MB', vi: 'YOLOV8N TÌM\n3,19 MB' } },
      name: { at: [0.51, 0.6], tint: 'coral', icon: 'sign', r: 40, label: { en: 'MOBILENETV3 NAMES\n48 signs, 1.88 MB', vi: 'MOBILENETV3 GỌI TÊN\n48 loại, 1,88 MB' } },
      teacher: { at: [0.4, 0.14], tint: 'pale', icon: 'person', label: { en: 'RESNET-50\nteacher, training only', vi: 'RESNET-50\nthầy, chỉ khi huấn luyện' } },
      track: { at: [0.73, 0.6], tint: 'amber', icon: 'points', label: { en: 'TRACKER\nno flicker', vi: 'THEO DÕI\nkhông nhấp nháy' } },
      screen: { at: [0.92, 0.6], tint: 'teal', icon: 'phone', r: 40, label: { en: 'ON SCREEN\n5–6 FPS', vi: 'LÊN MÀN HÌNH\n5–6 FPS' } }
    },
    runs: [
      { share: 0.8, steps: [['camera>find'], ['find>name'], ['name>track'], ['track>screen']] },
      { share: 0.2, steps: [['teacher>name']] }
    ]
  }),

  'luc-bat-poem-generator': flow({
    caption: {
      en: 'The language model brings the ideas; code keeps the 6/8 meter while each word is written. Eight drafts are checked, and only a valid poem comes out.',
      vi: 'Mô hình ngôn ngữ lo ý thơ, còn code giữ nhịp 6/8 ngay khi từng chữ được viết ra. Tám bản nháp được kiểm tra, và chỉ bài đúng luật mới được trả về.'
    },
    nodes: {
      brief: { at: [0.09, 0.33], tint: 'pale', icon: 'bubble', label: { en: 'YOUR WISH\n4-line plan', vi: 'LỜI CHÚC\ndàn ý 4 câu' } },
      llm: { at: [0.36, 0.33], tint: 'amber', icon: 'star', r: 42, label: { en: 'QWEN3-8B\nimages, feeling', vi: 'QWEN3-8B\nhình ảnh, cảm xúc' } },
      meter: { at: [0.36, 0.8], tint: 'coral', icon: 'list', label: { en: '6 / 8 METER RULES\nat every word', vi: 'LUẬT 6 / 8\nở từng chữ' } },
      check: { at: [0.65, 0.33], tint: 'coral', icon: 'shield', r: 42, label: { en: '8 DRAFTS CHECKED\nbest one kept', vi: 'KIỂM TRA 8 BẢN\ngiữ bản tốt nhất' } },
      poem: { at: [0.91, 0.2], tint: 'teal', icon: 'doc', label: { en: 'VALID POEM\n12 of 12 tests', vi: 'THƠ ĐÚNG LUẬT\n12/12 đề thử' } },
      reject: { at: [0.91, 0.74], tint: 'pale', icon: 'cross', label: { en: 'BROKEN RULE\nrejected', vi: 'SAI LUẬT\nbị loại' } }
    },
    runs: [
      { share: 0.75, steps: [['brief>llm'], ['llm>meter'], ['meter>llm'], ['llm>check'], ['check>poem']] },
      { share: 0.25, steps: [['brief>llm'], ['llm>meter'], ['meter>llm'], ['llm>check'], ['check>reject']] }
    ]
  }),

  'verba-ai-meeting': flow({
    caption: {
      en: 'Upload a recording: speech becomes text, and the text becomes a short list of decisions, tasks and deadlines that you can edit and export.',
      vi: 'Tải bản ghi âm lên: giọng nói thành văn bản, rồi văn bản thành danh sách ngắn gồm quyết định, việc cần làm và hạn chót, có thể sửa và xuất ra file.'
    },
    nodes: {
      audio: { at: [0.08, 0.45], tint: 'pale', icon: 'wave', r: 40, label: { en: 'RECORDING\n.mp3, .wav', vi: 'BẢN GHI ÂM\n.mp3, .wav' } },
      speech: { at: [0.3, 0.45], tint: 'amber', icon: 'chip', r: 40, label: { en: 'PHOWHISPER\nspeech to text', vi: 'PHOWHISPER\ngiọng nói thành chữ' } },
      text: { at: [0.51, 0.45], tint: 'pale', icon: 'doc', label: { en: 'TRANSCRIPT\nyou can edit it', vi: 'VĂN BẢN\nsửa được' } },
      gemini: { at: [0.71, 0.45], tint: 'coral', icon: 'star', r: 40, label: { en: 'GEMINI\nsums it up', vi: 'GEMINI\ntóm tắt' } },
      decisions: { at: [0.92, 0.14], tint: 'teal', icon: 'check', label: { en: 'DECISIONS', vi: 'QUYẾT ĐỊNH' } },
      tasks: { at: [0.92, 0.46], tint: 'teal', icon: 'list', label: { en: 'TASKS', vi: 'VIỆC CẦN LÀM' } },
      deadlines: { at: [0.92, 0.78], tint: 'teal', icon: 'clock', label: { en: 'DEADLINES', vi: 'HẠN CHÓT' } }
    },
    runs: [{ share: 1, steps: [['audio>speech'], ['speech>text'], ['text>gemini'], ['gemini>decisions', 'gemini>tasks', 'gemini>deadlines']] }]
  }),

  'jobmatching-scc': flow({
    caption: {
      en: 'A CV and the job posts become points on the same map, so the closest jobs are found fast. Then a language model compares skills in detail and says what is missing.',
      vi: 'CV và tin tuyển dụng thành các điểm trên cùng một bản đồ, nên tìm ra việc gần nhất rất nhanh. Sau đó mô hình ngôn ngữ so kỹ từng kỹ năng và chỉ ra chỗ còn thiếu.'
    },
    nodes: {
      cv: { at: [0.09, 0.2], tint: 'pale', icon: 'doc', label: { en: 'YOUR CV\nPDF or DOCX', vi: 'CV CỦA BẠN\nPDF hoặc DOCX' } },
      jobs: { at: [0.09, 0.72], tint: 'pale', icon: 'list', label: { en: 'JOB POSTS', vi: 'TIN TUYỂN DỤNG' } },
      search: { at: [0.38, 0.45], tint: 'amber', icon: 'points', r: 46, label: { en: 'STAGE 1: PGVECTOR\nclosest in meaning', vi: 'BƯỚC 1: PGVECTOR\ngần nghĩa nhất' } },
      llm: { at: [0.67, 0.45], tint: 'coral', icon: 'star', r: 42, label: { en: 'STAGE 2: DEEPSEEK\ncompares skills', vi: 'BƯỚC 2: DEEPSEEK\nso kỹ năng' } },
      match: { at: [0.91, 0.2], tint: 'teal', icon: 'check', label: { en: 'BEST JOBS', vi: 'VIỆC PHÙ HỢP' } },
      gap: { at: [0.91, 0.72], tint: 'teal', icon: 'chart', label: { en: 'SKILL GAP\nwhat to learn next', vi: 'KỸ NĂNG THIẾU\nnên học gì tiếp' } }
    },
    runs: [{ share: 1, steps: [['cv>search', 'jobs>search'], ['search>llm'], ['llm>match', 'llm>gap']] }]
  }),

  glasspane: flow({
    caption: {
      en: 'Glasspane runs real Windows programs, draws their text on the graphics card, and lays it as glass over a moving background. A theme is only a folder: picture, colours and start animation. The shell also tells how each command ended, so the background can answer.',
      vi: 'Glasspane chạy chương trình Windows thật, vẽ chữ bằng card đồ họa, rồi đặt lên nền động như một tấm kính. Mỗi theme chỉ là một thư mục: ảnh nền, màu và hoạt ảnh mở đầu. Shell còn báo mỗi lệnh kết thúc ra sao, để nền phản ứng theo.'
    },
    nodes: {
      shell: { at: [0.09, 0.2], tint: 'pale', icon: 'terminal', label: { en: 'YOUR PROGRAMS\nPowerShell, Python…', vi: 'CHƯƠNG TRÌNH\nPowerShell, Python…' } },
      pty: { at: [0.36, 0.2], tint: 'amber', icon: 'swap', label: { en: 'CONPTY\nkeys in, text out', vi: 'CONPTY\nphím vào, chữ ra' } },
      text: { at: [0.62, 0.2], tint: 'amber', icon: 'text', label: { en: 'XTERM.JS\ntext on the GPU', vi: 'XTERM.JS\nvẽ chữ bằng GPU' } },
      theme: { at: [0.09, 0.74], tint: 'pale', icon: 'folder', label: { en: 'THEME FOLDER', vi: 'THƯ MỤC THEME' } },
      art: { at: [0.48, 0.74], tint: 'coral', icon: 'picture', r: 42, label: { en: 'MOVING BACKGROUND\na picture or a video', vi: 'NỀN ĐỘNG\nảnh hoặc video' } },
      window: { at: [0.89, 0.45], tint: 'teal', icon: 'panes', r: 50, label: { en: 'GLASS PANES\nall alive at once', vi: 'CÁC TẤM KÍNH\ncùng chạy một lúc' } }
    },
    runs: [
      { share: 0.6, steps: [['shell>pty'], ['pty>text'], ['text>window']] },
      { share: 0.4, steps: [['theme>art'], ['art>window']] }
    ]
  })
};
