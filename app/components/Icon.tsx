const lines = {
  explore: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16 8l-2.5 5.5L8 16l2.5-5.5Z",
  heart: "M12 21S2 15 2 8.5a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3C22 15 12 21 12 21Z",
  trips: "M3 8q0-2 2-2h14q2 0 2 2v11q0 2-2 2H5q-2 0-2-2ZM9 6V3h6v3M7 6v15m10-15v15",
  mail: "M3 4h18v14H9l-6 4ZM7 9h10M7 13h6",
  pin: "M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  date: "M3 7q0-2 2-2h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2ZM7 3v4m10-4v4M3 10h18",
  people: "M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 21a8 7 0 0 1 16 0m-1-17q6 4 0 8m1 3q4 1 4 6",
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l6 6",
  all: "M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z",
  beach: "M2 10Q7-3 22 15ZM8 11q6-11 8 2m-4 0-2 8m-7 0h17",
  villas: "M2 21h20M4 21V5l10-3v19M14 9h6v12M8 8h2m-2 4h2m-2 4h2",
  cabins: "M2 21 12 3l10 18ZM9 21v-6h6v6M8 10h8",
  tiny_homes: "M2 11 12 3l10 8m-18-1v10h16V10M9 20v-7h6v7",
  filter: "M3 7h4m6 0h8M3 17h8m6 0h4M13 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm4 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  sort: "M7 20V4L3 8m14-4v16l4-4",
};

export default function Icon({name}: {name: keyof typeof lines}) {
  return <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d={lines[name]} />
  </svg>;
}
