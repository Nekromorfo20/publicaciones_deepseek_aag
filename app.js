// Importar dependencias
import express from 'express';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

//Cargar express
const app = express();
const PORT = process.env.PORT || 3000;

// Servir frontend (index.html)
app.use("/", express.static("public"));

// Middleware para procesar json y urlencoded
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Instancia de OpenAI y pasar Api Key DeepSeek
const openai = new OpenAI({
    baseURL: "https://api.deepseek.com",
    apiKey: process.env.DEEPSEEK_API_KEY
});

app.post("/api/generate-post", async (req, res) => {
    const { userPreferences } = req.body;

    try {
        let promptSystem = `
            Eres un experto en redes sociales y eres capaz de escribir publicaciones muy creativas.
            El usuario te va a mandar sus preferencias, gustos personales o temáticas de las que suele hablar y tu como su asistente experto debes crear un texto para una publicación de máximo 177 caracteres (basado en los gustos del usuario).
            Los textos deben tener un toque acido o humoristico, incluso puedes incluir datos curiosos o divulgativos.
            Alterna el tipo de publicación.
            Las publicaciones no tiene porque cumplir todos los gustos del usuario, pueden ser dedicadas a solo uno de los esos gustos.
            RECORDATORIO IMPORTANTE: Nunca debes genera un texto con más de 177 letras.
        `;

        const completion = await openai.chat.completions.create({
            model: "deepseek-chat",
            messages: [
                { role: "system", content: promptSystem },
                { role: "user", content: "Genera un texto de una de estas tematicas, creativo y diferente: " + userPreferences }
            ],
            max_tokens: 500,
            response_format: { type: "text" }
        });

        const generatedText = completion.choices[0].message.content;

        return res.status(200).json({ generatedText });
    } catch (error) {
        console.log(`Error: ${error}`);
        return res.status(500).json({ error: "¡Error al generar publicación!" });
    }
});

// Servir el backend
app.listen(PORT, () => {
    console.log(`Servidor ejecutandose en http://localhost:${PORT}`);
});