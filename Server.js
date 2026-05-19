const express = require('express');
const session = require('express-session');
const path = require('path');
const app = express();
const PORT = 3000;


const Usuario_Registrado = {
    username: 'administrador',
    password: 'Admin2342'
};


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));


app.use(session({
    secret: 'mi_clave_secreta_super_segura', 
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true, 
        secure: false,  
        maxAge: 1000 * 60 * 10 
    }
}));

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    console.log(`[LOG] Intento de inicio de sesión: ${username}`);

    if (username === Usuario_Registrado.username && password === Usuario_Registrado.password) {
        
        req.session.user = { username: username };

        
        return req.session.save((err) => {
            if (err) {
                console.error("[LOG] Error al guardar la sesión:", err);
                return res.status(500).json({ loginExitoso: false, mensaje: 'Error interno en el servidor' });
            }
            console.log(`[LOG] Login EXITOSO para: ${username}`);
            return res.json({ loginExitoso: true, mensaje: 'Inicio de sesión exitoso, Bienvenido.' });
        });

    } else {
        console.log(`[LOG] Login FALLIDO para: ${username}`);
        return res.status(401).json({ loginExitoso: false, mensaje: 'Usuario o contraseña incorrectos' });
    }
});


app.get('/api/dashboard', (req, res) => {
    if (req.session && req.session.user) {
        console.log(`[LOG] Acceso CONCEDIDO a: ${req.session.user.username}`);
        return res.json({ datosSensibles: " Panel Privado Exclusivo: Este es el contenido ultra secreto del sistema." });
    } else {
        console.log("[LOG] Acceso DENEGADO: Intento de acceder sin sesión activa.");
        return res.status(401).json({ mensaje: "No autorizado" });
    }
});


app.post('/api/logout', (req, res) => {
    if (req.session.user) {
        const usuarioCerrando = req.session.user.username;
        req.session.destroy((err) => {
            if (err) {
                console.error("[LOG] Error al destruir sesión:", err);
                return res.status(500).json({ mensaje: 'Error al cerrar sesión' });
            }
            console.log(`[LOG] Sesión CERRADA con éxito para: ${usuarioCerrando}`);
            res.clearCookie('connect.sid'); // Borra la cookie del navegador
            return res.json({ mensaje: 'Sesión cerrada con éxito.' });
        });
    } else {
        return res.json({ mensaje: 'No había ninguna sesión activa para cerrar.' });
    }
});


app.listen(PORT, () => {
    console.log(`[LOG] Servidor funcionando con éxito en http://localhost:${PORT}`);
});