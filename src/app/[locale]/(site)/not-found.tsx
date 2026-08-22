import { Link } from "@/i18n/navigation";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="font-display text-3xl font-bold text-teal">404</h1>
      <Link href="/" className="rounded-full bg-teal px-6 py-2.5 text-white">
        الرئيسية
      </Link>
    </div>
  );
}
