"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";

type NewPostModalContextValue = {
  isOpen: boolean;
  openNewPostModal: () => void;
};

const INITIAL_DESCRIPTION =
  "Pintamos con témperas esta mañana. Mateo eligió el azul para todo y se concentró un montón.";

const POST_TYPES = [
  { label: "Comida", bg: "#9A7B1E", color: "#FFFFFF" },
  { label: "Siesta", bg: "#E7DCF6", color: "#7B5FC0" },
  { label: "Actividad", bg: "#2E89A6", color: "#FFFFFF" },
  { label: "Logro", bg: "#CFEBD8", color: "#3E9B6C" },
  { label: "Ánimo", bg: "#F9D2DE", color: "#C56486" },
  { label: "Foto", bg: "#FBD8CC", color: "#D9684A" },
  { label: "Anuncio", bg: "#CCD8F4", color: "#4E72C8" },
] as const;

const NewPostModalContext = createContext<NewPostModalContextValue | null>(null);

export function useNewPostModal() {
  const context = useContext(NewPostModalContext);

  if (!context) {
    throw new Error("useNewPostModal must be used within a NewPostModalProvider");
  }

  return context;
}

type NewPostModalProviderProps = {
  children: ReactNode;
};

export function NewPostModalProvider({ children }: NewPostModalProviderProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [description, setDescription] = useState(INITIAL_DESCRIPTION);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const openNewPostModal = useCallback(() => {
    const dialog = dialogRef.current;

    if (!dialog || dialog.open) return;

    dialog.showModal();
    setIsOpen(true);
  }, []);

  const closeNewPostModal = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  function handleDialogClick(event: ReactMouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      closeNewPostModal();
    }
  }

  return (
    <NewPostModalContext.Provider value={{ isOpen, openNewPostModal }}>
      {children}
      <dialog
        ref={dialogRef}
        onClose={() => setIsOpen(false)}
        onClick={handleDialogClick}
        aria-labelledby="new-post-modal-title"
        className="m-auto w-[calc(100vw_-_48px)] max-w-[580px] border-0 bg-transparent p-0 text-[#3F362E] backdrop:bg-[rgba(63,54,46,0.45)]"
      >
        <div className="max-h-[calc(100dvh_-_80px)] overflow-y-auto rounded-[24px] border border-[#ECE0D0] bg-[#FBF4EC] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)]">
          <div className="flex items-center justify-between border-b border-[#ECE0D0] px-[26px] py-[20px]">
            <button
              type="button"
              onClick={closeNewPostModal}
              className="cursor-pointer border-0 bg-transparent p-0 text-[15px] font-bold text-[#94887B]"
            >
              Cancelar
            </button>
            <h2
              id="new-post-modal-title"
              className="m-0 font-['Fredoka'] text-[18px] font-semibold text-[#3F362E]"
            >
              Nueva publicación
            </h2>
            <button
              type="button"
              onClick={closeNewPostModal}
              className="cursor-pointer border-0 bg-transparent p-0 text-[15px] font-extrabold text-[#D9583C]"
            >
              Publicar
            </button>
          </div>

          <div className="px-[26px] py-[24px]">
            <div className="mb-[10px] text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]">
              PARA
            </div>
            <div className="mb-[22px] flex flex-wrap gap-[9px]" />

            <div className="mb-[10px] text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]">
              TIPO
            </div>
            <div className="mb-[22px] flex flex-wrap gap-[9px]">
              {POST_TYPES.map((postType) => (
                <button
                  key={postType.label}
                  type="button"
                  style={{ backgroundColor: postType.bg, color: postType.color }}
                  className="cursor-pointer rounded-[999px] border-0 px-[16px] py-[8px] text-[13.5px] font-extrabold"
                >
                  {postType.label}
                </button>
              ))}
            </div>

            <label
              htmlFor="new-post-description"
              className="mb-[10px] block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]"
            >
              DESCRIPCIÓN
            </label>
            <textarea
              id="new-post-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Contá cómo le fue hoy…"
              className="mb-[22px] min-h-[120px] w-full resize-y rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-[16px] py-[14px] text-[15px] leading-[1.5] text-[#3F362E] outline-none placeholder:text-[#B6A99B]"
            />

            <div className="mb-[10px] text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]">
              FOTOS
            </div>
            <div className="flex gap-[12px]">
              <div className="flex h-[96px] w-[96px] items-center justify-center rounded-[14px] border border-[#ECE0D0] bg-[#F4ECE1] text-[#CBB89F]">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-3.6-3.6a2 2 0 0 0-2.8 0L6 21" />
                </svg>
              </div>
              <div className="flex h-[96px] w-[96px] cursor-pointer flex-col items-center justify-center gap-[6px] rounded-[14px] border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] text-[#B0A290]">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#C5503A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span className="text-[12px]">Agregar</span>
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </NewPostModalContext.Provider>
  );
}
