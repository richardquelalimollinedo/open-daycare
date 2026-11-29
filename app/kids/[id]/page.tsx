import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { kidProfile, profileSlug } from "@/app/kids/data";
import Sidebar from "@/components/sidebar";

export const metadata: Metadata = {
  title: "OpenDayCare · Mateo Fernández",
};

export function generateStaticParams() {
  return [{ id: profileSlug }];
}

type ProfileParams = PageProps<"/kids/[id]">["params"];

export default function KidProfilePage({ params }: PageProps<"/kids/[id]">) {
  return (
    <div className="flex min-h-[100vh] bg-[#F6ECDF]">
      <Sidebar />

      <main className="h-[100vh] min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[820px] px-[40px] pt-[34px] pb-[80px]">
          <Link
            href="/kids"
            className="mb-[20px] flex items-center gap-[7px] text-[14px] font-bold text-[#94887B]"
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
              <path d="m15 18-6-6 6-6" />
            </svg>
            Volver a Niños
          </Link>

          <Suspense fallback={null}>
            <KidProfile params={params} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

async function KidProfile({ params }: { params: ProfileParams }) {
  const { id } = await params;

  if (id !== profileSlug) {
    notFound();
  }

  return (
    <div className="flex flex-wrap items-start gap-[26px]">
      <div className="flex min-w-[300px] flex-1 flex-col gap-[18px]">
        <div className="flex items-center gap-[18px]">
          <div
            style={{
              backgroundColor: kidProfile.avatarBg,
              color: kidProfile.avatarColor,
            }}
            className="flex h-[84px] w-[84px] shrink-0 items-center justify-center rounded-[50%] font-['Fredoka'] text-[34px] font-semibold"
          >
            {kidProfile.initials}
          </div>
          <div className="flex-1">
            <h1 className="m-0 font-['Fredoka'] text-[28px] font-semibold text-[#3F362E]">
              {kidProfile.name}
            </h1>
            <p className="m-0 mt-[3px] text-[15px] text-[#94887B]">
              {kidProfile.age} años · Sala {kidProfile.room}
            </p>
          </div>
          <a
            href="#"
            className="rounded-[12px] border-[1.5px] border-[#ECE0D0] bg-[#FFFDF9] px-[16px] py-[9px] text-[14px] font-bold text-[#6E6359]"
          >
            Editar
          </a>
        </div>

        <div className="flex gap-[14px] rounded-[16px] bg-[#FBDAD6] px-[18px] py-[16px]">
          <div className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[11px] bg-[#F4A8A0]">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
              <path d="M12 9v4M12 17h.01" />
            </svg>
          </div>
          <div>
            <div className="mb-[2px] text-[15px] font-extrabold text-[#C5413A]">
              Alergias y notas
            </div>
            <div className="text-[14.5px] leading-[1.5] text-[#B25249]">
              {kidProfile.allergiesNote}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-[16px] border border-[#ECE0D0] bg-[#FFFDF9]">
          <div className="flex justify-between border-b border-[#F0E6D8] px-[18px] py-[15px]">
            <span className="text-[14.5px] text-[#94887B]">
              Fecha de nacimiento
            </span>
            <span className="text-[14.5px] font-extrabold text-[#3F362E]">
              {kidProfile.birthDate}
            </span>
          </div>
          <div className="flex justify-between border-b border-[#F0E6D8] px-[18px] py-[15px]">
            <span className="text-[14.5px] text-[#94887B]">Sala</span>
            <span className="text-[14.5px] font-extrabold text-[#3F362E]">
              {kidProfile.room}
            </span>
          </div>
          <div className="flex justify-between px-[18px] py-[15px]">
            <span className="text-[14.5px] text-[#94887B]">Ingreso</span>
            <span className="text-[14.5px] font-extrabold text-[#3F362E]">
              {kidProfile.entryDate}
            </span>
          </div>
        </div>
      </div>

      <div className="flex w-[300px] shrink-0 flex-col gap-[14px]">
        <a
          href="#"
          className="flex w-full items-center justify-center gap-[9px] rounded-[14px] bg-[#3F362E] p-[13px] text-[15px] font-extrabold text-white"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
          Resumen del día
        </a>

        <div className="rounded-[16px] border border-[#ECE0D0] bg-[#FFFDF9] px-[18px] py-[16px]">
          <div className="mb-[14px] text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
            PADRES VINCULADOS
          </div>
          <div className="flex flex-col gap-[14px]">
            {kidProfile.parents.map((parent) => (
              <div key={parent.name} className="flex items-center gap-[12px]">
                <div
                  style={{
                    backgroundColor: parent.avatarBg,
                    color: parent.avatarColor,
                  }}
                  className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[50%] font-['Fredoka'] text-[16px] font-semibold"
                >
                  {parent.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[14.5px] font-extrabold text-[#3F362E]">
                    {parent.name}
                  </div>
                  <div className="text-[12.5px] text-[#A89A8B]">
                    {parent.detail}
                  </div>
                </div>
                <span
                  style={{
                    backgroundColor: parent.badgeBg,
                    color: parent.badgeColor,
                  }}
                  className="shrink-0 rounded-[999px] px-[9px] py-[4px] text-[10.5px] font-extrabold"
                >
                  {parent.badgeLabel}
                </span>
              </div>
            ))}

            <a href="#" className="flex items-center gap-[12px] pt-[8px]">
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
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
