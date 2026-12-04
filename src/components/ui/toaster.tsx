"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      theme="dark"
      position="bottom-right"
      richColors
      closeButton
      toastOptions={{
        style: {
          background: "#19231D",
          border: "1px solid #34443A",
          color: "#F1F5EE",
        },
      }}
    />
  );
}
