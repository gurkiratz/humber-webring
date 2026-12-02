// Humber Webring icon as a React component. Pass any CSS colour.
// Usage: <WebringIcon color="tomato" size={24} />
export default function WebringIcon({ color = "currentColor", size = 24, ...props }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="Humber Webring" {...props}>
      <path fill={color} fillRule="evenodd" d="M8 60 C8 40 10 22 24 12 C34 5 46 6 54 14 C60 20 62 28 60 36 C59 41 57 44 55 46 C55 40 53 35 49 33 L41 35 C39 40 39 44 42 50 L46 60 Z M35 18 L47 21 C45 25 40 26 36 24 Z" />
    </svg>
  );
}
