import app from "./app";

const PORT = process.env.PORT ?? 3000;

app.listen(PORT, () => {
  console.log(`Back-end listening on http://localhost:${PORT}`);
});