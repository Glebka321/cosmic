"use client";

import { useRef, useState } from "react";

export type WheelOption = {
  label: string;
  value: string;
};

type WheelColumnProps = {
  ariaLabel: string;
  className?: string;
  loop?: boolean;
  onChange: (value: string) => void;
  options: WheelOption[];
  value: string;
};

const VISIBLE_OFFSETS = [-3, -2, -1, 0, 1, 2, 3];
const DRAG_ROW_DISTANCE = 34;

export function WheelColumn({
  ariaLabel,
  className,
  loop = true,
  onChange,
  options,
  value
}: WheelColumnProps) {
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );
  const [isDragging, setIsDragging] = useState(false);
  const dragY = useRef(0);

  function step(delta: number) {
    const nextIndex = getNextIndex(selectedIndex, delta, options.length, loop);
    const nextOption = options[nextIndex];

    if (nextOption && nextOption.value !== value) {
      onChange(nextOption.value);
    }
  }

  return (
    <div
      aria-label={ariaLabel}
      aria-activedescendant={`${ariaLabel}-${value}`}
      className={["wheelColumn", className].filter(Boolean).join(" ")}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          step(1);
        }

        if (event.key === "ArrowUp") {
          event.preventDefault();
          step(-1);
        }
      }}
      onPointerDown={(event) => {
        setIsDragging(true);
        dragY.current = event.clientY;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!isDragging) {
          return;
        }

        const distance = event.clientY - dragY.current;

        if (Math.abs(distance) >= DRAG_ROW_DISTANCE) {
          step(distance > 0 ? -1 : 1);
          dragY.current = event.clientY;
        }
      }}
      onPointerUp={() => setIsDragging(false)}
      onWheel={(event) => {
        event.preventDefault();
        step(event.deltaY > 0 ? 1 : -1);
      }}
      role="listbox"
      tabIndex={0}
    >
      {VISIBLE_OFFSETS.map((offset) => {
        const option = getVisibleOption(options, selectedIndex, offset, loop);

        if (!option) {
          return <div aria-hidden="true" className="wheelOption wheelOptionEmpty" key={offset} />;
        }

        return (
          <button
            aria-selected={offset === 0}
            className={`wheelOption ${getOffsetClass(offset)}`}
            id={`${ariaLabel}-${option.value}`}
            key={`${option.value}-${offset}`}
            onClick={() => onChange(option.value)}
            role="option"
            tabIndex={-1}
            type="button"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function getVisibleOption(
  options: WheelOption[],
  selectedIndex: number,
  offset: number,
  loop: boolean
) {
  const nextIndex = selectedIndex + offset;

  if (loop) {
    return options[wrapIndex(nextIndex, options.length)];
  }

  return options[nextIndex];
}

function getNextIndex(index: number, delta: number, length: number, loop: boolean) {
  if (loop) {
    return wrapIndex(index + delta, length);
  }

  return Math.min(length - 1, Math.max(0, index + delta));
}

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}

function getOffsetClass(offset: number) {
  const distance = Math.abs(offset);

  if (distance === 0) {
    return "wheelOptionSelected";
  }

  if (distance === 1) {
    return "wheelOptionNear";
  }

  if (distance === 2) {
    return "wheelOptionFar";
  }

  return "wheelOptionEdge";
}
