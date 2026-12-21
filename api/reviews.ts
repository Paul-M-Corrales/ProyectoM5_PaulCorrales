import { saveReview } from "./_lib/saveReview.js";
import { handler } from "./_lib/http.js";

export const POST = handler(saveReview);
