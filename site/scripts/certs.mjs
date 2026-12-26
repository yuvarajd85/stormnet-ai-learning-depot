// Prints every cert key (<provider>/<topic>/<cert>), one per line, for `CERT=$c npm run ...` loops.
import { certs } from './lib/content.mjs'
certs.forEach((c) => console.log(`${c.provider}/${c.topic}/${c.id}`))
