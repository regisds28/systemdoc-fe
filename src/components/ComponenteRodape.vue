<template>
  <footer :class="['page-footer', { 'footer-dark': dark }]">
    <div class="footer-left">
      <q-icon name="account_balance" size="18px" class="footer-icon" />
      <span class="footer-org">Câmara dos Deputados</span>
    </div>

    <div class="footer-center">
      <span class="footer-copy">&copy; {{ year }} — Todos os direitos reservados</span>
    </div>

    <div class="footer-right">
      <q-icon name="circle" size="8px" color="positive" />
      <span class="footer-status">Online</span>
      <span class="footer-version">v0.1.0</span>
    </div>
  </footer>
</template>

<script setup>
defineProps({
  dark: {
    type: Boolean,
    default: false,
  },
})

const year = new Date().getFullYear()
</script>

<style scoped>
.page-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 56px;
  padding: 0 20px;
  background: linear-gradient(135deg, #1a5c47, #1b6b50);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.12);
  z-index: 100;
  transition: background 0.3s ease, border-color 0.3s ease;
}

.footer-dark {
  background: rgba(22, 33, 46, 0.92);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 -1px 6px rgba(0, 0, 0, 0.2);
}

.footer-dark .footer-org,
.footer-dark .footer-copy {
  color: rgba(255, 255, 255, 0.5);
}

.footer-dark .footer-org {
  color: rgba(255, 255, 255, 0.7);
}

.footer-dark .footer-version {
  color: rgba(255, 255, 255, 0.35);
  border-color: rgba(255, 255, 255, 0.12);
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.footer-icon {
  color: #1b998b;
}

.footer-org {
  font-size: 0.82rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  transition: color 0.3s ease;
}

.footer-center {
  flex: 1;
  text-align: center;
}

.footer-copy {
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.5);
  transition: color 0.3s ease;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 6px;
}

.footer-status {
  font-size: 0.78rem;
  color: #6ee7b7;
  font-weight: 500;
}

.footer-version {
  font-size: 0.72rem;
  color: rgba(255, 255, 255, 0.45);
  font-weight: 500;
  padding: 2px 8px;
  margin-left: 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  transition: color 0.3s ease, border-color 0.3s ease;
}

@media (max-width: 640px) {
  .page-footer {
    justify-content: center;
  }

  .footer-left,
  .footer-right {
    display: none;
  }
}
</style>
