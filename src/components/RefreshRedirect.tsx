"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function RefreshRedirect() {
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;

        if (navigation?.type === "reload" && pathname !== "/authentication/login") {
            router.replace("/authentication/login");
        }
    }, [pathname, router]);

    return null;
}
