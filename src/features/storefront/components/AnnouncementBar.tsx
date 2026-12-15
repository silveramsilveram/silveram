import { ANNOUNCEMENT_ITEMS } from '../data/content';

/**
 * One still line of facts above the header. On the home page it overlays the hero; elsewhere it is a normal
 * burgundy strip. Phones show the first fact only, so it never wraps or scrolls.
 */
export default function AnnouncementBar({ overlay = false }: { overlay?: boolean }) {
  return (
    <aside
      aria-label="Store information"
      className={`scene scene-deep ${overlay ? 'absolute inset-x-0 top-0 z-30 bg-transparent' : ''}`}
    >
      <ul className="page-container-wide flex h-10 items-center justify-center gap-x-10 text-sm lg:gap-x-16">
        {ANNOUNCEMENT_ITEMS.map((item, index) => (
          <li key={item} className={index > 0 ? 'hidden md:block' : ''}>
            {item}
          </li>
        ))}
      </ul>
    </aside>
  );
}
