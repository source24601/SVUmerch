// OWNER: P2
// TODO: Fetch /api/items. Show a card per item (image, name, score).
// TODO: Clicking a card calls a function passed in from App.jsx to open that item.

import { useEffect, useState } from "react";  

export default function ItemList({ onSelectItem }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchItems() {
      try {
        const res = await fetch("/api/items");
        if (!res.ok) {
          throw new Error("Couldn't load items");
        }
        const data = await res.json();
        setItems(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchItems();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="error">Error: {error}</p>;

  return (
    <div className="item-grid">
      {items.map(item => (
        <div key={item.id} className="card" onClick={() => onSelectItem(item.id)}>
          <img src={item.image_url} alt={item.name} />
          <h3>{item.name}</h3>
          <p>Score: {item.score}</p>
        </div>
      ))}
    </div>
  );
}
