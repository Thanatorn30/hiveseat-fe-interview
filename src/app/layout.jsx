import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "bootstrap/dist/css/bootstrap.min.css";
import StyledComponentsRegistry from "@/components/StyledComponentsRegistry";
import AppLayout from "@/components/layout/AppLayout";
import CookieConsentBanner from "@/components/common/CookieConsentBanner";
import AuthGuardWrapper from "@/components/AuthGuardWrapper";
import { getWebApi } from "@/services/api/web";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata() {
  try {
    const response = await getWebApi();
    const seoMetas = response?.data?.seoMetas || [];
    const mainSeo = seoMetas.find((item) => item.entityType === "main");
    if (mainSeo) {
      const iconUrl = mainSeo.ogImage || null;
      
      // แปลง keywords จาก string เป็น array ถ้ามี comma
      const keywords = mainSeo.metaKeywords
        ? mainSeo.metaKeywords.split(",").map((k) => k.trim()).filter((k) => k)
        : [];
      
      // แปลง ogSiteName จาก URL เป็นชื่อเว็บไซต์
      const siteName = mainSeo.ogSiteName
        ? mainSeo.ogSiteName.replace(/^https?:\/\//, "").replace(/\/$/, "") || "Hiveseat"
        : "Hiveseat";
      
      // สร้าง base URL จาก canonicalUrl หรือ ogUrl
      const baseUrl = mainSeo.canonicalUrl || mainSeo.ogUrl || "https://hiveseat.co";
      const baseUrlObj = new URL(baseUrl);
      const baseUrlOrigin = `${baseUrlObj.protocol}//${baseUrlObj.host}`;
      
      // สร้าง full URL สำหรับรูปภาพ
      const shareImageUrl = `${baseUrlOrigin}/assets/img/img-for-share.png`;
      
      return {
        title: mainSeo.metaTitle || "Hiveseat",
        description: mainSeo.metaDescription || "",
        keywords: keywords.length > 0 ? keywords : undefined,
        alternates: {
          canonical: mainSeo.canonicalUrl || "",
        },
        icons: {
          icon: [
            { url: "/favicon.svg", type: "image/svg+xml" },
            ...(iconUrl ? [{ url: iconUrl, type: "image/png" }] : []),
          ],
          shortcut: "/favicon.svg",
          apple: iconUrl || "/favicon.svg",
        },
        openGraph: {
          title: mainSeo.ogTitle || mainSeo.metaTitle || "Hiveseat",
          description: mainSeo.ogDescription || mainSeo.metaDescription || "",
          images: [
            {
              url: shareImageUrl,
              width: 1200,
              height: 630,
              alt: mainSeo.ogTitle || mainSeo.metaTitle || "Hiveseat",
              secureUrl: shareImageUrl, // สำหรับ Line app
            },
          ],
          type: mainSeo.ogType || "website",
          url: mainSeo.ogUrl || "",
          siteName: siteName,
          locale: "th_TH", // สำหรับ Line app
        },
        twitter: {
          card: "summary_large_image",
          title: mainSeo.ogTitle || mainSeo.metaTitle || "Hiveseat",
          description: mainSeo.ogDescription || mainSeo.metaDescription || "",
          images: [shareImageUrl],
        },
        robots: {
          index: !mainSeo.noindex,
          follow: !mainSeo.nofollow,
        },
      };
    }
  } catch (error) {
    console.error("Error fetching SEO metadata:", error);
  }

  // Fallback metadata
  const fallbackImageUrl = "https://hiveseat.co/assets/img/img-for-share.png";
  return {
    title: "Hiveseat",
    description: "ระบบจัดการที่นั่งสำหรับงานอีเวนท์",
    openGraph: {
      title: "Hiveseat: ระบบจัดการที่นั่งงานอีเวนท์ ครบวงจร",
      description: "Hiveseat ระบบจัดการที่นั่งสำหรับงานอีเวนท์ เปลี่ยนความวุ่นวายให้เป็นความประทับใจ",
      images: [
        {
          url: fallbackImageUrl,
          width: 1200,
          height: 630,
          alt: "Hiveseat",
          secureUrl: fallbackImageUrl, // สำหรับ Line app
        },
      ],
      type: "website",
      url: "https://hiveseat.co",
      siteName: "Hiveseat",
      locale: "th_TH", // สำหรับ Line app
    },
    twitter: {
      card: "summary_large_image",
      title: "Hiveseat: ระบบจัดการที่นั่งงานอีเวนท์ ครบวงจร",
      description: "Hiveseat ระบบจัดการที่นั่งสำหรับงานอีเวนท์ เปลี่ยนความวุ่นวายให้เป็นความประทับใจ",
      images: [fallbackImageUrl],
    },
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body >
        <StyledComponentsRegistry>
          <AuthGuardWrapper>
            <AppLayout>
              {children}
              {/* <CookieConsentBanner /> */}
            </AppLayout>
          </AuthGuardWrapper>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
