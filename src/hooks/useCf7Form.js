// src/hooks/useCf7Form.js
'use client';

import { useState, useCallback } from 'react';
import { submitCf7 } from '@/lib/cf7';

const HONEYPOT = 'https://www.alhgrens.eu';

/**
 * @param {number|string} formId
 * @param {object} [options]  forwarded to submitCf7 (postId, locale)
 * @returns {{ status: 'idle'|'loading'|'success'|'error', message: string,
 *   fieldErrors: Object<string,string>, submit: (formEl: HTMLFormElement) => Promise<boolean>, reset: () => void }}
 */
export function useCf7Form(formId, options) {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const submit = useCallback(
    async (formEl) => {
      const formData = new FormData(formEl);

      // Honeypot: real visitors never fill this; simple bots do.
      if (formData.get(HONEYPOT)) {
        setStatus('success');
        formEl.reset();
        return true;
      }
      formData.delete(HONEYPOT);

      setStatus('loading');
      setMessage('');
      setFieldErrors({});

      const result = await submitCf7(formId, formData, options);

      setMessage(result.message);
      setFieldErrors(result.fieldErrors);
      setStatus(result.ok ? 'success' : 'error');
      if (result.ok) formEl.reset();
      return result.ok;
    },
    [formId, options]
  );

  const reset = useCallback(() => {
    setStatus('idle');
    setMessage('');
    setFieldErrors({});
  }, []);

  return { status, message, fieldErrors, submit, reset };
}