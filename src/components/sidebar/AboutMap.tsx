interface AboutMapProps {
  description: string;
  /** More about the open map, a paragraph each. */
  details?: readonly string[];
  links: readonly { href: string; label: string }[];
}

/**
 * What the site is, with links to the pages of the maps. Search engines read the page as it is once the app
 * has started, so they find those pages here.
 */
export function AboutMap({ description, details = [], links }: AboutMapProps) {
  return (
    <section className="about-map">
      <p>{description}</p>
      {details.map((detail) => (
        <p key={detail}>{detail}</p>
      ))}
      <ul>
        {links.map(({ href, label }) => (
          <li key={href}>
            <a href={href}>{label}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
