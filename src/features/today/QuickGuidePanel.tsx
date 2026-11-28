import { Compass, FileText, HelpCircle, Layers, Settings as SettingsIcon, Sparkles, X } from 'lucide-react'

export interface QuickGuidePanelProps {
  onClose: () => void
  onOpenPlacement: () => void
  onStartSrsReview?: () => void
  onStartCustomMaterial?: () => void
  onOpenSettings?: () => void
}

export function QuickGuidePanel({
  onClose,
  onOpenPlacement,
  onStartSrsReview,
  onStartCustomMaterial,
  onOpenSettings
}: QuickGuidePanelProps) {
  return (
    <section
      aria-labelledby="quick-guide-title"
      className="space-y-4 rounded-2xl border border-cyan-500/40 bg-zinc-900/90 p-5 shadow-xl"
    >
      <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
            <HelpCircle aria-hidden="true" className="h-3.5 w-3.5" />
            Lộ trình học nhanh thực tế
          </p>
          <h2 id="quick-guide-title" className="mt-0.5 text-xl font-black text-white">
            Hướng dẫn sử dụng nhanh
          </h2>
          <p className="mt-1 text-xs text-zinc-300">
            Chọn đúng chế độ theo quỹ thời gian của bạn. Toàn bộ tiến độ lưu 100% cục bộ trên trình duyệt.
          </p>
        </div>
        <button
          type="button"
          aria-label="Đóng hướng dẫn sử dụng"
          onClick={onClose}
          className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
          <div className="space-y-2">
            <h3 className="text-sm font-black text-cyan-200">1. Lần đầu (2 phút)</h3>
            <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-300">
              <li>• Làm <strong>Định vị nhanh 2 phút</strong> để chọn lộ trình <strong>Tiếng Anh 80/20 (A2–C1)</strong> hoặc <strong>Software Engineer</strong> đúng vùng <em>i+1</em>.</li>
              <li>• Hoặc chọn <strong>Kiểm tra vượt cấp (Test-out)</strong> chặng A2/B1/B2 nếu đã có nền — không khóa các bài học khác.</li>
            </ul>
          </div>
          <button
            type="button"
            onClick={onOpenPlacement}
            className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-400/15 px-3 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-400/25"
          >
            <Compass aria-hidden="true" className="h-3.5 w-3.5" />
            Mở Định vị / Vượt cấp
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
          <div className="space-y-2">
            <h3 className="text-sm font-black text-amber-200">2. Rảnh 3–5 phút</h3>
            <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-300">
              <li>• <strong>Ôn thẻ SRS</strong> (+ <strong>Bộ thẻ</strong> nhập tay/dán/file) để giữ chuỗi học <code>T2–CN</code>.</li>
              <li>• <strong>Phiên nhanh</strong> &amp; <strong>Phản xạ 60–45–30s</strong>: nhại cụm câu (5 tốc độ <code>0.75×–1.25×</code>, <code>Lặp A–B</code>, <code>Ngắt nhịp 3s</code>, <code>Dễ/Vừa/Khó</code>) và <strong>Nghe điền nối âm</strong>.</li>
              <li>• <strong>Học từ tài liệu của bạn</strong>: dán email/transcript thật để tách câu luyện ngay.</li>
            </ul>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onStartSrsReview?.()}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-cyan-400 px-2.5 py-2 text-xs font-black text-zinc-950 hover:bg-cyan-300"
            >
              <Layers aria-hidden="true" className="h-3.5 w-3.5" />
              Mở Ôn thẻ SRS
            </button>
            <button
              type="button"
              onClick={() => onStartCustomMaterial?.()}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-2 text-xs font-bold text-zinc-200 hover:bg-zinc-800"
            >
              <FileText aria-hidden="true" className="h-3.5 w-3.5" />
              Tài liệu của bạn
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
          <div className="space-y-2">
            <h3 className="text-sm font-black text-purple-200">3. Rảnh 10–15 phút &amp; Nâng cao</h3>
            <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-300">
              <li>• Chạy <strong>Nhiệm vụ hôm nay</strong>: Lượt đầu (không xem mẫu) → Sentence chunks → Lượt chính → Tự chấm &amp; Vận dụng mới.</li>
              <li>• Dùng <strong>Tra cứu 1–4 từ</strong> xem khác biệt Speaking vs Writing + lỗi hay gặp và lưu SRS 1-click.</li>
              <li>• Tùy chọn bật <strong>Live STT (WPM)</strong> khi nói và <strong>AI Coach</strong> (Local Ollama hoặc BYOK HTTPS) trong Cài đặt.</li>
            </ul>
          </div>
          <button
            type="button"
            onClick={() => onOpenSettings?.()}
            className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg bg-purple-700 px-3 py-2 text-xs font-bold text-white hover:bg-purple-600"
          >
            <SettingsIcon aria-hidden="true" className="h-3.5 w-3.5" />
            Mở Cài đặt AI Coach
          </button>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-zinc-400">
        <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-cyan-300" />
        Mẹo: Khi luyện ở bài học bất kỳ, bạn có thể bấm nút <strong>+ Ôn tập</strong> ngay cạnh từng từ vựng hoặc cụm câu để tự động xếp lịch ôn 3 phút hôm sau.
      </p>
    </section>
  )
}
