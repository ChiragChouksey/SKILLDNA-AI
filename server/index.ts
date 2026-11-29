import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();

app.listen(env.port, () => {
  console.log(
    `[SkillDNA AI API] Listening on http://localhost:${env.port} (${env.isDemoMode ? 'DEMO MODE' : 'SUPABASE MODE'})`
  );
});
