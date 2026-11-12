import React, { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { PageProps } from '../types';

export function FlashToast() {
  const { flash } = usePage<PageProps>().props;
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const text = flash.success || flash.error;
    if (!text) {
      return;
    }

    setMessage({ type: flash.success ? 'success' : 'error', text });
    const timeout = window.setTimeout(() => setMessage(null), 4500);
    return () => window.clearTimeout(timeout);
  }, [flash.error, flash.success]);

  if (!message) {
    return null;
  }

  return (
    <div
      role="status"
      className={`fixed right-4 top-4 z-[70] flex max-w-sm items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold shadow-lg ${
        message.type === 'success'
          ? 'bg-secondary-container text-on-secondary-container'
          : 'bg-error-container text-on-error-container'
      }`}
    >
      <span className="material-symbols-outlined text-[20px]">
        {message.type === 'success' ? 'check_circle' : 'error'}
      </span>
      {message.text}
    </div>
  );
}
