<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import HealthStatus from '@/components/HealthStatus.vue'
import SystemInfo from '@/components/SystemInfo.vue'
import PowerControls from '@/components/PowerControls.vue'

const auth = useAuthStore()
const router = useRouter()

async function logout() {
  auth.logout()
  await router.push('/login')
}
</script>

<template>
  <HealthStatus />
  <SystemInfo />
  <PowerControls />
  <button type="button" @click="logout">Log out</button>
</template>
