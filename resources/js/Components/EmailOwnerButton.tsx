import React, { useState } from 'react';
import { router } from '@inertiajs/react';

interface EmailOwnerButtonProps {
  /** POST endpoint that queues the email to the pet owner. */
  url: string;
  /** Owner address, shown as a hint before sending. */
  email: string;
}

export function EmailOwnerButton({ url, email }: EmailOwnerButtonProps) {
  const [sending, setSending] = useState(false);

  const send = () => {
    router.post(url, {}, {
      preserveScroll: true,
      onStart: () => setSending(true),
      onFinish: () => setSending(false),
    });
  };

  return (
    <button
      type="button"
      onClick={send}
      disabled={sending}
      title={`Enviar a ${email}`}
      className="inline-flex items-center gap-2 rounded-xl bg-surface-container px-4 py-2.5 text-sm font-bold text-primary transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-wait disabled:opacity-60"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{sending ? 'progress_activity' : 'forward_to_inbox'}</span>
      <span>{sending ? 'Enviando…' : 'Enviar al propietario'}</span>
    </button>
  );
}
