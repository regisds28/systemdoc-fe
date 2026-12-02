<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" persistent>
    <q-card class="edit-modal-card">
      <q-card-section class="modal-header">
        <div class="header-icon-wrapper">
          <q-icon name="edit_note" class="header-icon" />
        </div>
        <div class="header-content">
          <h2 class="modal-title">Editar documento</h2>
          <p class="modal-subtitle">
            Altere os campos desejados e confirme para salvar as alterações.
          </p>
        </div>
        <q-btn icon="close" flat round dense v-close-popup class="close-btn" />
      </q-card-section>

      <q-separator color="grey-2" inset />

      <q-card-section class="modal-body q-pt-md">

        <div class="doc-info-bar">
          <q-badge outline color="grey-6" class="doc-badge">{{ internalDoc.protocolo }}</q-badge>
        </div>

        <div class="edit-form">
          <q-select
            v-model="internalDoc.tipo"
            outlined
            label="Tipo de documento"
            class="modern-input"
            :options="tipoDocOptions"
            emit-value
            map-options
            :rules="[val => !!val || 'Tipo é obrigatório']"
          />
          <q-input
            v-model="internalDoc.titulo"
            outlined
            label="Título"
            class="modern-input"
            :rules="[val => !!val?.trim() || 'Título é obrigatório']"
          />
          <q-input
            v-model="internalDoc.conteudo"
            outlined
            autogrow
            label="Conteúdo"
            type="textarea"
            class="modern-textarea"
            :rules="[val => !!val?.trim() || 'Conteúdo é obrigatório']"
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
          color="primary"
          icon="save"
          label="Salvar alterações"
          :loading="loading"
          :disable="!isValid"
          class="btn-confirm q-px-lg"
          size="md"
          @click="submit"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import type {
  ModalEdicaoDocumentoConfirmEvent,
  ModalEdicaoDocumentoProps,
} from '../types/componentContracts'

const props = withDefaults(defineProps<ModalEdicaoDocumentoProps>(), {
  document: null,
  loading: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [payload: ModalEdicaoDocumentoConfirmEvent];
}>()

const internalDoc = reactive({
  documentoId: '',
  protocolo: '',
  tipo: '',
  titulo: '',
  conteudo: '',
})

function resetInternalDoc() {
  internalDoc.documentoId = ''
  internalDoc.protocolo = ''
  internalDoc.tipo = ''
  internalDoc.titulo = ''
  internalDoc.conteudo = ''
}

const tipoDocOptions = [
  { label: 'Ofício', value: 'Ofício' },
  { label: 'Memorando', value: 'Memorando' },
  { label: 'Processo administrativo', value: 'Processo' },
  { label: 'Relatório', value: 'Relatório' },
]

watch(() => props.document, (doc) => {
  if (doc) {
    internalDoc.documentoId = doc.documentoId
    internalDoc.protocolo = doc.protocolo || ''
    internalDoc.tipo = doc.tipo || ''
    internalDoc.titulo = doc.titulo || ''
    internalDoc.conteudo = doc.conteudo || ''
    return
  }

  resetInternalDoc()
}, { immediate: true })

watch(() => props.modelValue, (isOpen) => {
  if (isOpen && props.document) {
    internalDoc.documentoId = props.document.documentoId
    internalDoc.protocolo = props.document.protocolo || ''
    internalDoc.tipo = props.document.tipo || ''
    internalDoc.titulo = props.document.titulo || ''
    internalDoc.conteudo = props.document.conteudo || ''
    return
  }

  if (!isOpen) {
    resetInternalDoc()
  }
})

const isValid = computed(() =>
  internalDoc.titulo?.trim() && internalDoc.tipo && internalDoc.conteudo?.trim()
)

function submit() {
  emit('confirm', {
    documentoId: internalDoc.documentoId,
    titulo: internalDoc.titulo.trim(),
    tipo: internalDoc.tipo,
    conteudo: internalDoc.conteudo.trim(),
  })
}
</script>

<style scoped>

.edit-modal-card {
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
  background: rgba(33, 150, 243, 0.12);
  flex-shrink: 0;
}

.header-icon {
  font-size: 24px;
  color: #1976d2;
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

.doc-info-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
}

.doc-badge {
  font-family: monospace;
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
  border: 1px solid #1976d2;
  box-shadow: 0 0 0 3px rgba(25, 118, 210, 0.15);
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
  box-shadow: 0 4px 6px -1px rgba(25, 118, 210, 0.2), 0 2px 4px -1px rgba(25, 118, 210, 0.1);
  background: #1976d2 !important;
}
.btn-confirm:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 15px -3px rgba(25, 118, 210, 0.3), 0 4px 6px -2px rgba(25, 118, 210, 0.15);
}
.btn-confirm:active {
  transform: translateY(0);
}
</style>
