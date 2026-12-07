// OWNER: P3
import { useEffect, useState } from "react";

function ItemDetail({ itemId, user, onBack }) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [value, setValue] = useState(null);
  const [comment, setComment] = useState("");



  async function loadItem() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/items/${itemId}`)

      const data = await res.json();
      setItem(data);
    } catch (error) {

    } finally {
      setLoading(false);
    }

  }

  useEffect(() => {
    loadItem();
  }, [itemId]);


  async function handleSubmit(event) {
    event.preventDefault();
    if (value===null) {
      setError("Choose 👍 or 👎 before submitting.");
      return;
    }
    setError("");

    try {
      const res = await fetch(`/api/items/${itemId}/vote`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        credentials: "include",
        body: JSON.stringify({value, comment}),
      })

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Could not add vote");
      }

      await loadItem();
      setValue(null);
      setComment("");

    } catch (err) {
      setError(err.message || "Could not add Vote");
    }
  }

  if (loading) return <p>Loading…</p>;
  if (error && !item) return <p className="error">{error}</p>;
  if (!item) return null;

  // Swapping hold down for votes
  const hold = document.querySelectorAll(".hold");

  hold.forEach(item => {
    item.addEventListener("click", async () => {
      item.forEach((item) =>
      item.classList.remove('active'))
      item.classList.add("active");
    })
  })

  return (
      <main>
        <button className="backbtn" onClick={onBack}>Back</button>
        <ul className="card">
          <img src ={item.image_url} alt={item.name}/>
          <p className="desc">{item.description}</p>
        </ul>




        <section>
          <h2>Reviews</h2>
          {item.reviews.length ?(item.reviews.map((review) => (
              <div className="review">
                <span>{review.value === 1 ? "👍" : "👎"}</span>
                <span>{review.username}</span>
                {review.comment && <p>{review.comment}</p>}
              </div>
          ))
          ):(
              <p> No reviews yet</p>
          )}

        </section>

        {user ? (
            <form onSubmit={handleSubmit}>
              <button type="button" className="vote-up hold" onClick={() => setValue(1)}>👍</button>
              <button type="button" className="vote-down hold" onClick={() => setValue(-1)}>👎</button>

              <textarea
                  className="review-box"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Optional comment"
                  maxLength={250}

              />

              <p className="char-count">{comment.length} /250</p>

              <button type="submit" className={"btn-primary"} disabled={value === null}>Submit</button>
              {error && <p className="error">{error}</p>}
            </form>
        ) : (
            <p>Log in to vote and leave a review</p>
        )}
      </main>
  );
}


export default ItemDetail
