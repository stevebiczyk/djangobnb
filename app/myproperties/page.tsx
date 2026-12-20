import { getUserId } from "../lib/actions";
import Hosting from "./Hosting";

export default async function MyProperties() {
  return await getUserId() ? <Hosting /> : <p>Please log in to view your properties.</p>;
}
