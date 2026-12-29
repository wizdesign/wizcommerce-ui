import type { HTMLAttributes, MouseEvent } from "react";

export interface WizAddressCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /**
   * Figma `Type`. contact: role, email and phone. address: a postal address and phone.
   * Default contact.
   */
  type?: "contact" | "address";
  /**
   * Figma `Contact title` / `Address title`, shown above the card as a heading: "Customer
   * details", "Billing address". Sentence case. Leave it out (Figma `Show title` off) when the
   * page already has a heading for this block, and pass `aria-label` instead.
   */
  title?: string;
  /** Heading level of the title. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Figma `Name`: the person or company as they write it. No honorifics. */
  name: string;
  /** Figma `Role` (contact): job title. */
  role?: string;
  /** Figma `Email` (contact). Shown as a `mailto:` link unless `links` is false. */
  email?: string;
  /**
   * Figma `Address` (address): one part per line, separated by line breaks: company, street,
   * city, state and PIN.
   */
  address?: string;
  /** Figma `Phone`, with country code: "+91 98765 43210". A `tel:` link unless `links` is false. */
  phone?: string;
  /** Email and phone as `mailto:` / `tel:` links. Default true. */
  links?: boolean;
  /** Figma `Show edit`: adds the edit button, which opens the edit form for this card. */
  onEdit?: (event: MouseEvent<HTMLButtonElement>) => void;
  /**
   * Accessible name of the edit button. Default "Edit {title}" ("Edit billing address"), or
   * "Edit {name}" without a title.
   */
  editLabel?: string;
}
