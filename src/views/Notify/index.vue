<template>
    <div>
        notify
    </div>
</template>
<script setup lang="ts">
import { onMounted } from 'vue'
import request from '@/utils/request'

onMounted(() => {
    request(import.meta.env.VITE_APP_CALLBACK + '/patient/message/sys/list').then(res => {
        console.log(res)
    })
})
</script>

<style></style>
