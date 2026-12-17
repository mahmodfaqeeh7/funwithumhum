// ElevenLabs credits: the whole account (shared with the first channel) + what THIS channel used this month.
// Usage: npm run credits
import {KEY, readLog, monthUsed} from './lib/eleven.mjs';

const log = readLog();
console.log(`Humhum family this month: ${monthUsed(log).toLocaleString()} / ${log.budgetPerMonth.toLocaleString()} credits (config/credits-log.json)`);
if (!KEY) { console.log('(no ELEVENLABS_API_KEY in .env → account totals skipped)'); process.exit(0); }
const s = await (await fetch('https://api.elevenlabs.io/v1/user/subscription', {headers: {'xi-api-key': KEY}})).json();
const left = s.character_limit - s.character_count;
console.log(`Account (${s.tier}): used ${s.character_count.toLocaleString()} / ${s.character_limit.toLocaleString()} · left ${left.toLocaleString()} · resets ${new Date(s.next_character_count_reset_unix * 1000).toLocaleString()}`);
