"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAccount } from "@/lib/account";

export function AccountGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ok, setOk] = useState<boolean | null>(null);

  useEffect(() => {
    getAccount()
      .then((acc) => {
        if (!acc) {
          router.replace("/signup?next=/app");
          setOk(false);
        } else {
          setOk(true);
        }
      })
      .catch(() => {
        router.replace("/signup?next=/app");
        setOk(false);
      });
  }, [router]);

  if (ok === null) {
    return (
      <main className="kairos-page flex items-center justify-center text-sm text-kairos-muted">
        Chargement…
      </main>
    );
  }

  if (!ok) return null;

  return <>{children}</>;
}