import type { Mission } from "../../libs/project";

// Use the played order, including the optional reversal of the last two bells.
export function letters(
  route: Mission[],
  memories: string[],
  recruit: boolean,
  mill: boolean,
) {
  const first = (id: string) => {
    const i = route.findIndex((m) => m.id === id);
    return !!memories[i] && memories[i] === route[i]?.decision?.choices[0].echo;
  };
  return [
    [
      "Iri",
      first("drowned-road")
        ? "I took the tin back to the infirmary. The nurse knew the initials. She showed me where Mother kept the names of the children she ferried out. Mine was last."
        : "We followed the silver prints into the foundry. Behind the door was Mother’s ferry book. On the last page she’d crossed out my fare and written “paid in songs”.",
    ],
    [
      "Vale",
      first("reservoir")
        ? "I walked Iri’s Run with the old captain. At every lantern he stopped and read another name aloud."
        : "The captain came to supper again. This time he left his badge outside and brought the patrol ledger. We spent all night matching names.",
    ],
    [
      "Bram",
      first("foundry")
        ? "The apprentices gave up their beds for a week. When they came back, my boy had carved every one of their names into the bedposts."
        : "My boy pulled the whistle cord today. Vale taught him the old shift call. We’ll sound it once a year for the watch.",
    ],
    [
      "Nell",
      first("tideglass")
        ? "We took down the watch mirrors and turned them toward the river. You can see the sandbanks all the way to the bend."
        : "The skiff came back for the empty tonic bottles. I asked the pilot how much we owed. “Two seats,” she said. “For whoever needs them next.”",
    ],
    ...(route.some((m) => m.id === "last-engine")
      ? [
          [
            "Tess",
            first("salt-archive")
              ? "Her name is Anet. The woman we put on the skiff came back today with my coat, mended at both elbows. She put a pocket inside for the next book."
              : "I found Anet’s name in the register. It was the first one she wrote after joining the guild. Today she copied it into a new book, slowly, in her own hand.",
          ],
          [
            "The captain",
            first("last-engine")
              ? "My daughter heard me through the speaking tubes. She asked why I kept calling out the names of strangers. We’ve started with one name a day."
              : "My daughter took the night watch at the infirmary. When the lamps dimmed, she showed me how to trim a wick. She remembered teaching me that, once.",
          ],
        ]
      : []),
    [
      "Ren",
      (mill
        ? "We took the second loaf to the families still sleeping above the quay. Tomorrow the mill pays for the next casting."
        : "Seventeen families slept at home last night. This morning they arrived with hand mills. There’ll be bread while we rebuild the wheel.") +
        (recruit
          ? " Iri signed the work order beside me."
          : " I sent a copy downriver, care of the best guide I ever hired."),
    ],
  ];
}
