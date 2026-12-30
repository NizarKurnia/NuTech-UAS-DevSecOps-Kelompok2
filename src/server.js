const app = require('./app');

const PORT = process.env.APP_PORT || 3000;

app.listen(PORT, () => {
  console.log(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'INFO',
      message: `NuTech E-Commerce running on port ${PORT}`,
    })
  );
});