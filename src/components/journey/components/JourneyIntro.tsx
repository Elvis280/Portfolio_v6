import { Container } from "@/components/shared/Container";

export function JourneyIntro() {
  return (
    <div className="relative z-10 pb-14 pt-24 sm:pb-20 sm:pt-32">
      <Container>
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#7cb5ff]/85">
            03 / THE JOURNEY
          </p>
          <h2
            id="journey-heading"
            className="mt-4 text-[clamp(2.2rem,5.2vw,4.4rem)] font-light leading-[1.02] tracking-[-0.03em] text-[#F4F3EF]"
          >
            Every step led somewhere.
          </h2>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#F4F3EF]/68 sm:text-base">
            A timeline of the experiences, people, and ideas that shaped the way
            I build.
          </p>
        </div>
      </Container>
    </div>
  );
}
