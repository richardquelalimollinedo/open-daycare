"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";

const INVITATION_CODE = "7K4P9";

const RELATIONSHIPS = [
  { label: "Mamá", active: true },
  { label: "Papá", active: false },
  { label: "Tutor/a", active: false },
] as const;

type LinkParentModalProps = {
  kidName: string;
};

export default function LinkParentModal({ kidName }: LinkParentModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  function openModal() {
    dialogRef.current?.showModal();
    setIsOpen(true);
  }

  function closeModal() {
    dialogRef.current?.close();
  }

  function handleDialogClick(event: ReactMouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      closeModal();
    }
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
        onClick={handleDialogClick}
        aria-labelledby="link-parent-modal-title"
        className="m-auto w-[calc(100vw_-_48px)] max-w-[480px] border-0 bg-transparent p-0 text-[#3F362E] backdrop:bg-[rgba(63,54,46,0.45)]"
      >
        <div className="max-h-[calc(100dvh_-_80px)] overflow-y-auto rounded-[24px] border border-[#ECE0D0] bg-[#FBF4EC] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)]">
          <div className="flex items-center justify-between border-b border-[#ECE0D0] px-[26px] py-[20px]">
            <div>
              <h2
                id="link-parent-modal-title"
                className="m-0 font-['Fredoka'] text-[18px] font-semibold text-[#3F362E]"
              >
                Vincular padre
              </h2>
              <p className="m-0 text-[13px] text-[#A89A8B]">a {kidName}</p>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Cerrar"
              className="flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] border-0 bg-[#F0E6D8] text-[#94887B]"
            >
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
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="px-[26px] py-[22px]">
            <div className="mb-[20px] flex gap-[11px] rounded-[14px] bg-[#E3ECFB] px-[16px] py-[13px]">
              <svg
                className="mt-[1px] shrink-0"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#4E72C8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
              <span className="text-[13.5px] leading-[1.45] text-[#3F5694]">
                Le enviaremos un correo con un código para que active su
                cuenta. Solo verá el feed de Mateo.
              </span>
            </div>

            <label
              htmlFor="link-parent-name"
              className="mb-[8px] block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]"
            >
              NOMBRE DEL PADRE/MADRE
            </label>
            <input
              id="link-parent-name"
              type="text"
              placeholder="Ej. Diego Fernández"
              className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-[16px] py-[13px] text-[15px] text-[#3F362E] outline-none placeholder:text-[#B6A99B]"
            />

            <label
              htmlFor="link-parent-email"
              className="mb-[8px] block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]"
            >
              EMAIL
            </label>
            <input
              id="link-parent-email"
              type="email"
              placeholder="correo@ejemplo.com"
              className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-[16px] py-[13px] text-[15px] text-[#3F362E] outline-none placeholder:text-[#B6A99B]"
            />

            <div className="mb-[10px] text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]">
              PARENTESCO
            </div>
            <div className="mb-[20px] flex gap-[9px]">
              {RELATIONSHIPS.map((relationship) => (
                <button
                  key={relationship.label}
                  type="button"
                  className={`flex-1 cursor-pointer rounded-[999px] border-[1.5px] p-[11px] text-[14px] font-extrabold ${
                    relationship.active
                      ? "border-[#9FB8EC] bg-[#CCD8F4] text-[#4E72C8]"
                      : "border-[#ECE0D0] bg-[#FFFDF9] text-[#6E6359]"
                  }`}
                >
                  {relationship.label}
                </button>
              ))}
            </div>

            <div className="mb-[20px] rounded-[16px] border-[1.5px] border-dashed border-[#E6D08A] bg-[#FBF1D6] p-[18px] text-center">
              <div className="mb-[8px] text-[12px] font-extrabold tracking-[0.7px] text-[#A88526]">
                CÓDIGO DE INVITACIÓN
              </div>
              <div className="font-['Fredoka'] text-[34px] font-semibold tracking-[7px] text-[#8A7234]">
                {INVITATION_CODE}
              </div>
              <div className="mt-[6px] text-[13px] text-[#A88526]">
                Vence en 7 días
              </div>
            </div>

            <button
              type="button"
              onClick={closeModal}
              className="flex w-full cursor-pointer items-center justify-center gap-[9px] rounded-[14px] border-0 bg-[linear-gradient(180deg,#F4977E,#EE8164)] p-[14px] text-[15.5px] font-extrabold text-white shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)]"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m22 2-7 20-4-9-9-4z" />
                <path d="M22 2 11 13" />
              </svg>
              Enviar invitación
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
