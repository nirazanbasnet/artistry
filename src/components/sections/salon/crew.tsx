import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { sectionIds } from "@/config/site";
import { crew } from "@/content/salon";
import { getTeam } from "@/features/content/queries";

export async function Crew() {
  const team = await getTeam();

  return (
    <section id={sectionIds.team} className="container-page scroll-mt-24 py-16 lg:py-24">
      <Reveal>
        <SectionHeading
          title={crew.title}
          accent={crew.titleAccent}
          description={crew.description}
        />
      </Reveal>

      <RevealGroup
        as="ul"
        delayChildren={0.1}
        className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4"
      >
        {team.map((member) => (
          <RevealItem as="li" key={member.id}>
            <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card">
              <Photo
                src={member.image}
                alt={`${member.name}, ${member.role}`}
                className="aspect-5/6 w-full transition-transform duration-(--duration-slow) ease-out-soft group-hover:scale-[1.03]"
              />

              <div className="flex flex-1 flex-col gap-2 p-5">
                <h3 className="font-display text-lg">{member.name}</h3>
                <p className="text-xs tracking-[0.14em] text-primary uppercase">
                  {member.role}
                </p>
                <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                  {member.bio}
                </p>
                <p className="text-xs text-subtle">In the chair since {member.since}</p>
              </div>
            </article>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
