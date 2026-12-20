const MAX_LISTED = 3
const GENERIC = 'File không đúng cấu trúc backup của ứng dụng này; hãy chọn file do nút "Tải backup metadata" tạo ra.'

function describeIssue(issue: string): string {
  const version = /Unsupported storage version (-?\d+)/u.exec(issue)
  if (version) return `phiên bản ${version[1]} không được hỗ trợ (chỉ nhận backup phiên bản 3 đến 7)`
  const separator = issue.indexOf(': ')
  const head = separator > 0 ? issue.slice(0, separator) : ''
  const path = /^[\w.[\]-]+$/u.test(head) ? head : ''
  const message = separator >= 0 ? issue.slice(separator + 2) : issue
  const keys = /Unrecognized key\(s\) in object: (.+)$/u.exec(message)
  if (keys) {
    const names = [...keys[1].matchAll(/'([^']*)'/gu)].map((match) => match[1]).join(', ')
    return `${path ? `trong "${path}" ` : ''}có khóa lạ: ${names}`
  }
  if (path && /^Required$/u.test(message)) return `thiếu trường ${path}`
  if (path && /^Expected\b/u.test(message)) return `trường ${path} sai kiểu dữ liệu`
  if (path) return `trường ${path} có giá trị không hợp lệ`
  return ''
}

/** Turns the raw reason from `parseBackup` into a Vietnamese sentence that never shows library wording. */
export function describeBackupError(raw: string): string {
  if (/is not valid JSON|^Unexpected (token|end)|JSON/u.test(raw.split('\n')[0] ?? '') && !raw.includes(': Expected')) {
    return 'File không phải JSON hợp lệ.'
  }
  const issues = raw.split('\n').map((line) => line.trim()).filter(Boolean)
  const described = issues.map(describeIssue).filter(Boolean)
  if (described.length === 0) return GENERIC
  const listed = described.slice(0, MAX_LISTED).join('; ')
  const rest = issues.length - Math.min(described.length, MAX_LISTED)
  return `Backup không dùng được: ${listed}${rest > 0 ? ` và ${rest} lỗi khác` : ''}.`
}
