<script setup lang="ts">
import { ref } from 'vue'
import { ActionResponseSchema } from '@pocketdesk/shared'
import type { PowerAction } from '@pocketdesk/shared'
import { apiFetch } from '@/api'

const actions: { id: PowerAction; label: string }[] = [
  { id: 'lock', label: 'Lock' },
  { id: 'sleep', label: 'Sleep' },
  { id: 'restart', label: 'Restart' },
  { id: 'shutdown', label: 'Shut down' },
]

const NEEDS_CONFIRMATION: PowerAction[] = ['restart', 'shutdown']

const pending = ref<PowerAction | null>(null) // ação à espera de confirmação
const busy = ref(false)
const message = ref<string | null>(null)

function choose(action: PowerAction) {
  if (NEEDS_CONFIRMATION.includes(action)) {
    pending.value = action
  } else {
    run(action)
  }
}

function cancel() {
  pending.value = null
  // TODO: pending.value = null
}

async function run(action: PowerAction) {
  pending.value = null
  message.value = null
  busy.value = true
  try {
    const response = await apiFetch(`/api/power/${action}`, { method: 'POST' })

    if (response.status === 401) return
    if (!response.ok) {
      message.value = `Unexpected error (${response.status})`
      return
    }

    const result = ActionResponseSchema.safeParse(await response.json())
    if (!result.success) {
      console.error('Invalid power response:', result.error)
      message.value = 'Invalid response from server'
      return
    }

    message.value = `${action} sent`
  } catch {
    message.value = 'Could not reach the server'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="power">
    <h2>Power</h2>
    <p v-for="action in actions" :key="action.id" ,:disabled="busy" , @click="choose(action.id)">
      {{ action.id }}
    </p>
    <div v-if="pending">
      <p>Really {{ pending }}?</p>
      <button @click="run(pending)" :disabled="busy">Confirm</button>
      <button @click="pending = null" :disabled="busy">Cancel</button>
    </div>
    <p v-if="message" role="status">{{ message }}</p>
  </section>
</template>
