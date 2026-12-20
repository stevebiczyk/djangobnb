"use client";

import { useEffect, useRef } from "react";

type Props = {
  label: string;
  content: React.ReactElement;
  closeModal: () => void;
  isOpen: boolean;
};

export default function Modal({label,content,isOpen,closeModal}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (isOpen) dialog?.showModal();
    return () => dialog?.close();
  }, [isOpen]);

  return <dialog ref={ref} aria-label={label} onCancel={closeModal}
    className="m-auto max-h-[90dvh] w-[92%] max-w-[700px] overflow-y-auto overscroll-contain scroll-pt-20 rounded-2xl bg-white backdrop:bg-black/60">
    {isOpen && <>
      <header className="sticky top-0 bg-white z-10 py-5 px-14 border-b text-center">
        <button className="absolute left-4 top-3 rounded-full size-11 text-xl hover:bg-gray-100"
          type="button" aria-label="Close dialog" onClick={closeModal}>×</button>
        <h2 className="text-lg font-bold">{label}</h2>
      </header>
      <section className="p-4 sm:p-6">{content}</section>
    </>}
  </dialog>;
}
