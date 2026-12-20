import { Globe2 } from 'lucide-react'
import {
  LANGUAGE_PROFILES,
  getLanguageProfile,
  type LanguageCode,
  type NativeLanguageCode
} from '../../domain/language/languageConfig'
import { useAppStore } from '../../shared/hooks/useAppStore'

const SELECT_CLASS = 'mt-1.5 block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm font-normal text-white'

/** Language choices; only English has lessons, so other target languages are listed but cannot be picked. */
export function LanguageSettings() {
  const learnerPreferences = useAppStore((state) => state.learnerPreferences)
  const updateLearnerPreferences = useAppStore((state) => state.updateLearnerPreferences)
  const activeProfile = getLanguageProfile(learnerPreferences.targetLanguage, learnerPreferences.nativeLanguage)

  return (
    <section aria-labelledby="multilang-settings-title" className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6">
      <div>
        <h2 id="multilang-settings-title" className="flex items-center gap-2 text-xl font-bold text-white">
          <Globe2 className="h-5 w-5 text-purple-300" />
          Ngôn ngữ học & Đa ngôn ngữ
        </h2>
        <p className="mt-1 text-sm text-zinc-300">
          Tách cấu hình ngôn ngữ mục tiêu, locale TTS/STT và bộ đếm đơn vị (từ vs ký tự) sẵn sàng cho đa ngôn ngữ.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-zinc-200">
          Ngôn ngữ đang học
          <select
            value={learnerPreferences.targetLanguage}
            onChange={(event) => updateLearnerPreferences({ targetLanguage: event.target.value as LanguageCode })}
            className={SELECT_CLASS}
          >
            {Object.values(LANGUAGE_PROFILES).map((profile) => {
              const available = profile.targetLanguage === 'en'
              return (
                <option key={profile.targetLanguage} value={profile.targetLanguage} disabled={!available}>
                  {available ? profile.label : `${profile.label} (chưa có bài học)`}
                </option>
              )
            })}
          </select>
        </label>

        <label className="block text-sm font-semibold text-zinc-200">
          Ngôn ngữ hướng dẫn
          <select
            value={learnerPreferences.nativeLanguage}
            onChange={(event) => updateLearnerPreferences({ nativeLanguage: event.target.value as NativeLanguageCode })}
            className={SELECT_CLASS}
          >
            <option value="vi">Tiếng Việt (vi)</option>
            <option value="en">English (en)</option>
          </select>
        </label>
      </div>

      <p className="text-xs text-zinc-400">
        Cấu hình đang chạy: TTS/STT locale <strong className="text-zinc-200">{activeProfile.ttsLocale}</strong> · Bộ đếm <strong className="text-zinc-200">{activeProfile.unitMode === 'character' ? 'ký tự (character)' : 'từ (word)'}</strong>. Nội dung học hiện ưu tiên tiếng Anh.
      </p>
    </section>
  )
}
