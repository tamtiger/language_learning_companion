import type { FluencyPromptGroup } from './promptGroups'

export function PromptGroupOptions({ groups }: { groups: readonly FluencyPromptGroup[] }) {
  return groups.map((group) => (
    <optgroup key={group.label} label={group.label}>
      {group.items.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
    </optgroup>
  ))
}
