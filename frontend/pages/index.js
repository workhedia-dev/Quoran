import { useEffect } from "react";
import { useRouter } from "next/router";
import { getStoredUser } from "../services/api";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const user = getStoredUser();
    router.replace(user ? "/dashboard" : "/login");
  }, [router]);

  return null;
}
