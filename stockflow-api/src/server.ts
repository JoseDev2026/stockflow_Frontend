import app from "./app";

const PUERTO = 3000;

app.listen(PUERTO, () => {
    console.log(`Servidor ejecutándose en puerto ${PUERTO}`);
});
