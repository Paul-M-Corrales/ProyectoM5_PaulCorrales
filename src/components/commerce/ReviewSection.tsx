import { useCallback, useState, type FormEvent } from "react";
import { useAuth } from "../../contexts/auth/useAuth";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { useSubscription, type Subscribe } from "../../hooks/useSubscription";
import { observeReviews, sendReview } from "../../services/reviews.service";
import type { Review } from "../../types/review.types";
import { FormError } from "../feedback/States";
import { Button } from "../ui/Button";

export function ReviewSection({ productId }: { productId: string }) {
  const { user } = useAuth();
  const subscribe = useCallback<Subscribe<Review[]>>((d, e) => observeReviews(productId, d, e), [productId]);
  const { data: reviews = [], error } = useSubscription(subscribe);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const action = useAsyncAction();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await action.run(() => sendReview(productId, rating, comment))) setComment("");
  };

  return (
    <section aria-labelledby="opiniones" className="mt-10 grid gap-4">
      <h2 id="opiniones" className="text-2xl">Opiniones</h2>
      {error && <FormError message="No pudimos cargar las opiniones." />}
      {!error && reviews.length === 0 && <p className="text-muted">Todavía nadie opinó sobre este producto.</p>}
      <ul className="grid gap-3">
        {reviews.map((review) => (
          <li key={review.id} className="card">
            <p className="text-sm text-muted">{review.userName} · {review.rating} de 5</p>
            <p>{review.comment}</p>
          </li>
        ))}
      </ul>
      {user && (
        <form onSubmit={submit} className="card grid gap-3">
          <p className="text-sm text-muted">Podés opinar si tenés una compra completada de este producto.</p>
          <select className="input" aria-label="Puntaje" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} de 5</option>)}
          </select>
          <textarea className="input" aria-label="Comentario" required minLength={3} maxLength={600} rows={3}
            value={comment} onChange={(e) => setComment(e.target.value)} />
          <FormError message={action.error} />
          <Button type="submit" disabled={action.pending}>Publicar opinión</Button>
        </form>
      )}
    </section>
  );
}
