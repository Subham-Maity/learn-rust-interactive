export interface VisualProps {
  src: string;
  alt: string;
  caption?: string;
  height?: number;
}

export function Visual({ src, alt, caption, height = 420 }: VisualProps) {
  const isHtml = src.toLowerCase().endsWith('.html');

  return (
    <figure className="my-6 overflow-hidden rounded-xl border border-seam bg-slab">
      {isHtml ? (
        <iframe
          src={src}
          title={alt}
          sandbox="allow-scripts"
          loading="lazy"
          height={height}
          className="block w-full border-0 bg-anvil"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="block h-auto w-full bg-anvil"
        />
      )}
      {caption ? (
        <figcaption className="border-t border-seam bg-anvil/50 px-4 py-2.5 text-xs text-ash">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

