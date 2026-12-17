"use client";

import { useState, type CSSProperties } from "react";
import { LiquidButton } from "./Liquid";

/** Puts a state on the scene around a control, for the styles and for the pixel background. */
function setScene(from: Element, state: string) {
  const scene = from.closest<HTMLElement>("[data-q], [data-track]");
  if (!scene) return;
  scene.dataset.state = state;
  scene.dispatchEvent(new Event("journeystate", { bubbles: true }));
}

/** Button with two positions, such as the approval of the agents or the blinds of the studio. */
export function SceneSwitch({
  off,
  on,
  state,
}: {
  off: string;
  on: string;
  /** Name of the state while the switch is on. */
  state: string;
}) {
  const [active, setActive] = useState(false);
  return (
    <LiquidButton
      aria-pressed={active}
      onClick={(event) => {
        setActive(!active);
        setScene(event.currentTarget, active ? "" : state);
      }}
    >
      {active ? on : off}
    </LiquidButton>
  );
}

const COLOURS = ["#bf4f38", "#1f6a68", "#dfa52f", "#f1ece2", "#4f3f7c"];

export function ColourPicker({
  label,
  names,
  sample,
}: {
  label: string;
  names: string[];
  sample: string;
}) {
  const [chosen, setChosen] = useState(0);
  const dark = chosen === 2 || chosen === 3;
  return (
    <div className="j-colours">
      <div
        className="j-case"
        aria-hidden="true"
        style={{ "--case": COLOURS[chosen], color: dark ? "#1e2530" : "#fff" } as CSSProperties}
      >
        <i />
        <span>{sample}</span>
      </div>
      <fieldset>
        <legend>{label}</legend>
        {names.map((name, index) => (
          <label key={name} style={{ "--case": COLOURS[index] } as CSSProperties}>
            <input
              type="radio"
              name="case-colour"
              checked={chosen === index}
              onChange={() => setChosen(index)}
            />
            <span className="sr-only">{name}</span>
          </label>
        ))}
        <output>{names[chosen]}</output>
      </fieldset>
    </div>
  );
}

/** Lights only the windows of one layer of the stack. */
export function LayerSwitch({
  label,
  all,
  layers,
}: {
  label: string;
  all: string;
  layers: { id: string; name: string }[];
}) {
  const [chosen, setChosen] = useState("");
  return (
    <div className="j-layers" role="group" aria-label={label}>
      {[{ id: "", name: all }, ...layers].map(({ id, name }) => (
        <button
          key={id || "all"}
          type="button"
          aria-pressed={chosen === id}
          onClick={(event) => {
            setChosen(id);
            setScene(event.currentTarget, id);
          }}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
