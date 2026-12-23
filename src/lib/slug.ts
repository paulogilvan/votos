export const SLUG_MIN_LENGTH = 3;
export const SLUG_MAX_LENGTH = 100;
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Slugs que colidem com rotas da aplicação ou são reservados para uso futuro
 * (ex.: páginas de marketing). Nenhum projeto pode utilizá-los.
 */
export const RESERVED_SLUGS: ReadonlySet<string> = new Set([
  "_next",
  "about",
  "admin",
  "api",
  "app",
  "assets",
  "blog",
  "dashboard",
  "docs",
  "favicon.ico",
  "help",
  "login",
  "logout",
  "media",
  "pricing",
  "privacy",
  "profile",
  "public",
  "register",
  "robots.txt",
  "signup",
  "site",
  "sitemap.xml",
  "static",
  "support",
  "terms",
  "www",
]);

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.has(slug);
}

/** Converte um texto livre em slug: "Meu Projeto Á!" → "meu-projeto-a". */
export function slugify(input: string, maxLength = SLUG_MAX_LENGTH): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}

/** Gera um sufixo numérico de 4 dígitos, ex.: "projeto-4821". */
export function withRandomSuffix(base: string): string {
  const suffix = Math.floor(1000 + Math.random() * 9000).toString();
  const head = base.slice(0, SLUG_MAX_LENGTH - suffix.length - 1);
  return head ? `${head}-${suffix}` : `projeto-${suffix}`;
}
