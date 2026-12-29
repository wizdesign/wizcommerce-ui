"use client";

import {
  forwardRef,
  useCallback,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { styled } from "@mui/material/styles";
import { space } from "../theme";
import { WizTreeNode } from "../WizTreeNode";
import type { WizFilterTreeItem, WizFilterTreeProps } from "./WizFilterTree.types";

const Box = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: space(theme, "desktop", "component/md"),
  width: "100%",
  boxSizing: "border-box",
  padding: space(theme, "desktop", "component/lg"),
}));

interface Node {
  item: WizFilterTreeItem;
  depth: number;
  parent?: string;
  /** Disabled itself or under a disabled parent. */
  disabled: boolean;
  /** Ids of the rows without children under this one (itself when it has none). */
  leaves: string[];
  /** The same, without disabled rows or rows under a disabled parent: what ticking it changes. */
  tickable: string[];
  posinset: number;
  setsize: number;
}

/** A row's sub-categories; anything that isn't a non-empty list (e.g. from API data) counts as none. */
const kids = (item: WizFilterTreeItem) =>
  Array.isArray(item.children) && item.children.length ? item.children : undefined;

/** Flattens the tree into id → node, in tree order. */
function index(items: WizFilterTreeItem[]) {
  const nodes = new Map<string, Node>();
  const walk = (list: WizFilterTreeItem[], depth: number, parent?: string, off = false) => {
    const all: string[] = [];
    const on: string[] = [];
    list.forEach((item, i) => {
      const disabled = off || Boolean(item.disabled);
      const node: Node = {
        item,
        depth,
        parent,
        disabled,
        leaves: [],
        tickable: [],
        posinset: i + 1,
        setsize: list.length,
      };
      nodes.set(item.id, node);
      const children = kids(item);
      if (children) {
        const sub = walk(children, depth + 1, item.id, disabled);
        node.leaves = sub.all;
        node.tickable = sub.on;
        // A parent with nothing it could tick (every leaf disabled) is disabled too.
        if (!sub.on.length) node.disabled = true;
      } else {
        node.leaves = [item.id];
        node.tickable = disabled ? [] : [item.id];
      }
      all.push(...node.leaves);
      on.push(...node.tickable);
    });
    return { all, on };
  };
  walk(items, 0);
  return nodes;
}

/** Controlled when `value` is set, otherwise kept here. */
function useList(
  value: string[] | undefined,
  initial: () => string[],
  onChange?: (v: string[]) => void,
) {
  const [own, setOwn] = useState(initial);
  const list = value ?? own;
  const set = useCallback(
    (next: string[]) => {
      if (value === undefined) setOwn(next);
      onChange?.(next);
    },
    [value, onChange],
  );
  return [list, set] as const;
}

/** Default spoken count: "1 product", "12 products". */
const productCount = (count: number) =>
  `${count.toLocaleString()} product${count === 1 ? "" : "s"}`;

const countText = (count: WizFilterTreeItem["count"]) =>
  typeof count === "number" ? `(${count.toLocaleString()})` : count;

/**
 * Figma `WizFilterTree`: the category tree inside one filter of the filter side panel. Each row is
 * a WizTreeNode (toggle, checkbox, label, count). Pass the categories as `items`; the tree works
 * out each parent's tick from its leaves (all → ticked, some → the dash) and ticking a parent ticks
 * or clears every leaf under it.
 *
 * It is one tab stop (role="tree", named by `label`): Up and Down move between rows, Right opens a
 * branch or moves into it, Left closes it or moves to the parent, Home and End jump to the ends,
 * and Space or a click on the name ticks.
 */
