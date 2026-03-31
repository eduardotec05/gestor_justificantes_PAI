const { MongoClient, ServerApiVersion } = require('mongodb');
const uri = "mongodb+srv://diego_ornelas4952:ThinkDifferent1997@sijaf-cluster.iw95mko.mongodb.net/?appName=SIJAF-cluster";

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

let dbConnection;

module.exports = {
    // Función para conectar a la DB que ejecutarías cuando arranca el servidor
    connectToDb: async (cb) => {
        try {
            await client.connect();
            // Asigna el nombre o simplemente la base de datos por defecto del clúster
            dbConnection = client.db();
            console.log("Pinged your deployment. You successfully connected to MongoDB!");
            return cb();
        } catch (err) {
            console.log("Error de conexión:", err);
            return cb(err);
        }
    },
    // Función para obtener la conexión y usarla en otras partes de tu app
    getDb: () => dbConnection
};
