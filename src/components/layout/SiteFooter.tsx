import Link from "next/link";
import { MessageCircle, Music2, Mail, Heart } from "lucide-react";

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-appy-cyan-digital/10 bg-appy-blue-deep text-appy-white-tech">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          
          {/* Marca */}
          <div className="md:col-span-2">
            <h3 className="text-2xl font-extrabold tracking-tight text-white">
              APPY<span className="text-appy-cyan-digital">GO</span>
            </h3>
            <p className="mt-2 text-sm font-medium text-appy-cyan-digital">
              Todo el Streaming y digital. A un Clic.
            </p>
            <p className="mt-3 text-sm text-appy-white-tech/70">
              Encuentra tus plataformas favoritas de streaming, IA, juegos, educación y herramientas digitales en un solo lugar.
            </p>
            <p className="mt-4 text-xs text-appy-white-tech/50">
              Una marca de <span className="font-semibold text-appy-cyan-digital">AppyEmpresa S.A.S.</span>
            </p>
          </div>

          {/* Enlaces rápidos */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-appy-cyan-digital">
              Categorías
            </h4>
            <ul className="mt-4 space-y-2 text-sm text-appy-white-tech/70">
              <li><Link href="/catalogo?cat=streaming" className="transition hover:text-appy-cyan-digital">🎬 APPYGO PLAY</Link></li>
              <li><Link href="/catalogo?cat=musica" className="transition hover:text-appy-cyan-digital">🎵 APPYGO MUSIC</Link></li>
              <li><Link href="/catalogo?cat=gaming" className="transition hover:text-appy-cyan-digital">🎮 APPYGO GAMING</Link></li>
              <li><Link href="/catalogo?cat=ia" className="transition hover:text-appy-cyan-digital">🤖 APPYGO AI</Link></li>
              <li><Link href="/catalogo" className="transition hover:text-appy-cyan-digital">Ver todo →</Link></li>
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-appy-cyan-digital">
              Contáctanos
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-appy-white-tech/70">
              <li>
                <a 
                  href="https://wa.me/573147662813?text=¡Hola%20APPYGO!%20👋%20Quiero%20saber%20más%20sobre%20sus%20servicios%20digitales.%20¿Podrían%20ayudarme?%20🚀"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 transition hover:text-appy-cyan-digital"
                >
                  <MessageCircle className="h-4 w-4 text-appy-cyan-digital" />
                  +57 302 464 5298
                </a>
              </li>
              <li>
                <a 
                  href="https://instagram.com/forja.col"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 transition hover:text-appy-cyan-digital"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-appy-cyan-digital">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  @forja.col
                </a>
              </li>
              <li>
                <a 
                  href="https://tiktok.com/@forja.col"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 transition hover:text-appy-cyan-digital"
                >
                  <Music2 className="h-4 w-4 text-appy-cyan-digital" />
                  @forja.col
                </a>
              </li>
              <li>
                <a 
                  href="mailto:hola@forja.com"
                  className="flex items-center gap-2 transition hover:text-appy-cyan-digital"
                >
                  <Mail className="h-4 w-4 text-appy-cyan-digital" />
                  hola@forja.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-appy-cyan-digital/10 pt-6 text-center text-xs text-appy-white-tech/50">
          <p>
            © {currentYear} APPYGO. Todos los derechos reservados. Hecho con{" "}
            <Heart className="inline h-3 w-3 text-appy-cyan-digital" /> en Colombia.
          </p>
        </div>
      </div>
    </footer>
  );
}
