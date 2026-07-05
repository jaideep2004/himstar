"use client";

import { Toaster } from "sonner";

export function ToastProvider() {
  return (
    <Toaster
      closeButton
      richColors
      position="top-right"
      toastOptions={{
        duration: 4200,
      }}
    />
  );
}
