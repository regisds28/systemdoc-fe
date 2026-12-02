<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" persistent>
    <q-card class="recusar-modal-card">
      <q-card-section class="modal-header">
        <div class="header-icon-wrapper">
          <q-icon name="block" class="header-icon" />
        </div>
        <div class="header-content">
          <h2 class="modal-title">Recusar documento</h2>
          <p class="modal-subtitle">
            Informe o motivo da recusa para o documento listado abaixo.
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
                <q-icon name="description" color="negative" size="22px" />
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

        <div class="edit-form q-mt-md">
          <q-input
            v-model="internalMotivo"
            outlined
            autogrow
            label="Motivo da recusa"
            type="textarea"
            class="modern-textarea"
            :rules="[val => !!val?.trim() || 'Informe o motivo']"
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
          color="negative"
          icon="block"
          label="Recusar"
          :loading="loading"
          :disable="!internalMotivo?.trim()"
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
  ModalRecusaDocumentoConfirmEvent,
  ModalRecusaDocumentoProps,
} from '../types/componentContracts'

const props = withDefaults(defineProps<ModalRecusaDocumentoProps>(), {
  document: null,
  loading: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [payload: ModalRecusaDocumentoConfirmEvent];
}>()

const internalMotivo = ref('')

watch(() => props.modelValue, (isOpen) => {
  if (!isOpen) {
    internalMotivo.value = ''
  }
})

function submit() {
  if (!props.document?.tramitacaoId || !props.document.documentoId || !internalMotivo.value.trim()) {
    return
  }

  emit('confirm', {
    tramitacaoId: props.document.tramitacaoId,
    documentoId: props.document.documentoId,
    motivo: internalMotivo.value.trim(),
  })
}
</script>

<style scoped>

.recusar-modal-card {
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
  background: rgba(198, 40, 40, 0.12);
  flex-shrink: 0;
}

.header-icon {
  font-size: 24px;
  color: #c62828;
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

.edit-form {
  display: grid;
  gap: 16px;
}

.modern-textarea :deep(.q-field__control) {
  border-radius: 12px !important;
  border: 1px solid #cbd5e1;
  transition: border-color 0.3s, box-shadow 0.3s;
}

.modern-textarea :deep(.q-field__control:before) {
  border: none !important;
}

.modern-textarea :deep(.q-field__control:after) {
  display: none !important;
}

.modern-textarea.q-field--focused :deep(.q-field__control) {
  border: 1px solid #c62828;
  box-shadow: 0 0 0 3px rgba(198, 40, 40, 0.15);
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
  box-shadow: 0 4px 6px -1px rgba(198, 40, 40, 0.2), 0 2px 4px -1px rgba(198, 40, 40, 0.1);
}
.btn-confirm:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 15px -3px rgba(198, 40, 40, 0.3), 0 4px 6px -2px rgba(198, 40, 40, 0.15);
}
.btn-confirm:active {
  transform: translateY(0);
}
</style>
