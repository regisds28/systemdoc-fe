<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" persistent>
    <q-card class="tramitar-modal-card">
      <q-card-section class="modal-header">
        <div class="header-icon-wrapper">
          <q-icon name="swap_horiz" class="header-icon" />
        </div>
        <div class="header-content">
          <h2 class="modal-title">Tramitar documento</h2>
          <p class="modal-subtitle">
            Selecione a unidade de destino para encaminhar o documento.
          </p>
        </div>
        <q-btn icon="close" flat round dense v-close-popup class="close-btn" />
      </q-card-section>

      <q-separator color="grey-2" inset />

      <q-card-section class="modal-body q-pt-md">

        <div class="document-list-container">
          <div class="list-title text-subtitle2 text-grey-8 q-mb-sm">Documento selecionado</div>

          <div class="document-list scroll-area">
            <article class="document-item">
              <div class="doc-icon-side">
                <q-icon name="description" color="warning" size="22px" />
              </div>
              <div class="doc-content-side">
                <div class="doc-title ellipsis" :title="document?.titulo">{{ document?.titulo }}</div>
                <div class="doc-meta">
                  <q-badge outline color="grey-6" class="doc-badge">{{ document?.protocolo }}</q-badge>
                  <span class="doc-type text-grey-6">{{ document?.tipo }}</span>
                </div>
              </div>
            </article>
          </div>
        </div>

        <div class="origin-info q-mt-md">
          <q-icon name="location_on" size="18px" color="grey-6" />
          <span class="origin-label">Origem:</span>
          <span class="origin-value">{{ origemLabel }}</span>
        </div>

        <div class="edit-form q-mt-md">
          <q-select
            v-model="internalDestinoId"
            outlined
            label="Unidade de destino"
            data-testid="tramitar-destino"
            class="modern-input"
            :options="unidadesOptions"
            emit-value
            map-options
            :rules="[val => !!val || 'Unidade de destino é obrigatória']"
          />
          <q-input
            v-model="internalDespacho"
            outlined
            autogrow
            label="Despacho (opcional)"
            type="textarea"
            data-testid="tramitar-despacho"
            class="modern-textarea"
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
          color="warning"
          text-color="white"
          icon="swap_horiz"
          label="Tramitar"
          data-testid="tramitar-confirmar"
          :loading="loading"
          :disable="!internalDestinoId"
          class="btn-confirm q-px-lg"
          size="md"
          @click="submit"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type {
  ModalTramitacaoConfirmEvent,
  ModalTramitacaoProps,
} from '../types/componentContracts'

const props = withDefaults(defineProps<ModalTramitacaoProps>(), {
  document: null,
  origemLabel: '',
  unidadesOptions: () => [],
  loading: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [payload: ModalTramitacaoConfirmEvent];
}>()

const internalDestinoId = ref<string | null>(null)
const internalDespacho = ref('')

watch(() => props.modelValue, (isOpen) => {
  if (!isOpen) {
    internalDestinoId.value = null
    internalDespacho.value = ''
  }
})

function submit() {
  if (!internalDestinoId.value || !props.document?.documentoId) {
    return
  }

  emit('confirm', {
    documentoId: props.document.documentoId,
    unidadeDestinoId: internalDestinoId.value,
    despacho: internalDespacho.value.trim(),
  })
}
</script>

<style scoped>

.tramitar-modal-card {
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
  background: rgba(255, 152, 0, 0.12);
  flex-shrink: 0;
}

.header-icon {
  font-size: 24px;
  color: #f57c00;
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

.document-list-container {
  display: flex;
  flex-direction: column;
}

.scroll-area {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fdfdfd;
}

.document-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  transition: background 0.2s;
}
.document-item:hover {
  background: #f8fafc;
}

.doc-icon-side {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 8px;
  background: #f1f5f9;
  flex-shrink: 0;
}

.doc-content-side {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  width: 100%;
}

.doc-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: #334155;
}

.doc-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
}

.doc-badge {
  font-family: monospace;
  font-weight: 500;
}

.origin-info {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  background: #f8fafc;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  font-size: 0.88rem;
}

.origin-label {
  font-weight: 600;
  color: #64748b;
}

.origin-value {
  color: #334155;
  font-weight: 500;
}

.edit-form {
  display: grid;
  gap: 16px;
}

.modern-input :deep(.q-field__control),
.modern-textarea :deep(.q-field__control) {
  border-radius: 12px !important;
  border: 1px solid #cbd5e1;
  transition: border-color 0.3s, box-shadow 0.3s;
}

.modern-input :deep(.q-field__control:before),
.modern-textarea :deep(.q-field__control:before) {
  border: none !important;
}

.modern-input :deep(.q-field__control:after),
.modern-textarea :deep(.q-field__control:after) {
  display: none !important;
}

.modern-input.q-field--focused :deep(.q-field__control),
.modern-textarea.q-field--focused :deep(.q-field__control) {
  border: 1px solid #f57c00;
  box-shadow: 0 0 0 3px rgba(245, 124, 0, 0.15);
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
  box-shadow: 0 4px 6px -1px rgba(245, 124, 0, 0.2), 0 2px 4px -1px rgba(245, 124, 0, 0.1);
}
.btn-confirm:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 15px -3px rgba(245, 124, 0, 0.3), 0 4px 6px -2px rgba(245, 124, 0, 0.15);
}
.btn-confirm:active {
  transform: translateY(0);
}
</style>
