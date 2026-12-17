import type { CareerItem, Dictionary } from "@/content/types";
import { RichText } from "../RichText";

/** One stage of the career with everything the application says about it. */
export function CareerDetails({ item }: { item: CareerItem }) {
  return (
    <section className="j-entry">
      <h3>{item.title}</h3>
      <p className="j-meta">
        {item.period}, {item.place}
      </p>
      <p>{item.teaser}</p>
      <RichText blocks={item.details} />
      {item.chips.length ? <p className="j-meta">{item.chips.join(", ")}</p> : null}
    </section>
  );
}

/** All learning fields of the retraining with their full names. */
export function GradeTable({ t }: { t: Dictionary["credentials"] }) {
  return (
    <table className="j-grades">
      <thead>
        <tr>
          <th scope="col">{t.gradeDialog.fieldCol}</th>
          <th scope="col">{t.gradeDialog.gradeCol}</th>
        </tr>
      </thead>
      <tbody>
        {t.fields.map((field) => (
          <tr key={field.name}>
            <th scope="row">{field.name}</th>
            <td>{field.grade}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Every skill with its full name, group by group. */
export function SkillList({ t }: { t: Dictionary["skills"] }) {
  const groups = t.groups.flatMap((group) => [group, ...(group.below ? [group.below] : [])]);
  return (
    <>
      <p>{t.intro}</p>
      {groups.map(({ head, items }) => (
        <section key={head} className="j-entry">
          <h3>{head.replace("// ", "").replace(/^./, (first) => first.toUpperCase())}</h3>
          <p>{items.join(", ")}</p>
        </section>
      ))}
    </>
  );
}
