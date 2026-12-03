import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Geist_Mono, Open_Sans } from "next/font/google";
import { io } from "next/cache";
import "./globals.css";
import { cn } from "@/lib/utils";

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const officialSite = "https://holtongroup.expert";

const footerLinks = [
  { label: "Home", href: `${officialSite}/` },
  { label: "About Us", href: `${officialSite}/about-us/` },
  { label: "Services", href: `${officialSite}/services-2/` },
  { label: "Contact Us", href: `${officialSite}/contact-us-2/` },
];

const serviceLinks = [
  {
    label: "Institutional Capacity & Strategy",
    href: `${officialSite}/institutional-capacity-strategy/`,
  },
  {
    label: "Research & Policy Analysis",
    href: `${officialSite}/research-policy-analysis/`,
  },
  {
    label: "Advocacy & Communications",
    href: `${officialSite}/advocacy-communications/`,
  },
  {
    label: "Project Management & Funding",
    href: `${officialSite}/project-management-funding/`,
  },
  {
    label: "Inclusion & M&E",
    href: `${officialSite}/monitoring-evaluation-inclusion/`,
  },
];

const socialLinks = [
  {
    label: "LinkedIn",
    icon: "linkedin",
    href: "https://www.linkedin.com/company/holton-global-consulting-group-hgcg/?viewAsMember=true",
    className: "bg-[#0077b5]",
  },
  {
    label: "Facebook",
    icon: "facebook",
    href: "https://www.facebook.com/profile.php?id=61590499156971",
    className: "bg-[#3b5998]",
  },
  {
    label: "WhatsApp",
    icon: "whatsapp",
    href: "https://whatsapp.com/channel/0029Vb7iPLJ65yDAErCwy30q",
    className: "bg-[#25d366]",
  },
];

async function Copyright() {
  await io();
  return <>© {new Date().getFullYear()} Holton Global Consulting Group.</>;
}

