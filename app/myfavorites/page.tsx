import PropertyList from "../components/properties/PropertyList";
import { getUserId } from "../lib/actions";

const MyFavoritesPage = async () => {
  const userId = await getUserId();
  if (!userId) {
    return (
      <main className="workspace max-w-[1500px] mx-auto px-6 py-12">
        <p>You need to be authenticated...</p>
      </main>
    );
  }
  return (
    <main className="workspace wrap pb-12">
      <h1 className="my-6 mb-6 text-2xl">My favorites</h1>
      <div className="stay-grid">
        <PropertyList favorites={true} />
      </div>
    </main>
  );
};
export default MyFavoritesPage;
