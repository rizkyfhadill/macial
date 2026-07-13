import { getCurrentUser, publicUser } from "@/lib/auth";
import { Navbar } from "@/components/marketing/navbar";
import { Hero } from "@/components/marketing/hero";
import { Footer } from "@/components/marketing/footer";
import { TrustedBy, Features, HowItWorks, Integrations, Testimonials, FAQ, CTASection } from "@/components/marketing/sections";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const user = await getCurrentUser();
  return <><Navbar initialUser={user ? publicUser(user) : null} /><main><Hero /><TrustedBy /><Features /><HowItWorks /><Integrations /><Testimonials /><FAQ /><CTASection /></main><Footer /></>;
}
