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
        <div className="max-h-[calc(100dvh_-_80px)] overflow-y-auto rounded-[24px] border border-[#ECE0D0] bg-[#FBF4EC] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)]" />
      </dialog>
    </NewPostModalContext.Provider>
  );
}
