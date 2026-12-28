export interface FeedbackChoice {
  label: string;
  value: string;
  variant?: 'primary' | 'danger';
}

export interface FeedbackTextInput {
  initialValue: string;
  placeholder?: string;
  readOnly?: boolean;
}

export interface FeedbackDialogRequest {
  id: number;
  title: string;
  message: string;
  choices: FeedbackChoice[];
  cancelLabel: string;
  input?: FeedbackTextInput;
  resolve: (value: string | null) => void;
}

interface FeedbackToastRequest {
  message: string;
  durationMs: number;
}

let nextDialogId = 1;

function requestDialog(
  title: string,
  message: string,
  choices: FeedbackChoice[],
  cancelLabel: string,
  input?: FeedbackTextInput,
): Promise<string | null> {
  return new Promise((resolve) => {
    const detail: FeedbackDialogRequest = {
      id: nextDialogId,
      title,
      message,
      choices,
      cancelLabel,
      ...(input ? { input } : {}),
      resolve,
    };
    nextDialogId += 1;
    globalThis.dispatchEvent(new globalThis.CustomEvent<FeedbackDialogRequest>(
      'jiuziqi:feedback-dialog',
      { detail },
    ));
  });
}

export function confirmDialog(
  title: string,
  message: string,
  confirmLabel = '确定',
  cancelLabel = '取消',
): Promise<boolean> {
  return requestDialog(
    title,
    message,
    [{ label: confirmLabel, value: 'confirm', variant: 'primary' }],
    cancelLabel,
  ).then((value) => value === 'confirm');
}

export function chooseFromDialog(
  title: string,
  message: string,
  choices: FeedbackChoice[],
  cancelLabel = '取消',
): Promise<string | null> {
  return requestDialog(title, message, choices, cancelLabel);
}

export function requestTextDialog(
  title: string,
  message: string,
  input: FeedbackTextInput,
  submitLabel = '确定',
): Promise<string | null> {
  return requestDialog(
    title,
    message,
    [{ label: submitLabel, value: 'submit', variant: 'primary' }],
    '取消',
    input,
  );
}

export function showToast(message: string, durationMs = 2100): void {
  const detail: FeedbackToastRequest = {
    message,
    durationMs: Math.max(500, Math.min(10_000, Math.round(durationMs))),
  };
  globalThis.dispatchEvent(new globalThis.CustomEvent<FeedbackToastRequest>(
    'jiuziqi:feedback-toast',
    { detail },
  ));
}