export const WizFilterTree = forwardRef<HTMLDivElement, WizFilterTreeProps>(
  function WizFilterTree(
    {
      label,
      items,
      checked: checkedProp,
      defaultChecked,
      onCheckedChange,
      expanded: expandedProp,
      defaultExpanded,
      onExpandedChange,
      showCount = true,
      countLabel = productCount,
      ...rest
    },
    ref,
  ) {
    const nodes = useMemo(() => index(items), [items]);
    const [checked, setChecked] = useList(
      checkedProp,
      () => defaultChecked ?? [],
      onCheckedChange,
    );
    const [expanded, setExpanded] = useList(
      expandedProp,
      () => {
        if (defaultExpanded) return defaultExpanded;
        // Open every branch that holds a ticked leaf, so the choice stays visible.
        const open = new Set<string>();
        for (const id of checkedProp ?? defaultChecked ?? []) {
          for (let p = nodes.get(id)?.parent; p; p = nodes.get(p)?.parent) open.add(p);
        }
        return [...open];
      },
      onExpandedChange,
    );
    const on = useMemo(() => new Set(checked), [checked]);
    const open = useMemo(() => new Set(expanded), [expanded]);

    // The rows on screen, in order: a row's children show only while it is open.
    const visible = useMemo(() => {
      const out: string[] = [];
      const walk = (list: WizFilterTreeItem[]) => {
        for (const item of list) {
          out.push(item.id);
          const children = kids(item);
          if (children && open.has(item.id)) walk(children);
        }
      };
      walk(items);
      return out;
    }, [items, open]);

    // One tab stop: the last row that had focus, or its nearest open parent, or the first row.
    const [active, setActive] = useState<string>();
    let current = active;
    while (current && !visible.includes(current)) current = nodes.get(current)?.parent;
    current ??= visible[0];

    const rows = useRef(new Map<string, HTMLDivElement>());
    const focus = (id: string | undefined) => {
      if (!id) return;
      setActive(id);
      rows.current.get(id)?.focus();
    };

    const state = (node: Node): boolean | "mixed" => {
      const n = node.leaves.filter((id) => on.has(id)).length;
      return n === 0 ? false : n === node.leaves.length ? true : "mixed";
    };
    const tick = (node: Node) => {
      const all = node.tickable.length > 0 && node.tickable.every((id) => on.has(id));
      const next = new Set(on);
      for (const id of node.tickable) {
        if (all) next.delete(id);
        else next.add(id);
      }
      setChecked([...next]);
    };
    const toggle = (id: string, to: boolean) =>
      setExpanded(to ? [...expanded, id] : expanded.filter((e) => e !== id));

    const keys = (node: Node) => (e: KeyboardEvent<HTMLDivElement>) => {
      const i = visible.indexOf(node.item.id);
      const branch = Boolean(kids(node.item));
      let to: string | undefined;
      if (e.key === "ArrowDown") to = visible[i + 1];
      else if (e.key === "ArrowUp") to = visible[i - 1];
      else if (e.key === "Home") to = visible[0];
      else if (e.key === "End") to = visible[visible.length - 1];
      else if (e.key === "ArrowRight" && branch && open.has(node.item.id))
        to = kids(node.item)?.[0]?.id;
      else if (e.key === "ArrowLeft" && !(branch && open.has(node.item.id))) to = node.parent;
      else return; // Right / Left that open or close, and Space, belong to WizTreeNode.
      e.preventDefault();
      focus(to);
    };

    // A click on the name or count ticks the row, like a checkbox label.
    const click = (node: Node) => (e: MouseEvent<HTMLDivElement>) => {
      if (node.disabled || (e.target as Element).closest(".toggle, .check")) return;
      tick(node);
    };

    return (
      <Box ref={ref} role="tree" aria-label={label} {...rest}>
        {visible.map((id) => {
          const node = nodes.get(id) as Node;
          const { item } = node;
          const branch = Boolean(kids(item));
          const count = countText(item.count);
          return (
            <WizTreeNode
              key={id}
              ref={(el) => {
                if (el) rows.current.set(id, el);
                else rows.current.delete(id);
              }}
              label={item.label}
              count={count}
              showCount={showCount && count !== undefined}
              depth={Math.min(2, node.depth) as 0 | 1 | 2}
              aria-level={node.depth + 1}
              aria-setsize={node.setsize}
              aria-posinset={node.posinset}
              aria-label={
                showCount && typeof item.count === "number"
                  ? `${item.label}, ${countLabel(item.count)}`
                  : undefined
              }
              hasChildren={branch}
              expanded={open.has(id)}
              onToggle={(to) => toggle(id, to)}
              checked={state(node)}
              onCheckedChange={() => tick(node)}
              disabled={node.disabled}
              tabIndex={id === current ? 0 : -1}
              onFocus={() => setActive(id)}
              onKeyDown={keys(node)}
              onClick={click(node)}
            />
          );
        })}
      </Box>
    );
  },
);