export const metadata: Metadata = {
  icons: {
    icon: { url: "/favicon.png", type: "image/png" },
  },
  title: "Call for Consultants | Holton Global Consulting Group",
  description:
    "Join HGCG’s Pan-African Pool of Experts. We welcome consultants with 6+ years of experience across our thematic departments and cross-cutting practices.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        geistMono.variable,
        "font-sans",
        openSans.variable,
      )}
    >
      <body className="min-h-full flex flex-col border-t-4 border-secondary">
        <header className="mx-auto w-full max-w-3xl px-4 pt-6 pb-0 sm:px-10">
          <Link
            href="/"
            aria-label="Holton Global Consulting Group home"
            className="inline-flex"
          >
            <Image
              src="/logo.jpg"
              alt="Holton Global Consulting Group"
              width={1336}
              height={540}
              className="-ml-3.5 h-auto w-40 sm:-ml-4 sm:w-48"
            />
          </Link>
        </header>
        {children}
        <footer className="mt-auto bg-primary text-primary-foreground">
          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-y-10 px-5 py-[30px] md:grid-cols-2 xl:grid-cols-[28%_9%_21%_21%_21%] xl:gap-0 xl:px-0">
            <div className="flex flex-col items-start gap-[9px] px-[10px] xl:py-[10px]">
              <div aria-hidden="true" className="hidden h-[22px] xl:block" />
              <a
                href={`${officialSite}/`}
                aria-label="Holton Global Consulting Group official website"
              >
                <Image
                  src="/logo-white.svg"
                  alt="Holton Global Consulting Group"
                  width={300}
                  height={121}
                  className="-ml-3 h-auto w-32"
                />
              </a>
              <p className="mb-[13px] text-[13px] leading-[1.5]">
                We serve as a strategic hub for national, regional, and
                international actors, effectively bridging the gap between
                high-level policy and grassroots implementation.
              </p>
              <p className="mb-[13px] text-[13px] leading-[1.5]">
                <Suspense
                  fallback={
                    <>
                      ©{" "}
                      <span
                        aria-hidden="true"
                        className="inline-block h-4 w-10 animate-pulse rounded bg-primary-foreground/20 align-middle"
                      />{" "}
                      Holton Global Consulting Group.
                    </>
                  }
                >
                  <Copyright />
                </Suspense>
              </p>
              <nav aria-label="Social media" className="flex flex-wrap gap-[5px]">
                {socialLinks.map(({ label, icon, href, className }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className={`inline-flex size-9 items-center justify-center rounded-full border border-white text-white transition-opacity hover:opacity-80 ${className}`}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="size-[15px] fill-current"
                    >
                      {icon === "linkedin" && (
                        <>
                          <path d="M5.2 8.6a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3.5 10h3.4v10H3.5zM9 10h3.3v1.4h.1a3.6 3.6 0 0 1 3.2-1.7c3.4 0 4 2.2 4 5V20h-3.4v-4.7c0-1.1 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5V20H9z" />
                        </>
                      )}
                      {icon === "facebook" && (
                        <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2H7.3V13h2.8v8z" />
                      )}
                      {icon === "whatsapp" && (
                        <path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.6 0 .3 5.3.3 11.8c0 2.1.5 4.1 1.6 5.9L.2 24l6.5-1.7a11.8 11.8 0 0 0 5.4 1.3h.1c6.5 0 11.8-5.3 11.8-11.8 0-3.1-1.2-6.1-3.5-8.3ZM12.2 21.6a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.8 1 1-3.7-.3-.4a9.7 9.7 0 0 1-1.5-5.2 9.9 9.9 0 0 1 16.9-7 9.8 9.8 0 0 1 2.9 7 9.9 9.9 0 0 1-9.8 9.9Zm5.4-7.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.2-.2.3-.8.9-1 1.1-.2.2-.4.2-.7.1-.3-.1-1.2-.4-2.3-1.4-.8-.7-1.4-1.6-1.6-1.9-.2-.3 0-.5.1-.7l.5-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-1-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.3.2-.7.2-1.2.2-1.3-.1-.2-.3-.3-.6-.5Z" />
                      )}
                    </svg>
                  </a>
                ))}
              </nav>
            </div>
            <div aria-hidden="true" className="hidden xl:block" />
            <nav
              aria-label="Company links"
              className="flex flex-col gap-5 xl:pt-[41px]"
            >
              <h2 className="text-base leading-[1.2] font-medium">Links</h2>
              {footerLinks.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  className="text-[13px] leading-none hover:underline underline-offset-4"
                >
                  {label}
                </a>
              ))}
            </nav>
            <nav
              aria-label="Services"
              className="flex flex-col gap-5 xl:pt-[41px]"
            >
              <h2 className="text-base leading-[1.2] font-medium">Services</h2>
              {serviceLinks.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  className="text-[13px] leading-none hover:underline underline-offset-4"
                >
                  {label}
                </a>
              ))}
            </nav>
            <section
              aria-labelledby="footer-contacts"
              className="flex flex-col gap-5 xl:pt-[41px]"
            >
              <h2
                id="footer-contacts"
                className="text-base leading-[1.2] font-medium"
              >
                Contacts
              </h2>
              <div className="flex flex-col gap-[13px] text-[13px] leading-[1.5]">
                <a href="tel:+256702701632" className="hover:underline underline-offset-4">
                  (+256) 702 701 632
                </a>
                <a href="tel:+256772014979" className="hover:underline underline-offset-4">
                  (+256) 772 014 979
                </a>
                <a href="mailto:info@holtongroup.expert" className="hover:underline underline-offset-4">
                  info@holtongroup.expert
                </a>
                <address className="flex flex-col gap-[13px] not-italic">
                  <span>Plot 21, Yusuf Lule Road.</span>
                  <span>1st Floor, Course View Towers, Wing B.</span>
                  <span>P.O.Box 202601, Kampala.</span>
                </address>
              </div>
            </section>
          </div>
        </footer>
      </body>
    </html>
  );
}
