<script setup lang="ts">
// @ts-nocheck
// ContactInput.vue — поле «Телефон или Telegram» заявки (UD-123, gderost D-1275). Его слово 10.10, 07:15, п. 25: «при
// заполнении номера телефона или телеграм сделай так, чтобы автоматически угадывать, что вводит пользователь, и сразу
// проверять, что не ввёл что-то непонятное, т. е. либо логин, либо номер; при вводе номера сразу делай в стандарте
// +7(123)456-78-90, чтобы набор был виден в этом формате и лишнего ввести было нельзя, при этом сделай так, чтобы не надо
// было думать, вводить плюс 7 или 8, чтобы +7 уже стояло сразу».
// Как устроено: в пустом поле при фокусе уже стоит «+7». Цифра — номер: маска +7(XXX)XXX-XX-XX, десять цифр после +7,
// одиннадцатая не встаёт. Набрал по привычке 8 или 7 первой — при одиннадцатой цифре она снимается (код 812 при этом не
// теряется: восьмёрка снимается, только когда цифр больше десяти). Буква, «@» или «_» — логин Telegram: «@» ставится сам,
// остаются латиница, цифры и «_», не длиннее 32. Проверка — под полем, после ухода из поля или когда набор полный.
import { computed, ref, watch } from 'vue'

const props = defineProps<{ modelValue: string; id?: string; placeholder?: string }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void; (e: 'valid', v: boolean): void; (e: 'enter'): void }>()

type Mode = 'none' | 'phone' | 'tg'
const PREFIX = '+7'
const el = ref<HTMLInputElement | null>(null)
const touched = ref(false)

function format(d: string): string {
  if (!d) return PREFIX
  let s = PREFIX + '(' + d.slice(0, 3)
  if (d.length > 3) s += ')' + d.slice(3, 6)
  if (d.length > 6) s += '-' + d.slice(6, 8)
  if (d.length > 8) s += '-' + d.slice(8, 10)
  return s
}
/** Разбор набранного: режим и значение в его стандарте. */
function parse(raw: string): { mode: Mode; value: string } {
  if (!raw.trim() || raw === '+') return { mode: 'none', value: '' }
  // Логин: есть латинская буква, «@» или «_». Префикс «+7» без цифр при этом снимается.
  if (/[A-Za-z@_]/.test(raw)) {
    const body = raw.replace(/^\+7\(?/, '').replace(/[^A-Za-z0-9_]/g, '').slice(0, 32)
    return { mode: 'tg', value: '@' + body }
  }
  let d = raw.replace(/\D/g, '')
  if (raw.startsWith('+7')) d = d.slice(1)
  if (d.length > 10 && /^[78]/.test(d)) d = d.slice(1)
  return { mode: 'phone', value: format(d.slice(0, 10)) }
}
const mode = computed<Mode>(() => (props.modelValue.startsWith('@') ? 'tg' : props.modelValue.startsWith('+7') ? 'phone' : 'none'))
const digits = computed(() => (mode.value === 'phone' ? props.modelValue.replace(/\D/g, '').slice(1) : ''))
const valid = computed(() => {
  if (mode.value === 'phone') return digits.value.length === 10
  if (mode.value === 'tg') return /^@[A-Za-z][A-Za-z0-9_]{4,31}$/.test(props.modelValue)
  return false
})
watch(valid, (v) => emit('valid', v), { immediate: true })
// Ошибка — после ухода из поля; у номера — и когда набор полный, но неверный, у логина — когда он начат цифрой.
const error = computed(() => {
  if (mode.value === 'none' || valid.value) return ''
  if (mode.value === 'phone') return touched.value && digits.value.length ? `Номер — 10 цифр после +7, набрано ${digits.value.length}` : ''
  if (/^@\d/.test(props.modelValue)) return 'Логин Telegram начинается с буквы'
  return touched.value ? 'Логин Telegram — от 5 знаков: латиница, цифры и _' : ''
})
const hint = computed(() => (mode.value === 'phone' ? 'Телефон' : mode.value === 'tg' ? 'Telegram' : ''))

function onInput(e: Event) {
  const t = e.target as HTMLInputElement
  const { value } = parse(t.value)
  t.value = value
  t.setSelectionRange(value.length, value.length)
  emit('update:modelValue', value)
}
function onFocus() {
  if (!props.modelValue) {
    emit('update:modelValue', PREFIX)
    requestAnimationFrame(() => { const t = el.value; if (t) t.setSelectionRange(t.value.length, t.value.length) })
  }
}
function onBlur() {
  touched.value = true
  if (props.modelValue === PREFIX) emit('update:modelValue', '')
}
defineExpose({ focus: () => el.value?.focus() })
</script>

<template>
  <span class="ci" :class="{ bad: !!error, ok: valid }">
    <input
      :id="id"
      ref="el"
      class="ci-in ym-disable-keys"
      type="text"
      :inputmode="digits.length ? 'tel' : 'text'"
      autocomplete="tel"
      autocapitalize="off"
      spellcheck="false"
      :value="modelValue"
      :placeholder="placeholder"
      :aria-invalid="!!error"
      :aria-describedby="id ? id + '-st' : undefined"
      @input="onInput"
      @focus="onFocus"
      @blur="onBlur"
      @keydown.enter.prevent="emit('enter')"
    />
    <span v-if="hint" class="ci-mode" aria-hidden="true">{{ hint }}</span>
    <span :id="id ? id + '-st' : undefined" class="ci-st" role="status">{{ error }}</span>
  </span>
</template>

<style scoped>
.ci { position: relative; display: grid; gap: 6px; }
.ci-in { width: 100%; border: 1.5px solid var(--line); border-radius: 8px; padding: 16px 96px 16px 18px; font: inherit; font-size: 17px; font-variant-numeric: tabular-nums; background: var(--surface); color: var(--text); box-sizing: border-box; }
.ci-in:focus { outline: none; border-color: var(--action); }
.ci-in::placeholder { color: var(--placeholder); }
.ci.bad .ci-in { border-color: var(--negative); }
.ci-mode { position: absolute; top: 14px; right: 12px; padding: 3px 9px; border-radius: 999px; background: var(--surface-2); color: var(--text-secondary); font-size: 12px; font-weight: 700; pointer-events: none; }
.ci.ok .ci-mode { background: var(--action); color: var(--action-ink); }
.ci-st { min-height: 0; font-size: 13px; line-height: 1.35; color: var(--negative); }
.ci-st:empty { display: none; }
</style>
