// Importamos la conexión desde tu archivo db.js
const { connectToDb, getDb } = require('./db');

let db;

// Llamamos a la función que conecta con la base de datos
connectToDb((err) => {
    if (!err) {
        // Si no hay error, el servidor confirmará la conexión
        // Aquí es donde normalmente arrancarías tu servidor (ej. app.listen)
        console.log("Conexión exitosa desde server.js");

        // Obtenemos la referencia a la base de datos
        db = getDb();
    } else {
        console.log("Hubo un problema al conectar a la base de datos.");
    }
});
