import { expect, it } from "vitest";
import { Pace } from "./pace";

const drive = (pace: Pace, times: number[], rounds: number) => {
  for (let round = 0; round < rounds; round += 1) times.forEach((time) => pace.note(time));
};

it("keeps the full size while the pictures come in time", () => {
  const pace = new Pace();
  drive(pace, [16.7, 18, 16.7], 500);
  expect(pace.share).toBe(1);
});

it("forgives single late pictures", () => {
  const pace = new Pace();
  drive(pace, [120, ...Array<number>(30).fill(17)], 50);
  expect(pace.share).toBe(1);
});

it("paints smaller when many pictures are late, but never below the last step", () => {
  const pace = new Pace();
  drive(pace, [40], 8);
  expect(pace.share).toBe(0.86);
  drive(pace, [40], 500);
  expect(pace.share).toBe(0.75);
});
