<script setup lang="ts">
import type { InvitePartner } from './content'
import { savePartnerRef } from './partner-ref'
import InviteGoArrows from './InviteGoArrows.vue'
import { useRoute, useRouter } from 'vue-router'
import { scrollToAnchor } from './scroll-to-anchor'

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

async function onClick(event: MouseEvent) {
  const href = props.partner.ctaHref
  const hashId = href.includes('#') ? href.split('#')[1] : ''
  const onPro = route.path === '/pro'

  if (onPro && href.startsWith('/pro#') && hashId) {
    event.preventDefault()
    emit('close')
    await scrollToAnchor(hashId)
    return
  }

  const ref = refFromHref(href)
  if (ref) savePartnerRef(ref)

  if (href.startsWith('/') && !href.startsWith('//')) {
    event.preventDefault()
    emit('close')
    const [path] = href.split('#')
    await router.push({ path, hash: hashId ? `#${hashId}` : '' })
    if (hashId) await scrollToAnchor(hashId)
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