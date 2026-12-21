import type { WizIconComponent } from "@wizdesign/icons";

/**
 * Figma Export's file-type pictures (16 px images on a 32 px tile), from design-data/assets,
 * shaped as an icon component so WizMenuItem draws them at icon size. Stories only.
 */
export const fileIcon = (name: "csv" | "pdf" | "png") =>
  function FileIcon({ size = 16, className }: { size?: number; className?: string }) {
    return (
      <img
        src={`/figma-assets/file-${name}.png`}
        alt=""
        width={size}
        height={size}
        className={className}
      />
    );
  } as unknown as WizIconComponent;
