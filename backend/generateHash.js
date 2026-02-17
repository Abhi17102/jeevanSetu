const bcrypt = require('bcrypt');

async function generate() {
  const hash = await bcrypt.hash("NewStrongPassword123", 10);
  console.log(hash);
}

generate();
