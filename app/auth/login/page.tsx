import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "OpenDayCare · Iniciar sesión",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#FBF4EC]">
      <div className="grid min-h-screen grid-cols-[1.05fr_1fr]">
        <div className="flex flex-col justify-between overflow-hidden px-[60px] py-[56px] text-white" />
        <div className="flex items-center justify-center p-[40px]" />
      </div>
    </div>
  );
}
