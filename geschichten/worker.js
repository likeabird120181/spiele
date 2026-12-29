/* Rechnet das Sprachmodell abseits der Oberfläche, damit das Tablet bedienbar bleibt. */
import{WebWorkerMLCEngineHandler}from'./vendor/web-llm.js';
const h=new WebWorkerMLCEngineHandler();self.onmessage=e=>h.onmessage(e);
