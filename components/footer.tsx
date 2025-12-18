import Link from "next/link";
import { Facebook, Instagram, Linkedin, Youtube } from "lucide-react";
import { NewsletterSection } from "./newsletter-section";

export default function Footer() {
  return (
    <footer className="relative bg-linear-to-r from-pink-500 via-purple-500 to-blue-500 text-white py-12 md:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-24 justify-between items-center">
          <div className="grid md:grid-cols-2 gap-y-2 md:gap-y-4 gap-8 md:gap-24 mb-10">
            <div>
              <h3 className="text-2xl md:text-3xl font-black mb-4">Contact</h3>
              <p className="text-white/90 text-base md:text-lg">
                <a
                  href="mailto:cultureleintroweek@rocva.nl"
                  className="hover:underline font-medium"
                >
                  cultureleintroweek@rocva.nl
                </a>
              </p>
            </div>
            <div>
              <h3 className="text-2xl md:text-3xl font-black mb-4">Links</h3>
              <ul className="space-y-1 justify-between text-white/90 text-base md:text-lg">
                <li>
                  <Link href="/bronnen" className="hover:underline">
                    Bronnen & Video's
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:underline">
                    Cultuurcoördinatoren
                  </Link>
                </li>
                <li>
                  <Link href="/programma" className="hover:underline">
                    Programma
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-2xl md:text-3xl font-black mb-4">
                Deadlines
              </h3>
              <ul className="space-y-1 text-white/90 text-base md:text-lg">
                <li>1 maart 2026: Instellingen</li>
                <li>1 maart 2026: Docenten</li>
                <li>1 juni 2026: Programma</li>
              </ul>
            </div>
            <div>
              <h3 className="text-2xl md:text-3xl font-black mb-4">Socials</h3>
              <div className="flex space-x-2 flex-row">
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://nl.linkedin.com/company/roc-van-amsterdam-flevoland"
                  className="hover:scale-105"
                  aria-label="LinkedIn"
                >
                  <Linkedin />
                </a>
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://www.facebook.com/rocvanamsterdam"
                  className="hover:scale-105"
                  aria-label="Facebook"
                >
                  <Facebook />
                </a>
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://www.instagram.com/rocvanamsterdam"
                  className="hover:scale-105"
                  aria-label="Instagram"
                >
                  <Instagram />
                </a>
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://youtube.com/@rocvamsterdam"
                  className="hover:scale-105"
                  aria-label="Youtube"
                >
                  <Youtube />
                </a>
              </div>
            </div>
          </div>
          {/* Newsletter Section */}
          <NewsletterSection />
        </div>
        <div className="border-t border-white/20 pt-8 text-center">
          <p className="text-white/80 text-base md:text-lg">
            © 2026 Culturele INTROWEEK MBO Amsterdam
          </p>
        </div>
      </div>
    </footer>
  );
}
