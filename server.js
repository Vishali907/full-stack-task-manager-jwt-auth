const createApp = require('./app');
const { openDb } = require('./db');
const port = process.env.PORT || 4000;
createApp(openDb()).listen(port, () => console.log(`API on http://localhost:${port}`));
