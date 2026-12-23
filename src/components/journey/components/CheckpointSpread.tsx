import { Building2, Film, MapPin } from "lucide-react";
import type {
  JourneyImage,
  JourneyMilestone,
} from "@/components/journey/data/milestones";
import { cn } from "@/lib/utils";

interface ArchivePlateProps {
  image: JourneyImage;
  className?: string;
  featured?: boolean;
  filmstrip?: boolean;
}

/**
 * Borderless photographic plate with subtle cinematic edge blending.
 * Renders a clearly labelled monochrome archive plate when `src` is empty.
 */
function ArchivePlate({
  image,
  className,
  featured = false,
  filmstrip = false,
}: ArchivePlateProps) {
  if (!image.src) {
    return (
      <div
        role="img"
        aria-label={image.alt}
        className={cn(
          "relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#0b101b]/75 text-[#F4F3EF]/42",
          featured && "shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)]",
          className,
        )}
        style={{
          backgroundImage:
            "radial-gradient(ellipse 70% 60% at 62% 38%, rgba(124, 181, 255, 0.11), transparent 72%), linear-gradient(155deg, rgba(230, 179, 152, 0.06) 0%, rgba(7, 11, 20, 0.92) 60%, rgba(4, 6, 11, 0.98) 100%)",
        }}
      >
        <Film
          className={cn(
            "shrink-0 text-[#e6b398]/35",
            filmstrip ? "h-3.5 w-3.5" : featured ? "h-7 w-7" : "h-5 w-5",
          )}
          aria-hidden="true"
        />
        <span
          className={cn(
            "mt-2 font-mono uppercase tracking-[0.18em] text-[#F4F3EF]/45",
            filmstrip ? "text-[8px]" : "text-[9px]",
          )}
        >
          {image.placeholderLabel ?? "ARCHIVE PLATE"}
        </span>
        {featured && image.caption && (
          <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#e6b398]/55">
            {image.caption}
          </span>
        )}
        {/* Subtle inner hairline only for empty placeholder clarity */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 border border-[#F4F3EF]/8"
        />
      </div>
    );
  }

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.src}
        alt={image.alt}
        loading="lazy"
        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.03]"
      />

      {/* Cinematic subtle edge fade blending featured photography into hyperspace */}
      {featured && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(4,6,11,0.58) 0%, rgba(4,6,11,0) 24%, rgba(4,6,11,0) 82%, rgba(4,6,11,0.35) 100%), linear-gradient(180deg, rgba(4,6,11,0.28) 0%, rgba(4,6,11,0) 20%, rgba(4,6,11,0) 76%, rgba(4,6,11,0.52) 100%)",
          }}
        />
      )}
    </div>
  );
}

interface CheckpointSpreadProps {
  milestone: JourneyMilestone;
  className?: string;
}

/**
 * Editorial Split + Cinematic Film Archive + Borderless Photography spread.
 * Sits directly on the dark hyperspace environment — zero glass card wrapper.
 */
export function CheckpointSpread({
  milestone,
  className,
}: CheckpointSpreadProps) {
  return (
    <div
      className={cn(
        "grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12",
        className,
      )}
    >
      {/* B. Checkpoint information — centre-left, directly on the dark environment */}
      <div className="lg:col-span-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#7cb5ff]/85">
          CHECKPOINT {milestone.number}
        </p>

        <h3
          className="mt-3 text-[clamp(2.8rem,5.2vw,4.7rem)] font-normal leading-[0.95] tracking-[-0.02em] text-[#F4F3EF]"
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
          }}
        >
          {milestone.title}
        </h3>

        <p
          className="mt-1 text-[clamp(2.1rem,3.6vw,3.15rem)] font-normal italic leading-none text-[#e6b398]"
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
          }}
        >
          {milestone.date}
        </p>

        <div className="mt-7 space-y-2.5 text-sm text-[#F4F3EF]/82">
          <p className="flex items-center gap-2.5">
            <Building2
              className="h-3.5 w-3.5 shrink-0 text-[#e6b398]/85"
              aria-hidden="true"
            />
            <span>{milestone.institution}</span>
          </p>
          <p className="flex items-center gap-2.5 text-[#F4F3EF]/62">
            <MapPin
              className="h-3.5 w-3.5 shrink-0 text-[#e6b398]/70"
              aria-hidden="true"
            />
            <span>{milestone.location}</span>
          </p>
        </div>

        {/* Description with subtle vertical warm-peach accent line */}
        <p className="mt-6 max-w-md border-l-2 border-[#e6b398]/75 pl-4 text-[15px] leading-relaxed text-[#F4F3EF]/76">
          {milestone.description}
        </p>
      </div>

      {/* C. Borderless cinematic photography composition — right */}
      <div className="flex flex-col gap-5 lg:col-span-7">
        {/* Main featured + supporting layout */}
        <div className="grid grid-cols-12 items-end gap-3.5 sm:gap-4">
          {/* Featured large landscape photograph */}
          <figure className="col-span-12 sm:col-span-8">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <ArchivePlate image={milestone.featuredImage} featured />
            </div>
            {milestone.featuredImage.frameCode && (
              <figcaption className="mt-1.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-[#F4F3EF]/38">
                <span>{milestone.featuredImage.frameCode}</span>
                {milestone.featuredImage.caption && (
                  <span>{milestone.featuredImage.caption}</span>
                )}
              </figcaption>
            )}
          </figure>

          {/* Supporting smaller photographs with quiet depth hierarchy */}
          {milestone.supportingImages.length > 0 && (
            <div className="col-span-12 grid grid-cols-2 gap-3 sm:col-span-4 sm:grid-cols-1 sm:gap-3.5">
              {milestone.supportingImages.slice(0, 2).map((img, idx) => (
                <figure
                  key={`${milestone.id}-sup-${idx}`}
                  className={cn(idx === 1 ? "opacity-80" : "opacity-92")}
                >
                  <div
                    className={cn(
                      "w-full overflow-hidden",
                      idx === 0 ? "aspect-[4/3]" : "aspect-[16/10]",
                    )}
                  >
                    <ArchivePlate image={img} />
                  </div>
                </figure>
              ))}
            </div>
          )}
        </div>

        {/* Bottom horizontal filmstrip of three smaller supporting frames */}
        {milestone.filmstripImages.length > 0 && (
          <div className="relative pt-2.5">
            {/* Minimal filmstrip top sprocket hairline */}
            <div
              aria-hidden="true"
              className="mb-2 flex items-center justify-between border-t border-[#F4F3EF]/10 pt-1.5"
            >
              <div className="flex items-center gap-3">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="h-[3px] w-[5px] bg-[#F4F3EF]/16"
                  />
                ))}
              </div>
              <span className="font-mono text-[8px] uppercase tracking-[0.22em] text-[#F4F3EF]/34">
                FILM ARCHIVE · {milestone.number}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
              {milestone.filmstripImages.slice(0, 3).map((img, idx) => (
                <figure key={`${milestone.id}-strip-${idx}`}>
                  <div className="aspect-[16/9] w-full overflow-hidden opacity-85 transition-opacity duration-300 hover:opacity-100">
                    <ArchivePlate image={img} filmstrip />
                  </div>
                  {img.frameCode && (
                    <figcaption className="mt-1 font-mono text-[8px] uppercase tracking-[0.18em] text-[#F4F3EF]/30">
                      {img.frameCode}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
