import Image from "next/image";
import "./country-badge.css";

type Props = {
  country: string;
  image: string;
  /** Label background, such as "var(--sr-vivid-pink)". The text is white. */
  color: string;
  /** Label rotation in degrees. */
  tilt?: number;
  className?: string;
};

/** Round photo with a tilted country label across its bottom edge. */
export function CountryBadge({ country, image, color, tilt = -3, className = "" }: Props) {
  return (
    <figure className={`cbadge ${className}`}>
      <div className="cbadge-photo">
        <Image src={image} alt={`Omelora in ${country}`} fill sizes="(max-width: 900px) 40vw, 260px" style={{ objectFit: "cover" }} />
      </div>
      {/* Hidden from screen readers: the photo's description already names the place. */}
      <figcaption aria-hidden className="cbadge-label" style={{ "--label": color, transform: `translateX(-50%) rotate(${tilt}deg)` } as React.CSSProperties}>
        {country}
      </figcaption>
    </figure>
  );
}
