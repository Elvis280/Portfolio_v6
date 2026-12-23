"use client";

import ContactWithGlobe from "@/components/ui/contact-with-globe";

/**
 * On desktop, Contact seamlessly shares the locked #F4F3EF white stage at the
 * end of JourneySection (zero jump, same globe gliding center -> right).
 * On mobile/tablet, renders the dedicated responsive ContactWithGlobe section.
 */
export function ContactSection() {
  return (
    <div id="contact" className="lg:hidden">
      <ContactWithGlobe />
    </div>
  );
}
