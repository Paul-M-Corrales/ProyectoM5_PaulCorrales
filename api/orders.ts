import { createOrder } from "./_lib/createOrder.js";
import { handler } from "./_lib/http.js";

export const POST = handler(createOrder);
