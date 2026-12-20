export function money(value: string | number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(Number(value));
}

export type Trip = {
  id: string;
  reviewed: boolean;
  status: "current" | "upcoming" | "past" | "cancelled" | "review";
  property: { published: boolean; id: string; title: string; image_url: string };
  start_date: string;
  end_date: string;
  stay_timezone: string;
  number_of_nights: number;
  guests: number;
  nightly_rate: string | null;
  fee: string | null;
  total_price: string | null;
  currency: string;
};
