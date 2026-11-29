import type { Metadata } from "next";
import Sidebar from "@/components/sidebar";

export const metadata: Metadata = {
  title: "OpenDayCare · Feed",
};

export default function Home() {
  return (
    <div className="flex min-h-[100vh] bg-[#F6ECDF]">
      <Sidebar />

      <main className="h-[100vh] min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[760px] px-[40px] pt-[34px] pb-[80px]">
          <div className="mb-[24px]">
            <div className="mb-[4px] text-[12.5px] font-extrabold tracking-[0.8px] text-[#D9583C]">
              GUARDERÍA · SALA SOLES
            </div>
            <h1 className="m-0 font-['Fredoka'] text-[30px] font-semibold text-[#3F362E]">
              Buenas, Caro
            </h1>
            <p className="mt-[5px] text-[14.5px] text-[#94887B]">
              12 niños · martes 17 jun
            </p>
          </div>

          <a
            href="#"
            className="mb-[24px] flex items-center gap-[14px] rounded-[18px] border border-[#ECE0D0] bg-[#FFFDF9] px-[18px] py-[14px] shadow-[0_4px_14px_-10px_rgba(120,90,60,.4)]"
          >
            <div className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-[#F2937A] font-['Fredoka'] text-[16px] font-semibold text-white">
              C
            </div>
            <span className="flex-1 text-[15px] text-[#A89A8B]">
              Compartí un momento…
            </span>
            <span className="flex h-[38px] w-[38px] items-center justify-center rounded-[12px] bg-[#FBE3D8] text-[#E0654A]">
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </span>
          </a>

          <div className="mb-[14px] flex items-center gap-[14px]">
            <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
              PUBLICADO HOY
            </span>
            <span className="h-[1px] flex-1 bg-[#E7DAC8]" />
          </div>

          <div className="flex flex-col gap-[16px]">
            <div className="rounded-[20px] border border-[#ECE0D0] bg-[#FFFDF9] px-[22px] py-[20px] shadow-[0_4px_16px_-12px_rgba(120,90,60,.5)]">
              <div className="mb-[14px] flex items-center gap-[12px]">
                <div className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-[#A9D9E8] font-['Fredoka'] text-[17px] font-semibold text-[#1F7A93]">
                  M
                </div>
                <div className="flex-1">
                  <div className="font-['Fredoka'] text-[16.5px] font-semibold text-[#3F362E]">
                    Mateo
                  </div>
                  <div className="text-[12.5px] text-[#A89A8B]">
                    14:20 · publicado por vos
                  </div>
                </div>
                <div className="flex items-center gap-[7px] rounded-[999px] bg-[#CFEBD8] px-[12px] py-[6px]">
                  <span className="h-[8px] w-[8px] rounded-full bg-[#3E9B6C]" />
                  <span className="text-[12px] font-extrabold tracking-[0.5px] text-[#3E9B6C]">
                    LOGRO
                  </span>
                </div>
              </div>
              <div className="mb-[10px] text-[12.5px] text-[#A89A8B]">
                Para: familia de Mateo
              </div>
              <p className="m-0 text-[15.5px] leading-[1.55] text-[#4A4038]">
                ¡Usó el orinal solito por primera vez! Estaba feliz de contárselo a
                todos. Un gran paso.
              </p>
              <div className="mt-[16px] flex items-center gap-[18px] border-t border-[#F0E6D8] pt-[14px]">
                <span className="flex items-center gap-[7px] text-[14px] font-bold text-[#E0654A]">
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="#E0654A"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z" />
                  </svg>
                  3
                </span>
                <a
                  href="#"
                  className="flex items-center gap-[7px] text-[14px] font-bold text-[#94887B]"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
                  </svg>
                  1
                </a>
                <span className="flex-1" />
                <a href="#" className="text-[14px] font-extrabold text-[#C5503A]">
                  Editar
                </a>
              </div>
            </div>

            <div className="rounded-[20px] border border-[#ECE0D0] bg-[#FFFDF9] px-[22px] py-[20px] shadow-[0_4px_16px_-12px_rgba(120,90,60,.5)]">
              <div className="mb-[14px] flex items-center gap-[12px]">
                <div className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-[#A9D9E8] font-['Fredoka'] text-[17px] font-semibold text-[#1F7A93]">
                  M
                </div>
                <div className="flex-1">
                  <div className="font-['Fredoka'] text-[16.5px] font-semibold text-[#3F362E]">
                    Mateo
                  </div>
                  <div className="text-[12.5px] text-[#A89A8B]">
                    09:40 · publicado por vos
                  </div>
                </div>
                <div className="flex items-center gap-[7px] rounded-[999px] bg-[#C7E7F1] px-[12px] py-[6px]">
                  <span className="h-[8px] w-[8px] rounded-full bg-[#2E89A6]" />
                  <span className="text-[12px] font-extrabold tracking-[0.5px] text-[#2E89A6]">
                    ACTIVIDAD
                  </span>
                </div>
              </div>
              <div className="mb-[10px] text-[12.5px] text-[#A89A8B]">
                Para: familia de Mateo
              </div>
              <p className="m-0 text-[15.5px] leading-[1.55] text-[#4A4038]">
                Pintamos con témperas esta mañana. Mateo eligió el azul para todo y
                se concentró un montón mezclando colores.
              </p>
              <a
                href="#"
                className="mt-[14px] flex h-[200px] flex-col items-center justify-center gap-[8px] rounded-[16px] border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] text-[#B0A290]"
              >
                <svg
                  width="30"
                  height="30"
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
                <span className="text-[13.5px]">
                  Foto · pintando con témperas
                </span>
              </a>
              <div className="mt-[16px] flex items-center gap-[18px] border-t border-[#F0E6D8] pt-[14px]">
                <span className="flex items-center gap-[7px] text-[14px] font-bold text-[#E0654A]">
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="#E0654A"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z" />
                  </svg>
                  5
                </span>
                <a
                  href="#"
                  className="flex items-center gap-[7px] text-[14px] font-bold text-[#94887B]"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
                  </svg>
                  2
                </a>
                <span className="flex-1" />
                <a href="#" className="text-[14px] font-extrabold text-[#C5503A]">
                  Editar
                </a>
              </div>
            </div>

            <div className="rounded-[20px] border border-[#ECE0D0] bg-[#FFFDF9] px-[22px] py-[20px] shadow-[0_4px_16px_-12px_rgba(120,90,60,.5)]">
              <div className="mb-[14px] flex items-center gap-[12px]">
                <div className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-[#CCD8F4] text-[#4E72C8]">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="font-['Fredoka'] text-[16.5px] font-semibold text-[#3F362E]">
                    Anuncio general
                  </div>
                  <div className="text-[12.5px] text-[#A89A8B]">
                    07:50 · publicado por vos
                  </div>
                </div>
                <div className="flex items-center gap-[7px] rounded-[999px] bg-[#CCD8F4] px-[12px] py-[6px]">
                  <span className="h-[8px] w-[8px] rounded-full bg-[#4E72C8]" />
                  <span className="text-[12px] font-extrabold tracking-[0.5px] text-[#4E72C8]">
                    ANUNCIO
                  </span>
                </div>
              </div>
              <div className="mb-[10px] text-[12.5px] text-[#A89A8B]">
                Para: toda la sala
              </div>
              <p className="m-0 text-[15.5px] leading-[1.55] text-[#4A4038]">
                El viernes salimos al parque por la mañana. Recuerden mandar gorra
                y una botellita de agua.
              </p>
              <div className="mt-[16px] flex items-center gap-[18px] border-t border-[#F0E6D8] pt-[14px]">
                <span className="flex items-center gap-[7px] text-[14px] font-bold text-[#E0654A]">
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="#E0654A"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z" />
                  </svg>
                  8
                </span>
                <a
                  href="#"
                  className="flex items-center gap-[7px] text-[14px] font-bold text-[#94887B]"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
                  </svg>
                  0
                </a>
                <span className="flex-1" />
                <a href="#" className="text-[14px] font-extrabold text-[#C5503A]">
                  Editar
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
