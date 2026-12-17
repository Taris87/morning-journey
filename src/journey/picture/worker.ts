import { Painter, type Order } from "./painter";

const painter = new Painter((message) => postMessage(message));
addEventListener("message", (event: MessageEvent<Order>) => void painter.take(event.data));
