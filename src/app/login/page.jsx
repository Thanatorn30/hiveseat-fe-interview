"use client";

import { registerSocialAdmin } from "@/services/api/module/register";
import dynamic from "next/dynamic";

const SocialLogin = dynamic(() => import("./components/SocialLogin"), {
  ssr: false,
});

export default function Login() {
  const handleSocialSuccess = async (result) => {
    const user = result?.user;
    if (!user) {
      console.warn("[login] social success but no user in result", result);
      return;
    }
    const providerInfo = user.providerData?.[0] || {};
    const providerIdRaw = providerInfo.providerId || "";
    const provider = providerIdRaw.split(".")[0] || "unknown"; // "google.com" -> "google"
    const providerId = providerInfo.uid || user.uid;

    const payload = {
      provider,
      providerId,
      email: user.email,
      fullname: user.displayName || user.email,
      image: user.photoURL || null,
      phoneNumber: user.phoneNumber || null,
      stripeCustomerId: null,
      companyName: null,
    };

    try {
      const apiRes = await registerSocialAdmin(payload);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("token-changed"));
      }
    } catch (error) {
      console.error("[login] registerSocialAdmin error", error);
    }
  };

  return <SocialLogin onSocialSuccess={handleSocialSuccess} />;
}

