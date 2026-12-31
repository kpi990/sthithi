import { createOrder, handler } from './_lib';
export default handler((b) => createOrder(b?.plan));
