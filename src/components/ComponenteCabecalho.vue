<template>
  <header :class="['page-header', { 'header-dark': dark }]">

    <div class="header-left">
      <q-btn
        flat
        dense
        round
        :icon="barraLateralAberta ? 'menu_open' : 'menu'"
        class="menu-btn"
        @click="$emit('toggle-sidebar')"
      />
      <div class="header-brand">
        <q-icon name="account_balance" size="24px" class="brand-icon" />
        <div class="brand-info">
          <span class="brand-title">systemDoc</span>
          <span class="brand-subtitle">Gestão Documental</span>
        </div>
      </div>
    </div>

    <q-space />

    <div class="header-right">
      <q-btn flat dense round icon="notifications_none" class="action-btn">
        <q-badge color="negative" floating rounded>3</q-badge>
        <q-tooltip>Notificações</q-tooltip>
      </q-btn>

      <q-btn flat dense round icon="help_outline" class="action-btn">
        <q-tooltip>Ajuda</q-tooltip>
      </q-btn>

      <q-btn
        flat
        dense
        round
        :icon="dark ? 'light_mode' : 'dark_mode'"
        class="action-btn theme-btn"
        @click="$emit('toggle-dark')"
      >
        <q-tooltip>{{ dark ? 'Modo claro' : 'Modo escuro' }}</q-tooltip>
      </q-btn>

      <q-separator vertical class="header-sep" />

      <q-btn flat dense no-caps class="user-btn">
        <q-avatar size="32px" color="secondary" text-color="white" class="user-avatar">
          <span>JS</span>
        </q-avatar>
        <div class="user-info">
          <span class="user-name">João Silva</span>
          <span class="user-role">COPAD</span>
        </div>
        <q-icon name="expand_more" size="16px" class="expand-icon" />

        <q-menu auto-close class="user-menu">
          <q-list dense style="min-width: 180px">
            <q-item clickable>
              <q-item-section avatar><q-icon name="person" size="20px" /></q-item-section>
              <q-item-section>Meu Perfil</q-item-section>
            </q-item>
            <q-item clickable>
              <q-item-section avatar><q-icon name="settings" size="20px" /></q-item-section>
              <q-item-section>Configurações</q-item-section>
            </q-item>
            <q-separator />
            <q-item clickable>
              <q-item-section avatar><q-icon name="logout" size="20px" color="negative" /></q-item-section>
              <q-item-section class="text-negative">Sair</q-item-section>
            </q-item>
          </q-list>
        </q-menu>
      </q-btn>
    </div>
  </header>
</template>

<script setup lang="ts">
import type { ComponenteCabecalhoProps } from '../types/componentContracts'

withDefaults(defineProps<ComponenteCabecalhoProps>(), {
  barraLateralAberta: true,
  dark: false,
})

defineEmits<{
  'toggle-sidebar': [];
  'toggle-dark': [];
}>()
</script>

<style scoped>
.page-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 92px;
  padding: 0 16px;
  background: linear-gradient(135deg, #1a5c47, #1b6b50);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  z-index: 100;
  transition: background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
}

.header-dark {
  background: rgba(22, 33, 46, 0.92);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.2);
}

.header-dark .menu-btn,
.header-dark .action-btn {
  color: rgba(255, 255, 255, 0.7);
}

.header-dark .menu-btn:hover,
.header-dark .action-btn:hover {
  color: #1b998b;
  background: rgba(27, 153, 139, 0.15);
}

.header-dark .brand-title,
.header-dark .user-name {
  color: #edf4f6;
}

.header-dark .brand-subtitle,
.header-dark .user-role {
  color: rgba(255, 255, 255, 0.4);
}

.header-dark .expand-icon {
  color: rgba(255, 255, 255, 0.3);
}

.header-dark .header-sep {
  opacity: 0.08;
  background: white;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.menu-btn {
  color: rgba(255, 255, 255, 0.85);
  transition: all 0.2s ease;
}

.menu-btn:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.12);
}

.header-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-icon {
  color: #1b998b;
}

.brand-info {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.brand-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: -0.01em;
  transition: color 0.3s ease;
}

.brand-subtitle {
  font-size: 0.65rem;
  color: rgba(255, 255, 255, 0.55);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  transition: color 0.3s ease;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 4px;
}

.action-btn {
  color: rgba(255, 255, 255, 0.7);
  transition: all 0.2s ease;
}

.action-btn:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.12);
}

.header-sep {
  height: 24px;
  margin: 0 8px;
  opacity: 0.2;
  background: rgba(255, 255, 255, 0.5);
}

.user-btn {
  border-radius: 10px;
  padding: 4px 8px 4px 4px;
  transition: background 0.2s ease;
}

.user-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.header-dark .user-btn:hover {
  background: rgba(255, 255, 255, 0.08);
}

.user-avatar span {
  font-size: 0.7rem;
  font-weight: 700;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-left: 8px;
  line-height: 1.2;
}

.user-name {
  font-size: 0.82rem;
  font-weight: 600;
  color: #ffffff;
  transition: color 0.3s ease;
}

.user-role {
  font-size: 0.65rem;
  color: rgba(255, 255, 255, 0.5);
  font-weight: 500;
  transition: color 0.3s ease;
}

.expand-icon {
  color: rgba(255, 255, 255, 0.4);
  margin-left: 4px;
  transition: color 0.3s ease;
}

.user-menu {
  border-radius: 12px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

@media (max-width: 768px) {
  .brand-info {
    display: none;
  }

  .user-info {
    display: none;
  }

  .expand-icon {
    display: none;
  }
}
</style>
