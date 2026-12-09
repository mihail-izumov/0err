<script setup lang="ts">
import type { InvitePartner } from './content'
import { savePartnerRef } from './partner-ref'
import InviteGoArrows from './InviteGoArrows.vue'
import { useRoute, useRouter } from 'vue-router'

const props = defineProps<{ partner: InvitePartner }>()
const emit = defineEmits<{ close: [] }>()

const route = useRoute()
const router = useRouter()

function refFromHref(href: string): string | null {
  try {
    const url = new URL(href, window.location.origin)
    return url.searchParams.get('ref')
  } catch {
    return null
  }
}

function onClick(event: MouseEvent) {
  const href = props.partner.ctaHref
  const onPro = route.path === '/pro'
  if (onPro && href.startsWith('/pro#')) {
    event.preventDefault()
    emit('close')
    const id = href.split('#')[1]
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }

  const ref = refFromHref(href)
  if (ref) savePartnerRef(ref)

  if (href.startsWith('/') && !href.startsWith('//')) {
    event.preventDefault()
    emit('close')
    const [path, hash = ''] = href.split('#')
    router.push({ path, hash: hash ? `#${hash}` : '' }).then(() => {
      if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }
}
</script>

<template>
  <a
    class="invite-cta"
    :href="partner.ctaHref"
    :target="partner.ctaHref.startsWith('http') ? '_blank' : undefined"
    :rel="partner.ctaHref.startsWith('http') ? 'noopener noreferrer' : undefined"
    @click="onClick"
  >
    {{ partner.ctaLabel }}
    <InviteGoArrows />
  </a>
</template>

<style scoped>
.invite-cta {
  display: flex;
  width: 100%;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 15px 20px;
  border: 0;
  border-radius: 999px;
  background: var(--action);
  color: var(--action-ink);
  font: inherit;
  font-size: 16px;
  font-weight: 700;
  line-height: normal;
  text-decoration: none;
  cursor: pointer;
}
.invite-cta:active {
  opacity: 0.88;
}
</style>