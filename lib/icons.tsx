import { HTMLAttributes } from "react";

const iconProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  viewBox: "0 0 24 24",
};

type IconProps = HTMLAttributes<SVGElement>;

export function Sun(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
    </svg>
  );
}

export function Glass(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <path d="M7 3h10v3a5 5 0 0 1-4 4.9V18h3v3H8v-3h3v-7.1A5 5 0 0 1 7 6V3Z" />
    </svg>
  );
}

export function Leaf(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <path d="M19 3c-7.5 0-13 4.6-13 11 0 4.1 2.8 7 6.7 7 6.5 0 8.3-6.7 8.3-12.2V3h-2Z" />
      <path d="M8 16c2.3-2.3 5-4 8-5.2" />
    </svg>
  );
}

export function Berry(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z" />
      <path d="M8 5c.8 1 2.1 1.5 4 1.5S15.2 6 16 5M12 7V3" />
    </svg>
  );
}

export function Map(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </svg>
  );
}

export function Sparkles(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <path d="m12 3 1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7L12 3ZM5 16l.8 2.2L8 19l-2.2.8L5 22l-.8-2.2L2 19l2.2-.8L5 16Zm14-1 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
    </svg>
  );
}

export function Fork(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <path d="M6 3v7M9 3v7M6 7h3M7.5 10v11M16 3a3 3 0 0 1 3 3v14M16 3v8h3" />
    </svg>
  );
}

export function Star(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.2l-5.6 3 1-6.2L3 9.6l6.2-.9L12 3Z" />
    </svg>
  );
}

export function Bolt(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <path d="M13 2 5 14h5l-1 8 8-12h-5l1-8Z" />
    </svg>
  );
}

export function Flame(props: IconProps) {
  return (
    <svg {...iconProps} {...props}>
      <path d="M12 3c2 2.7 3.6 4.5 3.6 7.3A3.6 3.6 0 0 1 12 14a3.6 3.6 0 0 1-3.6-3.7C8.4 7.5 10 5.7 12 3Z" />
      <path d="M12 14c3 1.5 5 4 5 6.4A5 5 0 0 1 12 25a5 5 0 0 1-5-4.6C7 18 9 15.5 12 14Z" transform="translate(0 -2)" />
    </svg>
  );
}
