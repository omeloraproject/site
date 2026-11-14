import Image from "next/image";
import "./country-badge.css";

type Props = {
  country: string;
  image: string;
  /** Label background, e.g. "var(--pink)" or "#f82c4e". */
  color: string;
  /** Label text color. Defaults to white. */
  textColor?: string;
  /** Label rotation in degrees. */
  tilt?: number;
  className?: string;
};

/** Round photo with a tilted country label across its bottom edge. */
export function CountryBadge({ country, image, color, textColor = "#ffffff", tilt = -3, className = "" }: Props) {
  return (
    <figure className={`cbadge ${className}`}>
      <div className="cbadge-photo">
        <Image src={image} alt={`Omelora in ${country}`} fill sizes="(max-width: 900px) 40vw, 260px" style={{ objectFit: "cover" }} />
      </div>
      <figcaption className="cbadge-label" style={{ background: color, color: textColor, transform: `translateX(-50%) rotate(${tilt}deg)` }}>
        {country}
      </figcaption>
    </figure>
  );
}
