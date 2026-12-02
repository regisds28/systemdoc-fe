<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" persistent>
    <q-card class="edit-modal-card">
      <q-card-section class="modal-header">
        <div class="header-icon-wrapper">
          <q-icon name="note_add" class="header-icon" />
        </div>
        <div class="header-content">
          <h2 class="modal-title">Criar Novo Documento</h2>
          <p class="modal-subtitle">
            Unidade: {{ unidadeLabel }}
          </p>
        </div>
        <q-btn icon="close" flat round dense v-close-popup class="close-btn" />
      </q-card-section>

      <q-separator color="grey-2" inset />

      <q-card-section class="modal-body q-pt-md">

        <div class="edit-form">
          <q-input
            v-model="internalDoc.protocolo"
            outlined
            label="Protocolo"
            data-testid="novo-documento-protocolo"
            class="modern-input"
          />
          <q-select
            v-model="internalDoc.tipo"
            outlined
            label="Tipo de documento"
            data-testid="novo-documento-tipo"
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
            data-testid="novo-documento-titulo"
            class="modern-input"
            :rules="[val => !!val?.trim() || 'Título é obrigatório']"
          />
          <q-input
            v-model="internalDoc.conteudo"
            outlined
            autogrow
            label="Conteúdo"
            type="textarea"
            data-testid="novo-documento-conteudo"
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
          color="secondary"
          icon="add"
          label="Criar Documento"
          data-testid="novo-documento-salvar"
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
  ModalNovoDocumentoConfirmEvent,
  ModalNovoDocumentoProps,
} from '../types/componentContracts'

const props = withDefaults(defineProps<ModalNovoDocumentoProps>(), {
  unidadeLabel: '',
  tipoDocOptions: () => [],
  loading: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [payload: ModalNovoDocumentoConfirmEvent];
}>()

const internalDoc = reactive({
  protocolo: '',
  tipo: '',
  titulo: '',
  conteudo: '',
})

watch(() => props.modelValue, (isOpen) => {
  if (isOpen) {
    internalDoc.protocolo = ''
    internalDoc.tipo = ''
    internalDoc.titulo = ''
    internalDoc.conteudo = ''
  }
})

const isValid = computed(() =>
  internalDoc.protocolo?.trim() &&
  internalDoc.tipo &&
  internalDoc.titulo?.trim() &&
  internalDoc.conteudo?.trim()
)

function submit() {
  emit('confirm', {
    protocolo: internalDoc.protocolo.trim(),
    tipo: internalDoc.tipo,
    titulo: internalDoc.titulo.trim(),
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
  background: rgba(38, 166, 154, 0.12);
  flex-shrink: 0;
}

.header-icon {
  font-size: 24px;
  color: #26a69a;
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
  border: 1px solid #26a69a;
  box-shadow: 0 0 0 3px rgba(38, 166, 154, 0.15);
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
  box-shadow: 0 4px 6px -1px rgba(38, 166, 154, 0.2), 0 2px 4px -1px rgba(38, 166, 154, 0.1);
  background: #26a69a !important;
}
.btn-confirm:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 15px -3px rgba(38, 166, 154, 0.3), 0 4px 6px -2px rgba(38, 166, 154, 0.15);
}
.btn-confirm:active {
  transform: translateY(0);
}
</style>
