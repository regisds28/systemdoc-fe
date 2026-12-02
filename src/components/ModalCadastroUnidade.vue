<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" persistent>
    <q-card class="cadastro-unidade-modal-card">
      <q-card-section class="modal-header">
        <div class="header-icon-wrapper">
          <q-icon name="domain_add" class="header-icon" />
        </div>
        <div class="header-content">
          <h2 class="modal-title">Cadastrar unidade tramitadora</h2>
          <p class="modal-subtitle">
            Preencha os dados abaixo para criar uma nova unidade tramitadora no sistema.
          </p>
        </div>
        <q-btn icon="close" flat round dense v-close-popup class="close-btn" />
      </q-card-section>

      <q-separator color="grey-2" inset />

      <q-card-section class="modal-body q-pt-md">
        <div class="edit-form">
          <q-input
            v-model="internalSigla"
            outlined
            label="Sigla"
            maxlength="20"
            data-testid="cadastro-unidade-sigla"
            class="modern-input"
            :rules="[val => !!val?.trim() || 'Sigla é obrigatória']"
          />
          <q-input
            v-model="internalNome"
            outlined
            label="Nome"
            data-testid="cadastro-unidade-nome"
            class="modern-input"
            :rules="[val => !!val?.trim() || 'Nome é obrigatório']"
          />
        </div>
      </q-card-section>

      <q-card-actions align="right" class="modal-footer q-pa-md">
        <q-btn
          flat
          no-caps
          label="Cancelar"
          v-close-popup
          class="btn-cancel"
          size="md"
        />
        <q-btn
          unelevated
          no-caps
          color="secondary"
          icon="save"
          label="Salvar"
          data-testid="cadastro-unidade-salvar"
          :loading="loading"
          :disable="!isFormValid"
          class="btn-confirm q-px-lg"
          size="md"
          @click="submit"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type {
  ModalCadastroUnidadeConfirmEvent,
  ModalCadastroUnidadeProps,
} from '../types/componentContracts'

const props = withDefaults(defineProps<ModalCadastroUnidadeProps>(), {
  loading: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [payload: ModalCadastroUnidadeConfirmEvent];
}>()

const internalSigla = ref('')
const internalNome = ref('')

watch(() => props.modelValue, (isOpen) => {
  if (!isOpen) {
    internalSigla.value = ''
    internalNome.value = ''
  }
})

const isFormValid = computed(() => internalSigla.value.trim() && internalNome.value.trim())

function submit() {
  emit('confirm', {
    sigla: internalSigla.value.trim(),
    nome: internalNome.value.trim(),
  })
}
</script>

<style scoped>

.cadastro-unidade-modal-card {
  width: min(600px, 95vw);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

.modal-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 24px 24px 20px;
  background: linear-gradient(to bottom, #f8fafc, #ffffff);
}

.header-icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: rgba(60, 128, 94, 0.12);
  flex-shrink: 0;
}

.header-icon {
  font-size: 24px;
  color: #3C805E;
}

.header-content {
  flex-grow: 1;
}

.modal-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.2;
}

.modal-subtitle {
  margin: 6px 0 0;
  font-size: 0.9rem;
  color: #64748b;
  line-height: 1.5;
}

.close-btn {
  color: #94a3b8;
  transition: all 0.2s;
  margin-top: -6px;
  margin-right: -6px;
}
.close-btn:hover {
  background: #f1f5f9;
  color: #334155;
  transform: rotate(90deg);
}

.edit-form {
  display: grid;
  gap: 16px;
}

.modern-input :deep(.q-field__control) {
  border-radius: 12px !important;
  border: 1px solid #cbd5e1;
  transition: border-color 0.3s, box-shadow 0.3s;
}

.modern-input :deep(.q-field__control:before) {
  border: none !important;
}

.modern-input :deep(.q-field__control:after) {
  display: none !important;
}

.modern-input.q-field--focused :deep(.q-field__control) {
  border: 1px solid #3C805E;
  box-shadow: 0 0 0 3px rgba(60, 128, 94, 0.15);
  background: #ffffff !important;
}

.modal-footer {
  border-top: 1px solid #f1f5f9;
  background: #f8fafc;
}

.btn-cancel {
  color: #64748b;
  font-weight: 600;
  border-radius: 8px;
}
.btn-cancel:hover {
  background: #e2e8f0;
}

.btn-confirm {
  font-weight: 600;
  border-radius: 8px;
  letter-spacing: 0.02em;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 4px 6px -1px rgba(60, 128, 94, 0.2), 0 2px 4px -1px rgba(60, 128, 94, 0.1);
}
.btn-confirm:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 15px -3px rgba(60, 128, 94, 0.3), 0 4px 6px -2px rgba(60, 128, 94, 0.15);
}
.btn-confirm:active {
  transform: translateY(0);
}
</style>
