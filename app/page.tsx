import PropertyList from "./components/properties/PropertyList";

export default function Home() {
  return (
    <main className="wrap pb-12">

      <div className="stay-grid">
        <PropertyList browse />
      </div>
    </main>
  );
}
