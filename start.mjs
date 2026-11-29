import { createServer } from './server.mjs';
const port=Number(process.env.PORT||3000);createServer().listen(port,process.env.HOST||'127.0.0.1',()=>console.log(`CredVault API listening on port ${port}`));
