require("dotenv").config();
const express = require("express");
const pool = require("./db");

const app = express();
app.use(express.json()); // JSON middleware

//http://localhost:3000
const port = process.env.PORT || 3000;

const handleDbError = (res, err) => {
  console.error("Database error:", err);
  res.status(500).json({ error: "Internal Server Error" });
};

//verbos
//get(consulta)
//req = require (requerimiento, consulta,solicitud)
//res = response (respuesta, resultado obtenido (JSON))
app.get("/vehiculos", async (req, res) => {
  try {
    const rows = await pool.query("SELECT * FROM vehiculos");
    res.status(200).json(rows);
  } catch (err) {
    handleDbError(res, err);
  }
});
//Post (Insercion)
app.post("/vehiculos", async (req, res) => {
  try {
    const { marca, modelo, color, precio, placa } = req.body;
    //todos los datos son obligatorios
    if (!marca || !modelo || !color || !precio || !placa) {
      return res
        .status(400)
        .json({ error: "Todos los campos son obligatorios" });
    }
    const [result] = await pool.query(
      "INSERT INTO vehiculos (marca, modelo, color, precio, placa) VALUES (?, ?, ?, ?, ?)",
      [marca, modelo, color, precio, placa]
    );
    //Obtener el PK generado
    const id = result.insertId
    res.status(200).json({'id':id});
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ error: "Conflicto: El registro ya existe" });
    }
    handleDbError(res, err);
  }
});

//Put (Actualizacion)
app.put("/vehiculos/:id", async (req, res) => {
  try {
    const { id } = req.params; //URL
    const { marca, modelo, color, precio, placa } = req.body; //JSON

    //Todos los datos obligatorios
    if (!marca || !modelo || !color || !precio || !placa) {
      return res
        .status(400)
        .json({ error: "Todos los campos son obligatorios" });
    }

    const [result] = await pool.query(
      "UPDATE vehiculos SET marca = ?, modelo = ?, color = ?, precio = ?, placa = ? WHERE id = ?",
      [marca, modelo, color, precio, placa, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Vehiculo no encontrado" });
    }
    res.status(200).json({ success: true, message: "Vehiculo actualizado exitosamente" });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ error: "Conflicto: El registro ya existe" });
    } else {
      handleDbError(res, err);
    }
  }
});

//Delete (Eliminacion)
app.delete("/vehiculos/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "DELETE FROM vehiculos WHERE id = ?",[id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Vehiculo no encontrado" })
    }
    res.status(200).json({ success: true, message: "Vehiculo eliminado exitosamente" })
  } catch (err) {
    handleDbError(res, err);
  }
});

//Iniciar servidor
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
