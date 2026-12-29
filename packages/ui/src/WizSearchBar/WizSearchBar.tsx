"use client";

import { forwardRef, useImperativeHandle, useRef, useState, type MouseEvent } from "react";
import { styled } from "@mui/material/styles";
import { SearchIcon } from "@wizdesign/icons/SearchIcon";
import { XIcon } from "@wizdesign/icons/XIcon";
import { PhotoSparkIcon } from "@wizdesign/icons/PhotoSparkIcon";
import { color as c, corner, ease, focusRing, omitProps, space, textStyle } from "../theme";
import type { PaletteToken } from "../theme";
import type { WizSearchBarProps, WizSearchBarSize } from "./WizSearchBar.types";

const SIZES = ["md", "sm"] as const;

const Root = styled("div", { shouldForwardProp: omitProps("size", "off") })<{
  size: WizSearchBarSize;
  off: boolean;
}>(({ theme, size, off }) => {
  const md = size === "md";
  const stroke = (token: PaletteToken, w: number) => `inset 0 0 0 ${w}px ${c(theme, token)}`;
  return {
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/sm"),
    width: "100%",
    minWidth: 0,
    height: md ? 40 : 32,
    padding: `0 ${space(theme, "desktop", md ? "component/lg" : "component/sm")}`,
    borderRadius: corner(theme, "xs"),
    background: c(theme, off ? "background/canvas" : "background/surface"),
    // Figma: border/strong at rest, hover and filled (3.37:1 on surface, same as WizInput).
    boxShadow: stroke(off ? "border/disabled" : "border/strong", 1),
    cursor: off ? "default" : "text",
    transition: ease(theme, "background-color", "box-shadow"),
    ...(off
      ? {}
      : {
          "@media (hover: hover)": {
            "&:hover:not(:focus-within)": { background: c(theme, "background/canvas") },
          },
          // Figma focused: a 2 px border/focus border instead of the 1 px resting one.
          "&:focus-within": { boxShadow: stroke("border/focus", 2) },
        }),
    "& .content": {
      flex: 1,
      minWidth: 0,
      display: "flex",
      alignItems: "center",
      gap: space(theme, "desktop", "component/md"),
    },
    "& .content > svg": {
      flexShrink: 0,
      color: c(theme, off ? "icon/disabled" : "icon/secondary"),
    },
    "& input": {
      ...textStyle(theme, md ? "Text/SM/Regular" : "Text/XS/Regular"),
      flex: 1,
      minWidth: 0,
      width: "100%",
      margin: 0,
      padding: 0,
      border: 0,
      outline: "none",
      background: "transparent",
      color: c(theme, off ? "text/disabled" : "text/primary"),
      textOverflow: "ellipsis",
      appearance: "none",
      "&::placeholder": {
        color: c(theme, off ? "text/disabled" : "text/placeholder"),
        opacity: 1,
      },
      "&:disabled": { WebkitTextFillColor: c(theme, "text/disabled"), opacity: 1 },
      // The bar draws its own Clear button.
      "&::-webkit-search-cancel-button, &::-webkit-search-decoration": { appearance: "none" },
    },
    "& .action": {
      ...focusRing(theme),
      flexShrink: 0,
      display: "inline-flex",
      padding: 0,
      border: 0,
      background: "none",
      cursor: "pointer",
      "&:disabled": { cursor: "default" },
      // sm Clear is 16 px; give it a 24 px target.
      "&::after": { content: '""', position: "absolute", inset: md ? 0 : -4 },
    },
    "& .clear": { color: c(theme, off ? "icon/disabled" : "icon/primary") },
    "& .image": { color: c(theme, off ? "icon/disabled" : "secondary/main") },
    "& .divider": {
      flexShrink: 0,
      width: 1,
      height: 24,
      background: c(theme, "border/hairline"),
    },
  };
});

/**
 * Figma `WizSearchBar`: the product search box. A native `<input type="search">` in a
 * `role="search"` landmark, with a Clear button while there is a query (Esc also clears) and an
 * optional "Search by image" button on md. Enter calls `onSearch`.
 */
export const WizSearchBar = forwardRef<HTMLInputElement, WizSearchBarProps>(
  function WizSearchBar(
    {
      size: sizeProp = "md",
      value: valueProp,
      defaultValue = "",
      placeholder,
      onValueChange,
      onSearch,
      onClear,
      onImageSearch,
      clearLabel = "Clear search",
      imageSearchLabel = "Search by image",
      onChange,
      onKeyDown,
      disabled = false,
      className,
      style,
      "aria-label": ariaLabel,
      ...rest
    },
    ref,
  ) {
    const size = SIZES.includes(sizeProp) ? sizeProp : "md";
    const [inner, setInner] = useState(defaultValue);
    const value = valueProp ?? inner;
    const input = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => input.current as HTMLInputElement);

    const update = (next: string) => {
      if (valueProp === undefined) setInner(next);
      onValueChange?.(next);
    };
    const clear = () => {
      update("");
      onClear?.();
      input.current?.focus();
    };
    // Clicks on the padding or the search icon focus the input.
    const focusInput = (e: MouseEvent) => {
      if (!disabled && !(e.target as Element).closest("input, button")) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    const iconSize = size === "md" ? 20 : 16;

    return (
      <Root
        role="search"
        size={size}
        off={disabled}
        className={className}
        style={style}
        onMouseDown={focusInput}
      >
        <span className="content">
          <SearchIcon size={iconSize} />
          <input
            ref={input}
            type="search"
            value={value}
            placeholder={placeholder}
            aria-label={ariaLabel ?? placeholder ?? "Search"}
            disabled={disabled}
            onChange={(e) => {
              onChange?.(e);
              update(e.target.value);
            }}
            onKeyDown={(e) => {
              onKeyDown?.(e);
              if (e.defaultPrevented) return;
              // Enter that confirms an IME composition (Japanese, Chinese…) is not a search.
              if (e.key === "Enter" && !e.nativeEvent.isComposing) onSearch?.(value);
              else if (e.key === "Escape" && value) {
                e.preventDefault();
                clear();
              }
            }}
            {...rest}
          />
        </span>
        {value ? (
          <button
            type="button"
            className="action clear"
            aria-label={clearLabel}
            disabled={disabled}
            onClick={clear}
          >
            <XIcon size={size === "md" ? 24 : 16} />
          </button>
        ) : null}
        {onImageSearch && size === "md" ? (
          <>
            <span className="divider" aria-hidden />
            <button
              type="button"
              className="action image"
              aria-label={imageSearchLabel}
              disabled={disabled}
              onClick={onImageSearch}
            >
              <PhotoSparkIcon size={24} />
            </button>
          </>
        ) : null}
      </Root>
    );
  },
);
