import type { Sign as SignSpec } from "@/features/map/markers/registry";

/** Segnale (forma + pittogramma) dallo sprite inline `pittogrammi.svg`. Decorativo: il nome è nel testo vicino. */
export function Sign({
  sign,
  size = 32,
  className = "sign",
}: {
  sign: SignSpec;
  size?: number;
  className?: string;
}) {
  const dark = sign.container === "c-obstacle";
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <use href={`#${sign.container}`} />
      {sign.pictogram && (
        <svg
          x={sign.container === "c-obstacle" ? 13 : 10}
          y={sign.container === "c-obstacle" ? 18 : 10}
          width={sign.container === "c-obstacle" ? 22 : 28}
          height={sign.container === "c-obstacle" ? 22 : 28}
          viewBox="0 0 24 24"
          style={{ color: dark ? "var(--sign-obstacle-pictogram)" : "var(--sign-pictogram)" }}
        >
          <use href={`#${sign.pictogram}`} />
        </svg>
      )}
    </svg>
  );
}

export function Pict({ id, size = 18 }: { id: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <use href={`#${id}`} />
    </svg>
  );
}
