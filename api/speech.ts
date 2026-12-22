import { makeSpeech } from '../server/azure.js';
const speech = makeSpeech({ key: process.env.AZURE_SPEECH_KEY, region: process.env.AZURE_SPEECH_REGION });
export default { fetch: speech };
