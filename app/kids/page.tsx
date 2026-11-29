import type { Metadata } from "next";
import KidsList from "@/app/kids/kids-list";
import Sidebar from "@/components/sidebar";

export const metadata: Metadata = {
  title: "OpenDayCare · Niños",
};

export default function KidsPage() {
  return (
    <div className="flex min-h-[100vh] bg-[#F6ECDF]">
      <Sidebar />

      <main className="h-[100vh] min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[880px] px-[40px] pt-[34px] pb-[80px]">
          <div className="mb-[22px] flex items-end justify-between gap-[16px]">
            <div>
              <div className="mb-[4px] text-[12.5px] font-extrabold tracking-[0.8px] text-[#D9583C]">
                GESTIÓN
              </div>
              <h1 className="m-0 font-['Fredoka'] text-[30px] font-semibold text-[#3F362E]">
                Niños
              </h1>
            </div>
            <a
              href="#"
              className="flex items-center gap-[8px] rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-[18px] py-[11px] text-[14.5px] font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(238,129,100,.7)]"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              Agregar niño
            </a>
          </div>

          <KidsList />
        </div>
      </main>
    </div>
  );
}
