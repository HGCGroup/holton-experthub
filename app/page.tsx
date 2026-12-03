import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { practices } from "@/lib/practices";

const applicationUrl = "/apply";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-0 pb-8 sm:px-10 sm:pt-2 sm:pb-12">
      <article className="flex flex-col gap-8 text-base leading-6 text-muted-foreground">
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-primary sm:text-4xl">
            Call for consultants: Join HGCG’s Pan-African Pool of Experts
          </h1>
          <p className="font-medium text-foreground">
            Development Defined Differently — Africa-Rooted, Globally Connected.
          </p>
        </header>

        <Button
          variant="secondary"
          size="lg"
          render={<Link href={applicationUrl} />}
          nativeButton={false}
          role="link"
          className="w-fit"
        >
          Apply now <ArrowUpRightIcon data-icon="inline-end" />
        </Button>

        <div className="flex flex-col gap-3">
          <p>
            As <strong>Holton Global Consulting Group (HGCG)</strong> expands
            its footprint across the African continent, we are inviting seasoned
            professionals to join our{" "}
            <strong>Pan-African Pool of Experts</strong>.
          </p>
          <p>
            Founded in Africa with a global outlook, HGCG partners with
            governments, regional bodies, UN agencies, civil society
            organizations, and private institutions to turn high-level policy
            into measurable impact on the ground. To meet growing demand for
            multi-country research, advisory, and implementation assignments, we
            are building a diverse, multidisciplinary roster of senior
            consultants across every department and thematic pillar we operate
            in.
          </p>
        </div>

        <section aria-labelledby="who-heading" className="flex flex-col gap-3">
          <h2 id="who-heading" className="text-xl font-semibold text-primary">
            Who We Are Looking For
          </h2>
          <p>
            We welcome applications from accomplished consultants with{" "}
            <strong>6+ years of proven professional experience</strong> in any
            of the following thematic departments and cross-cutting practices:
          </p>
          <ul className="list-disc [&>li+li]:mt-2 pl-5 marker:text-secondary">
            {practices.map(({ title, description }) => (
              <li key={title} className="pl-1">
                <strong className="font-semibold text-foreground">
                  {title}:
                </strong>{" "}
                {description}
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="regions-heading"
          className="flex flex-col gap-3"
        >
          <h2
            id="regions-heading"
            className="text-xl font-semibold text-primary"
          >
            A Truly Pan-African Call
          </h2>
          <p>
            Great development solutions demand authentic local intelligence. We
            strongly encourage experts based in or working across{" "}
            <strong>
              East Africa, West Africa, Central Africa, Southern Africa, and
              North Africa
            </strong>
            —including <strong>Francophone, Lusophone, and Anglophone</strong>{" "}
            professionals—to apply. Bilingual and multilingual consultants are
            especially encouraged.
          </p>
        </section>

        <section
          aria-labelledby="benefits-heading"
          className="flex flex-col gap-3"
        >
          <h2
            id="benefits-heading"
            className="text-xl font-semibold text-primary"
          >
            Why Partner with HGCG?
          </h2>
          <ul className="list-disc [&>li+li]:mt-2 pl-5 marker:text-secondary">
            <li className="pl-1">
              Collaborate on high-impact national, regional, and multi-country
              assignments with leading international donors, governments, and
              institutions.
            </li>
            <li className="pl-1">
              Work within an agile, multidisciplinary network guided by
              excellence in delivery, zero-tolerance integrity, and inclusion.
            </li>
            <li className="pl-1">
              Flexible, assignment-based remote and field-mission engagements
              matched to your regional and technical strengths.
            </li>
          </ul>
        </section>

        <section
          aria-labelledby="apply-heading"
          className="flex flex-col gap-3"
        >
          <Separator className="mb-3" />
          <h2 id="apply-heading" className="text-xl font-semibold text-primary">
            How to Apply
          </h2>
          <p>
            Submit your cover letter and credentials through our official
            application link:
          </p>
          <Button
            variant="secondary"
            size="lg"
            render={<Link href={applicationUrl} />}
            nativeButton={false}
            role="link"
            className="w-fit my-3"
          >
            Apply now <ArrowUpRightIcon data-icon="inline-end" />
          </Button>
          <p>
            Know a brilliant specialist in your network? Share this post or tag
            them in the comments.
          </p>
          <p className="text-sm leading-6 text-muted-foreground">
            #HGCG #HoltonGlobalConsultingGroup #DevelopmentDefinedDifferently
            #AfricaConsultants #InternationalDevelopment #PanAfricanTalent
            #LandGovernance #ClimateJustice #MEAL #Governance
            #InclusiveEconomics #DigitalDevelopment #FrancophoneAfrica
            #LusophoneAfrica
          </p>
        </section>
      </article>
    </main>
  );
}
