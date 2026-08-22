import HeroBanner from "@/components/common/HeroBanner";
import AboutUs from "@/components/common/AboutUs";
import OurService from "@/components/common/OurService";
import WhyUs from "@/components/common/WhyUs";
import Faq from "@/components/common/Faq";
import ContactUs from "@/components/common/ContactUs";
import { getWebApi } from "@/services/api/web";

export default async function Home() {
  let aboutUsData = null;
  let heroBannerData = null;
  let ourServiceData = null;
  let whyUsData = null;
  let faqData = null;

  try {
    const response = await getWebApi();
    aboutUsData = response?.data?.aboutUs?.[0] || null;
    heroBannerData = response?.data?.heroBanners?.[0] || null;
    ourServiceData = response?.data?.services || null;
    whyUsData = response?.data?.skills?.[0].hardSkill || null;
    faqData = response?.data?.faqs || null;   
  } catch (error) {
    console.error("Error fetching data:", error);
  }

  return (
    <main>
      <HeroBanner data={heroBannerData} />
      <AboutUs data={aboutUsData} />
      <OurService data={ourServiceData} />
      <WhyUs data={whyUsData} />
      <Faq data={faqData} />
     
    </main>
  );
}
