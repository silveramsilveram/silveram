import { CreditCardIcon, MoneyIcon, StorefrontIcon, UserIcon } from '@/shared/ui/icons';
import { ASSURANCES } from '../data/content';

const ICONS: Record<string, typeof MoneyIcon> = { cod: MoneyIcon, online: CreditCardIcon, guest: UserIcon, shop: StorefrontIcon };

/** How ordering works, in four facts. The strip closes the first screen. */
export default function Assurances() {
  return (
    <div className="page-container-wide">
      <div className="assurances">
        <ul aria-label="How ordering works">
          {ASSURANCES.map(({ id, title, text }) => {
            const Icon = ICONS[id];
            return (
              <li key={id}>
                <Icon size={24} weight="light" />
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="scene-body text-[0.9375rem] leading-snug">{text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
