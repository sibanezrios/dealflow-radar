"use client";

import { useEffect, type ReactNode } from "react";

type ModalProps = {
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
};

export function Modal({ onClose, children, wide = false }: ModalProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-md sm:p-8"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className={`relative my-auto w-full ${
          wide ? "max-w-5xl" : "max-w-xl"
        } rounded-2xl border border-navy-line bg-navy-soft shadow-[0_24px_80px_rgba(0,0,0,0.6)]`}
      >
        {children}
      </div>
    </div>
  );
}
