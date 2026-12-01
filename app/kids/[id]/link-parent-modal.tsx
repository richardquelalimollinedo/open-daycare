"use client";

import { useRef, useState } from "react";

type LinkParentModalProps = {
  kidName: string;
};

export default function LinkParentModal({ kidName }: LinkParentModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  function openModal() {
    dialogRef.current?.showModal();
    setIsOpen(true);
  }

  function closeModal() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={openModal}
        className="flex cursor-pointer items-center gap-[12px] border-0 bg-transparent px-0 pt-[8px] pb-0 text-left"
      >
        <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[50%] border-[1.5px] border-dashed border-[#D8CBBA] text-[#B0A290]">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
        <span className="text-[14.5px] font-extrabold text-[#C5503A]">
          Vincular otro padre
        </span>
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => setIsOpen(false)}
        aria-labelledby="link-parent-modal-title"
        className="m-auto rounded-[24px] border border-[#ECE0D0] bg-[#FBF4EC] p-0 text-[#3F362E] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)] backdrop:bg-[rgba(63,54,46,0.45)]"
      >
        <div className="flex flex-col gap-[12px] p-[24px]">
          <p
            id="link-parent-modal-title"
            className="m-0 font-['Fredoka'] text-[18px] font-semibold text-[#3F362E]"
          >
            Vincular padre
          </p>
          <p className="m-0 text-[13px] text-[#A89A8B]">a {kidName}</p>
          <button
            type="button"
            onClick={closeModal}
            className="self-start rounded-[12px] bg-[#3F362E] px-[16px] py-[9px] text-[14px] font-bold text-white"
          >
            Cerrar
          </button>
        </div>
      </dialog>
    </>
  );
}
