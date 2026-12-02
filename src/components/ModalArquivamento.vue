<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" persistent>
    <q-card class="archive-modal-card">
      <q-card-section class="modal-header">
        <div class="header-icon-wrapper">
          <q-icon name="archive" class="header-icon" />
        </div>
        <div class="header-content">
          <h2 class="modal-title">{{ isMultiple ? 'Confirmar arquivamentos' : 'Confirmar arquivamento' }}</h2>
          <p class="modal-subtitle">
            <template v-if="isMultiple">
               <strong>{{ documents.length }} documentos</strong> serão arquivados e encerrados no fluxo atual.
            </template>
            <template v-else>
               Você está prestes a arquivar o documento listado abaixo. Essa ação encerra o documento no fluxo atual.
            </template>
          </p>
        </div>
        <q-btn icon="close" flat round dense v-close-popup class="close-btn" />
      </q-card-section>

      <q-separator color="grey-2" inset />

      <q-card-section class="modal-body q-pt-md">

        <div class="document-list-container">
          <div class="list-title text-subtitle2 text-grey-8 q-mb-sm">Documentos selecionados (<span class="text-weight-bold">{{ documents.length }}</span>)</div>

          <div class="document-list scroll-area decorative-scrollbar">
            <article
              v-for="doc in documents"
              :key="doc.documentoId"
              class="document-item"
            >
              <div class="doc-icon-side">
                <q-icon name="inventory_2" color="grey-7" size="22px" />
              </div>
              <div class="doc-content-side">
                <div class="doc-title ellipsis bg-tooltip" :title="doc.titulo">{{ doc.titulo }}</div>
                <div class="doc-meta">
                  <q-badge outline color="grey-6" class="doc-badge">{{ doc.protocolo }}</q-badge>
                  <span class="doc-type text-grey-6">{{ doc.tipo }}</span>
                </div>
              </div>
            </article>
          </div>
        </div>

        <q-input
          v-model="internalNote"
          outlined
          autogrow
          label="Observação do arquivamento"
          hint="Opcional. Uso apenas nesta confirmação."
          data-testid="arquivamento-observacao"
          class="modern-textarea q-mt-md"
        />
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
          color="grey-8"
          icon="archive"
          :label="isMultiple ? 'Arquivar documentos' : 'Arquivar documento'"
          data-testid="arquivamento-confirmar"
          :loading="loading"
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
  ModalArquivamentoConfirmEvent,
  ModalArquivamentoProps,
} from '../types/componentContracts'

const props = withDefaults(defineProps<ModalArquivamentoProps>(), {
  documents: () => [],
  loading: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [payload: ModalArquivamentoConfirmEvent];
}>()

const internalNote = ref('')

watch(() => props.modelValue, (isOpen) => {
  if (!isOpen) {
    internalNote.value = ''
  }
})

const isMultiple = computed(() => props.documents.length > 1)

function submit() {
  emit('confirm', { observacao: internalNote.value.trim() })
}
</script>

<style scoped>

.archive-modal-card {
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
  background: rgba(117, 117, 117, 0.12);
  flex-shrink: 0;
}

.header-icon {
  font-size: 24px;
  color: #616161;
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
  max-height: 240px;
  overflow-y: auto;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fdfdfd;
}

.document-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.2s;
}
.document-item:last-child {
  border-bottom: none;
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

.modern-textarea :deep(.q-field__control) {
  border-radius: 12px !important;
  border: 1px solid transparent;
  transition: border-color 0.3s, box-shadow 0.3s;
}

.modern-textarea :deep(.q-field__control:before) {
  border: none !important;
}

.modern-textarea :deep(.q-field__control:after) {
  display: none !important;
}

.modern-textarea.q-field--focused :deep(.q-field__control) {
  border: 1px solid #757575;
  box-shadow: 0 0 0 3px rgba(117, 117, 117, 0.15);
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
  box-shadow: 0 4px 6px -1px rgba(97, 97, 97, 0.2), 0 2px 4px -1px rgba(97, 97, 97, 0.1);
}
.btn-confirm:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 15px -3px rgba(97, 97, 97, 0.3), 0 4px 6px -2px rgba(97, 97, 97, 0.15);
}
.btn-confirm:active {
  transform: translateY(0);
}

.decorative-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.decorative-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.decorative-scrollbar::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 20px;
}
</style>
