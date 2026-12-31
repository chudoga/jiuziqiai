<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import type { FeedbackDialogRequest } from '../services/feedback';

type DialogElement = ReturnType<typeof globalThis.document.createElement> & {
  showModal: () => void;
  close: () => void;
  open: boolean;
};
interface ToastRequest {
  message: string;
  durationMs: number;
}

const dialogElement = ref<DialogElement | null>(null);
const textElement = ref<ReturnType<typeof globalThis.document.createElement> | null>(null);
const activeRequest = ref<FeedbackDialogRequest | null>(null);
const inputValue = ref('');
const toastMessage = ref('');
let toastTimer: ReturnType<typeof globalThis.setTimeout> | null = null;

function closeDialog(value: string | null = null): void {
  const request = activeRequest.value;
  if (!request) return;
  activeRequest.value = null;
  if (dialogElement.value?.open) dialogElement.value.close();
  request.resolve(value);
}

function selectChoice(value: string): void {
  closeDialog(activeRequest.value?.input ? inputValue.value : value);
}

function receiveDialog(event: Event): void {
  const request = (event as Event & { detail: FeedbackDialogRequest }).detail;
  if (!request) return;
  if (activeRequest.value) closeDialog(null);
  activeRequest.value = request;
  inputValue.value = request.input?.initialValue ?? '';
  void nextTick(() => {
    const element = dialogElement.value;
    if (!element) return;
    if (element.open) element.close();
    element.showModal();
    if (request.input) {
      textElement.value?.focus();
      if (request.input.readOnly) {
        const textControl = textElement.value as (ReturnType<typeof globalThis.document.createElement> & { select?: () => void }) | null;
        textControl?.select?.();
      }
    } else {
      const firstChoice = element.querySelector('button[data-feedback-choice]');
      (firstChoice as globalThis.HTMLElement | null)?.focus();
    }
  });
}

function receiveToast(event: Event): void {
  const request = (event as Event & { detail: ToastRequest }).detail;
  if (!request?.message) return;
  toastMessage.value = request.message;
  if (toastTimer !== null) globalThis.clearTimeout(toastTimer);
  toastTimer = globalThis.setTimeout(() => {
    toastMessage.value = '';
    toastTimer = null;
  }, request.durationMs);
}

function handleDialogClick(event: globalThis.MouseEvent): void {
  if (event.target === event.currentTarget) closeDialog(null);
}

function updateInput(event: Event): void {
  inputValue.value = (event.target as unknown as { value: string }).value;
}

onMounted(() => {
  globalThis.addEventListener('jiuziqi:feedback-dialog', receiveDialog);
  globalThis.addEventListener('jiuziqi:feedback-toast', receiveToast);
});

onBeforeUnmount(() => {
  globalThis.removeEventListener('jiuziqi:feedback-dialog', receiveDialog);
  globalThis.removeEventListener('jiuziqi:feedback-toast', receiveToast);
  if (toastTimer !== null) globalThis.clearTimeout(toastTimer);
  toastTimer = null;
  closeDialog(null);
});
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialogElement"
      class="feedback-dialog"
      aria-labelledby="feedback-dialog-title"
      aria-describedby="feedback-dialog-message"
      @cancel.prevent="closeDialog(null)"
      @click="handleDialogClick"
    >
      <div v-if="activeRequest" class="feedback-dialog-content">
        <header class="feedback-dialog-header">
          <h2 id="feedback-dialog-title">{{ activeRequest.title }}</h2>
          <button type="button" class="feedback-dialog-close" aria-label="关闭弹窗" @click="closeDialog(null)">×</button>
        </header>
        <p id="feedback-dialog-message">{{ activeRequest.message }}</p>
        <textarea
          v-if="activeRequest.input"
          ref="textElement"
          class="feedback-dialog-input"
          :value="inputValue"
          :placeholder="activeRequest.input.placeholder"
          :readonly="activeRequest.input.readOnly"
          rows="4"
          @input="updateInput"
        ></textarea>
        <div class="feedback-dialog-actions">
          <button
            v-for="choice in activeRequest.choices"
            :key="choice.value"
            type="button"
            data-feedback-choice
            :class="{ primary: choice.variant === 'primary', 'feedback-danger': choice.variant === 'danger' }"
            @click="selectChoice(choice.value)"
          >{{ choice.label }}</button>
          <button type="button" class="feedback-cancel" @click="closeDialog(null)">{{ activeRequest.cancelLabel }}</button>
        </div>
      </div>
    </dialog>
    <div v-if="toastMessage" class="app-toast" role="status" aria-live="polite" aria-atomic="true">
      {{ toastMessage }}
    </div>
  </Teleport>
</template>
